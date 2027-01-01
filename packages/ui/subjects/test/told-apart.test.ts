// How two of one name are told apart where one is chosen or entered; a case that the record holds already, named before
// another is entered; and a tie that somebody declared with the passage that a member attached to it, told as one.
import assert from "node:assert/strict";
import test from "node:test";
import type { DeclaredRelation, Entity } from "@civicsmith/substrate-entities";
import type { ProceedingFacet } from "@civicsmith/substrate-judgments";
import type { Line } from "@civicsmith/substrate-organisations";
import type { PersonAt } from "@civicsmith/substrate-people";
import type { Connection, StepStated } from "@civicsmith/substrate-ties";
import type { Walked } from "@civicsmith/substrate-traverse";
import { keysIn, type Reading, together, type ViewPart } from "@civicsmith/ui-shell";
import { alreadyThere } from "../src/adding.ts";
import { apartIn, chooseWhom, type Found, type Source } from "../src/choosing.ts";
import type { Named, Names } from "../src/parts.ts";
import type { Who } from "../src/people-rows.ts";
import { person } from "../src/person.ts";
import { connectionsOn } from "../src/person-graph.ts";
import type { Part, PersonView } from "../src/person-page.ts";
import { saysOn } from "../src/person-says.ts";
import { type Hop, joined } from "../src/person-stated.ts";
import { proceeding } from "../src/proceeding.ts";
import { asksOf, shown } from "./shown.ts";

const WAITING = { is: "waiting" } as const;
const UNREAD: Reading<never> = { is: "unreached" };
const yes = <T>(value: T): Reading<T> => ({ is: "read", value });
const NAMES: Names = {
  entity: (id) => ({ label: `Name of ${id}`, kind: "person" }),
  document: () => "unseen",
  event: () => "unseen",
};
const named = <T>(given: T): Reading<Named<T>> => yes({ given, names: NAMES });
const AT = "2026-12-30T10:00:00.000Z" as Entity["registered"];
const ANN = "ann" as Line["by"];
const thing = (id: string, kind: Entity["kind"], label: string, aliases: readonly string[] = []): Entity => ({
  ...{ id: id as Entity["id"], kind, label, aliases, identifiers: [], registered: AT, removed: [] },
});

// ---- two of one name ----

const POST: Line = {
  ...{ id: "LIN-1" as Line["id"], kind: "holds", from: { entity: "ENT-1" as Entity["id"] } },
  ...{ to: { entity: "ENT-9" as Entity["id"] }, role: null, capacity: "appointed", title: "Harbour Master" },
  valid: { valid: { from: "2024-04-01", to: null, precision: "day" } },
  basis: { testimony: { author: ANN, statement: "I met them." } },
  assertion: { scale: "testimony", letter: "D", author: ANN },
  ...{ ends: null, attribution: null, machineWritten: false, by: ANN, at: AT, withdrawn: null },
};
const ON: PersonAt = {
  ...{ person: "ENT-1" as Entity["id"], at: { value: "2026-12-30", precision: "day", zone: "UTC" }, lines: [POST] },
  ...{ facts: [], linesRemoved: [], bound: [], truncated: false, removed: [] },
};
const WHO: Who = {
  ...{ of: "person", posts: { items: [POST], next: null, removed: [] }, on: yes(ON), day: "2026-12-30" },
};
const FOUND: Found = {
  items: [
    thing("ENT-1", "person", "Tobias Fenn"),
    thing("ENT-2", "person", "T. Fenn", ["tobias  fenn"]),
    thing("ENT-3", "person", "Tobias Fennell"),
  ],
  next: null,
  who: { "ENT-1": named(WHO), "ENT-2": UNREAD },
};

// canon:b2hfhj — There is one entity per person across every role and every source
test("two of one name are each told by what is recorded of them, and nobody else is", () => {
  assert.deepEqual([...apartIn(FOUND).keys()], ["ENT-1", "ENT-2"]);
  const choice = together(
    chooseWhom({
      ...{ key: "whom", label: "screen.timeline.who", help: "screen.timeline.who-help", kinds: null, but: null },
      ...{ stands: { words: "fenn", chosen: null }, change: () => undefined, found: yes(FOUND) },
    }),
  );
  for (const view of [choice, together(alreadyThere(yes(FOUND), "fenn"))]) {
    const keys: readonly string[] = keysIn(view);
    const count = (key: string): number => keys.filter((one) => one === key).length;
    assert.deepEqual(
      ["screen.subject.added-on", "screen.subject.since", "screen.subject.who-unread"].map(count),
      [2, 1, 1],
    );
    assert.ok(JSON.stringify(view).includes("Name of ENT-9"));
  }
  // What was still being read as one was chosen is not said to be on its way for good.
  const [one] = FOUND.items;
  assert.ok(one !== undefined);
  const chosen = { ...one, apart: { identifiers: [], registered: AT, who: WAITING } };
  const keys: readonly string[] = keysIn(
    chooseWhom({
      ...{ key: "whom", label: "screen.timeline.who", help: "screen.timeline.who-help", kinds: null, but: null },
      ...{ stands: { words: "fenn", chosen }, change: () => undefined, found: undefined },
    }),
  );
  assert.ok(keys.includes("screen.subject.added-on") && !keys.includes("screen.subject.who-waiting"));
});

// ---- a case entered before ----

const CASE = thing("ENT-5", "proceeding", "Orrin v. City of Port Ellery");
const facet = (id: string, number: string): ProceedingFacet => ({
  ...{ proceeding: id as Entity["id"], forum: "ENT-2" as Entity["id"], number, kind: "civil", description: "A suit" },
  ...{ caption: null, placeUndetermined: [], removed: [], label: "A suit", by: ANN, at: AT },
});
// canon:9f155y — Civicsmith registers the proceeding from its caption: court, number, a neutral label
test("a case with a like name is named before one is entered, and one of the same court and number before it is registered", () => {
  const listed = (items: readonly Entity[]) =>
    shown(
      proceeding,
      null,
      { list: yes({ items: [], next: null }), near: yes({ items, next: null }) },
      { near: "Orrin" },
    );
  const [like, none] = [listed([CASE]), listed([])];
  assert.ok(like.says("screen.proceeding.near") === 1 && like.text.includes("/app/proceeding/ENT-5"));
  assert.deepEqual([none.says("screen.proceeding.near"), none.says("screen.proceeding.near-none")], [0, 1]);

  const absent: Reading<never> = {
    ...{ is: "refused", refusal: { code: "proceeding_absent" }, op: null },
  };
  const registering = (sameCourt: Reading<unknown>) =>
    shown(
      proceeding,
      "ENT-6",
      { entity: yes(thing("ENT-6", "proceeding", "Orrin")), read: absent, sameCourt },
      { numbered: { number: "mc-26-0142", forum: null } },
    );
  const SAME = "screen.proceeding.same-number";
  const held = [facet("ENT-5", "MC 26-0142"), facet("ENT-6", "MC-26-0142"), facet("ENT-8", "MC-26-0143")];
  const told = registering(named({ items: held, next: "ENT-8" }));
  assert.deepEqual([told.says(SAME), told.says("screen.proceeding.same-cut")], [1, 1]);
  const names = ["ENT-5", "ENT-6", "ENT-8"].map((id) => told.text.includes(`Name of ${id}`));
  assert.deepEqual(names, [true, false, false]);
  const unread = registering(UNREAD);
  assert.deepEqual([unread.says(SAME), unread.says("screen.proceeding.same-unread")], [0, 1]);
  assert.ok("sameCourt" in asksOf(proceeding, "ENT-6", { numbered: { number: "MC", forum: "ENT-2" } }));
  assert.ok(!("sameCourt" in asksOf(proceeding, "ENT-6")));
});

// ---- a declared tie and its passage ----

const PASSAGE = {
  document: "INFO-1",
  extent: { kind: "pdf-page", page: 0, ref: "page 1" },
} as Source["passage"] & Connection["cites"][number];
const [RELATION, SOURCE] = ["REL-1" as StepStated["relation"], "CON-1" as Connection["id"]];
const hop = (id: string, more: Pick<Hop, "owner" | "kind" | "presented"> & Partial<Hop>): Hop => ({
  ...{ id: id as Hop["id"], leaves: "ENT-1" as Entity["id"], reaches: "ENT-2" as Entity["id"], forward: true },
  ...{ cites: [], undetermined: false, derivation: null, ...more },
});
const DECLARED = hop(RELATION, {
  ...{ owner: "@civicsmith/substrate-entities" as Hop["owner"], kind: "member_of" as Hop["kind"] },
  presented: { presented: "declared", letter: "D" },
});
const ATTACHED = hop(SOURCE, {
  ...{ owner: "@civicsmith/substrate-ties" as Hop["owner"], kind: "step_source" as Hop["kind"] },
  presented: { presented: "graded", grade: { scale: "connection", letter: "C" }, ends: null },
  undetermined: true,
});
const STATED: StepStated = {
  ...{ relation: RELATION, kind: "member_of", more: false },
  sources: [
    {
      ...{ id: SOURCE, kind: "step_source", nature: "referential", from: DECLARED.leaves, to: DECLARED.reaches },
      ...{ assertedBy: { by: "member", member: ANN }, grade: { scale: "connection", letter: "C" }, through: null },
      ...{ ends: null, references: { from: null, to: null }, basis: null, cites: [PASSAGE], inferred: false },
      ...{ derivation: null, judgment: null, at: AT },
    },
  ],
};
const TIE: DeclaredRelation = {
  ...{ id: RELATION, from: "ENT-1" as Entity["id"], to: "ENT-2" as Entity["id"], kind: "member_of", by: ANN, at: AT },
  ...{ justification: "They sit there.", cites: null, removed: [] },
};
const WAITS: Part["more"] = {
  ...{ lines: WAITING, relations: WAITING, documents: WAITING, count: WAITING, naming: WAITING, events: WAITING },
  ...{ graph: WAITING, removedLines: WAITING },
};
const part = (draws: (part: Part) => ViewPart, more: Partial<Part["more"]>) =>
  shown(
    {
      memory: person.memory,
      draw: (view: PersonView) =>
        together(draws({ entity: thing("ENT-1", "person", "Tobias Fenn"), more: { ...WAITS, ...more }, view })),
    },
    "ENT-1",
    {},
  );

// canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
test("a declared tie and the passage attached to it are one, in the picture and in the list, and unread isn't none", () => {
  const stated = yes({ steps: [STATED] });
  for (const steps of [[DECLARED, ATTACHED], [ATTACHED], [ATTACHED, DECLARED]])
    assert.deepEqual(
      joined(steps, stated).map(({ states }) => states?.relation),
      [RELATION],
    );
  assert.deepEqual(
    joined([DECLARED], UNREAD).map(({ untold }) => untold),
    ["unread"],
  );
  const [BARE, BY] = ["screen.explore.declared-means", "screen.explore.stated-by"];
  const walked: Walked = {
    paths: [DECLARED, ATTACHED].map((one) => ({ hops: [one], grade: null, lead: true, undetermined: false })),
    ...{ reached: null, level: null, hubs: [], truncated: null, atDepth: [], visited: 2, at: AT, depth: 2 },
    removed: [],
  };
  const [UNDATED, ALONE] = ["screen.person.graph-undated", "screen.explore.stated-alone"];
  const picture = (steps: readonly StepStated[]) =>
    part(connectionsOn, { graph: yes({ given: walked, names: NAMES, beside: [yes({ stated: { steps } })] }) });
  const [one, apart] = [picture([STATED]), picture([])];
  assert.ok(one.says("screen.explore.stated") > 0 && one.says(BARE) === 0);
  assert.ok(apart.says("screen.explore.stated") === 0 && apart.says(BARE) > 0);
  // What was declared is of no date; and a passage whose tie was withdrawn says that what it states no longer stands.
  assert.ok(one.says(UNDATED) === 0 && one.says("screen.person.graph-cites") > 0);
  assert.ok(picture([{ ...STATED, kind: null }]).says(ALONE) > 0 && one.says(ALONE) === 0);

  const list = (beside: Reading<Named<{ readonly steps: readonly StepStated[] }>>) =>
    part(saysOn, { relations: yes({ given: [TIE], names: NAMES, beside: [beside] }) });
  const counts = ({ says }: ReturnType<typeof list>) =>
    ["screen.explore.declared", BY, "screen.explore.stated-unread"].map((key) => says(key));
  assert.deepEqual(counts(list(named({ steps: [STATED] }))), [0, 1, 0]);
  assert.deepEqual(counts(list(named({ steps: [] }))), [1, 0, 0]);
  assert.deepEqual(counts(list(UNREAD)), [0, 0, 1]);
});
