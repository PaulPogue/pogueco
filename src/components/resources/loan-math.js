const FREQUENCIES = {
  monthly: { label: "Monthly", periodsPerYear: 12, monthsPerPeriod: 1 },
  quarterly: { label: "Quarterly", periodsPerYear: 4, monthsPerPeriod: 3 },
  semiannual: { label: "Semiannual", periodsPerYear: 2, monthsPerPeriod: 6 },
  annual: { label: "Annual", periodsPerYear: 1, monthsPerPeriod: 12 },
};

const CORE_FIELDS = [
  "principal",
  "annualRate",
  "numberOfPayments",
  "paymentAmount",
];

const toNumber = (value) => {
  if (value === "" || value === null || value === undefined) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

const parseLocalDate = (value) => {
  if (!value) return null;
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
};

const addMonths = (date, months) => {
  const next = new Date(date);
  // Preserve month-end schedules and clamp other due dates in shorter months.
  next.setMonth(date.getMonth() + 1, 0);
  const isMonthEnd = date.getDate() === next.getDate();
  next.setMonth(date.getMonth() + months + 1, 0);
  if (!isMonthEnd) next.setDate(Math.min(date.getDate(), next.getDate()));
  return next;
};

const daysBetween = (start, end) => {
  const milliseconds = end.getTime() - start.getTime();
  return Math.round(milliseconds / 86400000);
};

const getTiming = ({ loanDate, firstPaymentDate, frequency }) => {
  const freq = FREQUENCIES[frequency];
  const loan = parseLocalDate(loanDate);
  const first = parseLocalDate(firstPaymentDate);

  if ((loan && !first) || (!loan && first)) {
    return {
      error:
        "Enter both the loan date and first payment date, or leave both blank.",
    };
  }

  if (!loan && !first) {
    return {
      loanDate: null,
      firstPaymentDate: null,
      regularPeriodStart: null,
      daysToFirstPayment: null,
      oddDays: 0,
      hasOddPeriod: false,
    };
  }

  const daysToFirstPayment = daysBetween(loan, first);

  if (daysToFirstPayment < 0) {
    return {
      error: "First payment date cannot be before the loan date.",
    };
  }

  const regularPeriodStart = addMonths(first, -freq.monthsPerPeriod);
  const oddDays = daysBetween(loan, regularPeriodStart);

  return {
    loanDate: loan,
    firstPaymentDate: first,
    regularPeriodStart,
    daysToFirstPayment,
    oddDays,
    hasOddPeriod: oddDays !== 0,
  };
};

const regularPeriodicRate = (annualRatePercent, frequency) => {
  const freq = FREQUENCIES[frequency];
  return annualRatePercent / 100 / freq.periodsPerYear;
};

const capitalizationFactor = (annualRatePercent, timing) => {
  if (!timing.loanDate || !timing.hasOddPeriod) {
    return 1;
  }

  // Simple Actual/365 accrual for the period before the regular
  // amortization period begins. A negative odd period produces a
  // corresponding reduction in the amortizing balance.
  return 1 + (annualRatePercent / 100) * (timing.oddDays / 365);
};

const paymentFor = ({ principal, annualRate, periods, frequency, timing }) => {
  if (periods <= 0 || principal <= 0) return null;

  const periodicRate = regularPeriodicRate(annualRate, frequency);
  const amortizingBalance =
    principal * capitalizationFactor(annualRate, timing);

  if (amortizingBalance <= 0) return null;

  if (periodicRate === 0) {
    return amortizingBalance / periods;
  }

  return (
    (amortizingBalance * periodicRate) /
    (1 - Math.pow(1 + periodicRate, -periods))
  );
};

const principalFor = ({ payment, annualRate, periods, frequency, timing }) => {
  if (periods <= 0 || payment <= 0) return null;

  const periodicRate = regularPeriodicRate(annualRate, frequency);

  let amortizingBalance;

  if (periodicRate === 0) {
    amortizingBalance = payment * periods;
  } else {
    amortizingBalance =
      (payment * (1 - Math.pow(1 + periodicRate, -periods))) / periodicRate;
  }

  const factor = capitalizationFactor(annualRate, timing);

  if (factor <= 0) return null;

  return amortizingBalance / factor;
};

const periodsFor = ({ principal, payment, annualRate, frequency, timing }) => {
  if (principal <= 0 || payment <= 0) return null;

  for (let periods = 1; periods <= 5000; periods += 1) {
    const requiredPayment = paymentFor({
      principal,
      annualRate,
      periods,
      frequency,
      timing,
    });

    if (
      Number.isFinite(requiredPayment) &&
      requiredPayment <= payment + 0.000001
    ) {
      return periods;
    }
  }

  return null;
};

const annualRateFor = ({ principal, payment, periods, frequency, timing }) => {
  if (principal <= 0 || payment <= 0 || periods <= 0) return null;

  const zeroRatePayment = principal / periods;

  if (Math.abs(payment - zeroRatePayment) < 0.0000001) {
    return 0;
  }

  if (payment < zeroRatePayment) {
    return null;
  }

  let low = 0;
  let high = 1000;

  for (let iteration = 0; iteration < 240; iteration += 1) {
    const mid = (low + high) / 2;

    const calculatedPayment = paymentFor({
      principal,
      annualRate: mid,
      periods,
      frequency,
      timing,
    });

    if (!Number.isFinite(calculatedPayment)) return null;

    if (calculatedPayment > payment) {
      high = mid;
    } else {
      low = mid;
    }
  }

  return (low + high) / 2;
};

const solveLoan = (form) => {
  const timing = getTiming(form);

  if (timing.error) return { error: timing.error };

  const principal = toNumber(form.principal);
  const annualRate = toNumber(form.annualRate);
  const numberOfPayments = toNumber(form.numberOfPayments);
  const paymentAmount = toNumber(form.paymentAmount);

  const values = [principal, annualRate, numberOfPayments, paymentAmount];

  const missingIndexes = values
    .map((value, index) => (value === null ? index : null))
    .filter((value) => value !== null);

  if (missingIndexes.length !== 1) {
    return {
      error:
        "Leave exactly one of the four core fields blank so the calculator can solve for it.",
    };
  }

  if (principal !== null && principal <= 0) {
    return { error: "Loan amount must be greater than zero." };
  }

  if (annualRate !== null && annualRate < 0) {
    return { error: "Interest rate cannot be negative." };
  }

  if (numberOfPayments !== null && numberOfPayments <= 0) {
    return { error: "Number of payments must be greater than zero." };
  }

  if (paymentAmount !== null && paymentAmount <= 0) {
    return { error: "Payment amount must be greater than zero." };
  }

  const missing = missingIndexes[0];

  let solvedPrincipal = principal;
  let solvedAnnualRate = annualRate;
  let solvedPeriods = numberOfPayments;
  let solvedPayment = paymentAmount;

  if (missing === 0) {
    solvedPrincipal = principalFor({
      payment: paymentAmount,
      annualRate,
      periods: numberOfPayments,
      frequency: form.frequency,
      timing,
    });
  }

  if (missing === 1) {
    solvedAnnualRate = annualRateFor({
      principal,
      payment: paymentAmount,
      periods: numberOfPayments,
      frequency: form.frequency,
      timing,
    });

    if (solvedAnnualRate === null) {
      return {
        error:
          "Those values do not produce a valid nonnegative interest rate. Check the payment amount and number of payments.",
      };
    }
  }

  if (missing === 2) {
    solvedPeriods = periodsFor({
      principal,
      payment: paymentAmount,
      annualRate,
      frequency: form.frequency,
      timing,
    });

    if (solvedPeriods === null) {
      return {
        error:
          "The payment is not large enough to amortize the loan with the values entered.",
      };
    }
  }

  if (missing === 3) {
    solvedPayment = paymentFor({
      principal,
      annualRate,
      periods: numberOfPayments,
      frequency: form.frequency,
      timing,
    });
  }

  if (
    !Number.isFinite(solvedPrincipal) ||
    !Number.isFinite(solvedAnnualRate) ||
    !Number.isFinite(solvedPeriods) ||
    !Number.isFinite(solvedPayment)
  ) {
    return {
      error: "Unable to solve the loan with the values entered.",
    };
  }

  return {
    principal: solvedPrincipal,
    annualRate: solvedAnnualRate,
    numberOfPayments: Math.ceil(solvedPeriods),
    paymentAmount: solvedPayment,
    solvedField: CORE_FIELDS[missing],
    timing,
  };
};

const buildSchedule = ({
  principal,
  annualRate,
  numberOfPayments,
  paymentAmount,
  timing,
  extraPayment,
  frequency,
}) => {
  const freq = FREQUENCIES[frequency];
  const periodicRate = regularPeriodicRate(annualRate, frequency);
  const extra = Math.max(toNumber(extraPayment) || 0, 0);

  const factor = capitalizationFactor(annualRate, timing);
  const amortizingBalance = principal * factor;
  const capitalizedInterest = amortizingBalance - principal;

  let balance = amortizingBalance;
  let scheduledInterest = 0;
  let totalPaid = 0;

  const paymentRows = [];
  const yearly = new Map();

  const firstDate = timing.firstPaymentDate
    ? timing.firstPaymentDate
    : addMonths(new Date(), freq.monthsPerPeriod);

  for (
    let period = 1;
    period <= Math.min(numberOfPayments, 5000) && balance > 0.005;
    period += 1
  ) {
    const interest = balance * periodicRate;
    const scheduledPrincipal = paymentAmount - interest;

    if (scheduledPrincipal <= 0 && extra <= 0) {
      return {
        error:
          "The payment is not large enough to amortize the loan at this interest rate.",
      };
    }

    let principalPaid = Math.max(scheduledPrincipal, 0) + extra;

    if (principalPaid > balance) {
      principalPaid = balance;
    }

    const extraApplied = Math.min(
      extra,
      Math.max(principalPaid - Math.max(scheduledPrincipal, 0), 0),
    );

    const actualPayment = interest + principalPaid;

    balance = Math.max(balance - principalPaid, 0);
    scheduledInterest += interest;
    totalPaid += actualPayment;

    const paymentDate = addMonths(
      firstDate,
      (period - 1) * freq.monthsPerPeriod,
    );

    const year = paymentDate.getFullYear();

    if (!yearly.has(year)) {
      yearly.set(year, {
        year,
        payment: 0,
        principal: 0,
        interest: 0,
        extra: 0,
        endingBalance: balance,
      });
    }

    const yearSummary = yearly.get(year);

    yearSummary.payment += actualPayment;
    yearSummary.principal += principalPaid;
    yearSummary.interest += interest;
    yearSummary.extra += extraApplied;
    yearSummary.endingBalance = balance;

    paymentRows.push({
      type: "payment",
      number: period,
      date: paymentDate,
      payment: actualPayment,
      principal: principalPaid,
      interest,
      extra: extraApplied,
      balance,
      year,
    });

    if (balance <= 0.005) break;
  }

  const rows = [];
  let runningPayment = 0;
  let runningPrincipal = 0;
  let runningInterest = 0;
  let runningExtra = 0;

  for (const [year, summary] of yearly) {
    paymentRows
      .filter((row) => row.year === year)
      .forEach((row) => rows.push(row));

    runningPayment += summary.payment;
    runningPrincipal += summary.principal;
    runningInterest += summary.interest;
    runningExtra += summary.extra;

    rows.push({
      type: "year-total",
      year,
      label: `${year} totals`,
      payment: summary.payment,
      principal: summary.principal,
      interest: summary.interest,
      extra: summary.extra,
      balance: summary.endingBalance,
    });

    rows.push({
      type: "running-total",
      year,
      label: "Running totals",
      payment: runningPayment,
      principal: runningPrincipal,
      interest: runningInterest,
      extra: runningExtra,
      balance: summary.endingBalance,
    });
  }

  return {
    rows,
    paymentRows,
    capitalizedInterest,
    amortizingBalance,
    scheduledInterest,
    totalInterest: scheduledInterest + capitalizedInterest,
    totalPaid,
    payoffPeriods: paymentRows.length,
    payoffDate: paymentRows[paymentRows.length - 1]?.date ?? firstDate,
  };
};

export { FREQUENCIES, CORE_FIELDS, toNumber, solveLoan, buildSchedule };
