// What the Timeline, a proceeding, a duty and a table of acts say of a day: one read from a passage, one still to come,
// and one that had passed; what a decision is linked to; and which form holds an act that a guide looks for.
import assert from "node:assert/strict";
import test from "node:test";
import type { Entity } from "@civicsmith/substrate-entities";
import type { ProceedingRead } from "@civicsmith/substrate-judgments";
import type { Relation } from "@civicsmith/substrate-norms";
import type { Event } from "@civicsmith/substrate-time";
import { keysIn, type Reading, together } from "@civicsmith/ui-shell";
import { cellNamed, cellText } from "../src/acts-cells.ts";
import { calculation } from "../src/calculation.ts";
import type { Source } from "../src/choosing.ts";
import { moneyTrail } from "../src/money.ts";
import { OPS } from "../src/ops.ts";
import { type Names, placeSaid } from "../src/parts.ts";
import { proceeding } from "../src/proceeding.ts";
import { timeline } from "../src/timeline.ts";
import { becameOf, type Memory } from "../src/timeline-page.ts";
import { asksOf, shown } from "./shown.ts";

const yes = <T>(value: T): Reading<T> => ({ is: "read", value });
const NAMES: Names = {
  entity: (id) => ({ label: `Name of ${id}`, kind: "body" }),
  document: () => "unseen",
  event: () => "unseen",
};
const PASSAGE = {
  document: "INFO-1",
  extent: { kind: "pdf-page", page: 6, ref: "page 7" },
} as Source["passage"];
const SOURCE: Source = { passage: PASSAGE, document: { name: "Minutes", address: null }, excerpt: null };

const HARBOR: Entity = {
  ...{ id: "ENT-1" as Entity["id"], kind: "body", label: "Harbor Co", aliases: [], identifiers: [], removed: [] },
  registered: "2026-10-05T10:00:00.000Z" as Entity["registered"],
};
const LINE = {
  ...{ over: ["ENT-1"], from: null, to: null, asOf: "", whatTheyDid: [], whatWeDid: [], refused: [], removed: [] },
};
const recording = (memory: Partial<Memory>) =>
  shown(
    timeline,
    "ENT-1",
    {
      subjects: yes([{ id: "ENT-1", label: "Coliseum lease", kind: "contract" }]),
      line: yes({ given: LINE, more: {} }),
      dates: yes([]),
      zone: yes("America/Los_Angeles"),
    },
    memory,
  );
const given = (typed: Readonly<Record<string, string>>, chosen: Readonly<Record<string, string>> = {}) => ({
  typed: (name: string) => typed[name] ?? "",
  chosen: (name: string) => chosen[name] ?? null,
  reason: "why",
});

// canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
test("the day a passage gives is read from it where the event is recorded, and a whole document gives none", () => {
  const sent = (passage: Source["passage"], day: string, kind: string | null = "signed") => {
    const chosen = { ...SOURCE, passage };
    const { of } = recording({ form: "event", says: "document", source: { words: "", chosen } });
    return of(OPS.askForDate)[0]?.args(given({ "read-day-0": day }, kind === null ? {} : { "read-day-kind-0": kind }));
  };
  const read = { passage: PASSAGE, kind: "signed", method: "read by a member" };
  assert.deepEqual(sent(PASSAGE, "2026-03-01"), { ...read, value: "2026-03-01" });
  const month = { value: "2026-03", precision: "edtf", zone: "America/Los_Angeles" };
  assert.deepEqual(sent(PASSAGE, "2026-03"), { ...read, value: month });
  const whole = { ...PASSAGE, extent: { kind: "document", ref: "document" } } as Source["passage"];
  assert.deepEqual(sent(whole, "2026-03-01"), { missing: "screen.timeline.read-day-passage" });
  assert.deepEqual(sent(PASSAGE, ""), { missing: "screen.timeline.read-day-needed" });
  assert.deepEqual(sent(PASSAGE, "March 1"), { missing: "screen.subject.date-form" });
  assert.deepEqual(sent(PASSAGE, "2026-03-01", null), { missing: "screen.timeline.read-day-kind-needed" });
  // With no passage chosen there is nothing to read it from.
  assert.equal(recording({ form: "event", says: "document" }).of(OPS.askForDate).length, 0);
  assert.ok("zone" in asksOf(timeline, "ENT-1", { form: "event", says: "document" }));
});

// canon:4gc66g — Cause is stated, never inferred, and a source's stated cause is held as that source's claim
test("a cause rests on a document alone, though one's own word was chosen before", () => {
  const link = (relation: string) => recording({ form: "link", event: "EVT-1", says: "word", relation });
  const [cause, other] = [link("stated_cause"), link("authorizes")];
  const counts = ({ says }: typeof cause) =>
    ["screen.person.by-word", "screen.timeline.cause-by-document"].map((key) => says(key));
  assert.deepEqual(
    [counts(cause), counts(other)],
    [
      [0, 1],
      [1, 0],
    ],
  );
  const chosen = given({ "basis-0": "I was there." }, { "other-0": "EVT-2" });
  assert.deepEqual(cause.of(OPS.relateEvents)[0]?.args(chosen), { missing: "screen.subject.source-needed" });
});

// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
test("an event is said to be still to come only where its first day is later and it wasn't put off", () => {
  type Told = Parameters<typeof becameOf>[0];
  const on = (value: string, precision: "day" | "edtf" = "day"): Event["when"] => ({ value, precision, zone: "UTC" });
  const told = (more: Partial<Told>): readonly string[] =>
    keysIn(together(becameOf({ status: "scheduled", when: on("2027-01-21"), putOff: false, ...more }, "2026-12-30")));
  const TO_COME = "screen.timeline.to-come";
  assert.deepEqual(told({}), [TO_COME]);
  assert.deepEqual(told({ when: on("2027-01", "edtf") }), [TO_COME]);
  assert.deepEqual(told({ status: "moved_online" }), ["time.moved_online", TO_COME]);
  for (const when of [on("2026-12-30"), on("2026-12", "edtf"), null]) assert.deepEqual(told({ when }), []);
  assert.deepEqual(told({ putOff: true, status: "postponed" }), ["time.postponed"]);
  assert.deepEqual(told({ status: "canceled" }), ["time.canceled"]);
  assert.ok(!told({ status: null }).includes(TO_COME));
});

// canon:zkmsah — The member links a decision to the provision it interprets; each citation shows "verified" or "not verified"
test("a decision's links to rules stand under it at its case, each with its withdrawal, and unread isn't none", () => {
  const [at, by] = ["2026-12-30T10:00:00.000Z", "ann"] as readonly string[] as readonly [
    Entity["registered"],
    Relation["by"],
  ];
  const [id, forum] = ["ENT-5", "ENT-2"] as readonly string[] as readonly [Entity["id"], Entity["id"]];
  const entity: Entity = {
    ...{ id, kind: "proceeding", label: "The lease case", aliases: [], identifiers: [], registered: at, removed: [] },
  };
  const read: ProceedingRead = {
    facet: {
      ...{ proceeding: id, forum, number: "RG26-1", kind: "writ", description: "", caption: null, by, at },
      ...{ placeUndetermined: [], removed: [], label: "Lease case" },
    },
    parties: { parties: [], undetermined: [], truncated: false, removed: [] },
    judgments: [],
  };
  const [from, to] = ["STD-1", "STD-2"] as readonly string[] as readonly [
    Relation["from"]["norm"],
    Relation["from"]["norm"],
  ];
  const applies: Relation = {
    ...{ id: "NRF-1" as Relation["id"], kind: "court_applies" as Relation["kind"], set: "court_link" },
    ...{ from: { norm: from, path: null }, to: { norm: to, path: "5(a)" as Relation["to"]["path"] }, cites: PASSAGE },
    ...{ effective: null, detail: null, grade: { scale: "connection", letter: "C" }, proposal: null, by, at },
    ...{ reason: "It says so.", placeUndetermined: [], withdrawn: null },
  };
  const drawn = (links: Reading<unknown>) =>
    shown(proceeding, "ENT-5", {
      entity: yes(entity),
      read: yes({ given: read, names: NAMES }),
      judged: yes({
        given: { items: [{ norm: "STD-1", form: "order", citation: "Order of October 2" }], next: null, removed: [] },
        more: { "links STD-1": links },
      }),
    });
  const held = (...items: readonly Relation[]) => yes({ links: { given: { items, next: null }, more: {} } });
  const [APPLIES, UNREAD] = ["screen.standard.link-applies", "screen.proceeding.links-unread"];
  const one = drawn(held(applies));
  assert.deepEqual([one.says(APPLIES), one.says("screen.standard.provision"), one.says(UNREAD)], [1, 1, 0]);
  assert.deepEqual(
    one.of(OPS.withdrawNormFact).map(({ args }) => args({ reason: "why" })),
    [{ fact: "NRF-1", reason: "why" }],
  );
  // Said of this decision by another, it keeps the part it is said of, and an act of its own.
  const back = drawn(held({ ...applies, from: { norm: to, path: null }, to: { norm: from, path: applies.to.path } }));
  assert.deepEqual([back.says("screen.proceeding.this-decision"), back.says("screen.standard.provision")], [1, 1]);
  assert.equal(back.of(OPS.withdrawNormFact)[0]?.key, "STD-1 NRF-1");
  const counts = (links: Reading<unknown>) => [APPLIES, UNREAD].map((key) => drawn(links).says(key));
  assert.deepEqual(
    [counts(held()), counts({ is: "unreached" })],
    [
      [0, 0],
      [0, 1],
    ],
  );
});

// canon:ca9j12 — An extent names its kind and carries a form a person can read
test("cells of a file with no sheets are said by themselves, and any other place as its reader names it", () => {
  const said = (sheet: string) => keysIn(together(placeSaid({ ref: `${sheet}!A1:C3`, sheet, range: "A1:C3" })));
  assert.deepEqual([said("csv"), said("Budget")], [["screen.document.cells"], []]);
});

// canon:5wvpvb — "Overdue" raises a question, shown as "Noticed" with its derivation, and never asserts a violation
test("a table's cell says what overdue means in it, and a group's button the word and never the code", () => {
  const naming = { names: NAMES, rules: new Map() };
  const keys = (column: string, value: string) => keysIn(cellNamed(naming, column, value));
  assert.deepEqual(keys("state", "overdue"), ["obligations.overdue", "screen.calculation.acts-overdue"]);
  assert.deepEqual(keys("state", "met_late"), ["obligations.met_late"]);
  assert.equal(cellText(naming, "state", "overdue"), "Overdue");
  assert.notEqual(cellText(naming, "decision", "denied"), "denied");
});

// canon:xqy2n0 — `ui/subjects`: the screens of what the record follows
test("the button of a closed form names the act that stands in it, and that of an open one doesn't", () => {
  const leads = ({ text }: { readonly text: string }, ...ops: readonly { readonly name: string }[]) =>
    text.includes(`"opens":${JSON.stringify(ops.map(({ name }) => ({ name })))}`);
  const closed = recording({});
  for (const op of [OPS.holdEvent, OPS.addParticipant, OPS.relateEvents, OPS.attest])
    assert.ok(leads(closed, op), op.name);
  const open = recording({ form: "event" });
  assert.ok(!leads(open, OPS.holdEvent) && leads(open, OPS.attest));
  assert.ok(leads(shown(calculation, null, {}), OPS.declareTable, OPS.createCalculation));
  const trail = shown(moneyTrail, "ENT-1", {
    entity: yes(HARBOR),
    facts: yes({ given: { given: { items: [], next: null, removed: [] }, names: NAMES }, more: {} }),
    sets: yes({ items: [], next: null }),
  });
  assert.ok(leads(trail, OPS.createSet));
});
