// What the Money trail says of two figures set side by side, of the two sums of a check, of figures committed on a contract
// that no award goes with, and of the events that a figure may be tied to. Drawn from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import type { Entity } from "@civicsmith/substrate-entities";
import type { FactLabel } from "@civicsmith/substrate-money";
import type { AmountCheck, Reconciled, SumsCompared } from "@civicsmith/substrate-money-sums";
import type { Event } from "@civicsmith/substrate-time";
import type { Reading } from "@civicsmith/ui-shell";
import type { Source, Whom } from "../src/choosing.ts";
import { moneyTrail } from "../src/money.ts";
import { BEGUN, type ChecksRead, type FactLabels, type Memory, type Reads, type SetRead } from "../src/money-page.ts";
import { OPS } from "../src/ops.ts";
import type { Names } from "../src/parts.ts";
import type { EventsRead } from "../src/timeline-page.ts";
import { asksOf, shown } from "./shown.ts";

const AT = "2026-12-29T10:00:00.000Z" as Entity["registered"];
const NAMES: Names = {
  entity: (id) => ({ label: `Named ${id}`, kind: "body" }),
  document: () => "unseen",
  event: () => "unseen",
};
const read = <T>(value: T): Reading<T> => ({ is: "read", value });
const set: Reading<SetRead> = read({
  given: {
    ...{ id: "MSR-1" as SetRead["given"]["id"], purpose: "trail", label: "Pier 7", concerns: null, focus: null },
    ...{ by: "ann" as SetRead["given"]["by"], at: AT, reason: null, included: [], acts: [], removed: [], proposed: [] },
  },
  more: {},
});

// canon:pzv6rp — The member compares two sources of one figure; the screen names any difference (basis, period or rounding)
test("what two figures differ in is told as the one against the other, a plan as no money moved, and a day as a day", () => {
  const pair: Reconciled = {
    related: { figure: "undetermined", why: "told_apart" },
    removed: [],
    consistent: false,
    differs: [
      { dimension: "period", a: "2026-09-01", b: "2026-09-14" },
      { dimension: "phase", a: "actual", b: "adopted" },
      { dimension: "stage", a: "encumbered", b: "" },
    ],
  };
  const { says, text } = shown(moneyTrail, "MSR-1", { set, pair: read(pair) }, { pair: ["MNY-1", "MNY-2"] });
  assert.equal(says("screen.money.against"), 3);
  assert.deepEqual([says("money.encumbered"), says("screen.money.no-money-moved")], [1, 1]);
  assert.equal(text.match(/"is":"day"/g)?.length, 2);
  // Of another phase and stage they can never be one amount, so nothing is waited for.
  assert.deepEqual([says("screen.money.never-one"), says("money-sums.told_apart")], [1, 0]);
});

const CHECK = {
  chosen: { states: null, facts: [], resolution: { by: "natural" } },
  ...{ counted: [], leftOut: [], shareRemoved: [], removed: [] },
} as const;
const page = (check: AmountCheck, labels: FactLabels = []) => {
  const checks: ChecksRead = { given: [check], labels, sources: {} };
  const entity: Entity = {
    ...{ id: "ENT-5" as Entity["id"], kind: "contract", label: "Contract No. 2026-14" },
    ...{ aliases: [], identifiers: [], registered: AT, removed: [] },
  };
  const facts: Reads["facts"] = { given: { given: { items: [], next: null, removed: [] }, names: NAMES }, more: {} };
  const readings = { entity: read(entity), facts: read(facts), sets: read({ items: [], next: null }) };
  return shown(moneyTrail, "ENT-5", { ...readings, checks: read(checks) });
};
const pounds = (value: string, precision: "exact" | "approximate" = "exact"): SumsCompared["first"] => ({
  ...{ value, sign: "+", precision, currency: "GBP" },
});
const noticed = (
  check: AmountCheck["check"],
  relation: SumsCompared["relation"],
  precision?: "approximate",
): AmountCheck => ({
  ...CHECK,
  check,
  noticed: {
    ...{ check, version: null, subject: "ENT-5" as Entity["id"], derivation: `relation=${relation}` },
    ...{ denominator: "committed", facts: [], level: "meaning", found: null },
  },
  compared: { first: pounds("81500.00"), against: pounds("72000", precision), relation },
});

// canon:183v1s — Committed against paid states what was found and at what level, and concludes nothing
test("the two sums of a check are named with how they stand, in words, and one that is only about so much says so", () => {
  const told = [
    ["committed_against_paid", "higher", "paid", "committed", "paid-more"],
    ["signed_against_award", "higher", "signed", "awarded", "signed-more"],
    ["signed_against_award", "lower", "signed", "awarded", "signed-less"],
    ["change_orders_against_award", "higher", "changes", "share", "changes-more"],
  ] as const;
  for (const [check, relation, ...words] of told) {
    const { says, text } = page(noticed(check, relation));
    for (const word of words) assert.equal(says(`screen.money.check-${word}`), 1, `${check} ${relation} ${word}`);
    assert.ok(text.includes("81,500.00 GBP") && text.includes("72,000 GBP") && !text.includes("relation="));
    assert.equal(says("screen.subject.date-about"), 0);
  }
  assert.equal(page(noticed("committed_against_paid", "higher", "approximate")).says("screen.subject.date-about"), 1);
});

const LABEL: FactLabel = {
  ...{ figure: "£72,000", currency: "GBP", kind: "payment", phase: "actual", stage: "encumbered" },
  ...{ standing: "undetermined", payer: { stated: false }, payee: { stated: false }, withdrawn: false },
  period: { period: { value: "2026-09-01", precision: "day", zone: "Europe/London" }, fiscal: null },
};
const untied = (...ids: readonly string[]) => (ids.length === 0 ? {} : { untied: ids as AmountCheck["counted"] });
const ALONE = "screen.money.untied-one";

// canon:g2kmmr — What was committed on a contract is the encumbered actual money facts concerning its award, and its change orders
test("figures committed on a contract that go with no award are each named beside the check, never added up or called payments", () => {
  const open = (...ids: readonly string[]): AmountCheck => ({
    ...{ ...CHECK, check: "committed_against_paid", undetermined: "no_committed_held", waitsOn: [], suggested: null },
    ...untied(...ids),
  });
  const none = page(open());
  assert.deepEqual([none.says(ALONE), none.says("screen.money.untied"), none.says("money.encumbered")], [0, 0, 0]);

  const one = page(open("MNY-1"), [{ id: "MNY-1", label: LABEL }]);
  assert.deepEqual(
    [one.says(ALONE), one.says("screen.money.untied-to-count"), one.says("money.encumbered")],
    [1, 1, 1],
  );
  assert.ok(one.text.includes("£72,000") && one.says("money.payment") === 0);

  // What one of them is called can't be read now.
  const several = page(open("MNY-1", "MNY-2"), [{ id: "MNY-1", label: LABEL }]);
  assert.deepEqual(
    [several.says(ALONE), several.says("screen.money.untied"), several.says("money.encumbered")],
    [0, 1, 2],
  );
  assert.ok(several.says("screen.money.another-figure") === 1 && several.text.includes("MNY-2"));

  const beside = page({ ...noticed("committed_against_paid", "higher"), ...untied("MNY-1") });
  assert.deepEqual([beside.says("screen.money.check-paid-more"), beside.says(ALONE)], [1, 1]);
});

const happened = (id: string, concerns: readonly string[]): Event => ({
  ...{ id: id as Event["id"], kind: "award", kindBy: null, status: null, statusBy: null, putOff: false },
  when: { value: "2026-09-01", precision: "day", zone: "Europe/London" },
  ...{ where: null, participants: [], concerns: concerns as Event["concerns"], within: null, attestations: [] },
  ...{ aliases: [], removed: [], participantsRemoved: [] },
});
const events = (...items: readonly Event[]): Reading<EventsRead> =>
  read({ given: { items, more: false, next: null }, names: NAMES });
const whom = (id: string, kind: Whom["kind"]) => ({ words: "", chosen: { id: id as Whom["id"], label: id, kind } });
const SOURCE: Source = {
  passage: { document: "INFO-1", extent: { kind: "document", ref: "document" } } as Source["passage"],
  document: { name: "Contract", address: null },
  excerpt: null,
};
const READING: Partial<Memory> = {
  ...{ form: "read", kind: "payment", phase: "actual", stage: "encumbered", source: { words: "", chosen: SOURCE } },
  whom: { ...BEGUN.whom, concern: whom("ENT-5", "contract"), payer: whom("ENT-6", "institution") },
};

// canon:43kvbx — The member compares what was committed with what was paid on a contract, change orders included
test("a figure can be tied to an event of what it is about, of who paid or of who was paid, each once, and none is said only where all were read", () => {
  const asked = Object.keys(asksOf(moneyTrail, "MSR-1", READING)).filter((name) => name.startsWith("events"));
  assert.deepEqual(asked, ["events-ENT-5", "events-ENT-6"]);
  const award = happened("EVT-1", ["ENT-5", "ENT-6"]);
  const form = (of: Reading<EventsRead>, payer: Reading<EventsRead>) => {
    const drawn = shown(
      moneyTrail,
      "MSR-1",
      { set, zone: read("Europe/London"), "events-ENT-5": of, "events-ENT-6": payer },
      READING,
    );
    const said = ["money.its-event", "timeline.events-unread", "money.events-none"].map((key) =>
      drawn.says(`screen.${key}`),
    );
    const offered = ["EVT-1", "EVT-2"].map((id) => drawn.text.split(`"value":"${id}"`).length - 1);
    return { ...drawn, told: [...said, ...offered] };
  };
  assert.deepEqual(form(events(award), { is: "unreached" }).told, [1, 1, 0, 1, 0]);
  assert.deepEqual(form(events(), { is: "unreached" }).told, [0, 1, 0, 0, 0]);
  assert.deepEqual(form(events(), events()).told, [0, 0, 1, 0, 0]);
  const both = form(events(award), events(award, happened("EVT-2", ["ENT-6"])));
  assert.deepEqual(both.told, [1, 0, 0, 1, 1]);

  // Two that read alike are told apart by their numbers.
  const alike = form(events(award, happened("EVT-3", ["ENT-5", "ENT-6"])), events());
  assert.deepEqual(
    [both, alike].map(({ says }) => says("screen.money.alike-events")),
    [0, 1],
  );
  assert.ok(alike.text.includes('"text":"EVT-3"') && !both.text.includes('"text":"EVT-1"'));

  const sent = both.of(OPS.recordFact)[0]?.args({
    typed: (name: string) => ({ "figure-0": "72,000", "fiscal-0": "FY2026-27" })[name] ?? "",
    chosen: (name: string) => ({ "basis-0": "budgetary", "event-ENT-5-ENT-6-0": "EVT-1" })[name] ?? null,
    reason: "",
  }) as { readonly concerns?: readonly string[] };
  assert.deepEqual(sent.concerns, ["EVT-1", "ENT-5"]);
});
