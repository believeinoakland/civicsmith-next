// What a person's or an organization's page says of what members recorded: what each said of whether two records are one
// person, where a fact's passage doesn't have it, what kind of organization it is, and that a passage names them.
import assert from "node:assert/strict";
import test from "node:test";
import type { Entity, EntityKind } from "@civicsmith/substrate-entities";
import type { SectorHeld } from "@civicsmith/substrate-organisations";
import type { Candidate, ClaimsOn, IdentityClaim, IdentityCluster, PersonFact } from "@civicsmith/substrate-people";
import { type Reading, together, type ViewPart } from "@civicsmith/ui-shell";
import { lookAtSector, type Source } from "../src/choosing.ts";
import { OPS } from "../src/ops.ts";
import type { Named, Names } from "../src/parts.ts";
import { person } from "../src/person.ts";
import { factsOn } from "../src/person-facts.ts";
import type { Memory, Part, PersonView } from "../src/person-page.ts";
import { sameOn } from "../src/person-same.ts";
import { saysOn } from "../src/person-says.ts";
import { sectorOn } from "../src/person-sector.ts";
import { shown } from "./shown.ts";

const WAITING = { is: "waiting" } as const;
const NAMES: Names = {
  entity: (id) => ({ label: `Name of ${id}`, kind: "person" }),
  document: () => "unseen",
  event: () => "unseen",
};
const yes = <T>(value: T): Reading<T> => ({ is: "read", value });
const named = <T>(given: T): Reading<Named<T>> => yes({ given, names: NAMES });
const UNREAD: Reading<never> = { is: "unreached" };
const AT = "2026-12-30T10:00:00.000Z" as Entity["registered"];
const [ANN, BEN] = ["ann", "ben"] as readonly string[] as readonly [PersonFact["by"], PersonFact["by"]];
const PASSAGE = {
  document: "INFO-1",
  extent: { kind: "pdf-page", page: 0, ref: "page 1" },
} as Source["passage"] & PersonFact["cites"];
const SOURCE: Source = {
  passage: PASSAGE,
  document: { name: "Minutes", address: null },
  excerpt: { text: "Signed: T. FENN, Clerk", matches: [], cutBefore: false, cutAfter: false },
};
const thing = (kind: EntityKind): Entity => ({
  ...{ id: "ENT-1" as Entity["id"], kind, label: "Tobias Fenn", aliases: [], identifiers: [], registered: AT },
  removed: [],
});
const WAITS: Part["more"] = {
  ...{ lines: WAITING, relations: WAITING, documents: WAITING, count: WAITING, naming: WAITING, events: WAITING },
  ...{ graph: WAITING, removedLines: WAITING },
};
/** One part of the page, drawn by itself. */
const part = (
  draws: (part: Part) => ViewPart,
  more: Partial<Part["more"]>,
  { kind = "person", memory = {} }: { readonly kind?: EntityKind; readonly memory?: Partial<Memory> } = {},
) =>
  shown(
    {
      memory: person.memory,
      draw: (view: PersonView) => together(draws({ entity: thing(kind), more: { ...WAITS, ...more }, view })),
    },
    "ENT-1",
    {},
    memory,
  );
const given = (typed: Readonly<Record<string, string>>, chosen: Readonly<Record<string, string>> = {}) => ({
  typed: (name: string) => typed[name] ?? "",
  chosen: (name: string) => chosen[name] ?? null,
  reason: "why",
});

const entity = (id: string): Entity["id"] => id as Entity["id"];
const claim = (id: string, more: Partial<IdentityClaim> = {}): IdentityClaim => ({
  ...{ id: id as IdentityClaim["id"], a: entity("ENT-1"), b: entity("ENT-7"), kind: "not_same_as" },
  basis: { name: { a: PASSAGE, b: PASSAGE, directory: false } },
  ground: { found: "name_same", bears: false },
  inText: { a: true, b: true },
  grade: { scale: "connection", letter: "D" },
  ...{ note: "They sit on two boards.", valid: { valid: { from: null, to: null } }, by: BEN, at: AT, withdrawn: null },
  ...more,
});
const CLUSTER = { person: entity("ENT-1"), records: [entity("ENT-1")], claims: [], removed: [] };
const claimed = (
  { standing = [], withdrawn = [], removed = [] }: Partial<ClaimsOn>,
  cluster: IdentityCluster = CLUSTER,
  candidates: readonly Candidate[] = [],
) =>
  part(sameOn, {
    claims: named({ standing, withdrawn, removed }),
    identity: named(cluster),
    candidates: named(candidates),
  });
const NONE = "screen.person.same-none";

// canon:dk21v7 — Identity claims link records and never merge them
test("what any member said of two records stands on the page, whichever it is, and none is said only where all was read", () => {
  for (const kind of ["not_same_as", "unsure"] as const) {
    const { says, of } = claimed({ standing: [claim("IDC-1", { kind })] });
    assert.ok(says("people.claim-though.name_same") > 0 && says("people.claim-because.name_same") === 0);
    assert.equal(says(NONE), 0);
    assert.deepEqual(
      of(OPS.withdrawIdentityClaim).map(({ args }) => args({ reason: "why" })),
      [{ claim: "IDC-1", reason: "why" }],
    );
  }
  assert.equal(claimed({}).says(NONE), 1);
  const unread = part(sameOn, { claims: UNREAD, identity: named({ ...CLUSTER, claims: [] }) });
  assert.equal(unread.says(NONE), 0);
  // What went of both answers in one letter is told of once.
  const removed: ClaimsOn["removed"] = [{ went: "passage", document: PASSAGE.document, on: "2026-12-20" }];
  assert.equal(claimed({ removed }, { ...CLUSTER, removed }).says("screen.subject.removed-from-letter"), 1);
});

// canon:c8rw4e — The member corrects a wrong match going forward, with notice
test("a claim withdrawn stays with who withdrew it, and can't be withdrawn again; two that disagree both stand", () => {
  const withdrawn = { by: ANN, at: AT, reason: "Another Fenn." };
  const gone = claimed({ withdrawn: [claim("IDC-1", { withdrawn })] });
  assert.deepEqual([gone.says(NONE), gone.says("screen.person.withdrawn-by")], [1, 1]);
  assert.ok(gone.text.includes("Another Fenn."));
  assert.equal(gone.of(OPS.withdrawIdentityClaim).length, 0);

  const both = [
    claim("IDC-2", { kind: "same_as", by: ANN, ground: { found: "name_same", bears: true } }),
    claim("IDC-1"),
  ];
  const torn = claimed({ standing: both }, { person: entity("ENT-1"), undetermined: true, claims: both, removed: [] });
  assert.deepEqual([torn.says("screen.person.same-undetermined"), torn.says("screen.person.same-through")], [1, 0]);
  assert.equal(torn.of(OPS.withdrawIdentityClaim).length, 2);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a claim says of each passage where it wasn't found to have the name, or that this can't be told", () => {
  const { says } = claimed({ standing: [claim("IDC-1", { inText: { a: false, b: null } })] });
  assert.deepEqual([says("screen.person.name-not-found"), says("screen.person.name-untold")], [1, 1]);
  const found = claimed({ standing: [claim("IDC-1")] });
  assert.deepEqual([found.says("screen.person.name-not-found"), found.says("screen.person.name-untold")], [0, 0]);
});

// canon:96be7r — A possible match is explained field by field, never with a probability
test("a record that may be the same says what was said of the two already, and which record has what", () => {
  const candidate: Candidate = {
    person: entity("ENT-7"),
    fields: [
      { field: "names", here: "Tobias Fenn", there: "T. Fenn" },
      { field: "posts", here: "", there: "City Clerk" },
      { field: "dates", here: "", there: "" },
    ],
    earns: { scale: "connection", letter: "C" },
  };
  const standing = [claim("IDC-1"), claim("IDC-2", { b: entity("ENT-8") })];
  const { says } = claimed({ standing }, CLUSTER, [candidate]);
  assert.equal(says("screen.person.candidate-claimed"), 1);
  const told = ["here", "there", "nothing"].map((one) => says(`screen.person.candidate-${one}`));
  assert.deepEqual(told, [2, 2, 2]);
});

// canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
test("a fact that its passage wasn't found to state says so, and who recorded it always stands", () => {
  const fact = (kind: PersonFact["kind"], inText: boolean | null): PersonFact => ({
    ...{ id: "PFC-1" as PersonFact["id"], person: entity("ENT-1"), kind, value: "1970", cites: PASSAGE, inText },
    valid: { valid: { from: null, to: null } },
    ...{ grade: { scale: "capture", letter: "C" }, by: ANN, at: AT, withdrawn: null },
  });
  const told = (kind: PersonFact["kind"], inText: boolean | null) => {
    const { says } = part(factsOn, { facts: named([fact(kind, inText)]), factsWent: yes([]) });
    assert.equal(says("screen.person.recorded-by"), 1);
    return ["day-not-found", "day-untold", "words-not-found", "words-untold"].filter(
      (one) => says(`screen.subject.${one}`) === 1,
    );
  };
  assert.deepEqual(
    [told("birth", true), told("birth", false), told("death", null)],
    [[], ["day-not-found"], ["day-untold"]],
  );
  assert.deepEqual([told("name", false), told("locality", null)], [["words-not-found"], ["words-untold"]]);
});

// canon:kk7x03 — Every organization carries a sector from a closed list
test("the page says what kind of organization it is by what was recorded last, and records it from a passage or a member's word", () => {
  const held = (sector: SectorHeld["sector"], basis: SectorHeld["basis"] = null): SectorHeld => ({
    ...{ entity: entity("ENT-1"), sector, basis, by: ANN, at: AT },
  });
  const drawn = (all: readonly SectorHeld[], kind: EntityKind = "institution", memory: Partial<Memory> = {}) =>
    part(sectorOn, { sectors: named(all), sectorWent: yes([]) }, { kind, memory });
  const SAYS = ["sector-none", "sector-none-body", "sector-before", "sector-by-word"];
  const counts = ({ says }: ReturnType<typeof drawn>) => SAYS.map((one) => says(`screen.person.${one}`));
  assert.deepEqual(counts(drawn([])), [1, 0, 0, 0]);
  assert.deepEqual(counts(drawn([], "body")), [0, 1, 0, 0]);
  assert.deepEqual(counts(drawn([held("nonprofit")])), [0, 0, 0, 1]);
  assert.deepEqual(counts(drawn([held("government", PASSAGE), held("nonprofit")])), [0, 0, 1, 1]);
  assert.equal(part(sectorOn, { sectors: UNREAD, sectorWent: yes([]) }).says("screen.person.sector-none"), 0);
  assert.equal(part(sectorOn, {}).of(OPS.setSector).length, 0);

  const sent = (memory: Partial<Memory>, chosen: Readonly<Record<string, string>>) =>
    drawn([], "institution", memory).of(OPS.setSector)[0]?.args(given({}, chosen));
  const government = { "sector-0-what": "government" };
  assert.deepEqual(sent({ sectorBy: "word" }, {}), { missing: "screen.person.sector-needed" });
  assert.deepEqual(sent({}, government), { missing: "screen.timeline.says-needed" });
  assert.deepEqual(sent({ sectorBy: "document" }, government), { missing: "screen.subject.source-needed" });
  assert.deepEqual(sent({ sectorBy: "word" }, government), { entity: "ENT-1", sector: "government", basis: null });
  const source = { ...person.memory.source, sector: { words: "", chosen: SOURCE } };
  assert.deepEqual(sent({ sectorBy: "document", source }, government), {
    ...{ entity: "ENT-1", sector: "government", basis: PASSAGE },
  });
  // Where one is chosen in a form, only an entry that may be either leads to what was recorded.
  const ways = (["institution", "movement", "body", "person"] as const).map(
    (kind) => lookAtSector({ id: entity("ENT-2"), label: "City of Port Ellery", kind }) !== null,
  );
  assert.deepEqual([...ways, lookAtSector(null) !== null], [true, true, false, false, false]);
});

// canon:wpkmfe — A resolution at D exists only as a member's testimony with its author, date and stated basis
test("a member says that a passage names them only by a name that the passage shown has", () => {
  const sent = (chosen: Source | null, text: string, basis = "I know the clerk.") => {
    const memory = { source: { ...person.memory.source, names: { words: "", chosen } } };
    const acts = part(saysOn, {}, { memory }).of(OPS.testify);
    assert.equal(acts.length, 1);
    return acts[0]?.args(given({ "names-0-text": text, "names-0-basis": basis }));
  };
  assert.deepEqual(sent(SOURCE, " T. Fenn "), {
    document: "INFO-1",
    reference: { passage: PASSAGE, text: "T. Fenn", key: null, name: null },
    entity: "ENT-1",
    basis: "I know the clerk.",
  });
  const missing = (name: string) => ({ missing: `screen.${name}` });
  assert.deepEqual(sent(SOURCE, "Tobias Fenn"), missing("person.names-not-there"));
  // A part of a word is no name that stands there.
  assert.deepEqual(sent(SOURCE, "Fen"), missing("person.names-not-there"));
  assert.deepEqual(sent(SOURCE, "—"), missing("person.names-needed"));
  assert.deepEqual(sent(SOURCE, "T. Fenn", " "), missing("person.testify-needed"));
  assert.deepEqual(sent({ ...SOURCE, excerpt: null }, "T. Fenn"), missing("person.names-passage-needed"));
  assert.deepEqual(sent(null, "T. Fenn"), missing("subject.source-needed"));
});
