export function parseUtcDateParam(value?: string) {
  if (value) {
    return new Date(`${value}T00:00:00.000Z`);
  }

  return startOfUtcDay(new Date());
}

export function startOfUtcDay(date: Date) {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
}

export function startOfUtcWeek(date: Date) {
  const start = new Date(date);

  start.setUTCHours(0, 0, 0, 0);
  start.setUTCDate(start.getUTCDate() - start.getUTCDay());

  return start;
}

export function addUtcDays(date: Date, days: number) {
  const next = new Date(date);

  next.setUTCDate(next.getUTCDate() + days);

  return next;
}

export function formatUtcDateParam(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function formatUtcMonthDay(date: Date) {
  return date.toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
  });
}
