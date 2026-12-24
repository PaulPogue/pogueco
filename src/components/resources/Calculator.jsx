import React, { useState } from "react";
import { loan, pricing, savings } from "./calculations.js";
import "./amortization-calculator.css";
import "./calculator.css";

const labels = {
  principal: "Loan amount",
  annualRate: "Annual interest rate",
  numberOfPayments: "Term in months",
  paymentAmount: "Monthly payment",
  interest: "Total interest",
  total: "Total payments",
  final: "Final payment",
  initial: "Initial deposit",
  monthly: "Monthly contribution",
  rate: "Annual interest rate",
  years: "Years",
  frequency: "Compounding frequency",
  balance: "Ending balance",
  contributed: "Total deposits",
  earnings: "Interest earned",
  year: "Year",
  cost: "Cost",
  price: "Selling price",
  profit: "Gross profit",
  margin: "Gross margin",
  markup: "Markup",
};
const periods = {
  1: "Annually",
  2: "Semiannually",
  4: "Quarterly",
  12: "Monthly",
  365: "Daily",
};
const configs = {
  loan: {
    fields: ["principal", "annualRate", "numberOfPayments", "paymentAmount"],
    calculate: loan,
    example: ["25000", "6", "60", ""],
    intro:
      "Select the loan detail you want to calculate and enter the other three values.",
    note: "Estimates assume a fixed rate and equal monthly payments beginning one month after the loan date. Fees and extra payments are excluded.",
  },
  savings: {
    fields: ["initial", "monthly", "rate", "years", "frequency"],
    calculate: savings,
    example: ["5000", "200", "4", "10", "12"],
    intro:
      "Estimate how your savings may grow with regular contributions and compound interest.",
    note: "Contributions are made at the end of each month. Estimates use the monthly equivalent of the selected compounding rate and exclude taxes, fees and withdrawals.",
  },
  "margin-markup": {
    fields: ["cost", "price", "profit", "margin", "markup"],
    calculate: pricing,
    example: ["75", "100", "", "", ""],
    intro:
      "Enter two values, including at least one dollar amount. The calculator determines the remaining values.",
    note: "Gross margin measures profit as a percentage of the selling price. Markup measures profit as a percentage of cost. Use the same unit or quantity for both amounts.",
  },
};
const percentages = ["annualRate", "rate", "markup", "margin"];
const integers = ["numberOfPayments", "year", "years"];
const unit = (k) =>
  percentages.includes(k)
    ? "%"
    : integers.includes(k) || k === "frequency"
      ? ""
      : "$";
const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});
const format = (k, n) =>
  unit(k) === "$"
    ? currency.format(n)
    : unit(k) === "%"
      ? Number(n.toFixed(5)) + "%"
      : k === "frequency"
        ? periods[n]
        : String(n);
const clean = (v) =>
  v
    .trim()
    .replace(/^\$/, "")
    .replace(/%$/, "")
    .replace(/^-?\d{1,3}(,\d{3})+(\.\d+)?$/, (v) => v.replaceAll(",", ""));

function evaluate(config, values) {
  const input = {};
  for (const k of config.fields) {
    if (!values[k].trim()) continue;
    const text = clean(values[k]),
      n = Number(text);
    if (!/^-?(?:\d+\.?\d*|\.\d+)$/.test(text) || !Number.isFinite(n))
      throw Error("Enter a valid number for " + labels[k].toLowerCase() + ".");
    if (
      integers.includes(k) &&
      (!Number.isInteger(n) || n < 1 || n > (k === "years" ? 100 : 1200))
    )
      throw Error(
        "Enter a whole number from 1 to " +
          (k === "years" ? 100 : 1200) +
          " for " +
          labels[k].toLowerCase() +
          ".",
      );
    if (n < 0 && !["profit", "margin", "markup"].includes(k))
      throw Error(labels[k] + " cannot be negative.");
    if (Math.abs(n) > 1e13) throw Error("Please enter a smaller value.");
    input[k] = n;
  }
  const count = Object.keys(input).length;
  if (config.calculate === pricing && count > 2)
    throw Error(
      "Leave only two values filled in. Clear a field to use a different pair.",
    );
  if (
    count <
    (config.calculate === pricing ? 2 : config.calculate === loan ? 3 : 5)
  )
    return null;
  const result = config.calculate(input);
  if (
    Object.entries(result).some(
      ([k, n]) =>
        k !== "rows" &&
        (!Number.isFinite(n) || Math.abs(n) > Number.MAX_SAFE_INTEGER / 100),
    )
  )
    throw Error(
      "The result is outside the supported range. Check your entries.",
    );
  return result;
}

async function download(kind, data, excel) {
  let blob;
  if (excel) {
    const { default: write } = await import("write-excel-file/browser");
    const cells = data.map((row, i) =>
      row.map((v) => ({
        value: v,
        type: typeof v === "number" ? Number : String,
        ...(i === 0
          ? { fontWeight: "bold", color: "#FFFFFF", backgroundColor: "#12346A" }
          : {}),
      })),
    );
    blob = await write([
      {
        sheet: "Results",
        data: cells,
        columns: data[0].map(() => ({ width: 28 })),
      },
    ]).toBlob();
  } else
    blob = new Blob([data.map((r) => r.join(",")).join("\r\n")], {
      type: "text/csv;charset=utf-8",
    });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = kind + (excel ? ".xlsx" : ".csv");
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}

function Growth({ rows }) {
  const last = rows.at(-1),
    max = last.balance || 1;
  const point = (r, k) =>
    [(r.year / last.year) * 600, 180 - (r[k] / max) * 175].join(",");
  const polygon = (k) =>
    "0,180 " + rows.map((r) => point(r, k)).join(" ") + " 600,180";
  return (
    <div className="growth">
      <h2>Projected savings</h2>
      <div className="chart-key">
        <span>Total deposits</span>
        <span>Interest earned</span>
      </div>
      <svg
        viewBox="0 0 600 180"
        preserveAspectRatio="none"
        role="img"
        aria-label={
          "Projected balance after " +
          last.year +
          " years: " +
          currency.format(last.balance) +
          ". Annual figures follow."
        }
      >
        <polygon fill="#76d8e5" points={polygon("balance")} />
        <polygon fill="#194ba9" points={polygon("contributed")} />
      </svg>
      <div className="chart-axis">
        <span>Start</span>
        <span>Year {last.year}</span>
      </div>
      <div className="amortization-table-wrap">
        <table className="amortization-table">
          <caption>Yearly balances</caption>
          <thead>
            <tr>
              {Object.keys(last).map((k) => (
                <th key={k}>{labels[k]}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.year}>
                {Object.entries(r).map(([k, n]) => (
                  <td key={k}>{format(k, n)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function Calculator({ kind, title }) {
  const config = configs[kind],
    isLoan = kind === "loan",
    isSavings = kind === "savings";
  const make = (example = false) =>
    Object.fromEntries(
      config.fields.map((k, i) => [
        k,
        example ? config.example[i] : k === "frequency" ? "12" : "",
      ]),
    );
  const [values, set] = useState(() => make(true)),
    [target, choose] = useState("paymentAmount"),
    [message, notify] = useState("");
  function update(k, v) {
    set({ ...values, [k]: v });
    notify("");
  }
  let result, error;
  try {
    result = evaluate(config, values);
  } catch (e) {
    error = e.message;
  }
  const keys = isLoan
    ? [
        target,
        ...config.fields.filter((k) => k !== target),
        "interest",
        "total",
      ]
    : isSavings
      ? ["balance", "contributed", "earnings"]
      : config.fields;
  const formSelect = (label, value, options, change) => (
    <label className="amortization-field">
      <span>{label}</span>
      <select value={value} onChange={(e) => change(e.target.value)}>
        {Object.entries(options).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </select>
    </label>
  );
  function schedule() {
    try {
      sessionStorage.setItem(
        "pogue-loan",
        JSON.stringify(
          Object.fromEntries(config.fields.map((k) => [k, clean(values[k])])),
        ),
      );
      location.assign("/amortization#loan");
    } catch {
      notify(
        "Unable to transfer entries. Open the amortization calculator and enter the loan details manually.",
      );
    }
  }
  const report = () =>
    isSavings
      ? [
          ["Year", "Total deposits", "Interest earned", "Ending balance"],
          ...result.rows.map((row) =>
            Object.values(row).map((v) => +v.toFixed(2)),
          ),
        ]
      : [
          ["Measure", "Value"],
          ...[...keys, ...(isLoan ? ["final"] : [])].map((k) => [
            labels[k] + (unit(k) ? " (" + unit(k) + ")" : ""),
            +result[k].toFixed(unit(k) === "%" ? 6 : 2),
          ]),
        ];
  return (
    <section className="amortization-tool simple-tool">
      <div className="amortization-tool-header">
        <p className="amortization-tool-eyebrow">Calculator</p>
        <h1>{title}</h1>
        <p>{config.intro}</p>
      </div>
      <form className="amortization-form" onSubmit={(e) => e.preventDefault()}>
        <div className="amortization-core-grid">
          {isLoan &&
            formSelect(
              "Calculate",
              target,
              Object.fromEntries(config.fields.map((k) => [k, labels[k]])),
              (k) => {
                set({
                  ...values,
                  [target]: result
                    ? String(
                        +result[target].toFixed(
                          target === "annualRate" ? 6 : 2,
                        ),
                      )
                    : "",
                  [k]: "",
                });
                choose(k);
                notify("");
              },
            )}
          {config.fields
            .filter((k) => !isLoan || k !== target)
            .map((k) =>
              k === "frequency" ? (
                <React.Fragment key={k}>
                  {formSelect(labels[k], values[k], periods, (v) =>
                    update(k, v),
                  )}
                </React.Fragment>
              ) : (
                <label key={k} className="amortization-field">
                  <span>{labels[k]}</span>
                  <div
                    className={
                      unit(k) === "%"
                        ? "amortization-input-suffix"
                        : "amortization-input-prefix"
                    }
                  >
                    {unit(k) === "$" && <span aria-hidden="true">$</span>}
                    <input
                      name={k}
                      inputMode={integers.includes(k) ? "numeric" : "decimal"}
                      autoComplete="off"
                      value={values[k]}
                      onChange={(e) => update(k, e.target.value)}
                      placeholder={
                        kind === "margin-markup" ? "Optional" : "Enter value"
                      }
                    />
                    {unit(k) === "%" && <span aria-hidden="true">%</span>}
                  </div>
                </label>
              ),
            )}
        </div>
        <div className="amortization-actions">
          <div className="amortization-input-actions">
            {[false, true].map((ex) => (
              <button
                key={String(ex)}
                type="button"
                className="amortization-secondary-button"
                onClick={() => {
                  set(make(ex));
                  choose("paymentAmount");
                  notify("");
                }}
              >
                {ex ? "Load example" : "Reset"}
              </button>
            ))}
          </div>
          {result && (
            <div className="amortization-output-actions">
              {[true, false].map((x) => (
                <button
                  key={String(x)}
                  type="button"
                  className="amortization-secondary-button"
                  onClick={() =>
                    download(kind, report(), x).catch(() =>
                      notify("The export failed. Please try again."),
                    )
                  }
                >
                  {x ? "Export Excel" : "Export CSV"}
                </button>
              ))}
              <button
                className="amortization-primary-button"
                type="button"
                onClick={() => window.print()}
              >
                Print / PDF
              </button>
            </div>
          )}
        </div>
        <p className="amortization-form-note">
          Results update as you type.{" "}
          {kind === "margin-markup"
            ? "Clear an entry to change which two values you provide."
            : "Use Reset to clear the example."}
        </p>
      </form>
      <div aria-live="polite">
        {(error || message) && (
          <p className="amortization-error">{error || message}</p>
        )}
        {result && (
          <div className="amortization-results">
            <div className="amortization-print-header">
              <h1>{title}</h1>
            </div>
            <div className="amortization-summary">
              {keys.map((k) => (
                <div key={k}>
                  <span>{labels[k]}</span>
                  <strong>{format(k, result[k])}</strong>
                </div>
              ))}
            </div>
            {isLoan && (
              <div className="loan-next">
                <p>Final payment: {currency.format(result.final)}</p>
                <button
                  type="button"
                  className="amortization-primary-button"
                  onClick={schedule}
                >
                  View amortization schedule →
                </button>
              </div>
            )}
            {isSavings && (
              <p className="calc-terms">
                {config.fields
                  .map(
                    (k) =>
                      labels[k] + ": " + format(k, Number(clean(values[k]))),
                  )
                  .join(" · ")}
              </p>
            )}
          </div>
        )}
      </div>
      {result && isSavings && <Growth rows={result.rows} />}
      <p className="amortization-disclaimer">{config.note}</p>
    </section>
  );
}
