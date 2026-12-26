// What the tests share: the jurisdictions every service is tested against, the first profile's and the test
// profile's, combined through `found/jurisdictions`'s contract on the profiles' own facts. The one fact added is a
// historical closure-list year the first profile does not hold, which a worked example counts through; a year the
// profile holds is never replaced. Every contract item is called as typed; its answer, and a fixture jurisdiction a
// test reshapes, are read loosely.
import { combine } from "@civicsmith/found-jurisdictions";
import * as ct from "../contract.ts";

const h = (date: string, name: string) => ({ date, name });

// Cal. Code Civ. Proc. § 135 judicial holidays, 2024, as the Superior Court's calendar lists them.
const historical = [
  {
    year: 2024,
    list: "judicial",
    days: [
      h("2024-01-01", "New Year's Day"),
      h("2024-01-15", "Martin Luther King Jr. Day"),
      h("2024-02-12", "Lincoln Day"),
      h("2024-02-19", "Washington Day"),
      h("2024-04-01", "Cesar Chavez Day (observed)"),
      h("2024-05-27", "Memorial Day"),
      h("2024-06-19", "Juneteenth"),
      h("2024-07-04", "Independence Day"),
      h("2024-09-02", "Labor Day"),
      h("2024-09-09", "Admission Day"),
      h("2024-09-27", "Native American Day"),
      h("2024-11-11", "Veterans Day"),
      h("2024-11-28", "Thanksgiving Day"),
      h("2024-11-29", "Day after Thanksgiving"),
      h("2024-12-25", "Christmas Day"),
    ],
    citation: "Code Civ. Proc. § 135 (2024)",
    status: "researched",
    basis: "2026-10-05",
  },
];

/** A fresh jurisdiction of the given profiles, as the caller's own copy, with any extra holiday years added. */
export function jurisdictionOf(ids: string[], extra: any[] = []): any {
  const r: any = combine(ids as any);
  if (!r.ok) throw new Error(`combine failed: ${JSON.stringify(r.errors)}`);
  for (const x of extra)
    if (!r.view.holidays.some((y: any) => y.list === x.list && y.year === x.year)) r.view.holidays.push(x);
  return { view: r.view, conflicts: [...r.conflicts] };
}

export const first = (): any => jurisdictionOf(["oakland-alameda"], historical);
/** The first profile's jurisdiction without the courts' closures of 2027, so that a count into that year is uncovered. */
export const firstUncovered2027 = (): any => {
  const j = first();
  j.view.holidays = j.view.holidays.filter((h: any) => !(h.list === "judicial" && h.year === 2027));
  return j;
};
export const port = (): any => jurisdictionOf(["test-port-ellery"]);
export const none = (): any => jurisdictionOf([]);

export const ruleOf = (j: any, name: string): any => {
  const r = j.view.deadlines.find((d: any) => d.rule === name);
  if (!r) throw new Error(`no rule ${name} in ${j.view.id}`);
  return r;
};

export const day = (value: string, zone: string): ct.DateTime => ({ value, precision: "day", zone });
export const minute = (value: string, zone: string): ct.DateTime => ({ value, precision: "minute", zone });
export const edtf = (value: string, zone: string): ct.DateTime => ({ value, precision: "edtf", zone });

export const LA = "America/Los_Angeles";
export const HFX = "America/Halifax";

// Each item is called with the contract's own parameter types, so the compiler checks every call; only its answer is
// read loosely, so a test can reach into an answer without narrowing it first.
type Loose = any;
const loose =
  <A extends unknown[]>(f: (...a: A) => unknown) =>
  (...a: A): Loose =>
    f(...a);

export const localDay = loose(ct.localDay);
export const localClock = loose(ct.localClock);
export const bounds = loose(ct.bounds);
export const parseEdtf = loose(ct.parseEdtf);
export const compare = loose(ct.compare);
export const dayRange = loose(ct.dayRange);
export const joinLocal = loose(ct.joinLocal);
export const validAt = loose(ct.validAt);
export const evaluateRule = loose(ct.evaluateRule);
export const due = loose(ct.due);
export const overdueOn = loose(ct.overdueOn);
export const span = loose(ct.span);
export const expandRecurrence = loose(ct.expandRecurrence);
export const fiscalPeriod = loose(ct.fiscalPeriod);
export const civilPeriod = loose(ct.civilPeriod);
export const namedPeriod = loose(ct.namedPeriod);
export const comparePeriods = loose(ct.comparePeriods);
export const isCalendarDate = ct.isCalendarDate;

/** A rule of the jurisdiction counted from an anchor, for an office of the City unless another level is given. */
export const ev = (
  j: ct.Jurisdiction,
  name: string,
  anchor: ct.RuleQuery["anchor"],
  extra: Partial<ct.RuleQuery> = {},
): Loose => ct.evaluateRule({ rule: ruleOf(j, name), anchor, jurisdiction: j, level: "city", ...extra });

/** The due date's value, failing the test where there is none. */
export function val(r: any): string {
  if (!r?.due?.value) throw new Error(`no due: ${JSON.stringify(r)}`);
  return r.due.value;
}
