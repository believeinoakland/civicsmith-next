// A day and a time of day as somebody types them, taken as this device's own clock and zone have them.

const TWELVE = 12;
/** A time of day as people write one ("14:30", "9:10 AM"), as `HH:MM`; `null` where it can't be read as one. */
export function clockTyped(text: string): string | null {
  const read = /^(\d{1,2})[:.](\d{2})\s*(?:([ap])\.?\s*m\.?)?$/i.exec(text.trim());
  if (read === null) return null;
  const [, hours = "", minutes = "", half] = read;
  let hour = Number(hours);
  if (Number(minutes) > 59) return null;
  if (half !== undefined) {
    if (hour < 1 || hour > TWELVE) return null;
    hour = (hour % TWELVE) + (half.toLowerCase() === "p" ? TWELVE : 0);
  }
  return hour > 23 ? null : `${String(hour).padStart(2, "0")}:${minutes}`;
}

/** The instant of a day (`YYYY-MM-DD`) and a time (`HH:MM`) by this device's own clock. */
export const instantOf = (day: string, clock: string): string => new Date(`${day}T${clock}:00`).toISOString();

/** The last instant of a day by this device's clock, or `now` where the day is today and has yet to end. */
export function lastInstantOf(day: string, now: Date): string {
  const [begins, ends] = [new Date(`${day}T00:00:00`), new Date(`${day}T23:59:59.999`)];
  return (begins <= now && now < ends ? now : ends).toISOString();
}

/** Whether an instant is the first or the last of its day by this device's clock, which is how a day given without a time
 *  is recorded (`instantOf`, `lastInstantOf`): it is then said as the day alone. */
// canon:9prx0w — A day-precision fact is never an exact midnight, and a civil date is never a bare instant or accepted on its shape alone
export function isDayAlone(instant: string): boolean {
  const at = new Date(instant);
  const [begins, ends] = [new Date(at).setHours(0, 0, 0, 0), new Date(at).setHours(23, 59, 59, 999)];
  return at.getTime() === begins || at.getTime() === ends;
}

/** The day (`YYYY-MM-DD`) an instant falls on by this device's clock. */
export function dayOf(instant: string): string {
  const at = new Date(instant);
  const two = (part: number): string => String(part).padStart(2, "0");
  return `${String(at.getFullYear()).padStart(4, "0")}-${two(at.getMonth() + 1)}-${two(at.getDate())}`;
}

/** The zone this device's clock is set to. */
export const deviceZone = (): string => new Intl.DateTimeFormat().resolvedOptions().timeZone;
