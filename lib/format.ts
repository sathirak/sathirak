const fullDateFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

const shortDateFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  timeZone: "UTC",
});

export function formatDate(date: string): string {
  return fullDateFormatter.format(new Date(`${date}T00:00:00Z`));
}

export function formatMonthYear(date: string): string {
  return shortDateFormatter.format(new Date(`${date}T00:00:00Z`));
}
