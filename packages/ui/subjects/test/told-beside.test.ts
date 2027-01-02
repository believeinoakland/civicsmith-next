// What stands beside a time that a duty falls due of events against a rule behind it that count no more; and two offices, or
// two whom an event is about, of one name, each told from the other where it is chosen. Drawn from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import type { Chosen } from "@civicsmith/ui-apart";
import { identifier, type Reading } from "@civicsmith/ui-shell";
import { dueDate } from "../src/due-date.ts";
import { askTimes } from "../src/due-limits.ts";
import type { Names } from "../src/parts.ts";
import { person } from "../src/person.ts";
import { timeline } from "../src/timeline.ts";
import { recordingOn } from "../src/timeline-forms.ts";
import type { TimelineView } from "../src/timeline-page.ts";
import { addressOf, NOW, shown } from "./shown.ts";

const yes = <T>(value: T): Reading<T> => ({ is: "read", value });
const WAITING: Reading<never> = { is: "waiting" };
const AT = "2026-12-29T10:00:00.000Z" as Chosen["entity"]["registered"];
const NAMES: Names = { entity: () => null, document: () => "unseen", event: () => "unseen" };
/** An ask as it stands: its request, or what is asked of its answer in turn. */
type Held = {
  readonly request: { readonly op: string; readonly args: Readonly<Record<string, unknown>> };
  readonly each?: { readonly then: (answer: unknown) => readonly Held[] };
};
const inTurn = (ask: unknown, answer: unknown): readonly Held[] => (ask as Held | undefined)?.each?.then(answer) ?? [];

// ---- what counts no more behind a duty ----

const NONE = { occurrences: [], undated: [], outside: [], notOwed: [], unread: [], removed: [] };
const LAW = { kind: "norm", norm: "STD-1", path: "a" };
const IN_FORCE = { answer: "in_force", reason: { knownThrough: "NRF-1" }, version: null };
const day = (value: string, precision = "day") => ({ value, precision, zone: "America/Los_Angeles" });

// canon:43wr4h — How this date was worked out
test("the rule behind a time is asked of the day that sets it off, of the first and last where it may be several, and of today where there is none, where nothing was owed too", () => {
  const asked = (when: object | null, due: object, source = "norm", isOwed = true) => {
    const args = { obligation: "DUT-1", asOf: "2026-12-30T12:01:00Z", from: null, to: null };
    const force = source === "norm" ? { source, answer: IN_FORCE } : { source, heldAs: source };
    const one = { key: "OCC-1", trigger: { when }, due, match: null, derivation: { sourceInForce: force } };
    const off = { key: one.key, trigger: one.trigger, match: null, sourceInForce: force };
    const times = isOwed ? { ...NONE, occurrences: [one] } : { ...NONE, notOwed: [off] };
    const duty = inTurn(askTimes(args, "OCC-1"), times).find(({ request }) => request.op === "read_obligation");
    return inTurn(duty, { fields: { source: LAW } }).map(({ request }) => [request.op, request.args]);
  };
  const on = (...dates: readonly string[]) =>
    dates.map((date) => ["norm_in_force_at", { norm: "STD-1", instrument: null, path: "a", date }]);
  const [trigger, later] = [day("2026-03-10"), { due: day("2026-03-31") }];
  assert.deepEqual(asked(trigger, later), on("2026-03-10"));
  // What is to be done before a meeting is owed before it.
  assert.deepEqual(asked(trigger, { due: day("2026-03-07") }), on("2026-03-07"));
  assert.deepEqual(asked(trigger, { undetermined: "rule_unknown" }), on("2026-03-10"));
  const either = (...days: readonly string[]) => ({ due: { candidates: days.map((one) => day(one)) } });
  assert.deepEqual(asked(trigger, either("2026-03-31", "2026-04-02")), on("2026-03-10"));
  assert.deepEqual(asked(trigger, either("2026-03-07", "2026-03-09")), on("2026-03-07", "2026-03-09"));
  // A month's last day, as the calendar has it.
  assert.deepEqual(asked(day("2026-02", "edtf"), later), on("2026-02-01", "2026-02-28"));
  // With no end known, the last day that there is, and with no day readable that alone.
  const open = day("2026-03-10/..", "edtf");
  assert.deepEqual(asked(open, { undetermined: "rule_unknown" }), on("2026-03-10", "9999-12-31"));
  assert.deepEqual(asked(open, later), on("2026-03-10", "2026-03-31"));
  assert.deepEqual(asked(day("../2026-03-10", "edtf"), later), on("2026-03-10"));
  assert.deepEqual(asked(day("no day", "edtf"), { undetermined: "rule_unknown" }), on("9999-12-31"));
  // As of the read, as the answer that the op then gives.
  assert.deepEqual(asked(null, later), on("2026-12-30"));
  // Practice holds no such answer.
  assert.deepEqual(asked(trigger, later, "practice"), []);
  assert.deepEqual(asked(trigger, later, "norm", false), on("2026-03-10"));
});

// canon:c8rw4e — The member corrects a wrong match going forward, with notice
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("one time of a duty tells once of each event against a rule behind it that counts no more, and of none where it wasn't told", () => {
  const given = {
    ...{ id: "DUT-1", passagesRemoved: [], withdrawn: null, versions: [{ version: 1 }] },
    fields: {
      ...{ modality: "duty", obligor: "ENT-2", performance: { act: "Answer it" }, matter: null, reported: [] },
      ...{ source: LAW, trigger: { kind: "date", date: day("2026-03-10") } },
      due: { basis: "rule", statedBy: "law", norm: "STD-7", date: null },
    },
    adoption: { by: "ana", at: AT, clause: "paragraph 4", inText: true },
  };
  const one = {
    ...{ key: "OCC-1", triggerRemoved: [], matchRemoved: [], state: "pending", reason: null },
    ...{ met: null, match: null, evidence: [] },
    due: { due: day("2026-03-31"), basisKind: "rule", lawSet: true, statedBy: "law", trace: {} },
    trigger: { kind: "date", ref: "2026-03-10", when: day("2026-03-10"), label: null },
    derivation: { sourceInForce: { source: "norm", answer: IN_FORCE }, level: "meaning" },
  };
  const force = (...events: readonly string[]) => ({
    ...IN_FORCE,
    ...(events.length > 0 && { undone: events.map((event) => ({ event, at: AT })) }),
  });
  const told = (undone: Reading<readonly Reading<object>[]> | null, ofDay: object = force()) => {
    const draw = (view: Parameters<typeof dueDate.draw>[0]) =>
      dueDate.draw({ ...view, address: { ...view.address, within: "OCC-1" } });
    const { says } = shown({ memory: dueDate.memory, draw }, "DUT-1", {
      facts: yes({ items: [], next: null, removed: [], read: { sources: 1, refused: [] } }),
      duty: yes({ given, names: NAMES }),
      beside: yes({ given, more: { ahead: yes({ ahead: NONE }), "day-law-held": yes({ inForce: ofDay }) } }),
      occurrences: yes({ ...NONE, occurrences: [one], ...(undone !== null && { undone }) }),
    });
    return ["undone-withdrawn", "withdrawn-on", "undone-unread"].map((key) => says(`screen.due-date.${key}`));
  };
  const each = (...all: readonly object[]) => yes(all.map((one) => yes(one)));
  const refused: Reading<never> = { is: "refused", refusal: { code: "norm_unknown" }, op: null };
  assert.deepEqual(told(each(force("EVT-2"))), [1, 1, 0]);
  assert.deepEqual(told(each(force()), force("EVT-2")), [1, 1, 0]);
  // The same event against both rules, or on both of two days, is one row.
  assert.deepEqual(told(each(force("EVT-2")), force("EVT-2", "EVT-3")), [1, 2, 0]);
  assert.deepEqual(told(each(force("EVT-2"), force("EVT-2"))), [1, 1, 0]);
  assert.deepEqual(told(each(force())), [0, 0, 0]);
  // What couldn't be read is never taken for none, whatever else was told.
  assert.deepEqual(told({ is: "unreached" }), [0, 0, 1]);
  assert.deepEqual(told(yes([refused])), [0, 0, 1]);
  assert.deepEqual(told(yes([yes(force("EVT-2")), { is: "unreached" }])), [1, 1, 1]);
  assert.deepEqual(told(null), [0, 0, 0]);
  // Of a day on which nothing was owed.
  const off = { ...one, sourceInForce: one.derivation.sourceInForce };
  const draw = (view: Parameters<typeof dueDate.draw>[0]) =>
    dueDate.draw({ ...view, address: { ...view.address, within: "OCC-1" } });
  const { says } = shown({ memory: dueDate.memory, draw }, "DUT-1", {
    facts: yes({ items: [], next: null, removed: [], read: { sources: 1, refused: [] } }),
    duty: yes({ given, names: NAMES }),
    beside: yes({ given, more: { ahead: yes({ ahead: NONE }) } }),
    occurrences: yes({ ...NONE, notOwed: [off], undone: each(force("EVT-2")) }),
  });
  assert.deepEqual(
    ["not-owed", "undone-withdrawn", "withdrawn-on"].map((key) => says(`screen.due-date.${key}`)),
    [1, 1, 1],
  );
});

// ---- two of one name ----

const entity = (id: string, kind: Chosen["entity"]["kind"], label: string): Chosen["entity"] => ({
  ...{ id: id as Chosen["entity"]["id"], kind, label, aliases: [], identifiers: [], registered: AT, removed: [] },
});

// canon:b2hfhj — There is one entity per person across every role and every source
test("two vacant offices of one name are told apart by their numbers, in their rows and where one is chosen, and others have none", () => {
  const post = (id: string, office: string) => ({
    ...{ id, kind: "post_in", from: { entity: office }, to: { entity: "ENT-1" }, withdrawn: null },
  });
  const posts = { items: [post("LINE-1", "ENT-2"), post("LINE-2", "ENT-3")], next: null, removed: [] };
  const at = { holder: null, undetermined: "no_line_covers", lines: [], removed: [] };
  const vacant = yes({ who: { given: { of: "office", at }, names: NAMES } });
  const numbered = (second: string) => {
    const names: Names = {
      ...NAMES,
      entity: (id) => ({ label: id === "ENT-3" ? second : "Clerk", kind: "office" }),
    };
    const empty = { items: [], next: null, removed: [] };
    const more = {
      ...{ lines: WAITING, relations: WAITING, documents: WAITING, count: WAITING, naming: WAITING, events: WAITING },
      ...{ graph: WAITING, removedLines: WAITING, officeNames: yes({ given: posts, names }) },
      offices: yes({ given: posts, more: { "who ENT-2": vacant, "who ENT-3": vacant } }),
    };
    const page = yes({ given: entity("ENT-1", "body", "Selectboard"), more });
    const { text } = shown(person, "ENT-1", { page, registers: yes(empty) });
    return ["ENT-2", "ENT-3"].map((id) => text.split(JSON.stringify(identifier(id))).length - 1);
  };
  // The office's row, and the choice of whose records are kept there.
  assert.deepEqual(numbered("Clerk"), [2, 2]);
  assert.deepEqual(numbered("Treasurer"), [0, 0]);
});

// canon:b2hfhj — There is one entity per person across every role and every source
test("two of one name whom an event may be about are told apart where they are ticked, and of two names nothing more is asked", () => {
  const labels = (second: string) => [
    { id: "ENT-1", label: "Ann Lee", kind: "person" },
    { id: "ENT-2", label: second, kind: "person" },
  ];
  const asks = (form: "event" | "") =>
    timeline.asks(addressOf("ENT-1,ENT-2"), { ...timeline.memory, form }, null, null, () => NOW).among;
  assert.equal(asks(""), undefined);
  assert.deepEqual(
    ["Ann Lee", "Bo Dray"].map((second) => inTurn(asks("event"), labels(second)).length),
    [2, 0],
  );
  const draw = (view: TimelineView) => recordingOn(view, ["ENT-1", "ENT-2"]);
  const told = (second: string, among: object) => {
    const { says } = shown(
      { memory: timeline.memory, draw },
      "ENT-1,ENT-2",
      { subjects: yes(labels(second)), among },
      {
        form: "event",
      },
    );
    return ["added-on", "who-waiting"].map((key) => says(`screen.subject.${key}`));
  };
  const chosen = (id: string): Reading<Chosen> =>
    yes({ entity: entity(id, "person", "Ann Lee"), others: yes({ shared: true, who: null }) });
  assert.deepEqual(told("Ann Lee", yes({ "ENT-1": chosen("ENT-1"), "ENT-2": chosen("ENT-2") })), [2, 0]);
  assert.deepEqual(told("Ann Lee", WAITING), [0, 2]);
  assert.deepEqual(told("Bo Dray", WAITING), [0, 0]);
});
