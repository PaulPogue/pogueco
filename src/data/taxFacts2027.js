const simpleLimit = 19100;

export const taxFacts2027 = {
  year: 2027,
  updated: "December 31, 2026",
  sources: {
    inflationAdjustments: {
      url: "https://www.irs.gov/pub/irs-drop/rp-26-35.pdf",
    },
    capitalGains: {
      url: "https://www.irs.gov/pub/irs-drop/rp-26-35.pdf",
    },
    estateGift: {
      url: "https://www.irs.gov/pub/irs-drop/rp-26-35.pdf",
    },
    retirement: {
      url: "https://www.irs.gov/pub/irs-drop/n-26-66.pdf",
    },
    hsa: {
      url: "https://www.irs.gov/pub/irs-drop/rp-26-24.pdf",
    },
    socialSecurity: {
      label: "SSA — contribution and benefit base",
      url: "https://www.ssa.gov/oact/cola/cbb.html",
    },
    niit: {
      label: "IRS — Net Investment Income Tax",
      url: "https://www.irs.gov/taxtopics/tc559",
    },
    mileage: {
      label: "IRS — standard mileage rates",
      url: "https://www.irs.gov/pub/irs-drop/n-27-02.pdf",
    },
  },
  standardDeduction: [
    {
      label: "Single",
      amount: 16600,
    },
    {
      label: "Married filing separately",
      amount: 16600,
    },
    {
      label: "Married filing jointly / surviving spouse",
      amount: 33200,
    },
    {
      label: "Head of household",
      amount: 24925,
    },
  ],
  ordinaryRates: {
    single: [
      {
        rate: 10,
        over: 0,
        through: 12800,
      },
      {
        rate: 12,
        over: 12800,
        through: 52025,
      },
      {
        rate: 22,
        over: 52025,
        through: 109125,
      },
      {
        rate: 24,
        over: 109125,
        through: 208325,
      },
      {
        rate: 32,
        over: 208325,
        through: 264550,
      },
      {
        rate: 35,
        over: 264550,
        through: 661375,
      },
      {
        rate: 37,
        over: 661375,
        through: null,
      },
    ],
    marriedJoint: [
      {
        rate: 10,
        over: 0,
        through: 25600,
      },
      {
        rate: 12,
        over: 25600,
        through: 104050,
      },
      {
        rate: 22,
        over: 104050,
        through: 218250,
      },
      {
        rate: 24,
        over: 218250,
        through: 416650,
      },
      {
        rate: 32,
        over: 416650,
        through: 529100,
      },
      {
        rate: 35,
        over: 529100,
        through: 793650,
      },
      {
        rate: 37,
        over: 793650,
        through: null,
      },
    ],
  },
  capitalGains: [
    {
      filingStatus: "Single",
      zeroRateMax: 51050,
      fifteenRateMax: 563200,
    },
    {
      filingStatus: "Married filing jointly / surviving spouse",
      zeroRateMax: 102100,
      fifteenRateMax: 633600,
    },
    {
      filingStatus: "Head of household",
      zeroRateMax: 68350,
      fifteenRateMax: 598400,
    },
    {
      filingStatus: "Married filing separately",
      zeroRateMax: 51050,
      fifteenRateMax: 316800,
    },
  ],
  niit: {
    rate: 3.8,
    thresholds: [
      {
        label: "Single / Head of household",
        amount: 200000,
      },
      {
        label: "Married filing jointly / surviving spouse",
        amount: 250000,
      },
      {
        label: "Married filing separately",
        amount: 125000,
      },
    ],
    description:
      "NIIT is generally 3.8% of the lesser of net investment income or MAGI above the applicable statutory threshold. The thresholds are not indexed for inflation.",
    incomeExamples:
      "Net investment income can include interest, dividends, capital gains, rental and royalty income, and nonqualified annuity income. Wages and most self-employment income are generally excluded.",
  },
  simpleLimit,
  retirement: [
    {
      label: "401(k), 403(b), governmental 457 deferral",
      amount: 25500,
    },
    {
      label: "Regular catch-up — age 50+",
      amount: 8500,
    },
    {
      label: "Higher catch-up instead of regular — ages 60–63",
      amount: 11750,
    },
    {
      label: "Defined contribution plan limit",
      amount: 75000,
    },
    {
      label: "IRA contribution limit",
      amount: 7500,
    },
    {
      label: "IRA catch-up — age 50+",
      amount: 1100,
    },
    { label: "SIMPLE employee contribution — general limit", amount: 17500 },
    { label: "SIMPLE employee contribution — qualifying plans", amount: simpleLimit },
    { label: "SIMPLE regular catch-up — age 50+", amount: 4000 },
    { label: "SIMPLE regular catch-up — qualifying plans, age 50+", amount: 3850 },
    { label: "SIMPLE catch-up instead of regular — ages 60–63", amount: 5250 },
    {
      label: "SEP maximum contribution",
      amount: 75000,
    },
    {
      label: "Annual compensation limit",
      amount: 375000,
    },
  ],
  payroll: [
    {
      label: "Social Security taxable wage base",
      amount: 192300,
    },
    {
      label: "Employee Social Security rate",
      percent: 6.2,
    },
    {
      label: "Employer Social Security rate",
      percent: 6.2,
    },
    {
      label: "Self-employment Social Security rate",
      percent: 12.4,
    },
    {
      label: "Employee Medicare rate",
      percent: 1.45,
    },
    {
      label: "Employer Medicare rate",
      percent: 1.45,
    },
    {
      label: "Self-employment Medicare rate",
      percent: 2.9,
    },
    {
      label: "Medicare taxable wage base",
      text: "No limit",
    },
    {
      label: "Additional Medicare Tax",
      percent: 0.9,
    },
    {
      label: "Additional Medicare threshold — Single / HOH / QSS",
      amount: 200000,
    },
    {
      label: "Additional Medicare threshold — Married filing jointly",
      amount: 250000,
    },
    {
      label: "Additional Medicare threshold — Married filing separately",
      amount: 125000,
    },
  ],
  hsa: [
    {
      label: "HSA contribution — self-only",
      amount: 4500,
    },
    {
      label: "HSA contribution — family",
      amount: 9000,
    },
    {
      label: "HDHP minimum deductible — self-only",
      amount: 1750,
    },
    {
      label: "HDHP minimum deductible — family",
      amount: 3500,
    },
    {
      label: "HDHP out-of-pocket maximum — self-only",
      amount: 8700,
    },
    {
      label: "HDHP out-of-pocket maximum — family",
      amount: 17400,
    },
  ],
  mileage: [
    { label: "Business", periods: [{ period: "2027", cents: 76.5 }] },
    {
      label: "Medical / qualifying moving",
      periods: [{ period: "2027", cents: 22.5 }],
    },
    {
      label: "Charitable",
      periods: [
        {
          period: "All year",
          cents: 14,
        },
      ],
    },
  ],
  mileageNote:
    "These rates apply beginning January 1, 2027. The moving rate applies only to qualifying members of the Armed Forces and the intelligence community.",
  estateGift: [
    {
      label: "Estate / lifetime basic exclusion",
      amount: 15480000,
    },
    {
      label: "Annual gift tax exclusion — per donee",
      amount: 20000,
    },
  ],
  other: [
    {
      label: "Alternative minimum tax exemption — unmarried",
      amount: 93000,
    },
    {
      label: "AMT exemption — married filing jointly",
      amount: 144700,
    },
    {
      label: "Foreign earned income exclusion",
      amount: 137300,
    },
    {
      label: "Health FSA salary reduction limit",
      amount: 3500,
    },
    {
      label: "Health FSA maximum carryover",
      amount: 700,
    },
    {
      label: "Qualified transportation / parking monthly limit",
      amount: 350,
    },
    {
      label: "Maximum child tax credit per qualifying child",
      amount: 2300,
    },
  ],
};
