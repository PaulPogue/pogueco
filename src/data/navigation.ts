export const account =
  "https://www.irs.gov/payments/online-account-for-individuals";
export const bank = "https://www.irs.gov/payments/direct-pay-with-bank-account";
export const cards =
  "https://www.irs.gov/payments/pay-your-taxes-by-debit-or-credit-card";
export const services = [
  [
    "Accounting",
    "Bookkeeping, reconciliations and financial statements.",
    "Accounting",
    "accounting",
  ],
  [
    "Tax",
    "Individual and business returns, tax planning and IRS notices.",
    "Tax",
    "tax",
  ],
  [
    "Payroll",
    "Payroll processing, tax filings and new employer setup.",
    "payroll",
    "payroll",
  ],
] as const;
export const menus = [
  {
    name: "Services",
    items: services.map(([name, desc, path]) => [
      name,
      "/services/" + path,
      desc,
    ]),
  },
  {
    name: "Tax Center",
    items: [
      ["IRS sign-in help and video", "/resources/payments#account"],
      ["2026 federal tax facts", "/resources/current-tax-facts"],
      ["What’s new in 2026?", "/resources/tax-updates#year-2026"],
      ["What’s new in 2027?", "/resources/tax-updates#year-2027"],
      ["Do I need to file?", "/resources/do-i-have-to-file"],
      ["Should I itemize?", "/resources/itemized-deductions"],
      [
        "IRS withholding estimator",
        "https://www.irs.gov/individuals/tax-withholding-estimator",
      ],
      ["Amortization calculator", "/resources/amortization"],
    ],
  },
  {
    name: "Payments & Refunds",
    items: [
      [
        "IRS Individual Online Account",
        account,
        "Sign in or create an account",
      ],
      [
        "Compare electronic payments",
        "/resources/payments",
        "Bank transfers, cards and digital wallets",
      ],
      [
        "Pay federal taxes",
        "https://www.irs.gov/payments",
        "Internal Revenue Service",
      ],
      [
        "Pay Kentucky taxes",
        "https://epayment.ky.gov/epay",
        "Kentucky Department of Revenue",
      ],
      [
        "Check federal refund",
        "https://www.irs.gov/refunds",
        "Internal Revenue Service",
      ],
      [
        "Check Kentucky refund",
        "https://refund.ky.gov/",
        "Kentucky Department of Revenue",
      ],
      [
        "Other states",
        "/resources/state-links",
        "Find payment and refund links",
      ],
    ],
  },
];
