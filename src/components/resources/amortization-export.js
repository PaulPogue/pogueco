const headings = [
  "No.",
  "Date",
  "Payment",
  "Interest",
  "Principal",
  "Extra",
  "Balance",
];
const amounts = (row) => [
  row.payment,
  row.interest,
  row.principal,
  row.extra,
  row.balance,
];
const localDay = (date) =>
  Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
const filename = "amortization-schedule";

export function csvText(rows) {
  // Only fixed headings, ISO dates and numeric values are emitted.
  return (
    [
      headings,
      ...rows.map((row) => [
        row.number,
        new Date(localDay(row.date)).toISOString().slice(0, 10),
        ...amounts(row).map((value) => value.toFixed(2)),
      ]),
    ]
      .map((row) => row.join(","))
      .join("\r\n") + "\r\n"
  );
}

function download(blob, extension) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename + extension;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}

export function exportCsv(schedule) {
  download(
    new Blob([csvText(schedule.paymentRows)], {
      type: "text/csv;charset=utf-8",
    }),
    ".csv",
  );
}

const header = (value) => ({
  value,
  type: String,
  fontWeight: "bold",
  textColor: "#FFFFFF",
  backgroundColor: "#112A57",
});
const dollars = (value) => ({ value, type: Number, format: '"$"#,##0.00' });

export function workbook(schedule, solved) {
  return [
    {
      sheet: "Payments",
      stickyRowsCount: 1,
      columns: [9, 16, 18, 18, 18, 16, 19].map((width) => ({ width })),
      data: [
        headings.map(header),
        ...schedule.paymentRows.map((row) => [
          { value: row.number, type: Number },
          {
            value: new Date(localDay(row.date)),
            type: Date,
            format: "yyyy-mm-dd",
          },
          ...amounts(row).map(dollars),
        ]),
      ],
    },
    {
      sheet: "Summary",
      columns: [{ width: 37 }, { width: 21 }],
      data: [
        [header("Loan summary"), header("Value")],
        ["Original principal", dollars(solved.principal)],
        [
          "Annual interest rate",
          { value: solved.annualRate / 100, type: Number, format: "0.000%" },
        ],
        ["First period adjustment (days)", solved.timing.oddDays],
        [
          "First period interest adjustment",
          dollars(schedule.capitalizedInterest),
        ],
        ["Opening balance", dollars(schedule.amortizingBalance)],
        ["Scheduled interest", dollars(schedule.scheduledInterest)],
        ["Total interest incl. adjustment", dollars(schedule.totalInterest)],
        ["Total paid", dollars(schedule.totalPaid)],
      ],
    },
  ];
}

export async function exportExcel(schedule, solved) {
  const { default: writeExcelFile } = await import("write-excel-file/browser");
  download(await writeExcelFile(workbook(schedule, solved)).toBlob(), ".xlsx");
}
