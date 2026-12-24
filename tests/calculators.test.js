import test from "node:test";
import assert from "node:assert/strict";
import {
  loan,
  pricing,
  savings,
} from "../src/components/resources/calculations.js";
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, [a, b].join(" vs "));
test("solve each loan field and handle a smaller final payment", () => {
  const values = {
    principal: 25000,
    annualRate: 6,
    numberOfPayments: 60,
    paymentAmount: 483.3200382357069,
  };
  for (const key of Object.keys(values)) {
    const result = loan({ ...values, [key]: undefined });
    close(result[key], values[key]);
    close(result.interest, 3999.202294141791);
  }
  const zero = loan({ principal: 1000, annualRate: 0, paymentAmount: 300 });
  assert.equal(zero.final, 100);
  assert.equal(zero.numberOfPayments, 4);
  assert.throws(() =>
    loan({ principal: 12000, annualRate: 12, paymentAmount: 100 }),
  );
});
test("savings handles zero interest, annual and monthly compounding", () => {
  const data = {
    initial: 1000,
    monthly: 100,
    rate: 0,
    years: 2,
    frequency: 12,
  };
  close(savings(data).balance, 3400);
  close(savings({ ...data, monthly: 0, frequency: 1, rate: 10 }).balance, 1210);
  close(
    savings({ ...data, rate: 12 }).balance,
    1000 * 1.01 ** 24 + 10000 * (1.01 ** 24 - 1),
  );
});
test("all nine independent pricing pairs, losses and ambiguous inputs", () => {
  const values = { cost: 80, price: 100, profit: 20, margin: 20, markup: 25 };
  const keys = Object.keys(values);
  for (const [i, a] of keys.entries())
    for (const b of keys.slice(i + 1)) {
      if (a === "margin") continue;
      const result = pricing({ [a]: values[a], [b]: values[b] });
      for (const k of keys) close(result[k], values[k]);
    }
  assert.throws(() => pricing({ margin: 20, markup: 25 }));
  assert.throws(() => pricing({ cost: 10, margin: 100 }));
  close(pricing({ cost: 100, price: 80 }).margin, -25);
});
