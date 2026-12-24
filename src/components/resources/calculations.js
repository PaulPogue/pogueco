import { solveLoan, buildSchedule, CORE_FIELDS } from "./loan-math.js";

export function loan(values) {
  const form = { ...values, frequency: "monthly" };
  const solved = solveLoan(form);
  if (solved.error) throw Error(solved.error);
  if (solved.numberOfPayments > 1200)
    throw Error("Use a loan term of 1,200 months or less.");
  if (solved.annualRate >= 1000)
    throw Error("Check the rate or monthly payment.");
  const schedule = buildSchedule({ ...solved, frequency: "monthly" });
  if (schedule.error) throw Error(schedule.error);
  return {
    ...Object.fromEntries(CORE_FIELDS.map((k) => [k, solved[k]])),
    interest: schedule.totalInterest,
    total: schedule.totalPaid,
    final: schedule.paymentRows.at(-1)?.payment,
  };
}

export function savings({ initial, monthly, rate, years, frequency }) {
  // Monthly equivalent of the effective annual yield. Deposits occur at month-end.
  const r = Math.expm1((Math.log1p(rate / 100 / frequency) * frequency) / 12);
  let balance = initial;
  const rows = [{ year: 0, contributed: initial, earnings: 0, balance }];
  for (let year = 1; year <= years; year++) {
    for (let m = 0; m < 12; m++) balance += balance * r + monthly;
    const contributed = initial + monthly * 12 * year;
    rows.push({
      year,
      contributed,
      earnings: Math.max(0, balance - contributed),
      balance,
    });
  }
  return { ...rows.at(-1), rows };
}

export function pricing({ cost, price, profit, margin, markup }) {
  if (margin != null && markup != null)
    throw Error(
      "Enter a dollar amount and one percentage. Two percentages alone cannot determine a price.",
    );
  if (margin >= 100 || (markup <= -100 && markup != null))
    throw Error("Margin must be below 100% and markup must be above -100%.");
  if (margin != null || markup != null) {
    const m = margin != null ? margin / 100 : markup / (100 + markup);
    if (cost != null) price = cost / (1 - m);
    else if (price != null) cost = price * (1 - m);
    else {
      if (m === 0)
        throw Error(
          "Enter a cost or selling price to calculate a zero margin.",
        );
      price = profit / m;
      cost = price - profit;
    }
  } else if (cost == null) cost = price - profit;
  else if (price == null) price = cost + profit;
  if (!(cost > 0 && price > 0))
    throw Error(
      "The cost and selling price must both be greater than zero. Check the amounts and signs.",
    );
  profit = price - cost;
  return {
    cost,
    price,
    profit,
    margin: (100 * profit) / price,
    markup: (100 * profit) / cost,
  };
}
