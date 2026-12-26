// Each line appears on the Contact page and in the footer.
export const regularHours = ["Monday \u2013 Thursday", "8:30 AM \u2013 4:00 PM"];

// Dates are inclusive in Greenville, Kentucky. The first matching range wins.
// Put short holiday exceptions above longer seasonal schedules.
// Each entry has { start: "YYYY-MM-DD", end: "YYYY-MM-DD", hours: ["..."] }.
export const exceptions = [];

export const notices = [
  { start: "2026-12-26", end: "2027-01-01", text: "Closed December\u00a031 and January\u00a01 for the New Year holiday." },
];

const localDay = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit",
});

export function noticeFor(date) {
  const day = localDay.format(date);
  return notices.find(({ start, end }) => start <= day && day <= end)?.text ?? "";
}

export function hoursFor(date, ranges = exceptions) {
  const day = localDay.format(date);
  return ranges.find(({ start, end }) => start <= day && day <= end)?.hours ?? regularHours;
}
