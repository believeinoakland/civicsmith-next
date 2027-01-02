// The page of a prohibition: nothing falls due of it and nothing met it, a calculation held against it is shown, and no
// outcome is told. And why a rule can't be told to be in force that goes by an event lost to the member. Drawn from given
// readings.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { Norm } from "@civicsmith/substrate-norms";
import type { Match, Occurrence, OccurrenceKey } from "@civicsmith/substrate-obligations";
import type { EventId } from "@civicsmith/substrate-time";
import { keysIn, type Reading } from "@civicsmith/ui-shell";
import { dueDate } from "../src/due-date.ts";
import { metBy } from "../src/due-met.ts";
import { dueDateOf, type Names } from "../src/parts.ts";
import { whyInForce } from "../src/standard.ts";
import { shown } from "./shown.ts";

const day = (value: string) => ({ value, precision: "day", zone: "America/Los_Angeles" }) as const;
const FIGURE: Occurrence["evidence"][number] = {
  ...{ source: "analysis", calculation: "CALC-1" as Occurrence["evidence"][number]["calculation"] },
  ...{ when: day("2026-02-20"), grade: { scale: "capture", letter: "B" }, current: true, meets: true },
};
const UNTOLD = { state: "undetermined", reason: "kept_untold", met: null } as const;

// canon:5wvpvb — "Overdue" raises a question, shown as "Noticed" with its derivation, and never asserts a violation
test("each calculation held against a prohibition is shown alike, whatever came of it, and nothing is called what met it", () => {
  const match: Match = {
    ...{ occurrence: "OCC-1" as OccurrenceKey, version: 1, event: "EVT-1" as EventId, exception: null, payment: null },
    ...{ reason: "The minutes say so.", by: "ana" as Match["by"], at: "2026-02-10T16:00:00Z" as Match["at"] },
  };
  const keysOf = (match: Match | null, evidence: Occurrence["evidence"]) =>
    keysIn(metBy({ ...UNTOLD, match, evidence }) ?? assert.fail("nothing"))
      .filter((key) => /matched-to|met-by$|worked-out/.test(key))
      .sort();
  const [to, out, held] = [
    "screen.due-date.matched-to",
    "screen.due-date.worked-out",
    "screen.due-date.worked-out-held",
  ];
  for (const meets of [true, false]) assert.deepEqual(keysOf(null, [{ ...FIGURE, meets }]), [out, held]);
  assert.deepEqual(keysOf(match, [FIGURE]), [to, out, held]);
  assert.deepEqual(keysOf({ ...match, event: null, exception: 0 }, []), [to]);
  assert.equal(metBy({ ...UNTOLD, match: null, evidence: [{ ...FIGURE, current: false }] }), null);
});

const yes = <T>(value: T): Reading<T> => ({ is: "read", value });
const NAMES: Names = {
  entity: () => ({ label: "Town Clerk", kind: "office" }),
  document: () => "unseen",
  event: () => "unseen",
};
const NONE = { occurrences: [], undated: [], outside: [], notOwed: [], unread: [], removed: [] };
const time = (on: string, some: object) => ({
  ...{ key: `OCC-${on}`, triggerRemoved: [], matchRemoved: [], ...UNTOLD, match: null, evidence: [], ...some },
  trigger: { kind: "recurrence", ref: on, when: day(on), label: null },
  due: { due: day(on), basisKind: "rule", lawSet: true, statedBy: "law", trace: {} },
  derivation: { sourceInForce: { source: "practice", heldAs: "practice" }, level: "meaning" },
});
/** The page of an obligation with one time that is past and fourteen to come, or of its past one alone. */
function page(modality: string, some: object, within: string | null) {
  const given = {
    ...{ id: "DUT-1", passagesRemoved: [], withdrawn: null, versions: [{ version: 1 }] },
    fields: {
      ...{ modality, obligor: "ENT-2", performance: { act: "Take no gift" }, matter: null, reported: [] },
      source: { kind: "practice", statement: "No gifts are taken.", cites: [] },
      trigger: { kind: "recurrence", rrule: "FREQ=DAILY", start: "2026-03-01", zone: "America/Los_Angeles" },
      due: { basis: "rule", statedBy: "law", norm: null, date: null },
    },
    adoption: { by: "ana", at: "2026-10-05T10:00:00.000Z", clause: "paragraph 4", inText: true },
  };
  const ahead = Array.from({ length: 14 }, (_, nth) => time(`2027-01-${10 + nth}`, some));
  const draw = (view: Parameters<typeof dueDate.draw>[0]) =>
    dueDate.draw({ ...view, address: { ...view.address, within } });
  return shown({ memory: dueDate.memory, draw }, "DUT-1", {
    facts: yes({ items: [], next: null, removed: [], read: { sources: 1, refused: [] } }),
    duty: yes({ given, names: NAMES }),
    beside: yes({ given, more: { ahead: yes({ ahead: { ...NONE, occurrences: ahead } }) } }),
    occurrences: yes({ ...NONE, occurrences: [time("2026-03-01", some)] }),
  }).text;
}
const has = (text: string, key: string): boolean => text.includes(`"${key}"`);

// canon:8ghvb1 — Undetermined is a first-class answer
test("the page of a prohibition calls no day of it due, and lists twelve of those to come as a duty's page does", () => {
  const listed = (text: string) =>
    [1, ...Array.from({ length: 14 }, (_, nth) => 10 + nth)].filter((on) =>
      has(text, dueDateOf("DUT-1", on === 1 ? "OCC-2026-03-01" : `OCC-2027-01-${on}`)),
    ).length;
  const pending = { state: "pending", reason: null };
  const ways = [page("prohibition", {}, null), page("duty", pending, null)] as const;
  assert.deepEqual(ways.map(listed), [13, 12]);
  assert.deepEqual(
    ways.map((text) => ["screen.due-date.its-days", "screen.due-date.falls"].map((key) => has(text, key))),
    [
      [true, false],
      [false, true],
    ],
  );
  const dues = ["screen.due-date.its-day", "screen.due-date.due", "screen.due-date.falls-due"];
  const alone = [page("prohibition", {}, "OCC-2026-03-01"), page("duty", pending, "OCC-2026-03-01")];
  assert.deepEqual(
    alone.map((text) => dues.map((key) => has(text, key))),
    [
      [true, false, false],
      [false, true, true],
    ],
  );
});

// canon:5wvpvb — "Overdue" raises a question, shown as "Noticed" with its derivation, and never asserts a violation
test("beside a calculation held against it the page doesn't say that nothing shows whether it was kept", () => {
  const keys = [codeWord("obligations", "kept_untold"), "screen.due-date.kept-untold-held"];
  const said = (evidence: Occurrence["evidence"]) =>
    keys.map((key) => has(page("prohibition", { evidence }, "OCC-2026-03-01"), key));
  assert.deepEqual(said([]), [true, false]);
  assert.deepEqual(said([{ ...FIGURE, meets: null }]), [true, false]);
  for (const meets of [true, false]) assert.deepEqual(said([{ ...FIGURE, meets }]), [false, true]);
});

// canon:z17m3g — "In force on this date?" has four answers, each with its reason
test("a rule that goes by an event lost to the member is unsettled by that event's day, with no advice on other versions", () => {
  const [id, other] = ["NRM-1", "NRM-2"] as unknown as readonly [Norm["id"], Norm["id"]];
  const start = { stated: false, removed: [] } as const;
  const keysOf = (isLost: boolean, ...noVersionDecides: readonly Norm["id"][]) => {
    const given = { answer: "undetermined", reason: { noVersionDecides }, version: null } as const;
    const end = isLost ? ({ ...start, withdrawn: true } as const) : start;
    const view = { memory: { path: "" }, readings: {} } as unknown as Parameters<typeof whyInForce>[2];
    const keys = keysIn(whyInForce({ given, more: {} }, [], view, { id, period: { start, end } }));
    return ["screen.standard.event-undated", "screen.standard.no-version"].map((key) =>
      keys.some((one) => one === key),
    );
  };
  assert.deepEqual(keysOf(true, id), [true, false]);
  assert.deepEqual(
    [keysOf(false, id), keysOf(true, id, other)],
    [
      [false, true],
      [false, true],
    ],
  );
});
