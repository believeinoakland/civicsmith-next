// Days as people count them, from one midnight of a zone to the next.

const DAY = 24 * 60 * 60 * 1_000;

/** How many days of `zone` lie between the day of an instant and that of `now`: 0 on the same day, 1 for yesterday, however
 *  few the hours; `NaN` where the first is no instant. */
export function daysBetween(at: string, now: number, zone: string): number {
  const begins = (instant: number): number => {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      year: "numeric",
      month: "numeric",
      day: "numeric",
    })
      .formatToParts(instant)
      .map(({ type, value }) => [type, Number(value)]);
    const { year, month, day } = Object.fromEntries(parts);
    return Date.UTC(year, month - 1, day);
  };
  const came = new Date(at).getTime();
  return Number.isNaN(came) ? came : (begins(now) - begins(came)) / DAY;
}
