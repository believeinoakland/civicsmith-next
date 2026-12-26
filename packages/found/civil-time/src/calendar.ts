// Which days are closed, from the jurisdiction alone: the weekend, the closure lists and their offices, and each
// entry's status on this copy through the caller's reader. A missing fact is never read as an open day, a closed day
// or a zero: it makes the answer that needs it undetermined, with why.

import type { JsonValue } from "@civicsmith/found-jurisdictions";
import type {
  CalendarEntryRead,
  CalendarFact,
  CalendarRead,
  FactOf,
  Jurisdiction,
  Note,
  Office,
  ReasonCode,
  Skipped,
  Undetermined,
  Weekday,
} from "../contract.ts";
import { arr, isObj, note, type Obj, reason, str, undetermined } from "./answers.ts";
import { civil, dayText, parseDay, weekdayOf } from "./days.ts";

export type Closed = { readonly closed: true; readonly skip: (day: number) => Skipped } | { readonly closed: false };

/** The conflicts about one fact: its section, or a path within it. */
export function conflictsAbout(j: Jurisdiction, key: string): string[] {
  return j.conflicts
    .map((c) => c.at)
    .filter((at) => at === key || at.startsWith(`${key}.`) || at.startsWith(`${key}[`));
}

type Subject = "weekend" | "weekend_counting" | "week_start" | "computation" | "closure_list";

/** Why a fact the count needs is missing: withheld as a conflict, or not held. */
export function missing(
  j: Jurisdiction,
  key: string,
  subject: Subject,
  fills: Record<string, string> = {},
): Undetermined<"fact_withheld" | "fact_absent"> {
  const c = conflictsAbout(j, key);
  if (c.length) return undetermined("fact_withheld", reason(`${subject}_withheld`, { ...fills, at: c.join(", ") }));
  return undetermined("fact_absent", reason(`${subject}_absent`, fills));
}

const officeName = (o: unknown): string =>
  o === null || o === undefined ? "" : typeof o === "string" ? o : isObj(o) && o.venue ? String(o.venue) : String(o);

function namesOffice(entry: Obj, office: Office | null): boolean {
  if (!Array.isArray(entry.offices)) return true;
  if (office === null) return false;
  return entry.offices.some((o: unknown) =>
    typeof o === "string" ? o === office : isObj(o) && typeof office === "object" && o.venue === office.venue,
  );
}

// The days of a member's correction that governs on this copy, else null. A correction governs until a later act,
// and a later confirmation confirms it, so it is counted on whenever the reader says the governing value is a
// correction, whatever the status reads now, as well as while the status reads `corrected`.
function governingCorrection(f: CalendarFact | null): readonly unknown[] | null {
  if (!f || (f.status !== "corrected" && f.corrected !== true)) return null;
  if (Array.isArray(f.value)) return f.value;
  if (isObj(f.value) && Array.isArray(f.value.days)) return f.value.days;
  return null;
}

type Year = { readonly days: Map<number, string | null> } | Undetermined;

export interface Calendar {
  /** Whether local day `n` is closed, with the skip it makes, or undetermined. */
  closedOn(n: number): Closed | Undetermined;
  /** Each entry read once, with what the reader said of it. */
  readonly read: CalendarEntryRead[];
  readonly list: string | null;
  readonly office: Office | null;
  readonly readable: boolean;
}

/** The calendar's weekends alone, for a count whose closed days aren't known: no day but one of them is surely closed. */
export const weekendsOf = (j: Jurisdiction, office: Office | null, factOf: FactOf | null): Calendar => {
  const none: Year = { days: new Map() };
  return calendar(j, null, office, factOf, none);
};

/** A calendar whose days are closed too where the office's own list says so. Where that list doesn't tell of a day, the
 *  calendar alone is gone by: what the office itself closes may only make a day later. */
export const closedAlso = (cal: Calendar, own: Calendar): Calendar => ({
  ...cal,
  closedOn: (n) => {
    const closed = cal.closedOn(n);
    if ("undetermined" in closed || closed.closed) return closed;
    const its = own.closedOn(n);
    return "undetermined" in its ? closed : its;
  },
});

/** A calendar: `list` names the closure list a rule counts on; null takes the office calendar (entries with no list). */
// canon:swbmf2 — A computed deadline states the calendar's confirmation, or says "undetermined" with why
// canon:n7366c — For each local fact the system answers its status and the value that governs on this copy
export function calendar(
  j: Jurisdiction,
  list: string | null,
  office: Office | null,
  factOf: FactOf | null,
  given?: Year,
): Calendar {
  const holidays = arr(j.view.holidays).filter(isObj);
  const selected = holidays.filter(
    (h) => (list ? h.list === list : h.list === undefined || h.list === null) && namesOffice(h, office),
  );
  const weekend = isObj(j.view.weekend) && Array.isArray(j.view.weekend.days) ? new Set(j.view.weekend.days) : null;
  const read: CalendarEntryRead[] = [];
  const years = new Map<number, Year>();
  const listHeld = !list || holidays.some((h) => h.list === list);
  const kind = list ? "list" : "office";
  const who = officeName(office);

  function readYear(y: number): Year {
    if (!listHeld) return missing(j, "holidays", "closure_list", { list: list ?? "" });
    const entries = selected.filter((h) => Number(h.year) === y);
    const fills = { ...(list ? { list } : {}), year: String(y) };
    if (!entries.length) {
      const c = conflictsAbout(j, "holidays").filter((at) => at.includes(String(y)));
      if (c.length) return undetermined("fact_withheld", reason(`${kind}_year_withheld`, fills));
      const code: ReasonCode = `uncovered_${kind}${who ? "_office" : ""}`;
      return undetermined("calendar_uncovered", reason(code, { ...fills, ...(who ? { office: who } : {}) }));
    }
    const days = new Map<number, string | null>();
    for (const h of entries) {
      const f = factOf ? (factOf(h as JsonValue) ?? { status: "absent" }) : null;
      const governs = governingCorrection(f);
      const offices = Array.isArray(h.offices) ? (h.offices as CalendarEntryRead["offices"]) : null;
      read.push({
        year: y,
        list: str(h.list),
        offices,
        basis: (h.basis ?? null) as CalendarEntryRead["basis"],
        status: f ? f.status : "not_read",
        ...(f?.why ? { why: f.why } : {}),
        ...(f?.status === "corrected" ? { correctedBy: f.by ?? null, correctedAt: f.at ?? null } : {}),
        ...(governs ? { governs: "correction" as const } : {}),
      });
      if (f && (f.status === "disputed" || f.status === "absent")) {
        const at = { ...fills, offices: (offices ?? []).map(officeName).join(", ") };
        if (f.status === "disputed") return undetermined("fact_disputed", reason(`${kind}_disputed`, at));
        if (f.why) return undetermined("fact_absent", reason(`${kind}_cannot_read_why`, { ...at, why: f.why }));
        return undetermined("fact_absent", reason(`${kind}_cannot_read`, at));
      }
      for (const d of governs ?? arr(h.days)) {
        const n = isObj(d) ? parseDay(d.date) : null;
        if (n !== null && isObj(d)) days.set(n, str(d.name));
      }
    }
    return { days };
  }

  function year(y: number): Year {
    let out = years.get(y);
    if (!out) {
      out = readYear(y);
      years.set(y, out);
    }
    return out;
  }

  function closedOn(n: number): Closed | Undetermined {
    if (!weekend) return missing(j, "weekend", "weekend");
    const wd: Weekday = weekdayOf(n);
    if (weekend.has(wd)) return { closed: true, skip: (day) => ({ day: dayText(day), why: "weekend", weekday: wd }) };
    const y = given ?? year(civil(n).y);
    if ("undetermined" in y) return y;
    if (y.days.has(n)) {
      const name = y.days.get(n) ?? null;
      return { closed: true, skip: (day) => ({ day: dayText(day), why: "closure", name, list }) };
    }
    return { closed: false };
  }

  return { closedOn, read, list, office, readable: factOf !== null };
}

/** What the trace says of the calendar's entries. */
export function calendarStated(cal: Calendar): CalendarRead {
  const notes: Note[] = [];
  for (const r of cal.read) {
    const at = { year: String(r.year), list: r.list ?? "" };
    if (r.status === "unconfirmed")
      notes.push(note("calendar_unconfirmed", { ...at, basis: typeof r.basis === "string" ? r.basis : "" }));
    if (r.governs === "correction" && r.status !== "corrected")
      notes.push(note("correction_governs", { ...at, status: r.status }));
    if (r.status === "corrected")
      notes.push(note("calendar_corrected", { ...at, by: r.correctedBy ?? "", at: r.correctedAt ?? "" }));
  }
  return {
    list: cal.list,
    office: cal.office,
    entries: cal.read,
    status: cal.readable ? (cal.read.length ? "read" : "none_read") : "not_read",
    notes,
  };
}
