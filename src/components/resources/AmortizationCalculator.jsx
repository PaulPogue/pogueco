import { exportCsv, exportExcel } from "./amortization-export.js";
import React, { useMemo, useState } from "react";
import "./amortization-calculator.css";

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

const percent = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 3,
  maximumFractionDigits: 6,
});

const dateLabel = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

import {
  FREQUENCIES,
  CORE_FIELDS,
  toNumber,
  solveLoan,
  buildSchedule,
} from "./loan-math.js";

const formatAmountEntry = (value) => {
  if (value === "" || value === null || value === undefined) return "";
  const number = Number(String(value).replace(/,/g, ""));
  if (!Number.isFinite(number)) return value;

  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(number);
};

export default function AmortizationCalculator() {
  const [form, setForm] = useState({
    principal: "",
    annualRate: "",
    numberOfPayments: "",
    paymentAmount: "",
    frequency: "monthly",
    loanDate: "",
    firstPaymentDate: "",
    pointsPercent: "",
    loanFees: "",
    extraPayment: "",
  });

  const [submitted, setSubmitted] = useState(false);
  React.useEffect(() => {
    if (location.hash !== "#loan") return;
    const key = "pogue-loan";
    const saved = sessionStorage.getItem(key);
    if (!saved) return;
    sessionStorage.removeItem(key);
    history.replaceState(null, "", location.pathname);
    const values = JSON.parse(saved);
    const inputs = Object.fromEntries(CORE_FIELDS.map((k) => [k, values[k]]));
    if (
      Object.values(inputs).every(
        (v) => typeof v === "string" && /^\d*\.?\d*$/.test(v),
      ) &&
      !solveLoan({ ...inputs, frequency: "monthly" }).error
    ) {
      setForm((prev) => ({ ...prev, ...inputs }));
      setSubmitted(true);
    }
  }, []);
  const [principalFocused, setPrincipalFocused] = useState(false);

  const solved = useMemo(() => {
    if (!submitted) return null;
    return solveLoan(form);
  }, [form, submitted]);

  const schedule = useMemo(() => {
    if (!solved || solved.error) return null;

    return buildSchedule({
      ...solved,
      extraPayment: form.extraPayment,
      frequency: form.frequency,
    });
  }, [solved, form.extraPayment, form.frequency]);

  const financing = useMemo(() => {
    if (!solved || solved.error) return null;

    const pointsPercent = Math.max(toNumber(form.pointsPercent) || 0, 0);
    const fees = Math.max(toNumber(form.loanFees) || 0, 0);

    const pointsAmount = solved.principal * (pointsPercent / 100);
    const totalFinancingCosts = pointsAmount + fees;
    const netProceeds = solved.principal - totalFinancingCosts;

    return {
      pointsPercent,
      pointsAmount,
      fees,
      totalFinancingCosts,
      netProceeds,
    };
  }, [solved, form.pointsPercent, form.loanFees]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    setSubmitted(false);
  };

  const [exporting, setExporting] = useState(false);
  const handleExcel = async () => {
    setExporting(true);
    try {
      await exportExcel(schedule, solved);
    } catch (error) {
      console.error(error);
      window.alert(
        "Excel export failed. Please try again or download the CSV.",
      );
    } finally {
      setExporting(false);
    }
  };

  const handleReset = () => {
    setForm({
      principal: "",
      annualRate: "",
      numberOfPayments: "",
      paymentAmount: "",
      frequency: "monthly",
      loanDate: "",
      firstPaymentDate: "",
      pointsPercent: "",
      loanFees: "",
      extraPayment: "",
    });

    setSubmitted(false);
  };

  const solvedValue = (() => {
    if (!solved || solved.error) return null;

    switch (solved.solvedField) {
      case "principal":
        return money.format(solved.principal);
      case "annualRate":
        return `${percent.format(solved.annualRate)}%`;
      case "numberOfPayments":
        return `${solved.numberOfPayments} payments`;
      case "paymentAmount":
        return money.format(solved.paymentAmount);
      default:
        return null;
    }
  })();

  const solvedLabel = {
    principal: "Solved loan amount",
    annualRate: "Solved annual interest rate",
    numberOfPayments: "Solved number of payments",
    paymentAmount: "Solved payment amount",
  }[solved?.solvedField];

  return (
    <section className="amortization-tool">
      <div className="amortization-tool-header">
        <p className="amortization-tool-eyebrow">Calculator</p>

        <h1>Amortization Calculator</h1>

        <p>
          Enter any three loan values. Leave the fourth blank to calculate it
          and view your payment schedule. Interest from any deferral period is
          added to the starting balance.
        </p>
      </div>

      <form
        className="amortization-form"
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(true);
        }}
      >
        <div className="amortization-core-grid">
          <label className="amortization-field">
            <span>Loan amount</span>

            <div className="amortization-input-prefix">
              <span aria-hidden="true">$</span>

              <input
                name="principal"
                type={principalFocused ? "number" : "text"}
                inputMode="decimal"
                min={principalFocused ? "0" : undefined}
                step={principalFocused ? "0.01" : undefined}
                value={
                  principalFocused
                    ? form.principal
                    : formatAmountEntry(form.principal)
                }
                onFocus={() => setPrincipalFocused(true)}
                onBlur={() => setPrincipalFocused(false)}
                onChange={handleChange}
                placeholder="Leave blank to solve"
              />
            </div>
          </label>

          <label className="amortization-field">
            <span>Number of payments</span>

            <input
              name="numberOfPayments"
              type="number"
              min="1"
              step="1"
              value={form.numberOfPayments}
              onChange={handleChange}
              placeholder="Leave blank to solve"
            />
          </label>

          <label className="amortization-field">
            <span>Annual interest rate</span>

            <div className="amortization-input-suffix">
              <input
                name="annualRate"
                type="number"
                min="0"
                step="0.001"
                value={form.annualRate}
                onChange={handleChange}
                placeholder="Leave blank to solve"
              />

              <span aria-hidden="true">%</span>
            </div>
          </label>

          <label className="amortization-field">
            <span>Payment amount</span>

            <div className="amortization-input-prefix">
              <span aria-hidden="true">$</span>

              <input
                name="paymentAmount"
                type="number"
                min="0"
                step="0.01"
                value={form.paymentAmount}
                onChange={handleChange}
                placeholder="Leave blank to solve"
              />
            </div>
          </label>
        </div>

        <p className="amortization-form-note">
          Leave exactly one core field blank. Enter zero only when zero is the
          actual value.
        </p>

        <div className="amortization-section-label">
          <span>Timing</span>
        </div>

        <div className="amortization-options-grid">
          <label className="amortization-field">
            <span>Loan date</span>

            <input
              name="loanDate"
              type="date"
              value={form.loanDate}
              onChange={handleChange}
            />
          </label>

          <label className="amortization-field">
            <span>First payment date</span>

            <input
              name="firstPaymentDate"
              type="date"
              value={form.firstPaymentDate}
              onChange={handleChange}
            />
          </label>

          <label className="amortization-field">
            <span>Payment frequency</span>

            <select
              name="frequency"
              value={form.frequency}
              onChange={handleChange}
            >
              {Object.entries(FREQUENCIES).map(([value, item]) => (
                <option key={value} value={value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>

          <label className="amortization-field">
            <span>Extra payment each period</span>

            <div className="amortization-input-prefix">
              <span aria-hidden="true">$</span>

              <input
                name="extraPayment"
                type="number"
                min="0"
                step="0.01"
                value={form.extraPayment}
                onChange={handleChange}
                placeholder="0"
              />
            </div>
          </label>
        </div>

        <div className="amortization-section-label">
          <span>Loan costs</span>
        </div>

        <div className="amortization-options-grid">
          <label className="amortization-field">
            <span>Points</span>

            <div className="amortization-input-suffix">
              <input
                name="pointsPercent"
                type="number"
                min="0"
                step="0.001"
                value={form.pointsPercent}
                onChange={handleChange}
                placeholder="0.000"
              />

              <span aria-hidden="true">%</span>
            </div>
          </label>

          <label className="amortization-field">
            <span>Other loan fees</span>

            <div className="amortization-input-prefix">
              <span aria-hidden="true">$</span>

              <input
                name="loanFees"
                type="number"
                min="0"
                step="0.01"
                value={form.loanFees}
                onChange={handleChange}
                placeholder="0.00"
              />
            </div>
          </label>
        </div>

        <div className="amortization-actions">
          <div className="amortization-input-actions">
            <button type="submit" className="amortization-primary-button">
              Calculate
            </button>

            <button
              type="button"
              className="amortization-secondary-button"
              onClick={handleReset}
            >
              Clear
            </button>
          </div>

          {solved && !solved.error && schedule && !schedule.error && (
            <div className="amortization-output-actions">
              <button
                type="button"
                className="amortization-secondary-button"
                disabled={exporting}
                onClick={handleExcel}
              >
                {exporting ? "Preparing Excel…" : "Export Excel"}
              </button>
              <button
                type="button"
                className="amortization-secondary-button"
                onClick={() => exportCsv(schedule)}
              >
                Export CSV
              </button>
              <button
                type="button"
                className="amortization-secondary-button"
                onClick={() => window.print()}
              >
                Print schedule
              </button>
            </div>
          )}
        </div>
      </form>

      {submitted && solved?.error && (
        <p className="amortization-error">{solved.error}</p>
      )}

      {submitted && schedule?.error && (
        <p className="amortization-error">{schedule.error}</p>
      )}

      {solved && !solved.error && schedule && !schedule.error && financing && (
        <div className="amortization-results">
          <div className="amortization-print-header">
            <div className="amortization-print-title">
              Amortization Schedule
            </div>

            <div className="amortization-print-meta">
              Prepared {new Date().toLocaleDateString()}
            </div>
          </div>

          <div className="amortization-solved-banner">
            <span>{solvedLabel}</span>
            <strong>{solvedValue}</strong>
          </div>

          <div className="amortization-summary">
            <div>
              <span>Loan amount</span>
              <strong>{money.format(solved.principal)}</strong>
            </div>

            <div>
              <span>Interest rate</span>
              <strong>{percent.format(solved.annualRate)}%</strong>
            </div>

            <div>
              <span>Payment</span>
              <strong>{money.format(solved.paymentAmount)}</strong>
            </div>

            <div>
              <span>Payments</span>
              <strong>{solved.numberOfPayments}</strong>
            </div>

            <div>
              <span>Total interest</span>
              <strong>{money.format(schedule.totalInterest)}</strong>
              {Math.abs(schedule.capitalizedInterest) > 0.005 && (
                <small>
                  Includes {money.format(schedule.capitalizedInterest)}{" "}
                  capitalized
                </small>
              )}
            </div>

            <div>
              <span>Estimated payoff</span>
              <strong>{dateLabel.format(schedule.payoffDate)}</strong>
              <small>{schedule.payoffPeriods} actual payments</small>
            </div>
          </div>

          {(solved.timing.loanDate || financing.totalFinancingCosts > 0) && (
            <div className="amortization-detail-grid">
              {solved.timing.loanDate && (
                <div className="amortization-detail-panel">
                  <p className="amortization-tool-eyebrow">
                    First payment period
                  </p>

                  <div className="amortization-detail-list">
                    <div>
                      <span>Loan date</span>
                      <strong>
                        {dateLabel.format(solved.timing.loanDate)}
                      </strong>
                    </div>

                    <div>
                      <span>First payment date</span>
                      <strong>
                        {dateLabel.format(solved.timing.firstPaymentDate)}
                      </strong>
                    </div>

                    <div>
                      <span>Regular period begins</span>
                      <strong>
                        {dateLabel.format(solved.timing.regularPeriodStart)}
                      </strong>
                    </div>

                    <div>
                      <span>Days to first payment</span>
                      <strong>{solved.timing.daysToFirstPayment} days</strong>
                    </div>

                    <div>
                      <span>Deferred / odd period</span>
                      <strong>{Math.abs(solved.timing.oddDays)} days</strong>
                    </div>

                    <div>
                      <span>
                        {solved.timing.oddDays >= 0
                          ? "Capitalized interest"
                          : "Short-period interest adjustment"}
                      </span>
                      <strong>
                        {money.format(schedule.capitalizedInterest)}
                      </strong>
                    </div>

                    <div className="amortization-detail-emphasis">
                      <span>Adjusted amortizing balance</span>
                      <strong>
                        {money.format(schedule.amortizingBalance)}
                      </strong>
                    </div>
                  </div>
                </div>
              )}

              {financing.totalFinancingCosts > 0 && (
                <div className="amortization-detail-panel">
                  <p className="amortization-tool-eyebrow">Loan proceeds</p>

                  <div className="amortization-detail-list">
                    <div>
                      <span>Gross loan amount</span>
                      <strong>{money.format(solved.principal)}</strong>
                    </div>

                    <div>
                      <span>
                        Points ({percent.format(financing.pointsPercent)}%)
                      </span>
                      <strong>{money.format(financing.pointsAmount)}</strong>
                    </div>

                    <div>
                      <span>Other loan fees</span>
                      <strong>{money.format(financing.fees)}</strong>
                    </div>

                    <div>
                      <span>Total financing costs</span>
                      <strong>
                        {money.format(financing.totalFinancingCosts)}
                      </strong>
                    </div>

                    <div className="amortization-detail-emphasis">
                      <span>Net loan proceeds</span>
                      <strong>{money.format(financing.netProceeds)}</strong>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {solved.timing.hasOddPeriod && (
            <p className="amortization-assumption-note">
              Interest attributable to the period before the regular
              amortization period begins is calculated using simple Actual / 365
              and capitalized into the amortizing balance. No separate
              odd-period interest payment is assumed.
            </p>
          )}

          <div className="amortization-schedule-heading">
            <div>
              <p className="amortization-tool-eyebrow">Schedule</p>

              <h2>Payment detail</h2>
            </div>
          </div>

          <div className="amortization-table-wrap">
            <table className="amortization-table">
              <thead>
                <tr>
                  <th>No.</th>
                  <th>Date</th>
                  <th>Payment</th>
                  <th>Interest</th>
                  <th>Principal</th>
                  <th>Extra</th>
                  <th>Balance</th>
                </tr>
              </thead>

              <tbody>
                {schedule.rows.map((row, index) => {
                  if (row.type === "payment") {
                    return (
                      <tr key={`payment-${row.number}`}>
                        <td>{row.number}</td>
                        <td>{dateLabel.format(row.date)}</td>
                        <td>{money.format(row.payment)}</td>
                        <td>{money.format(row.interest)}</td>
                        <td>{money.format(row.principal)}</td>
                        <td>{money.format(row.extra)}</td>
                        <td>{money.format(row.balance)}</td>
                      </tr>
                    );
                  }

                  return (
                    <tr
                      key={`${row.type}-${row.year}-${index}`}
                      className={`amortization-${row.type}`}
                    >
                      <td colSpan="2">{row.label}</td>
                      <td>{money.format(row.payment)}</td>
                      <td>{money.format(row.interest)}</td>
                      <td>{money.format(row.principal)}</td>
                      <td>{money.format(row.extra)}</td>
                      <td>{money.format(row.balance)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <p className="amortization-disclaimer">
            <strong>Disclaimer:</strong> This calculator is provided for general
            informational and planning purposes only. Results are estimates and
            may differ from actual loan terms or lender calculations due to
            differences in interest accrual, day-count conventions, compounding,
            payment timing, fees, rounding, and treatment of deferred or
            odd-period interest. Consult your loan documents or lender for
            actual payment and payoff information.
          </p>
        </div>
      )}
    </section>
  );
}
