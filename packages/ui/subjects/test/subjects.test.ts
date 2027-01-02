// What these screens say and offer, drawn from given readings. They need no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import { evaluate } from "@civicsmith/found-calc";
import * as review from "@civicsmith/intake-review";
import * as text from "@civicsmith/intake-text";
import * as authority from "@civicsmith/kernel-authority";
import * as instance from "@civicsmith/kernel-instance";
import * as content from "@civicsmith/slice-content";
import * as determinations from "@civicsmith/slice-determinations";
import * as find from "@civicsmith/slice-find";
import * as followReadings from "@civicsmith/slice-follow-readings";
import * as following from "@civicsmith/slice-following";
import * as registerImports from "@civicsmith/slice-register-imports";
import * as registerList from "@civicsmith/slice-register-list";
import * as successRecords from "@civicsmith/slice-success-records";
import * as analysis from "@civicsmith/substrate-analysis";
import * as analysisProposals from "@civicsmith/substrate-analysis-proposals";
import * as calendar from "@civicsmith/substrate-calendar";
import * as datasets from "@civicsmith/substrate-datasets";
import * as entities from "@civicsmith/substrate-entities";
import * as judgments from "@civicsmith/substrate-judgments";
import * as law from "@civicsmith/substrate-law";
import * as likeCases from "@civicsmith/substrate-like-cases";
import * as money from "@civicsmith/substrate-money";
import * as moneySums from "@civicsmith/substrate-money-sums";
import * as binding from "@civicsmith/substrate-norm-binding";
import * as norms from "@civicsmith/substrate-norms";
import * as obligations from "@civicsmith/substrate-obligations";
import * as officeActs from "@civicsmith/substrate-office-acts";
import * as organisations from "@civicsmith/substrate-organisations";
import * as personActs from "@civicsmith/substrate-people";
import * as policies from "@civicsmith/substrate-policies";
import * as standards from "@civicsmith/substrate-standards";
import * as ties from "@civicsmith/substrate-ties";
import * as time from "@civicsmith/substrate-time";
import * as traverse from "@civicsmith/substrate-traverse";
import { actsIn, gap, keysIn, misnamed, type Reading, type Screen, type ScreenView } from "@civicsmith/ui-shell";
import { calculation } from "../src/calculation.ts";
import { numberGiven, recipeOf } from "../src/calculation-forms.ts";
import { dueDate, windowOf } from "../src/due-date.ts";
import { moneyTrail } from "../src/money.ts";
import { cleared, uncountedInForm } from "../src/money-page.ts";
import { originSaid } from "../src/office-origins.ts";
import { OPS } from "../src/ops.ts";
import { people } from "../src/people.ts";
import { person } from "../src/person.ts";
import { heldFor } from "../src/person-stating.ts";
import { power } from "../src/power.ts";
import { proceeding } from "../src/proceeding.ts";
import { PARTY_ROLES } from "../src/proceeding-forms.ts";
import { standard } from "../src/standard.ts";
import { timeline } from "../src/timeline.ts";
import { eventSaid } from "../src/timeline-page.ts";

const NOW = Date.parse("2026-12-24T12:00:00.000Z");
const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });
const UNREAD: Reading<never> = { is: "refused", refusal: { code: "failed" }, op: null };
const NAMES = {
  entity: (id: string) => ({ label: `Name of ${id}`, kind: "office" }),
  document: () => ({ name: "City roster", address: null }),
  event: () => ({ kind: "meeting", when: null, putOff: false, participants: [], concerns: [] }),
};
const named = (given: unknown): Reading<never> => yes({ given, names: NAMES });
const page = (...items: readonly unknown[]) => ({ items, next: null, removed: [] });

/** An act as a screen offers it. */
type Offered = {
  readonly op: string;
  readonly row: string;
  readonly options: {
    readonly key?: string;
    readonly label?: unknown;
    readonly reason?: string;
    readonly args: (given: object) => unknown;
    readonly first?: (args: object, given: object, send: unknown) => Promise<unknown>;
    readonly then?: (answer: object) => void;
  };
};
/** Every act of a view, with the row it stands in. */
function offered(view: unknown, row = ""): readonly Offered[] {
  if (typeof view !== "object" || view === null) return [];
  const at = view as { readonly is?: string; readonly place?: string; readonly op?: string; readonly options?: object };
  if (at.is === "act") return [{ ...at, row } as unknown as Offered];
  return Object.values(view).flatMap((one) => offered(one, at.is === "placed" ? `${row}/${at.place}` : row));
}

/** What opens beneath the rows of the tables of a view. */
function panels(view: unknown): readonly unknown[] {
  if (typeof view !== "object" || view === null) return [];
  const at = view as { readonly rows?: readonly unknown[]; readonly panel?: (row: unknown) => unknown };
  if (typeof at.panel === "function") return (at.rows ?? []).map(at.panel);
  return Object.values(view).flatMap(panels);
}

/** The ids of the figures in a view's tables, in the order of the rows. */
function rowIds(view: unknown): readonly string[] {
  if (typeof view !== "object" || view === null) return [];
  const at = view as {
    readonly rows?: readonly { readonly fact: { readonly id: string } }[];
    readonly panel?: unknown;
  };
  if (typeof at.panel === "function") return (at.rows ?? []).map(({ fact: { id } }) => id);
  return Object.values(view).flatMap(rowIds);
}

/** What choosing in a field of a view does at once. */
function choosing(view: unknown, name: string): (value: string) => void {
  const found = (at: unknown): ((value: string) => void) | undefined => {
    if (typeof at !== "object" || at === null) return undefined;
    const { name: is, atOnce } = at as { name?: string; atOnce?: { choose: (value: string) => void } };
    if (is === name && atOnce !== undefined) return atOnce.choose;
    return Object.values(at)
      .map(found)
      .find((one) => one !== undefined);
  };
  const choose = found(view);
  assert.ok(choose, name);
  return choose;
}

/** What a button of a view does. */
function pressed(view: unknown, key: string): (given: object) => void {
  const found = (at: unknown): { readonly does: (given: object) => void } | undefined => {
    if (typeof at !== "object" || at === null) return undefined;
    if ("key" in at && at.key === key && "does" in at) return at as unknown as { does: (given: object) => void };
    return Object.values(at)
      .map(found)
      .find((one) => one !== undefined);
  };
  const button = found(view);
  assert.ok(button, key);
  return button.does;
}

type Given = {
  readonly subject?: string;
  readonly within?: string;
  readonly memory?: object;
  readonly readings: object;
};
/** A screen as it stands with what is given: the words it says, the acts it offers, and all it is made of, as text. */
function drawn<R, M>(screen: Screen<R, M>, { subject, within, memory, readings }: Given) {
  const remembered: object[] = [];
  const gone: string[] = [];
  const view = screen.draw({
    address: { subject: subject ?? null, within: within ?? null, secret: null },
    beside: null,
    me: { member: "ana" },
    readings,
    memory: { ...screen.memory, ...memory },
    remember: (more: object) => remembered.push(more),
    offers: () => true,
    go: (to: unknown) => gone.push(JSON.stringify(to)),
    liking: { theme: "device", pace: "promptly", sounds: false, language: "en" },
    now: () => NOW,
  } as unknown as ScreenView<R, M>);
  const offers = offered(view);
  // The shell throws at two acts that nothing tells apart, and the whole page with it.
  const told = offers.map(({ op, row, options: { key, label } }) => JSON.stringify([op, row, key, label]));
  assert.equal(new Set(told).size, told.length);
  const act = (op: { readonly name: string }) => offers.find((one) => one.op === op.name)?.options;
  return {
    view,
    keys: keysIn(view) as readonly string[],
    acts: actsIn(view),
    text: JSON.stringify(view),
    act,
    remembered,
    gone,
  };
}

const CLERK = {
  id: "ENT-1",
  kind: "person",
  label: "Asha Rao",
  aliases: ["Asha Rao", "A. Rao"],
  identifiers: [],
  registered: "2026-10-05T10:00:00.000Z",
  removed: [],
};
const line = (more: object = {}) => ({
  id: "LIN-1",
  kind: "holds",
  from: { entity: "ENT-1" },
  to: { entity: "ENT-2" },
  role: null,
  capacity: "appointed",
  title: "City Clerk",
  valid: { valid: { from: "2021-03", to: null, precision: "edtf" } },
  basis: { passage: { document: "INFO-1", extent: { kind: "pdf-page", page: 0, ref: "page 1" } } },
  assertion: { scale: "capture", letter: "B" },
  ends: null,
  machineWritten: false,
  by: "ana",
  at: "2026-10-05T10:00:00.000Z",
  withdrawn: null,
  ...more,
});
/** A page about somebody or something, with nothing recorded of it but what is given. */
const about = (entity: object, more: object = {}, readings: object = {}, memory: object = {}) =>
  drawn(person, {
    memory,
    readings: {
      page: yes({
        given: { ...CLERK, ...entity },
        more: {
          lines: named(page()),
          relations: named([]),
          documents: named(page()),
          count: yes(page()),
          naming: yes({ given: page(), more: {} }),
          events: named(page()),
          claims: named({ standing: [], withdrawn: [], removed: [] }),
          graph: named({ paths: [], atDepth: [], hubs: [], truncated: null, removed: [] }),
          removedLines: yes(page()),
          ...more,
        },
      }),
      registers: yes(page()),
      ...readings,
    },
  });

// canon:rzqj80 — Every use of another package names an item of its contract
test("each op is asked for by its own name", () => {
  const ops = {
    ...instance,
    ...review,
    ...find,
    ...followReadings,
    ...following,
    ...registerImports,
    ...registerList,
    ...successRecords,
    ...ties,
    ...time,
    ...calendar,
    ...judgments,
    ...norms,
    ...obligations,
    ...officeActs,
    ...traverse,
    ...entities,
    ...organisations,
    ...personActs,
    ...text,
    ...content,
    ...determinations,
    ...authority,
    ...law,
    ...policies,
    ...standards,
    ...money,
    ...moneySums,
    ...datasets,
    ...likeCases,
    ...analysis,
    ...analysisProposals,
    ...norms,
    ...binding,
    // Two owners give one name to different acts, which these screens hold apart.
    relationsOf: entities.relationsOf,
    linesOf: organisations.linesOf,
    expunge: organisations.expunge,
    search: find.search,
    withdrawMoneyFact: money.withdrawFact,
    withdrawNormFact: norms.withdrawFact,
    normRelationsOf: norms.relationsOf,
  };
  assert.deepEqual(misnamed(OPS, ops as unknown as Parameters<typeof misnamed>[1]), []);
});

// canon:3j471j — People
test("a record that follows nobody, a search that finds nobody and a list that couldn't be read say different things", () => {
  const none = { list: yes({ rows: [], next: null }) };
  const empty = drawn(people, { readings: none }).keys;
  const sought = drawn(people, { readings: none, memory: { words: "Alvarez" } }).keys;
  const unread = drawn(people, { readings: { list: UNREAD } }).keys;
  const said = ["screen.people.none", "screen.people.none-found", "screen.shell.could-not-read"];
  assert.deepEqual(
    [empty, sought, unread].map((keys) => said.filter((key) => keys.includes(key))),
    said.map((key) => [key]),
  );
});

// canon:4wkwsy — Open “The officials you deal with”: check the offices and who holds them, then confirm the list
test("People opens on the offices by their address, and says of each who holds it by what source, or that it can't tell", () => {
  const asks = people.asks({ subject: "offices", within: null, secret: null }, people.memory, null, null, () => NOW);
  assert.ok(JSON.stringify(asks.list).includes('"kinds":["office"]'));
  const office = { ...CLERK, id: "ENT-2", kind: "office", label: "City Clerk" };
  const listed = (at: object) =>
    drawn(people, {
      subject: "offices",
      readings: {
        list: yes({
          rows: [{ entity: office, documents: yes(page()), who: named({ of: "office", at: { ...at, removed: [] } }) }],
          next: null,
        }),
      },
    });
  const held = listed({ holder: "ENT-1", line: line() });
  assert.ok(held.keys.includes("screen.subject.held-by"));
  assert.ok(held.text.includes("City roster") && held.text.includes("page 1"));
  const untold = listed({ holder: null, undetermined: "no_line_covers", lines: [] }).keys;
  assert.ok(untold.includes("organisations.no_line_covers"));
});

// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
test("an administrator who said that an office is another is given those words alone, and not what a later one said of that other", () => {
  const latest = { correctedTo: "ENT-8", by: "ana", at: "2026-10-05T10:00:00.000Z" };
  const names = { ...NAMES, entity: (id: string) => ({ label: `Office ${id}`, kind: "office" }) };
  const origin = yes({ given: [{ office: "ENT-2", seeded: null, latest, readAs: "ENT-9" }], names });
  const told = JSON.stringify(originSaid(origin, "ENT-2", undefined));
  const [really, by, onward] = ["Office ENT-8", "office-corrected", "Office ENT-9"].map((one) => told.indexOf(one));
  assert.ok(Number(really) > 0 && Number(really) < Number(by) && Number(by) < Number(onward));
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("documents that couldn't be counted are not said to be none", () => {
  const row = (documents: Reading<never>) =>
    drawn(people, { readings: { list: yes({ rows: [{ entity: CLERK, documents, who: null }], next: null }) } }).keys;
  assert.ok(row(yes(page())).includes("screen.subject.named-in-none"));
  assert.ok(row(UNREAD).includes("screen.subject.count-unread"));
  assert.ok(!row(UNREAD).includes("screen.subject.named-in-none"));
});

// canon:rtc5ed — The member sees their positions over time, from council seats and appointment records, each dated and cited
test("a position is shown with its source, and one with no stated end is never said to be current", () => {
  const { keys, text } = about({}, { lines: named(page(line())) });
  assert.ok(text.includes("City roster") && text.includes("page 1"));
  assert.ok(keys.includes("screen.subject.no-end"));
  const undated = about({}, { lines: named(page(line({ valid: { valid: { from: null, to: null } } }))) }).keys;
  assert.ok(undated.includes("screen.subject.no-dates"));
});

// canon:27322k — Person
test("what was withdrawn stays readable, with who withdrew it and why, and can't be withdrawn again", () => {
  const withdrawn = { by: "bo", at: "2026-10-06T10:00:00.000Z", reason: "The roster named another person." };
  const { keys, acts, text } = about({}, { lines: named(page(line({ withdrawn }))) });
  assert.ok(keys.includes("screen.person.withdrawn-by") && text.includes(withdrawn.reason));
  assert.ok(!acts.includes(OPS.withdrawLine.name));
});

// canon:j4vmk8 — Where two records may be the same person, the member records a graded claim; records are never merged
test("two records are claimed the same only of persons, and an organization's offices say which records they keep", () => {
  const identity = named({ person: "ENT-1", records: ["ENT-1"], claims: [], removed: [] });
  assert.ok(about({}, { identity }).acts.includes(OPS.claimIdentity.name));
  const post = line({
    kind: "post_in",
    from: { entity: "ENT-2" },
    to: { entity: "ENT-1" },
    capacity: null,
    title: null,
  });
  const { acts, keys } = about(
    { kind: "body" },
    {
      offices: yes({ given: page(post), more: { "keeps ENT-2": UNREAD } }),
      officeNames: named(page(post)),
    },
    {},
    { stating: "its-office custodian_of" },
  );
  assert.ok(!acts.includes(OPS.claimIdentity.name));
  assert.ok(acts.includes(OPS.recordLine.name) && acts.includes(OPS.followSubject.name));
  // What an office keeps wasn't read here, and so isn't said to be nothing.
  assert.ok(keys.includes("screen.person.keeps-unread") && !keys.includes("screen.person.keeps-none"));
});

// canon:k8hng6 — A member decides each identity claim and its grade, never above what its basis earns
test("a claim is offered no grade above what it rests on earns", () => {
  const identity = named({ person: "ENT-1", records: ["ENT-1"], claims: [], removed: [] });
  const offered = (claimBasis: string) =>
    about({}, { identity }, {}, { claimBasis }).keys.flatMap((key) => /^mark\.grade\.(.)\.name$/.exec(key)?.[1] ?? []);
  assert.deepEqual(offered("name"), ["C", "D"]);
  assert.deepEqual(offered("memberWord"), []);
});

// canon:wpkmfe — A resolution at D exists only as a member's testimony with its author, date and stated basis
test("a name nobody matched is offered to be matched only where it is one they go by", () => {
  const reference = (text: string) => ({
    reference: { passage: line().basis.passage, text, key: null, name: null },
    unresolved: true,
  });
  const { acts, text } = about(
    {},
    {
      naming: yes({
        given: page("INFO-1"),
        more: {
          "held INFO-1": yes({ held: { name: "Minutes", address: null } }),
          "refs INFO-1": yes({ references: [reference("a. rao"), reference("J. Ortega")] }),
        },
      }),
    },
  );
  // One beside the name found, and the one of the form that takes any passage.
  assert.equal(acts.filter((op) => op === OPS.testify.name).length, 2);
  assert.ok(text.includes("a. rao") && !text.includes("J. Ortega"));
});

// canon:gje7x7 — Undetermined
test("a date is recorded as exact as it was written, and one that is none is asked for again", () => {
  const valid = (from: string | null, to: string | null, precision: string) => ({
    valid: { valid: { from, to, precision } },
  });
  assert.deepEqual(heldFor("2022-03", ""), valid("2022-03", null, "edtf"));
  assert.deepEqual(heldFor("2022-03-15", "2023"), valid("2022-03-15", "2023", "edtf"));
  assert.deepEqual(heldFor(" 2022-03-15 ", ""), valid("2022-03-15", null, "day"));
  assert.ok("missing" in heldFor("March 2022", ""));
});

const between = (id: string, a: string, b: string, more: object = {}) => ({
  id,
  a,
  b,
  kind: "same_as",
  basis: { identifiers: { space: "person", value: "7" } },
  ground: { found: "identifier_shared", bears: true },
  inText: null,
  grade: { scale: "subject", letter: "A" },
  note: "",
  by: "bo",
  at: "2026-10-05T10:00:00.000Z",
  withdrawn: null,
  ...more,
});
// canon:j4vmk8 — Where two records may be the same person, the member records a graded claim; records are never merged
test("a claim is told of the two records it is about, and what both have is no reason that they are two", () => {
  const own = between("IDC-1", "ENT-1", "ENT-7");
  const claims = [own, between("IDC-2", "ENT-7", "ENT-8")];
  const { text, keys } = about(
    {},
    {
      identity: named({ person: "ENT-1", records: ["ENT-1", "ENT-7", "ENT-8"], claims, removed: [] }),
      claims: named({ standing: [own], withdrawn: [], removed: [] }),
    },
  );
  assert.equal(text.split('"ENT-7"').length - 1, 2);
  assert.ok(text.includes('"ENT-8"') && keys.includes("screen.person.same-through"));
  // One that says otherwise joins no record to this one, so the cluster has nothing of it.
  const ground = { found: "identifier_shared", bears: false };
  const apart = about(
    {},
    {
      identity: named({ person: "ENT-1", records: ["ENT-1"], claims: [], removed: [] }),
      claims: named({ standing: [{ ...own, kind: "not_same_as", ground }], withdrawn: [], removed: [] }),
    },
  ).keys;
  assert.ok(apart.includes("people.claim-though.identifier_shared"));
  assert.ok(!apart.some((key) => key.startsWith("people.claim-because.")));
});

// canon:27322k — Person
test("an office that answers for its own organization is told of in both places", () => {
  const post = line({ kind: "post_in", from: { entity: "ENT-2" }, to: { entity: "ENT-1" } });
  const answers = line({ id: "LIN-5", kind: "responsible_for", from: { entity: "ENT-2" }, to: { entity: "ENT-1" } });
  const { acts } = about(
    { kind: "body" },
    {
      lines: named(page(answers)),
      offices: yes({
        given: page(post),
        more: { "keeps ENT-2": yes({ keeps: { given: page(answers), names: NAMES } }) },
      }),
      officeNames: named(page(post)),
    },
  );
  assert.equal(acts.filter((op) => op === OPS.withdrawLine.name).length, 2);
});

const mayName = (...references: readonly object[]) => ({
  naming: yes({ given: page("INFO-1"), more: { "refs INFO-1": yes({ references }) } }),
});
const unmatched = (key: string | null) => ({
  reference: { passage: line().basis.passage, text: "A. Rao", key, name: null },
  unresolved: true,
});
// canon:27322k — Person
test("two people of one name in one place are two to match, and a match to somebody else is told as that", () => {
  const { acts, act, remembered } = about({}, mayName(unmatched("1"), unmatched("2")));
  assert.equal(acts.filter((op) => op === OPS.testify.name).length, 3, "two, and the form for any passage");
  act(OPS.resolve)?.then?.({ written: [{ reference: unmatched("1").reference, entity: "ENT-9" }] });
  const after = about(
    {},
    {},
    { elsewhere: yes([{ id: "ENT-9", label: "Another Rao", kind: "person" }]) },
    remembered[0],
  );
  assert.ok(after.keys.includes("screen.person.matched-elsewhere") && after.text.includes("Another Rao"));
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("nothing is said to be nowhere while it is still asked for, was cut, or is held as something else", () => {
  const claiming = (more: object) => ({
    claimBasis: "corroborated",
    whom: { ...person.memory.whom, claim: { words: "", chosen: { id: "ENT-7", label: "Z", kind: "person" } }, ...more },
  });
  const identity = named({ person: "ENT-1", records: ["ENT-1"], claims: [], removed: [] });
  const sought = { ...person.memory.source, state: { words: "x", chosen: null } };
  const cut = { ...page(), next: "p" };
  const graph = named({ paths: [], atDepth: [], hubs: [{ node: "ENT-1" }], truncated: null, removed: [] });
  const cases: readonly (readonly [says: string, never: string, keys: readonly string[]])[] = [
    [
      "screen.shell.loading",
      "screen.person.may-name-unread",
      about({}, { naming: yes({ given: page("INFO-1"), more: { "refs INFO-1": { is: "waiting" } } }) }).keys,
    ],
    [
      "screen.person.none-on-page",
      "screen.person.may-name-none",
      about({}, { naming: yes({ given: cut, more: {} }) }).keys,
    ],
    ["screen.person.connections-cut", "screen.person.connections-none", about({}, { graph }).keys],
    [
      "screen.person.shared-none-cut",
      "screen.person.shared-none",
      about({}, { identity }, { ownLines: named(cut), otherLines: named(page()) }, claiming({})).keys,
    ],
    [
      "screen.shell.could-not-read",
      "screen.person.shared-none",
      about({}, { identity }, { ownLines: UNREAD, otherLines: named(page()) }, claiming({})).keys,
    ],
    [
      "screen.subject.whom-only-this",
      "screen.subject.whom-none",
      about({}, { identity }, { "whom-claim": yes(page(CLERK)) }, claiming({ claim: { words: "rao", chosen: null } }))
        .keys,
    ],
    [
      "screen.subject.source-none-cut",
      "screen.subject.source-none",
      about(
        {},
        {},
        { "source-state": yes({ documents: [], unread: false, lanes: [{ searched: false }] }) },
        { stating: "person belongs_to", source: sought },
      ).keys,
    ],
  ];
  for (const [says, never, keys] of cases)
    assert.deepEqual([says, keys.includes(says), keys.includes(never)], [says, true, false]);
});

// canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
// canon:xqy2n0 — `ui/subjects`: the screens of what the record follows
test("a picture says what each thing and step is, and has no name only for what the record has none for", () => {
  const drawnBy = (hop: object, names: object = NAMES) =>
    about(
      {},
      {
        graph: yes({
          given: {
            paths: [
              {
                hops: [
                  {
                    id: "h",
                    leaves: "ENT-1",
                    forward: true,
                    cites: [],
                    undetermined: false,
                    presented: { presented: "graded", grade: { scale: "connection", letter: "B" } },
                    ...hop,
                  },
                ],
              },
            ],
            atDepth: [],
            hubs: [],
            truncated: null,
            removed: [],
          },
          names,
        }),
      },
    ).keys;
  const [money, time, owed] = ["money", "time", "obligations"].map((name) => `@civicsmith/substrate-${name}`);
  const paid = drawnBy({ owner: money, kind: "flow", reaches: "MNY-1" });
  assert.ok(paid.includes("screen.shell.graph-payment") && !paid.includes("screen.shell.graph-unnamed"));
  const unread = drawnBy({ owner: money, kind: "flow", reaches: "ENT-3" }, { ...NAMES, entity: () => "unread" });
  assert.ok(unread.includes("screen.subject.name-unread") && !unread.includes("screen.shell.graph-unnamed"));
  const concerned = drawnBy({ owner: time, kind: "event_concerns", reaches: "EVT-1" });
  assert.ok(concerned.includes("screen.explore.step-concerns") && concerned.includes("time.meeting"));
  assert.ok(!concerned.includes("screen.explore.kind-took-part"));
  assert.ok(drawnBy({ owner: owed, kind: "owes", reaches: "DUT-1" }).includes("screen.explore.step-owes"));
});

// canon:ne7r9a — The receipt says what was written, by whom and when; a preview writes nothing
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
test("once a fact is stated its act stays to say so, and nothing is chosen for the next", () => {
  const before = about({}, {}, {}, { stating: "person belongs_to", statedBy: "document" });
  const act = before.act(OPS.recordLine);
  act?.then?.({});
  const after = { ...(before.remembered[0] as { stating: string; statedBy: string }) };
  assert.deepEqual([after.stating, after.statedBy], ["", ""]);
  assert.equal(about({}, {}, {}, after).act(OPS.recordLine)?.key, act?.key);
});

// canon:r449qm — A register behind a member's account or a fee is read only at that member's act
test("a register that isn't open is followed as that, and a number that is somebody else's is said to be", () => {
  const register = { register: "REG", name: "Licenses", access: "fee", asksOne: ["license"] };
  const { act, keys } = about(
    {},
    {},
    {
      registers: yes(page(register)),
      toFollow: named({ address: "https://a.example/7", identifier: "7", entity: "ENT-9" }),
    },
    { following: { register: "REG", is: "license", value: "7" } },
  );
  const args = act(OPS.followSubject)?.args({ chosen: () => "weekly" }) as { settings: { access: string } };
  assert.equal(args.settings.access, "fee");
  assert.ok(keys.includes("follow-readings.fee") && keys.includes("screen.person.follow-somebody"));
});

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
test("two terms in one post are told apart where one is chosen to be removed for good", () => {
  const terms = ["2016", "2020"].map((from, nth) =>
    line({ id: `LIN-${nth}`, valid: { valid: { from, to: null } }, withdrawn: null }),
  );
  const { text } = about({}, { lines: named(page(...terms)) });
  const [first, second] = terms.map(({ id }) => text.slice(text.indexOf(`"line ${id}"`)).slice(0, 2_000));
  assert.ok(first?.includes('"2016"') && second?.includes('"2020"'));
});

// canon:d5kpaf — An expunging leaves a tombstone, never the content
test("what was removed for good of a person is told from both reads, with its ground and its order, and is never said to be nothing where a read failed", () => {
  const removed = (what: string, more: object = {}) => ({
    what,
    ground: "confidential",
    named: null,
    by: "bo",
    at: "2026-10-06T10:00:00.000Z",
    ...more,
  });
  const order = { ground: "court_order", named: "Order of October 2" };
  const told = about(
    {},
    { removedLines: yes(page(removed("line", order))), removedFacts: yes(page(removed("identity_claim"))) },
  );
  for (const key of ["organisations.line", "store.court_order", "organisations.identity_claim", "store.confidential"])
    assert.ok(told.keys.includes(key), key);
  assert.ok(told.text.includes("Order of October 2"));
  const unread = about({}, { removedLines: UNREAD, removedFacts: yes(page()) });
  assert.ok(!unread.keys.includes("screen.person.removed-lines-none"));
  assert.ok([told, unread].every(({ keys }) => keys.includes("screen.person.removed-elsewhere")));
});

// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
test("a follow whose looks bring nothing says why, and what our own copy held back is never the source's failing", () => {
  const told = (failing: object) => {
    const follow = {
      follow: "FOLLOW-1",
      subject: { of: "register_query", identifier: "7" },
      settings: { every: "weekly" },
      running: { runs: true, overdue: false },
      failing: { since: "2026-12-08T10:00:00Z", other: null, ...failing },
    };
    return about({}, { follows: yes(page(follow)) }).keys;
  };
  const says = (code: "unreachable" | "leads_elsewhere" | "stopped_here" | "held_by_our_pacing"): string =>
    codeWord("following", code);
  const last = (why: string, leadsTo: string | null = null) => ({ why, leadsTo });
  // Beside each count stands the reason of its own sort, whichever the last was of.
  const theirs = told({ times: 2, heldBack: 1, ...last("stopped_here"), other: last("unreachable") });
  const [counted, why, held, ours] = [
    "screen.watched.failing",
    says("unreachable"),
    "screen.watched.failing-held",
    says("stopped_here"),
  ].map((key) => theirs.indexOf(key)) as [number, number, number, number];
  assert.ok(-1 < counted && counted < why && why < held && held < ours);
  const own = told({ times: 0, heldBack: 3, ...last("held_by_our_pacing") });
  assert.ok(own.includes("screen.watched.failing-held-alone") && own.includes(says("held_by_our_pacing")));
  assert.ok(!own.includes("screen.watched.failing"));
  const led = told({ times: 1, heldBack: 0, ...last("leads_elsewhere", "https://b.example") });
  assert.ok(led.includes(says("leads_elsewhere")) && led.includes("screen.watched.moved-to"));
});

// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
test("a match reported as wrong isn't counted as one, and an event put off has no day", () => {
  const match = (disputed: object | null) => ({ document: "INFO-1", strongest: { disputed } });
  const documents = yes(page(match(null), match({ by: "bo" })));
  const { keys } = drawn(people, {
    readings: { list: yes({ rows: [{ entity: CLERK, documents, who: null }], next: null }) },
  });
  assert.ok(keys.includes("screen.subject.named-in-one") && keys.includes("screen.subject.named-in-reported"));
  const event = {
    id: "EVT-1",
    kind: "meeting",
    status: "postponed",
    putOff: true,
    when: { value: "2026-11-02", precision: "day", zone: "UTC" },
    where: null,
    participants: [],
    removed: [],
    participantsRemoved: [],
    attestations: [],
  };
  const told = about({}, { events: named(page(event)) }).keys;
  assert.ok(told.includes("screen.person.event-put-off") && told.includes("screen.person.event-concerns"));
});

// canon:3j471j — People
test("a post with no stated end is said of whoever may hold it, and a parent that can't be told is not left out", () => {
  const row = (entity: object, who: object) =>
    drawn(people, {
      readings: {
        list: yes({ rows: [{ entity: { ...CLERK, ...entity }, documents: yes(page()), who: named(who) }], next: null }),
      },
    }).keys;
  const held = { entity: "ENT-1", lines: [], held: [], truncated: false, removed: [], linesRemoved: [] };
  const keys = row({}, { of: "person", posts: page(line()), on: yes(held), day: "2026-12-24" });
  assert.ok(keys.includes("screen.subject.no-end"));
  const undetermined = [{ line: line({ kind: "part_of" }), why: "x" }];
  assert.ok(
    row({ kind: "body" }, { of: "organization", at: { ...held, undetermined } }).includes(
      "organisations.line_undetermined",
    ),
  );
});

// ---- the Timeline ----

// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
test("an event is told by what it concerned, with its number, the other party and the larger event, wherever it was read", () => {
  const LABELS = [
    { id: "ENT-1", label: "City Council", kind: "body" },
    { id: "ENT-5", label: "Harbour lease", kind: "contract" },
    { id: "ENT-6", label: "Acme Paving", kind: "institution" },
  ] as const;
  const award = {
    ...{ ...EVENT, kind: "award", concerns: ["ENT-1", "ENT-5"] },
    participants: [{ entity: "ENT-6", role: "recipient", vote: null, attestation: "ATT-1" }],
  };
  const texts = (event: object, names: object | null = null) => JSON.stringify(eventSaid({ event, names } as never));
  const numbers = new Map([["ENT-5", ["2041-17"]]]);
  const told = { labels: { is: "read", value: LABELS }, numbers, larger: { ...EVENT, kind: "meeting" } };
  const read = texts({ ...award, told });
  const said = ["screen.matter.concerning", "Harbour lease (2041-17)", "City Council", "Acme Paving", "time.meeting"];
  const places = said.map((one) => read.indexOf(one));
  assert.ok(places[0] !== -1 && places.every((at, nth) => nth === 0 || at > (places[nth - 1] ?? 0)), read);
  const names = {
    entity: (id: string) => LABELS.find((one) => one.id === id) ?? null,
    numbers: (id: string) => numbers.get(id) ?? [],
  };
  assert.ok(texts(award, names).includes("Harbour lease (2041-17)"));
  assert.ok(texts({ ...award, concerns: [] }, names).includes("screen.matter.concerned-untold"));
  // Of more events than are told so at once, what is not told isn't said to be unknown.
  const bare = texts({ ...award, told: null }, names);
  assert.ok(!bare.includes("Harbour lease") && !bare.includes("concerned-untold"), bare);
});

const day = (value: string, precision = "day") => ({ value, precision, zone: "America/Los_Angeles" });
const FROM = { document: "INFO-1", extent: { kind: "pdf-page", page: 6, ref: "page 7" } };
const happened = (id: string, when: object | null, more: object = {}) => ({
  id,
  lane: "what_they_did",
  kind: "vote",
  when,
  cites: [FROM],
  concerns: ["ENT-1"],
  source: "time",
  ...more,
});
const lined = (whatTheyDid: readonly object[], more: object = {}, asked: object = {}) =>
  yes({
    given: {
      over: ["ENT-1"],
      from: null,
      to: null,
      asOf: "",
      whatTheyDid,
      whatWeDid: [],
      refused: [],
      removed: [],
      ...more,
    },
    more: asked,
  });
const timed = (readings: object, memory: object = {}) =>
  drawn(timeline, {
    subject: "ENT-1",
    memory,
    readings: { subjects: yes([{ id: "ENT-1", label: "Coliseum lease", kind: "contract" }]), ...readings },
  });
const typing = (typed: Record<string, string> = {}, chosen: object = {}, ticked: object = {}) => ({
  typed: (name: string) => typed[name] ?? "",
  chosen: (name: string) => (chosen as Record<string, string>)[name] ?? null,
  ticked: (name: string) => (ticked as Record<string, readonly string[]>)[name] ?? [],
  reason: "Because the minutes say so.",
});

// canon:brye5m — A timeline is read over a stated set; bands are shown as bands, and an undated item as "placed nowhere"
// canon:v6yft8 — The two lanes are never interleaved as one
test("each item stands in its own lane, a month stays a month, and what has no date is listed apart", () => {
  const { keys } = timed({
    line: lined([happened("EVT-1", day("2024-03", "edtf")), happened("EVT-2", null)], {
      whatWeDid: [happened("STP-1", day("2026-09-04"), { lane: "what_we_did", source: "steps", kind: "started" })],
      refused: [{ source: "money", code: "failed" }],
    }),
  });
  assert.ok(keys.includes("time.what_they_did") && keys.includes("time.what_we_did"));
  assert.ok(keys.includes("screen.timeline.month-known"));
  assert.ok(keys.includes("screen.timeline.undated-apart"));
  // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
  assert.ok(keys.includes("screen.timeline.source-unread"));
});

// canon:tqqcs0 — The member sees the order worked out from the dates
test("two events whose dates leave their order open are asked about and said to be so, and a cited order is told as cited", () => {
  const pair = [happened("EVT-1", day("2024-03", "edtf")), happened("EVT-2", day("2024-03", "edtf"))];
  const told = (order: string, by: string | null) =>
    timed({ line: lined(pair, {}, { "order EVT-1 EVT-2": yes({ order: { order, by, precedes: null } }) }) }).keys;
  assert.ok(told("undetermined", null).includes("screen.timeline.order-open"));
  assert.ok(told("after", "precedes").includes("screen.timeline.order-cited"));
  const settled = told("before", "dates");
  assert.ok(!settled.includes("screen.timeline.order-open") && !settled.includes("screen.timeline.order-cited"));
});

// canon:tqqcs0 — The member sees the order worked out from the dates
test("an event whose date spans others that don't stand next to it is said to be open against each of them", () => {
  const items = [
    happened("EVT-1", day("2024", "edtf")),
    happened("EVT-2", day("2024-03-01")),
    happened("EVT-3", day("2024-05-01")),
  ];
  const { text } = timed({ line: lined(items) });
  assert.match(text, /"screen\.timeline\.order-others","values":\{"count":"1"\}/);
  const apart = timed({ line: lined(items.slice(1)) }).keys;
  assert.ok(!apart.includes("screen.timeline.order-others"));
});

// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
test("settling an open order offers the two events and chooses neither", () => {
  const pair = [happened("EVT-1", day("2024-03", "edtf")), happened("EVT-2", day("2024-03", "edtf"))];
  const about = named({ items: [EVENT, { ...EVENT, id: "EVT-2" }, { ...EVENT, id: "EVT-3" }], more: false });
  const { act } = timed(
    { line: lined(pair), "about-ENT-1": about },
    { form: "link", relation: "precedes", pair: ["EVT-1", "EVT-2"] },
  );
  assert.deepEqual(act(OPS.relateEvents)?.args(typing({}, { "other-0": "EVT-2" })), {
    missing: "screen.timeline.two-needed",
  });
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("an event not read whole, days chosen, a source unread and an unknown thing are each said, and never taken for none", () => {
  const line = lined([happened("EVT-9", day("2024-03-01"))]);
  assert.ok(timed({ line, "about-ENT-1": UNREAD }).keys.includes("screen.timeline.event-unread"));
  const canceled = named({ items: [{ ...EVENT, id: "EVT-9", status: null }], more: false });
  assert.ok(timed({ line, "about-ENT-1": canceled }).keys.includes("screen.timeline.status-untold"));
  const chosen = timed({ line: lined([]) }, { from: "2024-01-01" }).keys;
  assert.ok(chosen.includes("screen.timeline.days-only") && chosen.includes("screen.timeline.none-in-days"));
  const unread = timed({ line: lined([], { refused: [{ source: "time", code: "failed" }] }) }).keys;
  assert.ok(!unread.includes("screen.timeline.none"));
  const absent = timed({ line: lined([]), subjects: yes([{ id: "ENT-1", label: null, kind: null }]) });
  assert.ok(absent.keys.includes("screen.timeline.absent") && !absent.acts.includes(OPS.holdEvent.name));
});

// canon:5zvp8j — Every wait says by when; dates are written out, and times carry their zone
test("a date that is about, a span or open at an end is written out", () => {
  const shown = (value: string) => timed({ line: lined([happened("EVT-1", day(value, "edtf"))]) });
  assert.ok(shown("2022-03~").keys.includes("screen.subject.date-about"));
  assert.ok(shown("2022-03/..").keys.includes("screen.subject.date-or-later"));
  for (const value of ["2022-03~", "2022-03-01/2022-03-10", "202X", "2022-XX"])
    assert.ok(!shown(value).text.includes(value), value);
});

const EVENT = {
  id: "EVT-1",
  kind: "vote",
  kindBy: null,
  status: "scheduled",
  statusBy: null,
  putOff: false,
  when: day("2024-01-12"),
  where: null,
  participants: [],
  concerns: ["ENT-1"],
  within: null,
  attestations: [
    {
      id: "ATT-1",
      by: { datedFact: "DTF-1", passage: FROM },
      directness: "direct",
      grade: { scale: "capture", letter: "B" },
      governs: true,
      inText: true,
    },
  ],
  aliases: [],
  removed: [],
  participantsRemoved: [],
};
const EVENTS = { items: [EVENT], more: false };
const CHOSEN = { words: "", chosen: { passage: FROM, document: { name: "Minutes", address: null }, excerpt: null } };
// canon:dmcqcw — The member records an event from a cited passage
test("an event rests on a passage with a date its document states, or on the member's word, and never on a passage alone", () => {
  const fact = { id: "DTF-1", passage: FROM, kind: "meeting", value: day("2024-01-12"), method: "read", inText: true };
  const { act } = timed({ line: lined([]), dates: yes([fact]) }, { form: "event", says: "document", source: CHOSEN });
  const args = act(OPS.holdEvent)?.args;
  const said = { "kind-0": "vote", "status-0": "scheduled" };
  assert.deepEqual(args?.(typing({}, said)), { missing: "screen.timeline.date-needed" });
  assert.deepEqual(args?.(typing({ "where-0": "Council chamber" }, { ...said, "fact-0": "DTF-1" })), {
    kind: "vote",
    status: "scheduled",
    attestation: { datedFact: "DTF-1", passage: FROM },
    where: { stated: "Council chamber" },
    concerns: ["ENT-1"],
    within: null,
  });
  const word = timed({ line: lined([]) }, { form: "event", says: "word" }).act(OPS.holdEvent)?.args;
  assert.ok("missing" in (word?.(typing({ "basis-0": "I was there.", "date-0": "March 2024" }, said)) as object));
  const kept = word?.(typing({ "basis-0": "I was there.", "date-0": "2024-03-01" }, said)) as { attestation: object };
  assert.deepEqual(kept.attestation, { testimony: { basis: "I was there.", date: "2024-03-01" } });
  // canon:5zvp8j — Every wait says by when; dates are written out, and times carry their zone
  const month = typing({ "basis-0": "I was there.", "date-0": "2024-03" }, said);
  assert.deepEqual(word?.(month), { missing: "screen.subject.zone-waiting" });
  const placed = timed({ line: lined([]), zone: yes("America/Halifax") }, { form: "event", says: "word" });
  const inPlace = placed.act(OPS.holdEvent)?.args(month) as { attestation: { testimony: { date: unknown } } };
  assert.deepEqual(inPlace.attestation.testimony.date, {
    value: "2024-03",
    precision: "edtf",
    zone: "America/Halifax",
  });
});

const FLOW = {
  key: "records-request",
  name: "A public records request",
  follows: ["contract"],
  stages: [
    { key: "sent", name: "Request sent", after: [], holds: "one", timing: null, required: "always" },
    {
      key: "answer",
      name: "Determination",
      after: ["sent"],
      holds: "one",
      timing: { due: "after", amount: 10, unit: "days" },
      required: "unless_exception",
      obligation: "DUT-1",
      relation: "answers",
      nature: "temporal",
    },
  ],
  version: 2,
  basis: { notStated: true },
  removed: [],
  by: "ana",
  at: "2026-09-30T10:00:00.000Z",
};
const stage = (key: string, state: string, more: object = {}) => ({
  stage: key,
  placed: [],
  over: false,
  removed: [],
  state,
  due: null,
  why: null,
  level: null,
  ...more,
});
const followed = (memory: object = {}, stages?: readonly object[]) =>
  drawn(timeline, {
    subject: "ENT-1",
    within: FLOW.key,
    memory,
    readings: {
      subjects: yes([{ id: "ENT-1", label: "Coliseum lease", kind: "contract" }]),
      "about-ENT-1": named(EVENTS),
      flow: yes(FLOW),
      matter: named({
        progression: FLOW.key,
        version: 2,
        entity: "ENT-1",
        stages: stages ?? [stage("sent", "present", { placed: ["INFO-1"] }), stage("answer", "overdue")],
        grade: null,
        decisions: [
          {
            stage: "answer",
            decision: "dismissed",
            version: 1,
            current: false,
            by: "bo",
            at: "",
            reason: "It came late.",
          },
        ],
      }),
    },
  });

// canon:sm6c0p — A decided question shows its decision wherever read, and a decision never hides a finding
test("a finding stays listed with the decision on it, and is decided about the version that was read", () => {
  const { keys, text, act } = followed();
  assert.ok(text.includes("It came late.") && keys.includes("screen.timeline.decision-old"));
  assert.ok(keys.includes("screen.timeline.chain-short"));
  assert.deepEqual(act(OPS.decideQuestion)?.args(typing()), {
    progression: FLOW.key,
    stage: "answer",
    version: 2,
    decision: "dismissed",
    reason: "Because the minutes say so.",
  });
  const none = followed({}, [stage("sent", "present"), stage("answer", "not_yet_due")]).keys;
  assert.ok(none.includes("screen.timeline.findings-none"));
  // canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
  const unsure = followed({}, [stage("sent", "present"), stage("answer", "undetermined")]).keys;
  assert.ok(unsure.includes("screen.timeline.findings-unsure") && !unsure.includes("screen.timeline.findings-none"));
  // canon:drcy2j — Derived questions are gathered one per progression and stage
  assert.ok(keys.includes("screen.timeline.decision-holds"));
});

// canon:vh3ss6 — Each stage states what it presupposes, how many documents it holds, when its absence is overdue, and whether it is required
test("a revised flow keeps each step's key and all that the form doesn't show, and names the version it revises", () => {
  const steps = [
    { key: "sent", name: "Request sent", after: [], amount: null, due: "none", required: "always", holds: "one" },
    {
      key: "answer",
      name: "Determination",
      after: ["sent"],
      amount: 10,
      due: "days",
      required: "always",
      holds: "one",
    },
  ];
  const { act } = followed({ tab: "flow", form: "flow", steps, source: CHOSEN });
  const given = typing(
    { "name-sent-0": "Request sent", "name-answer-0": "Answer", "amount-answer-0": "10", "statement-0": "The Act." },
    {},
    { "follows-0": ["contract"], "after-answer-0": ["sent"] },
  );
  const sent = act(OPS.declareProgression)?.args(given) as { revises: number; key: string; stages: readonly object[] };
  assert.equal(sent.key, FLOW.key);
  assert.equal(sent.revises, 2);
  assert.deepEqual(sent.stages[1], { ...FLOW.stages[1], name: "Answer", required: "always" });
  // How soon it is expected is counted from the step before, so it is never dropped for want of one.
  const loose = typing(
    { "name-sent-0": "Request sent", "name-answer-0": "Answer", "amount-answer-0": "10", "statement-0": "The Act." },
    {},
    { "follows-0": ["contract"] },
  );
  assert.deepEqual(act(OPS.declareProgression)?.args(loose), { missing: "screen.timeline.step-after-needed" });
});

test("a step added to a revised flow takes the key of none that it has or had", () => {
  const steps = [{ key: "sent", name: "", after: [], amount: null, due: "none", required: "always", holds: "one" }];
  const { view, remembered } = followed({ tab: "flow", form: "flow", steps, begun: 1 });
  pressed(view, "step-more")({});
  const [{ steps: now }] = remembered as [{ steps: readonly { key: string }[] }];
  assert.deepEqual(
    now.map(({ key }) => key),
    ["sent", "step-3-2"],
  );
});

test("each form of the timeline can be drawn with the others' ways to open", () => {
  for (const form of ["event", "who", "link", "attest", "flow"])
    timed({ line: lined([happened("EVT-1", day("2024-01-12"))]), "about-ENT-1": named(EVENTS) }, { form });
  for (const form of ["thread", "skip"]) followed({ form, says: "event" });
});

// ---- How this date was worked out ----

const TRACE = {
  rule: "records_response",
  appliesTo: "records_request",
  citation: "Cal. Gov. Code § 7922.535(a)",
  status: "in_force",
  basis: null,
  starts: "received",
  units: "days",
  amount: 10,
  count: "calendar",
  direction: "forward",
  computation: null,
  anchor: day("2026-10-02"),
  zone: "America/Los_Angeles",
  zoneFrom: "jurisdiction",
  office: null,
  tolled: [],
  runtime: { tz: "2026a", icu: "77" },
  closures: "judicial",
  skipped: [],
  roll: [
    {
      from: "2026-10-12",
      to: "2026-10-13",
      passed: [{ day: "2026-10-12", why: "closure", name: "Indigenous Peoples' Day", list: "judicial" }],
    },
  ],
  notes: [],
  calendar: {
    list: "judicial",
    office: null,
    entries: [{ year: 2026, list: "judicial", offices: null, basis: null, status: "confirmed" }],
    status: "read",
    notes: [],
  },
};
/** A status that an office may report, as `response_statuses` answers it. */
const IMPLEMENTED = {
  status: "implemented",
  differs: false,
  label: "The recommendation has been carried out",
  givenBy: [
    {
      citation: "Test Stat. § 3.40",
      appliesTo: null,
      bases: [{ profile: "port", basis: "NOT_YET_REREAD" }],
    },
  ],
};
const FACTS = { facts: yes({ ...page(), read: { sources: 1, refused: [] } }) };
// canon:ysr1g8 — The member sees how the due date was counted
// canon:2nbjma — Where the law leaves the day uncertain, the member sees "Undetermined" with both candidate dates
test("a due date says its rule, what was counted and why the day moved, and where two days are possible gives both", () => {
  const worked = (due: object, ...notes: readonly string[]) => {
    const receipt = { rule: "next_business_day", citation: null, from: "2026-10-02", to: "2026-10-05" };
    const moved = notes.includes("receipt_rule_open") ? { receipt } : {};
    const trace = {
      ...TRACE,
      ...moved,
      notes: notes.map((code) => ({ code, fills: { day: "31", from: "", to: "" } })),
    };
    return drawn(dueDate, {
      readings: { ...FACTS, worked: yes({ due, trace, basisKind: "rule", lawSet: true, removed: [] }) },
    });
  };
  const { keys, text } = worked(day("2026-10-13"));
  for (const part of [TRACE.citation, "Indigenous Peoples' Day", "2026-10-02", "2026-10-13"])
    assert.ok(text.includes(part), part);
  assert.ok(keys.includes("screen.due-date.set-by-law") && keys.includes("civil-time.confirmed"));
  const two = { candidates: [day("2026-10-13"), day("2026-10-26")] };
  const open = worked(two, "month_day_missing");
  assert.ok(open.keys.includes("screen.due-date.uncertain"));
  assert.ok(open.text.includes("2026-10-13") && open.text.includes("2026-10-26"));
  const span = worked(two, "anchor_spans_days").keys;
  assert.ok(span.includes("screen.due-date.uncertain-span") && !span.includes("screen.due-date.uncertain"));
  const received = worked(two, "receipt_rule_open").keys;
  assert.ok(
    received.includes("screen.due-date.uncertain-receipt") && received.includes("screen.due-date.received-later"),
  );
  assert.ok(!received.includes("civil-time.next_business_day"));
  assert.ok(worked(two, "rule_amended_open", "receipt_rule_open").keys.includes("screen.due-date.uncertain-other"));
  // An office that may be closed on the last day leaves the days between open, beside a rule read two ways too.
  const closed = worked(two, "rule_amended_open", "office_closures_open").keys;
  assert.ok(closed.includes("screen.due-date.uncertain-other"));
  // Of an office that may no longer be part of a body, it is said that it isn't certain whose closed days count.
  const lined = worked(two, "office_lines_open").keys;
  assert.ok(lined.includes("screen.due-date.uncertain-office") && lined.includes("civil-time.office_lines_open"));
  const endless = { candidates: [day("2026-10-13"), { ...day("2026-10-13/.."), precision: "edtf" }] };
  assert.ok(worked(endless, "office_lines_unknown").keys.includes("screen.due-date.uncertain-office"));
});

// canon:fgdedr — Only a rule may be called a deadline the law sets
test("a day that a body states and the team's own are neither of them said to be set by the law", () => {
  const due = (basisKind: string, statedBy: string) => ({
    due: day("2026-10-30"),
    basisKind,
    lawSet: false,
    statedBy,
    trace: { basisKind, statedBy, date: day("2026-10-30"), runtime: TRACE.runtime },
  });
  const occurrence = {
    key: "OCC-1",
    trigger: { kind: "date", ref: "2026-10-30", when: day("2026-10-30"), label: null },
    triggerRemoved: [],
    matchRemoved: [],
    due: due("commitment", "body"),
    state: "overdue",
    reason: null,
    met: null,
    match: null,
    evidence: [],
    derivation: {
      sourceInForce: { source: "norm", answer: { answer: "in_force", reason: { knownThrough: "NRF-1" } } },
      level: "meaning",
    },
  };
  const duty = {
    passagesRemoved: [],
    fields: {
      obligor: "ENT-2",
      performance: { act: "Produce the schedules" },
      source: { kind: "norm", norm: "STD-1", path: null },
      trigger: { kind: "date", date: day("2026-10-30") },
      due: { basis: "commitment", date: null, cites: FROM },
      matter: null,
      reported: [{ status: "implemented", cites: { ...FROM, extent: { ...FROM.extent, ref: "page 9" } } }],
    },
    adoption: { clause: "section 4", by: "ana", at: "2026-10-05T10:00:00.000Z", inText: true },
    versions: [{ version: 1, dueInText: true }],
    withdrawn: null,
  };
  const said = yes({
    words: { items: [{ text: "The City will do so by June.", place: { ...FROM.extent, ref: "page 9" } }] },
  });
  const none = { occurrences: [], undated: [], outside: [], notOwed: [], unread: [], removed: [] };
  const norm = yes({ norm: { norm: { citation: "Lease ordinance" } } });
  const ahead = yes({ ahead: { ...none, occurrences: [occurrence] } });
  const statuses = yes({ statuses: { places: ["Port Ellery"], statuses: [IMPLEMENTED] } });
  const shown = (one: object, more: object) =>
    drawn(dueDate, {
      subject: "DUT-1",
      within: "OCC-1",
      readings: {
        ...FACTS,
        duty: named(one),
        beside: yes({ given: one, more: { ahead, norm, statuses, "answer 0": said, ...more } }),
        occurrences: yes(none),
      },
    });
  const { keys: held, text } = shown(duty, {});
  assert.ok(held.includes("civil-time.body") && held.includes("obligations.overdue"));
  // canon:dcj59h — The derivation shown names the source in force, the trigger date, the due date and the search level, for a met occurrence too
  for (const part of ["Lease ordinance", "section 4", "City roster", "page 7"]) assert.ok(text.includes(part), part);
  assert.ok(held.includes("dimension.meaning") && held.includes("screen.subject.overdue-asks"));
  // canon:8ghvb1 — Undetermined is a first-class answer
  const answer = { answer: "undetermined", reason: { boundNotStated: "end" }, version: null };
  const derivation = { ...occurrence.derivation, sourceInForce: { source: "norm", answer } };
  const doubted = shown(duty, { ahead: yes({ ahead: { ...none, occurrences: [{ ...occurrence, derivation }] } }) });
  for (const key of ["obligations.overdue", "screen.due-date.force-beside", "screen.standard.end-untold"])
    assert.ok(doubted.keys.includes(key), key);
  assert.ok(!held.includes("screen.due-date.force-beside"));
  // canon:xpbt1b — What would fall due after its source ended is no longer owed
  for (const exact of [true, false]) {
    const ended = { ...occurrence.derivation, sourceEnded: { lastDay: "2026-10-09", exact } };
    const once = { ...occurrence, state: "discharged", derivation: ended };
    const over = shown(duty, { ahead: yes({ ahead: { ...none, occurrences: [once] } }) });
    const [says, not] = ["screen.subject.source-ended", "screen.subject.source-ended-latest"];
    assert.ok(over.text.includes("2026-10-09") && over.keys.includes("obligations.discharged"));
    assert.deepEqual([over.keys.includes(says), over.keys.includes(not)], [exact, !exact]);
  }
  // canon:hyr2sg — Duties from orders, decrees, grand jury reports and audits are obligations, and a body's reported status is quoted, never graded
  for (const part of [IMPLEMENTED.label, "page 9", "The City will do so by June."])
    assert.ok(text.includes(part), part);
  assert.ok(!text.includes(IMPLEMENTED.status));
  // canon:9080e6 — The member sees the due date's basis
  const byLaw = { basis: "rule", statedBy: "law", norm: "STD-7", date: null, cites: FROM };
  const lawful = shown(
    { ...duty, fields: { ...duty.fields, due: byLaw } },
    {
      "day-law": yes({ norm: { norm: { citation: "Reply statute" } } }),
      "day-law-held": yes({ inForce: { answer: "not_in_force" } }),
    },
  );
  assert.ok(lawful.text.includes("Reply statute") && lawful.keys.includes("norms.in-force-answer.answer.not_in_force"));
  const own = drawn(dueDate, { readings: { ...FACTS, worked: yes({ ...due("window", "team"), removed: [] }) } }).keys;
  assert.ok(own.includes("civil-time.team"));
  assert.ok(![...held, ...own].includes("screen.due-date.set-by-law"));
});

// canon:008vds — A contract's deadline is a commitment that binds its parties, never a legal deadline unless a law or order makes it one
// canon:fgdedr — Only a rule may be called a deadline the law sets
test("a day that an order, a report or a contract states is asked as whose it is, and only the order's as law's", () => {
  const askedOf = (sets: string): unknown => {
    const { view, remembered } = drawn(dueDate, { memory: { sets, source: CHOSEN }, readings: FACTS });
    pressed(view, "work-out")(typing({ [`due-day-${sets}`]: "2026-10-30" }));
    const [{ asked, cited }] = remembered as [{ asked: unknown; cited: unknown }];
    assert.equal(cited, CHOSEN.chosen);
    return asked;
  };
  const on = "2026-10-30";
  assert.deepEqual(askedOf("law"), { basis: "rule", statedBy: "law", anchor: { at: on }, cites: FROM });
  for (const statedBy of ["report", "contract"])
    assert.deepEqual(askedOf(statedBy), { basis: "commitment", statedBy, date: on, cites: FROM });
});

const AWARD = { kind: "event", eventKind: "award", entity: "ENT-2" };
const LIMITS = {
  from: { limit: "MNY-1", including: false },
  upTo: null,
  of: { kind: "allocation", phase: "adopted", stage: null },
};
const covering = (trigger: object) => ({
  id: "DUT-1",
  passagesRemoved: [],
  fields: {
    ...{ obligor: "ENT-2", performance: { act: "Post the contract" }, trigger, due: { basis: "rule", date: null } },
    ...{ source: { kind: "practice", statement: "posts them", cites: [] }, matter: null, reported: [] },
  },
  adoption: { clause: "section 4", by: "ana", at: "2026-10-05T10:00:00.000Z", inText: true },
  versions: [{ version: 1 }],
  withdrawn: null,
});
// canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
// canon:8ghvb1 — Undetermined is a first-class answer
test("a duty with limits says them, the amount of each act and how it lies, and sets apart those outside and those whose amount doesn't settle it", () => {
  const start = (ref: string) => ({
    ...{ triggerRemoved: [], matchRemoved: [], match: null, transitions: [] },
    trigger: { kind: "event", ref, when: day("2026-10-01"), label: `award ${ref}` },
  });
  const once = (key: string, at: string, reason: string | null, facts: readonly string[], lies: string) => ({
    ...start(key),
    ...{ key, state: at, reason, met: null, due: { due: day("2026-10-30"), basisKind: "rule", lawSet: true } },
    derivation: { sourceInForce: { heldAs: "practice" }, level: "meaning", heldAgainst: { facts, lies } },
  });
  const label = (id: string, amount: string) => ({
    id,
    label: {
      ...{ figure: amount, currency: "USD", kind: "allocation", phase: "adopted", stage: null },
      ...{ period: { period: null, fiscal: null }, standing: "undetermined", withdrawn: false },
    },
  });
  const occurrences = {
    ...{ undated: [], notOwed: [], unread: [], removed: [] },
    occurrences: [
      once("EVT-1", "pending", null, ["MNY-2"], "within"),
      once("EVT-2", "undetermined", "amount_not_held", [], "undetermined"),
    ],
    outside: [{ ...start("EVT-3"), key: "EVT-3", heldAgainst: ["MNY-3"], match: { reason: "Posted all the same." } }],
    labels: yes([label("MNY-2", "$90,000"), label("MNY-3", "$12,000")]),
  };
  const duty = covering({ ...AWARD, onlyWhere: LIMITS });
  const limit = yes({ limit: { fact: figure({ figure: { asRead: "$50,000" } }), names: NAMES } });
  const shown = (within?: string) =>
    drawn(dueDate, {
      subject: "DUT-1",
      ...(within !== undefined && { within }),
      readings: {
        ...FACTS,
        duty: named(duty),
        beside: yes({ given: duty, more: { "limit MNY-1": limit, ahead: yes({ ahead: occurrences }) } }),
        occurrences: yes(occurrences),
      },
    });
  const { keys, text } = shown();
  for (const part of ["$50,000", "$90,000", "$12,000", "Posted all the same.", "award EVT-2"])
    assert.ok(text.includes(part), part);
  for (const key of ["limit-over", "amounts-untold", "amount-none", "outside"])
    assert.ok(keys.includes(`screen.due-date.${key}`), key);
  assert.ok(keys.includes("obligations.within") && !keys.includes("obligations.discharged"));
  // Opened by its address, an act outside says that, and is not said to be gone.
  const opened = shown("EVT-3").keys;
  assert.ok(opened.includes("screen.due-date.outside") && !opened.includes("screen.due-date.no-occurrence"));
});

// canon:0ek1dp — A commitment's amount is a money fact that an obligation cites; an obligation never holds an amount
test("limits are stated by figures that are held, with which amount counts said outright, and what another member changed of the trigger stays", async () => {
  const limiting = {
    ...{ isLimiting: true, limitKind: "allocation", limitPhase: "any" },
    limitSource: { from: CHOSEN, upTo: { words: "", chosen: null } },
  };
  const state = (memory: object, trigger: object = AWARD) => {
    const duty = covering(trigger);
    const { view } = drawn(dueDate, {
      subject: "DUT-1",
      memory: { ...limiting, ...memory },
      readings: { ...FACTS, duty: named(duty), beside: yes({ given: duty, more: {} }) },
    });
    return offered(view)
      .filter(({ op }) => op === OPS.reviseObligation.name)
      .map(({ options }) => options);
  };
  const given = { chosen: (name: string) => (name.includes("figure") ? "MNY-1" : "no"), reason: "why" };
  const [act] = state({});
  assert.deepEqual(state({ limitPhase: "" })[0]?.args(given), { missing: "screen.due-date.limit-of-needed" });
  const onlyWhere = { ...LIMITS, of: { kind: "allocation", phase: null, stage: null } };
  const args = act?.args(given) as object;
  assert.deepEqual(args, { obligation: "DUT-1", changes: { trigger: { ...AWARD, onlyWhere } }, reason: "why" });
  const moved = { ...AWARD, entity: "ENT-3" };
  const now = async () => covering(moved);
  assert.deepEqual(await act?.first?.(args, given, now), { ...args, changes: { trigger: { ...moved, onlyWhere } } });
  const off = state({ isLimiting: false }, { ...AWARD, onlyWhere: LIMITS })[0];
  assert.deepEqual((off?.args({ reason: "why" }) as { changes: object }).changes, { trigger: AWARD });
});

// canon:w3rmsn — The member holds an order's paragraphs or a grand jury's recommendations as obligations with their reply dates
test("a duty that falls due on a day it names is looked for on that day, however far ahead or behind", () => {
  const on = (date: object) => windowOf({ kind: "date", date } as never, () => NOW);
  assert.deepEqual(on(day("2031-03-15")), { from: "2031-03-15", to: "2031-03-15" });
  assert.deepEqual(on(day("2027-02", "edtf")), { from: "2027-02-01", to: "2027-02-28" });
});

// canon:c6qy4p — A confirmation lapses at its horizon, and the facts a live deadline reads that are due for confirmation are listed
// canon:c5aw5h — Each member's confirmation, correction or dispute of a local fact is recorded, and only a member confirms
test("a fact to confirm shows its value and can be corrected, and an unread due date is never taken for nothing to confirm", () => {
  const path = "test-port-ellery/holidays/2027/list=town";
  const fact = { path, status: "unconfirmed", governing: [{ date: "2027-03-17", name: "Harbour Day" }], acts: [] };
  const facts = yes({ items: [{ ...fact, lapses: null }], next: null, read: { sources: 1, refused: [] } });
  const { text, act, view } = drawn(dueDate, { readings: { facts } });
  assert.ok(text.includes("Harbour Day") && act(OPS.actOnLocalFact) !== undefined);
  const correct = offered(view).find(({ options: { key } }) => key === "correct")?.options.args;
  const name = `correct-${path}`;
  assert.deepEqual(correct?.(typing({ [name]: "March 17" })), { missing: "screen.due-date.correct-form" });
  assert.deepEqual(correct?.(typing({ [name]: "2027-03-18 Harbour Day" })), {
    path,
    act: "correct",
    value: [{ date: "2027-03-18", name: "Harbour Day" }],
    how: "Because the minutes say so.",
  });
  const unread = drawn(dueDate, { readings: { facts: yes({ ...page(), read: { sources: 0, refused: [] } }) } }).keys;
  assert.ok(unread.includes("screen.due-date.confirm-unread") && !unread.includes("screen.due-date.confirm-none"));
});

// ---- Proceeding ----

const CASE = { ...CLERK, id: "ENT-5", kind: "proceeding", label: "Tenants v. City" };
const FACET = {
  proceeding: "ENT-5",
  forum: "ENT-9",
  number: "RG26-114502",
  kind: "writ",
  description: "the lease rent case",
  caption: null,
  placeUndetermined: [],
  removed: [],
};
const OAKLAND = { profile: "oakland", basis: "2026-12-23 https://law.example/1" };
const PORT = { profile: "port", basis: "NOT_YET_REREAD" };
const PLACES = yes([
  { profile: "oakland", name: "Oakland" },
  { profile: "port", name: "Port Ellery" },
]);
const WRIT = { kind: "writ", differs: false, label: "Petition for a writ", forum: "court", bases: [OAKLAND] };
const matter = (read: Reading<never>, memory: object = {}, readings: object = {}) =>
  drawn(proceeding, { subject: "ENT-5", memory, readings: { entity: yes(CASE), read, ...readings } });
const registered = named({
  facet: FACET,
  parties: { parties: [], undetermined: [], truncated: false, removed: [] },
  judgments: [],
});

// canon:p3dmzw — A proceeding is registered with its forum, number, kind and parties by role, and labeled neutrally
test("a proceeding not registered yet offers that alone, and its court is chosen and not typed", () => {
  const absent: Reading<never> = { is: "refused", refusal: { code: "proceeding_absent" }, op: null } as never;
  const kinds = yes({ places: ["Oakland"], kinds: [WRIT] });
  const { acts, act } = matter(absent, { kind: "writ" }, { kinds });
  assert.deepEqual(acts, [OPS.registerProceeding.name]);
  const given = typing({ "number-0": "RG26-114502", "description-0": "the lease rent case" });
  assert.deepEqual(act(OPS.registerProceeding)?.args(given), { missing: "screen.proceeding.forum-needed" });
  assert.ok(!matter(UNREAD).acts.includes(OPS.registerProceeding.name));
});

// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
test("a rule and a kind that the places differ on are shown with what each place says, and such a kind can't be chosen", () => {
  const says = (amount: number) => ({ amount, units: "days", count: "calendar" });
  const rule = {
    rule: "records_answer",
    label: null,
    appliesTo: { what: "action_kind", kind: "records_request", label: "public records request" },
    binds: "body",
    time: null,
    direction: "forward",
    countedFrom: { start: "received", office: null },
    onlyOn: null,
    changes: null,
    citation: "Records Act § 1",
    bases: [OAKLAND, PORT],
    withheld: [
      {
        fact: "time",
        places: [
          { ...OAKLAND, says: says(28) },
          { ...PORT, says: says(30) },
        ],
      },
    ],
    passedOver: [],
  };
  const ruled = drawn(dueDate, {
    memory: { sets: "rule" },
    readings: { ...FACTS, places: PLACES, rules: yes({ places: ["Oakland", "Port Ellery"], rules: [rule] }) },
  });
  pressed(ruled.view, "due-rule-records_answer")(typing());
  assert.deepEqual(ruled.remembered, [{ rule: "records_answer", asked: null, missing: null }]);
  for (const part of ["Oakland", "Port Ellery", "28", "30", rule.citation]) assert.ok(ruled.text.includes(part), part);
  for (const key of ["instance.time", "screen.subject.places-differ", "screen.subject.current-not-reread"])
    assert.ok(ruled.keys.includes(key), key);

  const meaning = (label: string, forum: string, basis: object) => ({ label, forum, bases: [basis] });
  const inquiry = {
    kind: "harbour_inquiry",
    differs: true,
    meanings: [meaning("harbour inquiry", "commission", OAKLAND), meaning("harbour suit", "court", PORT)],
  };
  const absent: Reading<never> = { is: "refused", refusal: { code: "proceeding_absent" }, op: null } as never;
  const kinds = yes({ places: ["Oakland", "Port Ellery"], kinds: [WRIT, inquiry] });
  const chosen = matter(absent, {}, { kinds, places: PLACES });
  pressed(chosen.view, "kind-writ")(typing());
  assert.deepEqual(chosen.remembered, [{ kind: "writ" }]);
  assert.ok(chosen.keys.includes("screen.proceeding.kinds-differ"));
  for (const part of ["harbour inquiry", "harbour suit", "Port Ellery"]) assert.ok(chosen.text.includes(part), part);
  // Its key is nowhere on the page, so nothing chooses it.
  assert.ok(!chosen.text.includes(inquiry.kind));
});

test("the roles a party may take are those a line of it may carry", () => {
  assert.deepEqual([...PARTY_ROLES], organisations.LINE_ROLES.party_to);
});

// canon:w3rmsn — The member holds an order's paragraphs or a grand jury's recommendations as obligations with their reply dates
test("an answer that comes after a duty is held is quoted beside those quoted before, another member's among them", async () => {
  const quote = (status: string) => ({ status, cites: FROM });
  const duty = {
    id: "DUT-1",
    fields: {
      obligor: "ENT-2",
      performance: { act: "Answer the recommendation" },
      source: { kind: "recommendation", cites: FROM, by: null },
      trigger: { kind: "date", date: day("2026-10-30") },
      matter: null,
      reported: [quote("finding_agreed")],
    },
    versions: [{ version: 1 }],
    withdrawn: null,
  };
  const { view } = drawn(dueDate, {
    subject: "DUT-1",
    memory: { isQuoting: true, status: "implemented", reported: CHOSEN },
    readings: {
      ...FACTS,
      duty: named(duty),
      beside: yes({ given: duty, more: {} }),
      statuses: yes({ places: ["Port Ellery"], statuses: [IMPLEMENTED] }),
    },
  });
  const options = offered(view).find(({ options: { label } }) => label === "screen.due-date.do-quote")
    ?.options as unknown as {
    args: (given: object) => object;
    first: (args: object, given: object, send: () => Promise<object>) => Promise<object>;
  };
  const args = options.args({ ...typing(), reason: "The City answered." });
  const [before, more] = [quote("finding_agreed"), { status: "implemented", cites: CHOSEN.chosen.passage }];
  assert.deepEqual(args, {
    obligation: "DUT-1",
    changes: { reported: [before, more] },
    reason: "The City answered.",
  });
  const now = { fields: { ...duty.fields, reported: [before, quote("declined")] } };
  assert.deepEqual(await options.first(args, typing(), async () => now), {
    ...args,
    changes: { reported: [before, quote("declined"), more] },
  });
});

// canon:hyr2sg — Duties from orders, decrees, grand jury reports and audits are obligations, and a body's reported status is quoted, never graded
test("a quotation is taken back alone: one that another member added stays, and one that is gone already sends nothing", async () => {
  const quote = (status: string, ref = "page 7") => ({ status, cites: { ...FROM, extent: { ...FROM.extent, ref } } });
  const [agreed, elsewhere] = [quote("finding_agreed"), quote("finding_agreed", "page 9")];
  const duty = (withdrawn: object | null) => ({
    id: "DUT-1",
    fields: {
      obligor: "ENT-2",
      performance: { act: "Answer the recommendation" },
      source: { kind: "recommendation", cites: FROM, by: null },
      trigger: { kind: "date", date: day("2026-10-30") },
      matter: null,
      reported: [elsewhere, agreed, agreed],
    },
    versions: [{ version: 1 }],
    withdrawn,
  });
  const shown = (one: object) =>
    offered(
      drawn(dueDate, {
        subject: "DUT-1",
        readings: { ...FACTS, duty: named(one), beside: yes({ given: one, more: {} }) },
      }).view,
    ).filter(({ options }) => options.label === "screen.due-date.take-back");
  const second = shown(duty(null))[1]?.options as unknown as {
    args: (given: object) => object;
    first: (args: object, given: object, send: () => Promise<object>) => Promise<object>;
  };
  const args = second.args({ ...typing(), reason: "Quoted twice." });
  assert.deepEqual(args, {
    obligation: "DUT-1",
    changes: { reported: [elsewhere, agreed] },
    reason: "Quoted twice.",
  });
  const sent = (...reported: readonly object[]) => second.first(args, typing(), async () => ({ fields: { reported } }));
  const added = quote("declined");
  // The fields of a citation may come in another order than on the page.
  const { document, extent } = agreed.cites;
  const turned = { cites: { extent, document }, status: agreed.status };
  assert.deepEqual(await sent(added, elsewhere, turned), { ...args, changes: { reported: [added, elsewhere] } });
  assert.deepEqual(await sent(added, elsewhere), { missing: "screen.due-date.take-back-gone" });
  assert.equal(shown(duty({ by: "ana", at: "2026-12-01T10:00:00Z", reason: "Held twice." })).length, 0);
  // Once the only one is taken back, the row that stays still says its status in the words of the places.
  const memory = { takenBack: { status: IMPLEMENTED.status, whole: "", number: 0 } };
  const none = { ...duty(null), fields: { ...duty(null).fields, reported: [] } };
  const address = { subject: "DUT-1", within: null, secret: null };
  const asks = dueDate.asks(address, { ...dueDate.memory, ...memory }, null, null, () => NOW);
  assert.ok("statuses" in asks);
  const { text } = drawn(dueDate, {
    subject: "DUT-1",
    memory,
    readings: {
      ...FACTS,
      duty: named(none),
      beside: yes({ given: none, more: {} }),
      statuses: yes({ places: ["Port Ellery"], statuses: [IMPLEMENTED] }),
    },
  });
  assert.ok(text.includes(IMPLEMENTED.label));
});

// canon:w3rmsn — The member holds an order's paragraphs or a grand jury's recommendations as obligations with their reply dates
// canon:fgdedr — Only a rule may be called a deadline the law sets
test("what an order or a report requires is held of whoever it names, by its day, which the order sets as law and a report only recommends, with what the office reported", () => {
  const office = { words: "", chosen: { id: "ENT-2", label: "City Clerk", kind: "office" } };
  const jury = { words: "", chosen: { id: "ENT-8", label: "Civil Grand Jury", kind: "body" } };
  const judged = yes({ given: page({ norm: "STD-1", form: "order", citation: "Order of October 2" }), more: {} });
  const answer = { ...CHOSEN.chosen, passage: { ...FROM, document: "INFO-2" } };
  const differed = { status: "in_hand", differs: true, meanings: [] };
  const agreed = {
    status: "finding_agreed",
    differs: false,
    label: "Agrees with the finding",
    givenBy: [
      { citation: "Port Act § 2", appliesTo: null, bases: [PORT] },
      { citation: "Penal Code § 933.05", appliesTo: null, bases: [OAKLAND] },
    ],
  };
  const statuses = yes({ places: ["Oakland", "Port Ellery"], statuses: [IMPLEMENTED, agreed, differed] });
  const heldFrom = (from: string, status: string | null, reported: object) => {
    const typed = { "act-0": "Produce the 2024 rent schedules", [`clause-${from}-0`]: "paragraph 4" };
    const { act, view, remembered } = matter(
      registered,
      {
        form: "order",
        from,
        source: CHOSEN,
        quoted: from === "court" ? [] : [{ status: "finding_agreed", source: CHOSEN.chosen }],
        status,
        reported,
        whom: { ...proceeding.memory.whom, obligor: office, maker: jury },
      },
      { zone: yes("America/Halifax"), judged, statuses },
    );
    const args = act(OPS.declareObligation)?.args;
    // What an office answered to one document is no answer to another.
    choosing(view, "from-0")(from === "court" ? "recommendation" : "court");
    const { status: kept, reported: passage, quoted } = remembered[0] as Record<string, unknown>;
    assert.deepEqual([kept, passage, quoted], [null, { words: "", chosen: null }, []]);
    // One chosen before the list's page was turned is no longer offered.
    if (from === "court")
      assert.deepEqual(args?.(typing(typed, { "order-0": "STD-2" })), { missing: "screen.proceeding.order-needed" });
    const chosen = { "order-0": "STD-1" };
    assert.deepEqual(args?.(typing(typed, chosen)), { missing: "screen.proceeding.order-by-needed" });
    const { clause, fields } = args?.(typing({ ...typed, [`by-${from}-0`]: "2026-10-30" }, chosen)) as {
      clause: string;
      fields: Record<string, { date?: object }>;
    };
    assert.equal(clause, "paragraph 4");
    assert.equal(fields.obligor, "ENT-2");
    assert.deepEqual(fields.matter, { proceeding: "ENT-5" });
    // The day is the place's, whoever records it and wherever they are.
    assert.deepEqual(fields.trigger?.date, { value: "2026-10-30", precision: "day", zone: "America/Halifax" });
    return fields;
  };
  // One that the places differ on is no choice, so nothing is sent of it.
  const order = heldFrom("court", "in_hand", { words: "", chosen: answer });
  assert.deepEqual(order.reported, []);
  assert.deepEqual(order.source, { kind: "court", norm: "STD-1", path: null });
  assert.deepEqual(order.due, { basis: "rule", statedBy: "law", norm: null, date: null, cites: FROM });
  const report = heldFrom("recommendation", "implemented", { words: "", chosen: answer });
  // An office may answer a finding and a recommendation in one reply, and each answer is quoted.
  assert.deepEqual(report.reported, [
    { status: "finding_agreed", cites: FROM },
    { status: "implemented", cites: { ...FROM, document: "INFO-2" } },
  ]);
  // Where places give one status under laws of their own, each law stands with its place's name.
  const offered = matter(registered, { form: "order", from: "court" }, { judged, statuses, places: PLACES }).text;
  for (const part of ["Oakland", "Port Ellery"]) assert.ok(offered.includes(part), part);
  assert.deepEqual(report.source, { kind: "recommendation", cites: FROM, by: "ENT-8" });
  assert.deepEqual(report.due, { basis: "commitment", statedBy: "report", date: null, cites: FROM });
});

test("each form of a proceeding can be drawn with the others' ways to open", () => {
  const follow = {
    follow: "FLW-1",
    subject: { of: "register", address: "https://court.example/1" },
    failing: null,
  };
  const follows = page({
    ...follow,
    settings: { every: "daily", access: "account" },
    running: { runs: false, why: ["act_required"] },
    lastReached: null,
    last: null,
  });
  const judged = yes({ given: page({ norm: "STD-1", form: "order", citation: "Order of October 2" }), more: {} });
  for (const form of ["party", "register", "copy", "order", "link", "correct"])
    assert.ok(matter(registered, { form }, { follows: yes(follows), judged }).acts.length > 0);
});

// canon:ss9p66 — Proceeding
test("a duty still to fall due has its day, and what beside it could not be read is said", () => {
  const due = { due: day("2027-03-15"), basisKind: "commitment", lawSet: false, statedBy: "body", trace: {} };
  const duty = { obligation: "DUT-1", obligor: "ENT-2", modality: "duty", occurrences: [], unread: [] };
  const orders = (ahead: Reading<never>) =>
    matter(registered, {}, { orders: yes({ given: { obligations: [duty] }, more: { "ahead DUT-1": ahead } }) });
  const once = { triggerRemoved: [], matchRemoved: [], derivation: { sourceInForce: { heldAs: "practice" } } };
  const next = orders(
    yes({
      ahead: {
        occurrences: [{ ...once, key: "OCC-1", due, state: "pending", reason: null }],
        undated: [],
        notOwed: [],
        removed: [],
      },
    }),
  );
  assert.ok(next.text.includes("2027-03-15") && next.keys.includes("screen.subject.name-waiting"));
  // canon:xpbt1b — What would fall due after its source ended is no longer owed
  const sourceEnded = { lastDay: "2026-10-09", exact: true };
  const come = { ...once, ...once.derivation, key: "OCC-0", due, state: "discharged", reason: null, sourceEnded };
  const over = matter(
    registered,
    {},
    { orders: yes({ given: { obligations: [{ ...duty, occurrences: [come] }] }, more: {} }) },
  );
  assert.ok(over.text.includes("2026-10-09") && over.keys.includes("screen.subject.source-ended"));
  assert.ok(orders(UNREAD).keys.includes("screen.proceeding.ahead-unread"));
  // Nothing falls due under a power, so no day is looked for: its own page is the way on.
  const may = matter(
    registered,
    {},
    {
      orders: yes({ given: { obligations: [{ ...duty, modality: "power" }] }, more: {} }),
    },
  );
  assert.ok(may.keys.includes("screen.due-date.to-power") && !may.keys.includes("screen.proceeding.ahead-waiting"));
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("a proceeding's dates say what was put off or canceled, what has no date and what could not be read", () => {
  const hearing = { ...EVENT, kind: "hearing" };
  const dates = (line: Reading<never>, event: object) =>
    matter(registered, {}, { line, "about-ENT-5": named({ items: [{ ...hearing, ...event }], more: false }) }).keys;
  const line = (when: object | null, more: object = {}) =>
    yes({ whatTheyDid: [happened("EVT-1", when)], whatWeDid: [], refused: [], removed: [], ...more });
  assert.ok(dates(line(day("2026-11-02")), { status: "canceled" }).includes("time.canceled"));
  const putOff = dates(line(day("2026-11-02")), { status: "postponed", putOff: true });
  assert.ok(putOff.includes("screen.person.event-put-off"));
  const undated = dates(line(null, { refused: [{ source: "steps", code: "failed" }] }), {});
  assert.ok(undated.includes("screen.timeline.undated-apart") && undated.includes("screen.timeline.source-unread"));
  assert.ok(!undated.includes("screen.proceeding.dates-none"));
});

// canon:zkmsah — The member links a decision to the provision it interprets; each citation shows "verified" or "not verified"
test("a decision whose citation can't be read as one is not verified", () => {
  const cited = (verdicts: readonly object[], unread: readonly object[]) =>
    matter(
      registered,
      {},
      {
        judged: yes({
          given: page({ norm: "STD-1", form: "order", citation: "Order of October 2" }),
          more: { "cites STD-1": yes({ cites: { verdicts, unread, removed: [] } }) },
        }),
      },
    ).keys;
  assert.ok(cited([], []).includes("screen.proceeding.not-verified"));
  assert.ok(cited([{ verified: true }], [{ start: 0, end: 3 }]).includes("screen.proceeding.not-verified"));
  assert.ok(cited([{ verified: true }], []).includes("screen.proceeding.verified"));
});

// canon:dnexe7 — The member follows the court's register
test("a register's new entries are told, and one that was followed already is said to be as it was", () => {
  const follow = {
    follow: "FLW-1",
    subject: { of: "register", address: "https://court.example/1", about: null },
    settings: { every: "daily", access: "open" },
    running: { runs: true },
    failing: null,
    lastReached: null,
    last: { settled: "", brought: 1, rows: { added: 2, removed: 0, changed: 0, undetermined: 0 } },
  };
  const { keys } = matter(registered, {}, { follows: yes(page(follow)) });
  assert.ok(keys.includes("screen.proceeding.rows-added"));
  const asking = matter(registered, { form: "register" }, { follows: yes(page()) });
  asking.act(OPS.followSubject)?.then?.({ written: { follow, stood: true } });
  assert.deepEqual((asking.remembered[0] as { stood: object }).stood, follow);
  const stood = matter(registered, { form: "register", stood: follow }, { follows: yes(page()) }).keys;
  assert.ok(stood.includes("screen.proceeding.register-stood-elsewhere"));
});

// canon:ss9p66 — Proceeding
test("a proceeding entered by its name alone is on the list, where no court and number are listed for it", () => {
  const list = yes(page(CASE));
  const { keys, text } = drawn(proceeding, { readings: { list, facets: yes(page()) } });
  assert.ok(text.includes(CASE.label) && keys.includes("screen.proceeding.no-court"));
});

// ---- Money trail ----

const PASSAGE = { document: "INFO-1", extent: { kind: "pdf-page", page: 0, ref: "page 1" } };
const DAY = (value: string) => ({ value, precision: "edtf", zone: "America/Los_Angeles" });
const figure = (more: object = {}) => ({
  id: "MNY-1",
  figure: { value: "310000", sign: "+", precision: "exact", currency: "USD", asRead: "310,000" },
  kind: "transfer",
  phase: "actual",
  stage: "paid",
  adjusts: null,
  basis: "accrual",
  period: { period: DAY("2021-07-01/2022-06-30"), fiscal: { label: "FY2022", body: null } },
  standing: { standing: "undetermined", why: "not_read" },
  standingRemoved: [],
  debtPart: null,
  payer: { stated: true, entity: null, fund: "ENT-1", account: null, asWritten: null, identifier: null },
  payee: { stated: false },
  balanceClass: null,
  buys: null,
  concerns: [],
  source: { passage: PASSAGE },
  method: "typed",
  grade: { reading: { scale: "capture", letter: "B" }, parties: null },
  attestations: [],
  inquiry: null,
  by: "mai",
  at: "2026-10-05T10:00:00.000Z",
  withdrawn: null,
  ...more,
});
/** A figure that no other source states, or with what is given of those that do. */
const factRead = (more: object = {}, beside: object = {}) => ({
  fact: figure(more),
  adjustments: [],
  states: { states: [], others: [], said: [], removed: [] },
  mayBeOne: { facts: [], more: false },
  standings: [],
  ties: [],
  removed: [],
  ...beside,
});
const fact = (more: object = {}, beside: object = {}) => named(factRead(more, beside));
const trail = (
  more: Readonly<Record<string, unknown>>,
  acts: readonly object[],
  memory: object = {},
  readings: object = {},
) =>
  drawn(moneyTrail, {
    subject: "MSR-1",
    memory,
    readings: {
      set: yes({
        given: {
          id: "MSR-1",
          purpose: "trail",
          removed: [],
          label: "Sewer fund",
          focus: null,
          by: "ana",
          reason: null,
          proposed: [],
          acts,
          included: acts.filter((one) => (one as { act: string }).act === "include"),
        },
        more,
      }),
      ...readings,
    },
  });
const included = (id: string, act = "include") => ({
  fact: id,
  act,
  reason: "the one we ask about",
  by: "ana",
  at: "",
});

// canon:cypkr2 — Period, of an amount
test("a figure whose source names no payee and no day says so, with what would help, and its year is taken for no day", () => {
  const shown = trail({ "MNY-1": fact() }, [included("MNY-1")]);
  const { text } = shown;
  // Why stands in the cell, and what would help beneath the row.
  const keys = [...shown.keys, ...keysIn(panels(shown.view) as unknown as Parameters<typeof keysIn>[0])];
  for (const key of ["payee-not-stated", "party-helps", "moved-untold", "moved-helps"])
    assert.ok(keys.includes(`screen.money.${key}`), key);
  assert.ok(text.includes("FY2022"));
  const dated = trail(
    {
      "MNY-1": yes({
        given: factRead({ concerns: ["EVT-1"] }),
        names: {
          ...NAMES,
          event: () => ({
            kind: "transfer",
            when: { value: "2022-06-30", precision: "day" },
            putOff: false,
            participants: [],
            concerns: [],
          }),
        },
      }),
    },
    [included("MNY-1")],
  );
  assert.ok(!dated.keys.includes("screen.money.moved-untold"));
});

// canon:frem8t — A money trail is declared by a member, each inclusion and exclusion with a reason
test("a figure in the trail can be left out, one left out can be put in, and one nobody spoke of either, each with the reason given", () => {
  const actsFor = (acts: readonly object[], memory: object = {}) =>
    offered(panels(trail({ "MNY-1": fact() }, acts, memory).view))
      .filter(({ op }) => op === OPS.actInSet.name)
      .map(({ options }) => options.args({ reason: "why" }));
  const asked = (act: string) => ({ set: "MSR-1", fact: "MNY-1", act, reason: "why" });
  assert.deepEqual(actsFor([included("MNY-1")]), [asked("exclude")]);
  assert.deepEqual(actsFor([included("MNY-1"), included("MNY-1", "exclude")]), [asked("include")]);
  assert.deepEqual(actsFor([], { beside: ["MNY-1"] }), [asked("include"), asked("exclude")]);
});

// canon:9yxrmk — Reconciling, of two readings
test("two figures compared are told by each thing they differ in, and by nothing where they agree", () => {
  const compared = (pair: object) =>
    trail(
      { "MNY-1": fact(), "MNY-2": fact({ id: "MNY-2" }) },
      [included("MNY-1"), included("MNY-2")],
      { pair: ["MNY-1", "MNY-2"] },
      { pair: yes({ related: { figure: "two" }, removed: [], ...pair }) },
    ).keys;
  const differ = compared({ consistent: false, differs: [{ dimension: "basis", a: "budgetary", b: "accrual" }] });
  assert.ok(differ.includes("money.basis") && differ.includes("money.budgetary"));
  assert.ok(compared({ consistent: true }).includes("screen.money.compared-agree"));
  assert.ok(
    compared({ consistent: "undetermined", periodUndetermined: ["MNY-1"] }).includes("screen.money.compared-period"),
  );
});

/** Checks of a contract as they were read: with nothing chosen, unless it is given. */
const checked = (all: readonly object[]) =>
  yes({
    given: all.map((one) => ({
      check: "committed_against_paid",
      chosen: { states: null, facts: [], resolution: { by: "natural" } },
      counted: [],
      leftOut: [],
      shareRemoved: [],
      removed: [],
      ...one,
    })),
    more: {},
  });
// canon:9dbf4x — Setting a flow against a rule or commitment raises a question, never a violation, and never "overpaid"
test("what was committed against what was paid is noticed at the level looked at, as a question", () => {
  const { keys } = drawn(moneyTrail, {
    subject: "ENT-1",
    readings: {
      entity: yes({ ...CLERK, kind: "contract" }),
      facts: yes({ given: { given: page(), names: NAMES }, more: {} }),
      sets: yes(page()),
      checks: checked([
        {
          noticed: { derivation: "a", denominator: "b", level: "meaning", facts: [] },
          compared: {
            first: { value: "81500", sign: "+", precision: "exact", currency: "GBP" },
            against: { value: "72000", sign: "+", precision: "exact", currency: "GBP" },
            relation: "higher",
          },
        },
        { check: "signed_against_award", undetermined: "no_award_held", waitsOn: [], suggested: null },
        {
          ...{ check: "change_orders_against_award", undetermined: "no_threshold_stated", shareSourceGone: true },
          ...{ waitsOn: [], suggested: null },
        },
      ]),
    },
  });
  const told = ["screen.money.level-meaning", "screen.money.checks-ask", "money-sums.no_award_held"];
  for (const key of [...told, "screen.money.share-source-gone"]) assert.ok(keys.includes(key), key);
  assert.ok(!keys.includes("money-sums.no_threshold_stated"));
});

const BEGUN_TRAIL = {
  id: "MSR-1",
  label: "Sewer money",
  by: "ana",
  at: "2026-10-05T10:00:00.000Z",
  included: [],
  removed: [],
  purpose: "trail",
};
// canon:7gkfw3 — A trail is a record of the team that may name a project as its focus
test("a trail begun in no project is listed where no project is named", () => {
  const { keys, text } = drawn(moneyTrail, { readings: { sets: yes(page(BEGUN_TRAIL)) } });
  assert.ok(keys.includes("screen.money.trails-apart") && text.includes("Sewer money"));
});

// canon:7gkfw3 — A trail is a record of the team that may name a project as its focus
test("the trails past the first page are reached by turning the page, and the last page is not said to be all there is", () => {
  const first = drawn(moneyTrail, { readings: { sets: yes({ items: [BEGUN_TRAIL], next: "MSR-50" }) } });
  pressed(first.view, "sets-next")({});
  assert.deepEqual(first.remembered, [{ turnedSets: ["MSR-50"] }]);
  const asks = moneyTrail.asks(
    { subject: null, within: null, secret: null } as never,
    { ...moneyTrail.memory, turnedSets: ["MSR-50"] },
    null,
    null,
    () => NOW,
  );
  assert.ok(JSON.stringify(asks.sets).includes('"after":"MSR-50"'));
  const last = drawn(moneyTrail, { memory: { turnedSets: ["MSR-50"] }, readings: { sets: yes(page()) } });
  assert.ok(!last.keys.includes("screen.money.no-trails-apart"));
});

test("whatever was the picture's center stays in it while its own figures are still read, or can't be", () => {
  const flows = (reading: Reading<never>) =>
    trail(
      { "MNY-1": fact() },
      [included("MNY-1")],
      { trail: ["ENT-1", "ENT-9"] },
      { "flow-ENT-1": named(page()), "flow-ENT-9": reading },
    );
  assert.ok(flows({ is: "waiting" }).keys.includes("screen.money.graph-reading"));
  assert.ok(flows(UNREAD).keys.includes("screen.money.graph-unread"));
});

test("a figure is entered with a side its source doesn't name as not stated, and with no kind or stage chosen for the member", () => {
  const read = (memory: object, chosen: Readonly<Record<string, string>> = {}) =>
    trail(
      {},
      [],
      {
        form: "read",
        source: { words: "", chosen: { passage: PASSAGE, document: { name: "Report", address: null }, excerpt: null } },
        ...memory,
      },
      { zone: yes("America/Los_Angeles") },
    )
      .act(OPS.recordFact)
      ?.args({
        typed: (name: string) => ({ "figure-0": "310,000", "fiscal-0": "FY2022", "payer-0": "Sewer Fund" })[name] ?? "",
        chosen: (name: string) => chosen[name] ?? null,
        reason: "",
      }) as Record<string, unknown>;
  assert.deepEqual(read({}), { missing: "screen.money.kind-needed" });
  assert.deepEqual(read({ kind: "transfer", phase: "actual" }), { missing: "screen.money.stage-needed" });
  const sent = read({ kind: "transfer", phase: "adopted" }, { "basis-0": "budgetary" });
  assert.deepEqual(
    [sent.payer, sent.payee, sent.stage],
    [{ stated: true, asWritten: "Sewer Fund" }, { stated: false }, null],
  );
});

// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
test("a figure is entered as settled as its source calls it, in its words and with their passage, and never as final unasked", () => {
  const read = (memory: object, words = "") =>
    trail(
      {},
      [],
      {
        form: "read",
        kind: "transfer",
        phase: "adopted",
        source: { words: "", chosen: { passage: PASSAGE, document: { name: "Report", address: null }, excerpt: null } },
        ...memory,
      },
      { zone: yes("America/Los_Angeles") },
    )
      .act(OPS.recordFact)
      ?.args({
        typed: (name: string) =>
          ({ "figure-0": "310,000", "fiscal-0": "FY2022", "settled-words-0": words })[name] ?? "",
        chosen: (name: string) => (name === "basis-0" ? "budgetary" : null),
        reason: "",
      }) as Record<string, unknown>;
  assert.equal(read({}).standing, null);
  assert.equal(read({ settled: "not_looked" }).standing, null);
  assert.deepEqual(read({ settled: "undetermined" }).standing, { standing: "undetermined" });
  assert.deepEqual(read({ settled: "preliminary" }), { missing: "screen.money.standing-words-needed" });
  assert.deepEqual(read({ settled: "preliminary" }, "unaudited").standing, {
    standing: "preliminary",
    words: "unaudited",
    passage: PASSAGE,
  });
});

/** A state of a figure, as money answers it. */
const stateOf = (id: string, value: string, laterThan: readonly string[], place: number | null) => ({
  fact: id,
  figure: { value, sign: "+", precision: "exact", currency: "USD", asRead: value },
  standing: { standing: "undetermined", why: "not_read" },
  standingRemoved: [],
  place,
  laterThan,
});

// canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
test("the sources of one payment stand together, the latest first and the others behind it, or it is said that their order can't be told", () => {
  const listed = (states: readonly object[]) => {
    const beside = { states: { states, others: [], said: [], removed: [] } };
    const { view, keys } = trail(
      { "MNY-1": fact({}, beside), "MNY-3": fact({ id: "MNY-3" }), "MNY-2": fact({ id: "MNY-2" }, beside) },
      [included("MNY-1"), included("MNY-3"), included("MNY-2")],
    );
    return { view, keys };
  };
  const told = listed([stateOf("MNY-2", "400,000", ["MNY-1"], 1), stateOf("MNY-1", "310,000", [], 0)]);
  assert.deepEqual(rowIds(told.view), ["MNY-2", "MNY-1", "MNY-3"]);
  assert.ok(told.keys.includes("screen.money.state-latest") && told.keys.includes("screen.money.state-superseded"));
  const untold = listed([stateOf("MNY-1", "310,000", [], null), stateOf("MNY-2", "400,000", [], null)]).keys;
  assert.ok(untold.includes("screen.money.state-untold") && !untold.includes("screen.money.state-latest"));
});

// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
test("what is said of some figures, and the reason typed for it, is never that of others picked or compared after them", () => {
  const keysFor = (pair: readonly string[]) =>
    offered(
      trail(
        { "MNY-1": fact(), "MNY-2": fact({ id: "MNY-2" }), "MNY-3": fact({ id: "MNY-3" }) },
        ["MNY-1", "MNY-2", "MNY-3"].map((id) => included(id)),
        { pair },
        { pair: yes({ related: { figure: "undetermined", why: "one_or_two_unsaid" }, consistent: true, removed: [] }) },
      ).view,
    )
      .filter(({ op }) => op === OPS.sayWhetherSame.name)
      .map(({ options }) => {
        assert.equal(options.reason, "asked", "the op refuses an act without one");
        return options.key;
      });
  const [first, second] = [keysFor(["MNY-1", "MNY-2"]), keysFor(["MNY-1", "MNY-3"])];
  assert.equal(first.length, 2);
  assert.ok(second.every((key) => !first.includes(key)));
});

// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
test("which of two compared is the earlier is still told once the list is turned from them, and of one withdrawn why it isn't", () => {
  const compared = (earlier: string, withdrawn: object | null) => {
    const read = (id: string, asRead: string, more: object = {}) =>
      yes({ fact: figure({ id, figure: { ...figure().figure, asRead }, ...more }), names: NAMES });
    return trail(
      {},
      [],
      { pair: ["MNY-1", "MNY-2"] },
      {
        pair: yes({ related: { figure: "one", earlier }, consistent: true, removed: [] }),
        "compared-MNY-1": read("MNY-1", "310,000"),
        "compared-MNY-2": read("MNY-2", "324,500", { withdrawn }),
      },
    ).keys;
  };
  const told = compared("MNY-1", null);
  assert.ok(told.includes("screen.money.compared-earlier") && !told.includes("screen.money.state-order-untold"));
  const gone = compared("undetermined", { by: "ana", at: "", reason: "typed twice" });
  assert.ok(gone.includes("screen.money.compared-withdrawn") && !gone.includes("screen.money.state-order-untold"));
});

// canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
// canon:fg7emm — A resolution the system suggests is shown, and takes effect only when the member accepts it
test("a check that waits counts what the member chooses, for that answer alone, and a period suggested only once it is taken", () => {
  const over = { unit: "year" };
  const contract = {
    entity: yes({ ...CLERK, kind: "contract" }),
    facts: yes({ given: { given: page(), names: NAMES }, more: {} }),
    sets: yes(page()),
    checks: checked([
      {
        undetermined: "states_to_choose",
        waitsOn: [
          {
            why: "choice_needed",
            states: [stateOf("MNY-1", "310,000", [], 0), stateOf("MNY-2", "400,000", ["MNY-1"], 1)],
          },
        ],
        suggested: { over, start: "2022-01-01", end: "2022-12-31" },
      },
    ]),
  };
  const { view, remembered } = drawn(moneyTrail, { subject: "ENT-1", readings: contract });
  pressed(view, "page-committed_against_paid-count-latest")({});
  pressed(view, "page-committed_against_paid-accept")({});
  const chosen = { states: { by: "latest" }, facts: [], resolution: null };
  const key = "page/ENT-1/committed_against_paid";
  choosing(view, `over-${key}`)("month");
  choosing(view, `over-${key}`)("fiscal_year");
  const naming = { key, unit: "fiscal_year", isMissing: false };
  const asked = drawn(moneyTrail, {
    subject: "ENT-1",
    memory: { naming },
    readings: { ...contract, "team-year": yes({ fiscalYear: { start: "02-29", namedBy: "end" } }) },
  });
  const accept = (button: string, typed: Readonly<Record<string, string>>): void =>
    pressed(asked.view, `page-committed_against_paid-${button}`)({ typed: (name: string) => typed[name] ?? "" });
  accept("over", { [`over-body-${key}`]: "City of Oakland" });
  accept("over", {});
  accept("over-own", { [`over-year-${key}`]: "2025" });
  const overOnly = (by: string, of: object) => ({
    counts: { [key]: { states: null, facts: [], resolution: { by, over: of } } },
    naming: null,
  });
  assert.deepEqual(remembered, [
    { counts: { [key]: chosen }, naming: null },
    overOnly("accepted", over),
    overOnly("asked", { unit: "month" }),
    { naming },
  ]);
  assert.deepEqual(asked.remembered, [
    overOnly("asked", { unit: "fiscal_year", body: "City of Oakland" }),
    overOnly("asked", { unit: "fiscal_year", body: "*" }),
    overOnly("asked", { unit: "named", start: "2024-02-29", end: "2025-02-27" }),
  ]);
  const asks = JSON.parse(
    JSON.stringify(
      moneyTrail.asks(
        { subject: "ENT-1", within: null, secret: null },
        { ...moneyTrail.memory, counts: { [key]: chosen } } as unknown as typeof moneyTrail.memory,
        null,
        null,
        () => NOW,
      ),
    ),
  );
  assert.deepEqual(
    [asks.checks.request.args.chosen, asks[`counts-${key}`].request.args],
    [null, { contract: "ENT-1", chosen }],
  );
});

// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
test("what was chosen in the form for one contract's sums is gone once another is named or the form closes, and the page's own stays", () => {
  const chosen = { states: { by: "latest" }, facts: [], resolution: null };
  const [page, form] = ["page/ENT-1/committed_against_paid", "form/ENT-9/committed_against_paid"];
  const whom = {
    ...moneyTrail.memory.whom,
    contract: { words: "", chosen: { id: "ENT-9", label: "B", kind: "contract" } },
  };
  const { memory } = moneyTrail;
  const at = {
    ...memory,
    form: "checks" as const,
    whom,
    counts: { [page]: chosen, [form]: chosen },
  } as unknown as typeof memory;
  assert.deepEqual(uncountedInForm(at).counts, { [page]: chosen });
  assert.deepEqual(cleared(at).counts, { [page]: chosen });
});

test("the amounts of a contract chosen in the form are never drawn as those of the contract the page is of", () => {
  const whom = {
    ...moneyTrail.memory.whom,
    contract: { words: "", chosen: { id: "ENT-9", label: "B", kind: "contract" } },
  };
  const memory = { ...moneyTrail.memory, form: "checks" as const, whom } as typeof moneyTrail.memory;
  const asks = moneyTrail.asks({ subject: "ENT-1", within: null, secret: null }, memory, null, null, () => NOW);
  const { checks, chosenChecks } = JSON.parse(JSON.stringify(asks));
  assert.deepEqual([checks.request.args.contract, chosenChecks.request.args.contract], ["ENT-1", "ENT-9"]);
});

// canon:dnfzmn — Funds and accounts are entities with scheme identifiers; a party held only as written joins nothing
test("two sides that sources write alike are two things of the picture", () => {
  const paid = (id: string) =>
    fact({
      id,
      payee: { stated: true, entity: null, fund: null, account: null, asWritten: "J. Smith", identifier: null },
    });
  const { keys } = trail({ "MNY-1": paid("MNY-1"), "MNY-2": paid("MNY-2") }, [included("MNY-1"), included("MNY-2")]);
  assert.equal(keys.filter((key) => key === "screen.money.as-written").length, 2);
});

// canon:dpybr6 — Read just the figures you need, each with its stage and period
test("a figure that was only committed is not said to lack the day it moved", () => {
  const { keys } = trail({ "MNY-1": fact({ stage: "encumbered" }) }, [included("MNY-1")]);
  assert.ok(keys.includes("screen.money.no-money-yet") && !keys.includes("screen.money.moved-untold"));
});

// canon:3c03sk — Proposal
test("a figure the assistant proposed for the trail is put in by taking its proposal up", () => {
  const given = {
    id: "MSR-1",
    purpose: "trail",
    label: "",
    focus: null,
    by: "ana",
    reason: null,
    acts: [],
    included: [],
    removed: [],
  };
  const set = yes({
    given: { ...given, proposed: [{ proposal: "p1", fact: "MNY-1", at: "" }] },
    more: { "MNY-1": fact() },
  });
  const acts = offered(panels(drawn(moneyTrail, { subject: "MSR-1", readings: { set } }).view));
  assert.ok(!acts.some(({ op }) => op === OPS.actInSet.name));
  const [taken] = acts.filter(({ op }) => op === OPS.acceptMoneyProposal.name);
  assert.deepEqual(taken?.options.args({ reason: "why" }), {
    proposal: "p1",
    taken: { uptake: "as_proposed" },
    reason: "why",
  });
});

// ---- Standard ----

const norm = (more: object = {}) => ({
  id: "STD-1",
  kind: "standard",
  citation: "ASTM D6433",
  issuer: { name: "ASTM International" },
  held: { state: "text", text: [PASSAGE] },
  instrument: { key: "astm/d6433" },
  copy: { declared: "vendor_model", saysOfItself: [], currentThrough: null },
  period: { start: { stated: false, removed: [] }, end: { stated: false, removed: [] } },
  removed: [],
  supersedes: null,
  corrects: null,
  supersededBy: null,
  reason: "the city says it follows it",
  notPublic: null,
  detail: { designation: "D6433", edition: "2023", editionDate: null, access: "paywalled", target: null },
  passages: [],
  placeUndetermined: [],
  ...more,
});
const WHOM = {
  ...{ adoptions: [], impositions: [], benchmarks: [], commitments: [], reliances: [], outside: [] },
  ...{ adoptionsRemoved: [], impositionsRemoved: [], commitmentsRemoved: [], reliancesRemoved: [], outsideRemoved: [] },
};
const rule = (more: object = {}, given: object = {}, memory: object = {}, readings: object = {}) =>
  drawn(standard, {
    subject: "STD-1",
    memory,
    readings: {
      read: named({
        norm: norm(more),
        portions: [],
        forces: [],
        overrides: [],
        whom: WHOM,
        knownThrough: [],
        ...given,
      }),
      ...readings,
    },
  });

// canon:qczjb6 — What members read of a norm
test("a rule is told by its force, its access, and whether its text is held, cited alone or was looked for in vain", () => {
  const force = (is: string, detail: unknown = null) => ({
    id: `NRF-${is}`,
    path: "3",
    force: is,
    cites: PASSAGE,
    detail,
    placeUndetermined: [],
    withdrawn: null,
  });
  const told = rule(
    {},
    { forces: [force("recommends"), force("discretionary", { holder: "ENT-2", criteria: { stated: false } })] },
  ).keys;
  for (const key of ["norms.recommends", "norms.discretionary", "screen.standard.criteria-none", "standards.paywalled"])
    assert.ok(told.includes(key), key);
  assert.ok(rule({ held: { state: "cited", citedBy: PASSAGE } }).keys.includes("screen.standard.cited-in"));
  const sought = rule({
    held: { state: "not_found", search: { places: ["the city's page"], request: null, answer: null } },
  });
  assert.ok(sought.keys.includes("screen.standard.looked-in") && sought.text.includes("the city's page"));
});

// canon:m3nb22 — A count is a disclosure
// canon:7kx8wp — A compliant determination is recorded with the same care as a noncompliant one, and may start a plan
test("an act set beside a rule says the same where its outcome is withheld as where none is stated, and is never counted", () => {
  const part = { key: "vote", speaksOf: "the vote", notLookedAt: ["who signed"] };
  const act = (reads: string | null, withheld = false) => ({
    ...{ determination: "DETR-1", project: "PROJ-1", act: { event: null, office: "ENT-2" } },
    norms: [{ norm: "STD-1", portion: null, reads, part: reads === null ? null : part }],
    ...{ standing: { is: "live" }, stirred: [], withheld, by: "ana", at: "2026-10-08T16:12:00.000Z" },
  });
  const on = (...items: readonly object[]) => rule({}, {}, {}, { acts: named({ items, next: null }) });
  assert.equal(on(act(null, true)).text, on(act(null)).text);
  assert.equal(on(act("followed", true)).text, on(act("followed")).text);
  assert.ok(on(act(null)).keys.includes("screen.standard.acts-no-outcome"));
  assert.ok(on(act("followed")).text.includes("/app/matter/DETR-1"));
  // canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
  for (const reads of ["followed", "not_followed", "asked_nothing", "undetermined", "no_measure"])
    for (const said of [part.speaksOf, "who signed"]) assert.ok(on(act(reads)).text.includes(said), reads);
  assert.ok(on().keys.includes("screen.standard.acts-none"));
});

// canon:z17m3g — "In force on this date?" has four answers, each with its reason
test("whether it was in force on a day is said with its reason, and what can't be told is never taken for no", () => {
  const on = (answer: string, reason: object) =>
    rule({}, {}, { day: "2026-10-08" }, { inForce: yes({ given: { answer, reason, version: null }, more: {} }) }).keys;
  assert.ok(on("undetermined", { boundNotStated: "end" }).includes("screen.standard.end-untold"));
  assert.ok(on("not_in_force", { excludedBy: "start", boundBy: null }).includes("screen.standard.before-start"));
  assert.ok(on("overridden", { overriddenBy: { norm: "STD-2", path: "1" } }).includes("screen.standard.overridden-by"));
  assert.ok(
    on("in_force", { covered: { start: { stated: false }, end: { stated: false } } }).includes(
      "screen.standard.covered",
    ),
  );
});

// canon:zpzwpr — A member may record that a held version is known to be in force through a date
test("each day a rule was recorded as still in force is listed with its source, and names the one an answer rests on", () => {
  const known = (id: string, withdrawn: object | null) => ({
    id,
    norm: "STD-1",
    through: "2026-10-01",
    source: PASSAGE,
    as: "stated",
    by: "ana",
    at: "2026-10-05T10:00:00.000Z",
    reason: "checked that day",
    placeUndetermined: [],
    withdrawn,
  });
  const inForce = { given: { answer: "in_force", reason: { knownThrough: "NRF-1" }, version: "STD-1" }, more: {} };
  const { keys, text } = rule(
    {},
    { knownThrough: [known("NRF-1", null), known("NRF-2", { reason: "wrong page" })] },
    { day: "2026-09-08" },
    { inForce: yes(inForce) },
  );
  assert.equal(keys.filter((key) => key === "screen.standard.known-through").length, 2);
  assert.ok(text.includes("checked that day") && !keys.includes("screen.standard.known-later"));
});

// canon:t780te — Every norm's read lists whom it binds: each adoption, imposition, reliance and benchmark declaration, and each office outside it
test("each adoption, imposition and benchmark is listed and can be withdrawn, and one withdrawn is not listed as binding", () => {
  const by = {
    body: "ENT-2",
    cites: PASSAGE,
    by: "ana",
    at: "2026-10-05T10:00:00.000Z",
    reason: "seen",
    placeUndetermined: [],
    withdrawn: null,
  };
  const whom = {
    ...WHOM,
    adoptions: [
      {
        ...by,
        id: "NBF-1",
        act: { norm: "STD-2" },
        from: { date: "2023-01-01" },
        takes: { whole: true },
        detail: { edition: "2023", mode: "by_reference" },
      },
    ],
    impositions: [{ ...by, id: "NBF-2", by: { norm: "STD-3", path: null }, takes: { whole: true }, author: "ana" }],
    benchmarks: [
      { ...by, id: "NBF-3" },
      { ...by, id: "NBF-4", withdrawn: { by: "ana", at: "", reason: "" } },
    ],
  };
  const { view, keys } = rule({}, { whom });
  const taken = offered(view)
    .filter(({ op }) => op === OPS.withdrawBinding.name)
    .map(({ options }) => (options.args({ reason: "wrong" }) as { fact: string }).fact);
  assert.deepEqual(taken, ["NBF-1", "NBF-2", "NBF-3"]);
  assert.ok(keys.includes("norms.benchmark"));
  assert.ok(keys.includes("screen.standard.benchmark-declared"), "the label says that it rests on a declaration");
  assert.ok(rule({}, {}, {}, { referential: links() }).keys.includes("screen.standard.whom-none"));
});

const RECORDED = {
  ...{ cites: PASSAGE, by: "ana", at: "2026-10-05T10:00:00.000Z", reason: "seen" },
  ...{ placeUndetermined: [], withdrawn: null },
};
const OFFICE = { words: "", chosen: { id: "ENT-2", label: "City Auditor", kind: "office" } };

// canon:t780te — Every norm's read lists whom it binds: each adoption, imposition, reliance and benchmark declaration, and each office outside it
// canon:eznhp2 — An office that relied on a policy for one decision is held to it in its others
test("an office that relied on a rule and one outside it are listed apart from whom it binds, can be withdrawn, and are recorded with their passage", () => {
  const whom = {
    ...WHOM,
    reliances: [{ ...RECORDED, id: "NBF-1", norm: "STD-1", body: "ENT-2", decision: "EVT-1" }],
    outside: [
      { ...RECORDED, id: "NBF-2", of: { allOf: "ENT-9", kinds: ["policy"] }, body: "ENT-3", from: null, to: null },
    ],
  };
  const { view, keys, text } = rule(
    { kind: "policy" },
    { whom },
    {},
    { referential: yes({ given: page(), more: {} }) },
  );
  const taken = offered(view).filter(({ op }) => op === OPS.withdrawBinding.name);
  assert.deepEqual(
    taken.map(({ options }) => options.args({ reason: "wrong" })),
    ["NBF-1", "NBF-2"].map((fact) => ({ fact, reason: "wrong" })),
  );
  // Neither puts the rule in force for an office yet, and the page says so.
  for (const key of ["screen.standard.whom-none", "screen.standard.apart-says", "screen.standard.outside-only"])
    assert.ok(keys.includes(key), key);
  for (const name of ["ENT-2", "ENT-3", "ENT-9"]) assert.ok(text.includes(`Name of ${name}`), name);
  const memory = {
    whom: { ...standard.memory.whom, rely: OFFICE, outside: OFFICE },
    source: { ...standard.memory.source, rely: CHOSEN, outside: CHOSEN },
  };
  const given = { typed: () => "", chosen: () => "EVT-1", reason: "why" };
  const on = (kind: string) =>
    rule({ kind }, {}, memory, { decisions: named({ items: [{ ...EVENT, id: "EVT-1" }], more: true, next: "P-2" }) });
  // The decision may be past the first page of what the office took part in.
  assert.ok(on("policy").keys.includes("screen.subject.page-next"));
  const cites = CHOSEN.chosen.passage;
  assert.deepEqual(on("policy").act(OPS.recordReliance)?.args(given), {
    ...{ norm: "STD-1", body: "ENT-2", decision: "EVT-1", cites, reason: "why" },
  });
  assert.deepEqual(on("ordinance").act(OPS.recordOutside)?.args(given), {
    ...{ of: { norm: "STD-1" }, body: "ENT-2", cites, from: null, to: null, reason: "why" },
  });
  // canon:84kats — An imprecise date is held as a band, graded, and never guessed
  const since = (day: string) =>
    on("ordinance")
      .act(OPS.recordOutside)
      ?.args({ ...given, typed: (name: string) => (name.includes("first") ? day : "") });
  assert.equal((since(" 2023 ") as { from: string }).from, "2023");
  assert.deepEqual(since("March 2023"), { missing: "screen.subject.date-form" });
  assert.equal(on("ordinance").act(OPS.recordReliance), undefined);
  assert.equal(on("court").act(OPS.recordOutside), undefined);
});

// canon:3va9ag — An office outside a body's policies, laws or adopted standards is recorded once, with the passage that shows it
test("an office's page lists what it is outside of, and a record of all of a body says which kinds of rule its passage names", () => {
  const outside = [
    { ...RECORDED, id: "NBF-1", of: { norm: "STD-2" }, body: "ENT-1", from: "2020-07-01", to: null },
    { ...RECORDED, id: "NBF-2", of: { allOf: "ENT-9", kinds: null }, body: "ENT-1", from: null, to: null },
  ];
  const more = { "STD-2": yes(norm({ id: "STD-2", citation: "Municipal Code 4.12" })) };
  const read = { outside: yes({ given: { outside, removed: [] }, more }) };
  const shown = (memory: object = {}) => about({ kind: "office" }, read, {}, memory);
  const { keys, text } = shown();
  assert.ok(text.includes("Municipal Code 4.12") && text.includes("2020-07-01"));
  assert.ok(keys.includes("screen.standard.outside-every") && keys.includes("screen.person.outside-says"));
  const record = (outsideKinds: string, ticked: readonly string[]) =>
    shown({
      ...{ outsideOf: "body", outsideKinds },
      whom: { ...person.memory.whom, outside: { ...OFFICE, chosen: { ...OFFICE.chosen, id: "ENT-9" } } },
      source: { ...person.memory.source, outside: CHOSEN },
    })
      .act(OPS.recordOutside)
      ?.args({ typed: () => "", chosen: () => null, ticked: () => ticked, reason: "why" });
  const missing = { missing: "screen.person.outside-kinds-needed" };
  assert.deepEqual([record("", []), record("named", [])], [missing, missing]);
  assert.deepEqual(record("named", ["policy"]), {
    ...{ of: { allOf: "ENT-9", kinds: ["policy"] }, body: "ENT-1", cites: CHOSEN.chosen.passage },
    ...{ from: null, to: null, reason: "why" },
  });
  assert.deepEqual((record("every", []) as { of: object }).of, { allOf: "ENT-9", kinds: null });
});

const links = (...items: readonly object[]) => yes({ given: page(...items), more: {} });

// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
test("nothing is said to bind nobody that a body made, that a law takes in, or whose links could not be read", () => {
  const none = "screen.standard.whom-none";
  const by = (kind: string) => rule({ kind, issuer: { entity: "ENT-2" } }, {}, {}, { referential: links() }).keys;
  assert.ok(!by("policy").includes(none));
  // It binds the parts of whoever made it too, but where it is a standard that nobody adopted, or was decided.
  const parts = ["policy", "ordinance", "standard", "court"].filter((kind) =>
    by(kind).includes("screen.standard.binds-parts"),
  );
  assert.deepEqual(parts, ["policy", "ordinance"]);
  const taken = {
    id: "NRF-9",
    kind: "law_incorporates",
    from: { norm: "STD-2", path: "3" },
    to: { norm: "STD-1", path: null },
    cites: PASSAGE,
    effective: null,
    detail: { edition: "2023", whole: true },
    grade: { scale: "connection", letter: "B" },
    by: "ana",
    at: "2026-10-05T10:00:00.000Z",
    reason: "seen",
    placeUndetermined: [],
    withdrawn: null,
  };
  const { keys } = rule({}, {}, {}, { referential: links(taken) });
  assert.ok(keys.includes("screen.standard.taken-in") && !keys.includes(none));
  assert.ok(!rule({}, {}, {}, { referential: UNREAD }).keys.includes(none));
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("the words of a rule that couldn't be read, or are only the beginning of its passage, are said to be so", () => {
  const read = (words: Reading<never>) =>
    rule({}, {}, {}, { words: yes({ given: {}, more: { "words 0": words } }) }).keys;
  assert.ok(read(UNREAD).includes("screen.subject.words-unread"));
  const unit = (place: object) => yes({ items: [{ text: "Repair within 24 hours.", place }] });
  assert.ok(!read(unit(PASSAGE.extent)).includes("screen.subject.words-begin"));
  const region = { ...PASSAGE.extent, ref: "page 1, region", rect: [0, 0, 5, 5] };
  assert.ok(read(unit(region)).includes("screen.subject.words-begin"));
});

// canon:8qs4rb — A proposed norm is stored apart, labeled with its proposer, and never read as a norm
test("a proposed rule is taken up with what it leaves open alone, and one about a rule held says of which, and can be taken up", () => {
  const proposed = (proposal: object, memory: object = {}) =>
    drawn(standard, {
      memory,
      readings: {
        list: named(page()),
        projects: yes([]),
        proposals: yes({
          given: page({ id: "p1", proposal, by: "assistant", machine: true, placeUndetermined: [] }),
          more: { "STD-2": yes(norm({ id: "STD-2", citation: "Municipal Code 4.12" })) },
        }),
      },
    });
  const rules = {
    norm: {
      citation: "Policy 7",
      kind: "policy",
      issuer: { name: "City Clerk" },
      text: [PASSAGE],
      why: "",
      project: null,
    },
  };
  const sent = proposed(rules, { proposal: "p1", kind: "policy", held: "text" })
    .act(OPS.acceptNormsProposal)
    ?.args({
      typed: () => "",
      chosen: (name: string) => (name.includes("copy") ? "undetermined" : null),
      reason: "why",
    }) as { readonly declaration: object };
  for (const key of ["citation", "kind", "issuer", "held"]) assert.ok(!(key in sent.declaration), key);
  const force = proposed({ force: { norm: "STD-2", path: "3", force: "requires", cites: PASSAGE, why: "" } });
  assert.ok(force.text.includes("Municipal Code 4.12") && force.keys.includes("norms.requires"));
  assert.ok(force.acts.includes(OPS.acceptNormsProposal.name));
});

// canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
test("a proposed adoption or discretion asks for what its op needs and the proposal doesn't say", () => {
  const taking = (proposal: object, chosen: object | null, detail: object = {}) =>
    drawn(standard, {
      memory: {
        proposal: "p1",
        whom: { ...standard.memory.whom, adopt: { words: "", chosen } },
      },
      readings: {
        list: named(page()),
        projects: yes([]),
        proposals: yes({
          given: page({ id: "p1", proposal, by: "ana", machine: false, placeUndetermined: [] }),
          more: { "STD-1": yes(norm(detail)) },
        }),
      },
    }).act(OPS.acceptNormsProposal);
  const given = (typed: string, picked: string | null = null) => ({
    typed: () => typed,
    chosen: (name: string) => (name.includes("takes") ? "whole" : picked),
    reason: "why",
  });
  const adoption = (by: object) => ({ adoption: { norm: "STD-1", act: by, cites: PASSAGE, why: "" } });
  const byRule = taking(adoption({ norm: "STD-2" }), null, { kind: "policy", detail: null });
  assert.deepEqual(byRule?.args(given("")), { missing: "screen.standard.day-needed" });
  assert.deepEqual((byRule?.args(given("2024-07-01")) as { declaration: object }).declaration, {
    body: null,
    from: { date: "2024-07-01" },
    takes: { whole: true },
    detail: null,
  });
  const vote = adoption({ event: "EVT-1" });
  const code = { kind: "standard", detail: { edition: "2021" } };
  assert.deepEqual(taking(vote, null, code)?.args(given("")), { missing: "screen.standard.body-needed" });
  const byVote = taking(vote, { id: "ENT-2", label: "City Council", kind: "body" }, code);
  assert.deepEqual(byVote?.args(given("")), { missing: "screen.standard.mode-needed" });
  assert.deepEqual((byVote?.args(given("", "by_reference")) as { declaration: object }).declaration, {
    body: "ENT-2",
    from: { event: "EVT-1" },
    takes: { whole: true },
    detail: { edition: "2021", localAmendments: [], mode: "by_reference" },
  });
  const left = { force: { norm: "STD-1", path: "3", force: "discretionary", cites: PASSAGE, why: "" } };
  assert.deepEqual(taking(left, null)?.args(given("", "none")), { missing: "screen.standard.holder-needed" });
  const holder = taking(left, { id: "ENT-3", label: "City Clerk", kind: "office" });
  assert.deepEqual((holder?.args(given("", "cited")) as { declaration: object }).declaration, {
    detail: { holder: "ENT-3", criteria: [PASSAGE] },
  });
});

// canon:n8h7sd — Access is held with every standard: free, reading room, or paywalled
// canon:mfmh17 — Declaring a norm, and entering one cited or not found
test("a rule is entered as what it is: only a code is called a standard, access that isn't known is held as not known, and what it is to an entry whose text is kept is asked", () => {
  const entry = (kind: string, replaced: object | null = null) =>
    drawn(standard, {
      memory: {
        kind,
        law: { ...standard.memory.law, supersedes: { words: "", chosen: replaced } },
        held: "cited",
        source: {
          ...standard.memory.source,
          declare: {
            words: "",
            chosen: { passage: PASSAGE, document: { name: "Report", address: null }, excerpt: null },
          },
        },
      },
      readings: { list: named(page()), proposals: yes({ given: page(), more: {} }), projects: yes([]) },
    });
  const enter = (kind: string) => entry(kind).act(OPS.declareNorm);
  assert.equal(enter("policy")?.label, "screen.standard.declare");
  assert.equal(enter("standard")?.label, "screen.standard.declare-standard");
  const given = (which: string | null = null) => ({
    typed: (name: string) =>
      name.split("-")[1] === "request" || name.includes("start") || name.includes("end") ? "" : "D6433",
    chosen: (name: string) =>
      name.includes("which")
        ? which
        : name.includes("access")
          ? "unknown"
          : name.includes("copy")
            ? "undetermined"
            : null,
    reason: "why",
  });
  const sent = enter("standard")?.args(given()) as { detail: object; held: object; reason: string };
  assert.deepEqual(sent.detail, {
    designation: "D6433",
    edition: "D6433",
    editionDate: null,
    access: null,
    target: null,
  });
  assert.deepEqual([sent.held, sent.reason], [{ state: "cited", citedBy: PASSAGE }, "why"]);
  const over = (keepsText: boolean) =>
    entry("standard", { id: "STD-2", citation: "ASTM D6433", kind: "standard", keepsText });
  const says = (asked: ReturnType<typeof over>, which: string | null) => {
    const args = asked.act(OPS.declareNorm)?.args(given(which)) as Record<string, unknown>;
    return "missing" in args ? args.missing : [args.supersedes, args.corrects];
  };
  const [kept, open] = [over(true), over(false)];
  assert.deepEqual(
    [kept, open].map(({ keys }) => keys.includes("screen.standard.which")),
    [true, false],
  );
  assert.equal(says(kept, null), "screen.standard.which-needed");
  assert.deepEqual(says(kept, "correction"), ["STD-2", true]);
  assert.deepEqual(says(kept, "later"), ["STD-2", false]);
  assert.deepEqual(says(open, null), ["STD-2", null]);
});

// ---- Calculation ----

/** What a table tells of its data where nothing was said of it. */
const UNSAID = {
  standing: { standing: "undetermined", why: "not_stated", said: null },
  standingRemoved: [],
  editionsRemoved: [],
  resolution: { undetermined: "not_stated", said: null },
  sourceDate: null,
  frozen: null,
};

const EXACT = (value: string) => ({ value, sign: "+", precision: "exact" });
const worked = (more: object = {}) => ({
  id: "CALC-1",
  engine: "recipe",
  kind: "share",
  question: "Reports closed within seven days",
  terms: {
    ...{ counts: "closed within 7 days", population: null, definition: null, measuresOn: null },
    figures: { resolution: { by: "natural" }, combining: null, states: null, named: [] },
  },
  period: DAY("2024-07-01/2025-06-30"),
  inputs: [{ name: "rows", ref: { table: "a".repeat(64) }, fingerprint: "" }],
  recipe: null,
  methodNote: null,
  results: {
    value: { figure: EXACT("0.899224806202") },
    denominator: EXACT("903"),
    apart: { undetermined: 0, outOfView: 0, withdrawn: 0 },
    transfersBetweenFunds: false,
    figures: null,
    trace: [
      {
        step: "result",
        op: "share",
        inputRows: 903,
        output: { numerator: EXACT("812"), denominator: EXACT("903"), value: EXACT("0.899224806202") },
        setAside: [],
      },
    ],
  },
  computedAt: "2026-10-05T10:00:00.000Z",
  target: null,
  grade: { inputs: [], parties: null },
  passagesUndetermined: [],
  status: "agrees",
  accepted: null,
  by: "ana",
  ...more,
});
const calculated = (more: object = {}, readings: object = {}, memory: object = {}) =>
  drawn(calculation, { subject: "CALC-1", memory, readings: { read: named(worked(more)), ...readings } });

// canon:resv46 — A share and a ratio always carry their denominator, and a denominator of zero is undetermined
test("a share is shown with both counts it was taken from, and one out of none as undetermined", () => {
  const { text } = calculated();
  assert.ok(text.includes('"part":"812","whole":"903"') && text.includes("89.9%"));
  const none = {
    ...worked().results,
    trace: [],
    value: { undetermined: { undetermined: true, why: "division_by_zero" } },
  };
  assert.ok(calculated({ results: none }).keys.includes("calc.division_by_zero"));
});

// canon:07x2fv — The member works it out, with the method shown and the share with its denominator
test("the choices of the form come to a recipe that counts the rows closed within seven days, out of every row", () => {
  const columns = [
    { name: "reported", type: "date" },
    { name: "closed", type: "date" },
  ];
  const table = {
    key: "a".repeat(64),
    extent: { whole: "file" },
    columns,
    header: [],
    rows: 3,
    undetermined: { count: 0, listed: [] },
    leftOut: null,
    vintage: null,
    supersededBy: null,
    unordered: null,
    ...UNSAID,
    by: "ana",
    at: "2026-10-05T10:00:00.000Z",
  };
  const form = drawn(calculation, {
    subject: `table-${table.key}`,
    memory: { form: "work", kind: "share", about: "days between", test: "le" },
    readings: {
      table: yes({ given: { table, rows: page() }, more: { from: named(page()) } }),
      over: yes(page()),
      zone: yes("America/Los_Angeles"),
    },
  });
  const sent = form.act(OPS.createCalculation)?.args({
    typed: (name: string) => ({ "question-0": "q", "counts-0": "c", "from-0": "2025", "value-0": "7" })[name] ?? "",
    chosen: (name: string) => ({ "start-0": "reported", "end-0": "closed" })[name] ?? null,
    reason: "",
  }) as { readonly recipe: Parameters<typeof evaluate>[0] };
  const rows = [
    ["2025-01-01", "2025-01-08"],
    ["2025-01-01", "2025-01-09"],
    ["2025-01-01", "2025-01-02"],
  ].map(([reported = "", closed = ""]) => ({ reported, closed }));
  const done = evaluate(sent.recipe, { rows: { fields: columns, rows } } as never, {} as never);
  const last = (
    done as {
      readonly trace: readonly { readonly output: { numerator: { value: string }; denominator: { value: string } } }[];
    }
  ).trace.at(-1)?.output;
  assert.deepEqual([last?.numerator.value, last?.denominator.value], ["2", "3"]);
});

// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
test("work in analysis is asked for from what the member chose, and for the project they name", () => {
  const [key, other] = ["a".repeat(64), "b".repeat(64)];
  const typing = (question: string, project: string | null) => ({
    typed: (name: string) => (name === "ask-0" ? question : ""),
    chosen: (name: string) => (name === "project-0" ? project : null),
    reason: "",
  });
  const extent = { kind: "document", ref: "the whole document" };
  const chosen = { passage: { document: "INFO-1", extent }, document: { name: "Log", address: null }, excerpt: null };
  const source = { ...calculation.memory.source, table: { words: "", chosen } };
  const projects = yes([{ project: "PROJ-1", name: "Reports", position: "joined" }]);
  const trail = { set: yes({ included: [{ fact: "MNY-1" }], removed: [] }), projects };
  const ask = (given: Parameters<typeof drawn<never, never>>[1]) =>
    drawn(calculation, { ...given, memory: { form: "ask", ...given.memory } } as never).act(OPS.askForAnalysis);
  const recipe = (more: object) => ({
    recipe: { question: "How many?", tables: [], documents: [], facts: [], calculations: [], ...more },
  });
  assert.deepEqual(ask({ subject: "MSR-1", readings: trail } as never)?.args(typing("How many?", "PROJ-1")), {
    project: "PROJ-1",
    ask: recipe({ facts: ["MNY-1"] }),
  });
  const begun = (memory: object) => ask({ memory, readings: { projects } } as never);
  assert.deepEqual(
    begun({
      source,
      table: {
        key: other,
        capture: null,
        columns: [],
        rows: 0,
        extent: null,
        vintage: null,
        supersededBy: null,
        unordered: null,
        by: "ana",
        ...UNSAID,
      },
    })?.args(typing("How many?", null)),
    {
      project: null,
      ask: recipe({ tables: [other], documents: ["INFO-1"] }),
    },
  );
  assert.deepEqual(begun({})?.args(typing("How many?", null)), { missing: "screen.calculation.ask-from-needed" });
  assert.deepEqual(begun({ source })?.args(typing(" ", null)), { missing: "screen.calculation.question-needed" });
  // In the form that reads a table in, it is asked where the table is once its file is known.
  const where = (readings: object) =>
    drawn(calculation, { memory: { form: "table", source }, readings: { projects, ...readings } }).act(
      OPS.askForAnalysis,
    );
  assert.deepEqual(where({ chosen: yes({ document: "INFO-1", capture: key }) })?.args(typing("", null)), {
    project: null,
    ask: { structure: { capture: key } },
  });
  assert.deepEqual(where({})?.args(typing("", null)), { missing: "screen.calculation.document-waiting" });
});

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
test("what is proposed in analysis is told whole and taken up as it is, changed or in the member's own words, or set aside", () => {
  const recipe = {
    question: "How many reports?",
    kind: "count",
    period: { value: "2025", precision: "year", zone: "America/Los_Angeles" },
    terms: { counts: "every report", population: null, definition: null, measuresOn: null },
    inputs: [{ name: "rows", ref: { table: "a".repeat(64) } }],
    recipe: {
      method: "bio-calc/1",
      inputs: [{ name: "rows", kind: "table" }],
      steps: [{ as: "result", op: "count", from: "rows" }],
      output: "result",
    },
  };
  const lint = {
    calculation: "CALC-1",
    kind: "range_short",
    sheet: "Totals",
    cell: "D41",
    words: "Row 40 is left out.",
  };
  const held = (id: string, proposal: object, machine: boolean) => ({
    id,
    request: null,
    proposal,
    by: machine ? "ai:1" : "ana",
    machine,
    at: "2026-12-29T10:00:00.000Z",
  });
  const listed = (one: object, memory: object = {}) =>
    drawn(calculation, { memory, readings: { proposed: yes({ given: page(one), more: {} }) } });
  const writing = (fields: Readonly<Record<string, string>>, ticked: readonly string[] = []) => ({
    typed: (name: string) => fields[name] ?? "",
    chosen: () => null,
    ticked: () => ticked,
    reason: "I checked it",
  });
  const actOf = ({ view }: ReturnType<typeof drawn>, label: string) =>
    offered(view).find(({ options }) => options.label === `screen.calculation.${label}`)?.options;
  const sent = (
    given: ReturnType<typeof drawn>,
    fields: Readonly<Record<string, string>>,
    ticked?: readonly string[],
  ) => actOf(given, "take-up-changed")?.args(writing(fields, ticked));

  const [counted, remark] = [held("p1", { recipe }, true), held("p2", { lint }, false)];
  const asked = listed(counted);
  for (const told of ["How many reports?", "every report", "cs-machinework"])
    assert.ok(asked.text.includes(told), told);
  assert.ok(!listed(remark).text.includes("cs-machinework"));
  const reason = "I checked it";
  const asIs = { proposal: "p1", taken: { uptake: "as_proposed" }, reason };
  assert.deepEqual(actOf(asked, "take-up")?.args(writing({})), asIs);
  const open = listed(counted, { proposal: counted });
  const same = { "question-0": recipe.question, "counts-0": "every report" };
  assert.deepEqual(sent(open, same), asIs, "nothing was changed");
  const changed = sent(open, { ...same, "counts-0": "closed reports" }) as {
    taken: { uptake: string; content: object };
  };
  assert.equal(changed.taken.uptake, "edited");
  assert.deepEqual(
    Object.keys((changed.taken.content as { recipe: object }).recipe).sort(),
    Object.keys(recipe).sort(),
  );
  const own = sent(listed(remark, { proposal: remark }), { "words-0": "Row 40 is a subtotal." }, ["own"]);
  const content = { lint: { ...lint, words: "Row 40 is a subtotal." } };
  assert.deepEqual(own, { proposal: "p2", taken: { uptake: "own_words", content }, reason });
  assert.deepEqual(asked.act(OPS.setAsideAnalysisProposal)?.args(writing({ "aside-p1": " " })), {
    proposal: "p1",
    reason: null,
  });

  // Decided, it stands for its receipt with nothing more to send, though it is listed no more.
  asked.act(OPS.setAsideAnalysisProposal)?.then?.({ written: {} });
  const [memory] = asked.remembered;
  const after = drawn(calculation, { memory: memory ?? {}, readings: { proposed: yes({ given: page(), more: {} }) } });
  assert.deepEqual(after.act(OPS.setAsideAnalysisProposal)?.args(writing({})), {
    missing: "screen.calculation.proposal-decided",
  });
  assert.equal(actOf(after, "take-up"), undefined);

  // One taken up closes no form open on another, and forgets none decided while it was under way.
  const beside = listed(remark, { proposal: counted });
  actOf(beside, "take-up")?.then?.({ written: { made: null } });
  assert.deepEqual(Object.keys(beside.remembered[0] ?? {}), ["decided-p2"]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a number is read as its column writes figures, and one that could be two numbers is not read", () => {
  const read = (typed: string) =>
    (["decimal_point", "decimal_comma", null] as const).map((locale) => numberGiven(typed, locale));
  assert.deepEqual(read("4,5"), [null, "4.5", "4.5"]);
  assert.deepEqual(read("1.234,5"), [null, "1234.5", "1234.5"]);
  assert.deepEqual(read("1,234"), ["1234", "1.234", null]);
  assert.deepEqual(read("0x10"), [null, null, null]);
  assert.deepEqual(read("−1234567"), ["-1234567", "-1234567", "-1234567"]);
});

// canon:avgcqd — Amounts of different periods are added only over a period a member asked for or accepted, never where their own periods overlap
test("a total is worked out by the method that finds the rows' periods, whatever their column is named", () => {
  const method = (name: string, kind: string) => {
    const table = { columns: [{ name, type: "date", role: "period" }] } as unknown as Parameters<typeof recipeOf>[0];
    const recipe = recipeOf(table, { kind, column: "amount", where: null });
    return "missing" in recipe ? null : recipe.method;
  };
  assert.deepEqual(
    [method("period", "total"), method("paid", "total"), method("paid", "count")],
    ["bio-calc/1", "bio-calc/2", "bio-calc/1"],
  );
});

// canon:55y2x9 — Totals and rankings are calculations naming their quantity, scope and period
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
test("a calculation worked out again is held to the same limit, of the same population, by the same choice among its figures", () => {
  const threshold = { norm: "STD-1", path: "3" };
  const figures = { resolution: { by: "natural" }, combining: null, states: { by: "latest" }, named: [] };
  const terms = {
    counts: "closed",
    population: "every report",
    definition: "days to close",
    measuresOn: null,
    figures,
  };
  const sent = calculated({ kind: "target", threshold, terms }, { zone: yes("America/Los_Angeles") }, { form: "work" })
    .act(OPS.createCalculation)
    ?.args({
      typed: (name: string) => ({ "question-0": "q", "counts-0": "closed", "from-0": "2025" })[name] ?? "",
      chosen: () => null,
      reason: "",
    }) as { readonly threshold: object; readonly terms: object };
  assert.deepEqual([sent.threshold, sent.terms], [threshold, terms]);
});

// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
// canon:fg7emm — A resolution the system suggests is shown, and takes effect only when the member accepts it
// canon:47tz5j — A figure is held as its source wrote it, with what it measures, its own period and its standing
test("the form sends what the member chooses of its figures and nothing else, a suggestion only once it is taken, and what is said of a cited figure", () => {
  const table = {
    ...{ key: "a".repeat(64), extent: { whole: "file" }, header: [], rows: 3, vintage: null, supersededBy: null },
    ...{ columns: [{ name: "paid", type: "date", role: "period" }], undetermined: { count: 0, listed: [] } },
    ...{ leftOut: null, unordered: null, ...UNSAID, by: "ana", at: "2026-10-05T10:00:00.000Z" },
  };
  const month = { unit: "month" };
  const begun = (memory: object) =>
    drawn(calculation, {
      subject: `table-${table.key}`,
      memory: { form: "work", kind: "total", ...memory },
      readings: {
        table: yes({ given: { table, rows: page() }, more: { from: named(page()) } }),
        over: yes(page()),
        zone: yes("America/Los_Angeles"),
        suggested: yes(yes({ resolutions: [{ input: "rows", over: month }], over: month, combining: "sum" })),
      },
    });
  const typed = (more: object = {}) => ({
    typed: (name: string) =>
      ({ "question-0": "q", "counts-0": "c", "from-0": "2025", "value-0": "7", ...more })[name] ?? "",
    chosen: (name: string) => ({ "column-0": "amount" })[name] ?? null,
    reason: "",
  });
  type Sent = {
    readonly missing?: string;
    readonly terms: { readonly figures: object };
    readonly recipe: Parameters<typeof evaluate>[0];
    readonly inputs: readonly { readonly ref: object }[];
  };
  const sent = (memory: object, more?: object) => begun(memory).act(OPS.createCalculation)?.args(typed(more)) as Sent;
  const natural = { resolution: { by: "natural" }, combining: null, states: null, named: [] };
  const plain = sent({ over: "natural" });
  assert.deepEqual([plain.terms.figures, plain.recipe.steps.length], [natural, 1]);
  // Taking what is suggested fills it in: until then it is only shown.
  const page_ = begun({ over: "natural" });
  assert.ok(page_.keys.includes("screen.calculation.suggested"));
  pressed(page_.view, "take-suggestion")(typed());
  const taken = sent(page_.remembered.at(-1) ?? {});
  assert.deepEqual(taken.terms.figures, { ...natural, resolution: { by: "accepted", over: month }, combining: "sum" });
  assert.equal(sent({ over: "month" }).missing, "screen.calculation.combining-needed");
  // A period named by its two days, over which the last figure is taken: the recipe comes to it.
  const asked = sent(
    { over: "named", combining: "last", counting: "standing-final" },
    { "over-from-0": "2025-01-01", "over-to-0": "2025-12-31" },
  );
  const named_ = { unit: "named", start: "2025-01-01", end: "2025-12-31" };
  assert.deepEqual(asked.terms.figures, {
    ...{ resolution: { by: "asked", over: named_ }, combining: "last" },
    ...{ states: { by: "standing", standing: "final" }, named: [] },
  });
  const rows = [
    ["2025-03-01", "5"],
    ["2025-09-01", "3"],
    ["2026-01-01", "9"],
  ].map(([paid = "", amount = ""]) => ({ paid, amount }));
  const fields = [
    { name: "paid", type: "date", role: "period" },
    { name: "amount", type: "number" },
  ];
  const done = evaluate(asked.recipe, { rows: { fields, rows } } as never, {} as never);
  assert.equal((done as { readonly result?: { readonly value: string } }).result?.value, "3");
  // Worked out again over another period, its steps are written anew, and a cited figure says what was read of it.
  const cites = { document: "INFO-1", extent: { kind: "document", ref: "document" } };
  const inputs = [
    { name: "rows", ref: { table: "a".repeat(64) }, fingerprint: "" },
    { name: "count", ref: { figure: EXACT("12"), cites }, fingerprint: "" },
  ];
  const terms = { counts: "c", population: null, definition: null, measuresOn: null, figures: asked.terms.figures };
  const again = calculated(
    { kind: "total", terms, inputs, recipe: asked.recipe },
    { zone: yes("America/Los_Angeles") },
    { form: "work", over: "natural", cited: { count: "preliminary" } },
  )
    .act(OPS.createCalculation)
    ?.args(typed({ "measures-1-0": "votes", "cited-words-1-0": "unofficial" })) as Sent;
  assert.deepEqual(
    [again.recipe.steps, again.terms.figures],
    [plain.recipe.steps, { ...asked.terms.figures, resolution: { by: "natural" }, combining: null }],
  );
  assert.deepEqual(again.inputs[1]?.ref, {
    ...{ figure: EXACT("12"), cites },
    says: { measures: "votes", period: null, standing: { standing: "preliminary", words: "unofficial" } },
  });
  // What was said of it before can be taken back, and stays where nothing is written.
  const said = { measures: "votes", period: null, standing: { standing: "undetermined" } };
  const refOf = (memory: object) => {
    const cited = [{ name: "count", ref: { figure: EXACT("12"), cites, says: said }, fingerprint: "" }];
    const page__ = calculated({ inputs: cited }, { zone: yes("America/Los_Angeles") }, { form: "work", ...memory });
    return (page__.act(OPS.createCalculation)?.args(typed()) as Sent).inputs[0]?.ref as { readonly says: unknown };
  };
  assert.deepEqual([refOf({}).says, refOf({ anew: ["count"] }).says], [said, null]);
  // A fiscal year is every body's, or that of the one the member names.
  const yearOf = (more: object) =>
    (sent({ over: "fiscal_year", combining: "sum" }, more).terms.figures as { readonly resolution: object }).resolution;
  assert.deepEqual(
    [yearOf({}), yearOf({ "over-body-0": "school board" })],
    ["*", "school board"].map((body) => ({ by: "asked", over: { unit: "fiscal_year", body } })),
  );
});

// canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
test("where the sources differ every figure stands beside the others, none chosen, and the member's choice is sent by itself", async () => {
  const told = (input: string, id: string | null, figure: string | null, standing: string) => [
    { name: "input", value: input },
    ...(id === null ? [] : [{ name: "money_fact", value: id }]),
    ...(figure === null ? [] : [{ name: "figure", value: figure }]),
    { name: "period", value: "2024-03" },
    { name: "standing", code: standing, owner: "found/calc" },
    { name: "source", value: "INFO-1" },
  ];
  const differ = {
    code: "figures_wait",
    facts: [
      { name: "reason", code: "choice_needed", owner: "found/calc" },
      ...told("rows", "MNY-1", "100 USD", "preliminary"),
      ...told("rows", "MNY-2", "120 USD", "final"),
      { name: "reason", code: "one_or_two_unsaid" },
      ...told("rows", "MNY-3", "7 USD", "undetermined"),
      ...told("rows", "MNY-4", "7 USD", "undetermined"),
      { name: "more", value: 3 },
    ],
  };
  const inputs = [{ name: "rows", ref: { moneyFacts: ["MNY-1", "MNY-2", "MNY-3", "MNY-4"] }, fingerprint: "" }];
  const looked = (memory: object) =>
    calculated(
      { inputs, kind: "total" },
      { trial: { is: "refused", refusal: differ, op: null }, zone: yes("America/Los_Angeles") },
      { form: "work", tried: { args: {} }, ...memory },
    );
  const { view, keys, text, remembered } = looked({});
  for (const figure of ["100 USD", "120 USD", "7 USD"]) assert.ok(text.includes(figure), figure);
  for (const key of [
    "calc.choice_needed",
    "calc.standing.final",
    "screen.calculation.say-whether-same",
    "screen.calculation.more-differ",
  ])
    assert.ok(keys.includes(key), key);
  assert.ok(!text.includes('"on":true'));
  // Whether two are one payment is said as an act of its own, so nothing is chosen between them.
  assert.throws(() => pressed(view, "choose-1-0"));
  pressed(view, "choose-0-0")({});
  assert.deepEqual(remembered, [{ named: ["MNY-1"] }]);
  // Of one payment one state counts, so another chosen takes its place.
  const chosen = looked({ named: ["MNY-1"] });
  pressed(chosen.view, "choose-0-1")({});
  assert.deepEqual(chosen.remembered, [{ named: ["MNY-2"] }]);
  const sent = chosen.act(OPS.createCalculation)?.args({
    typed: (name: string) => ({ "question-0": "q", "counts-0": "c", "from-0": "2025" })[name] ?? "",
    chosen: () => null,
    reason: "",
  }) as { readonly terms: { readonly figures: { readonly named: readonly string[] } } };
  assert.deepEqual(sent.terms.figures.named, ["MNY-1"]);
  // Worked out without looking first, it is tried as it is sent, so that what differs stands there all the same; and two
  // tables are told apart by their names among what went in.
  const straight = calculated({}, {}, { form: "work" });
  await straight
    .act(OPS.createCalculation)
    ?.first?.({ question: "q", methodNote: null, evidenceOf: [], focus: null }, {}, null);
  assert.deepEqual(straight.remembered, [{ tried: { args: { question: "q" }, sent: true } }]);
  const tables = ["early", "late"].map((name) => ({ name, ref: { table: name }, fingerprint: "" }));
  const facts = [
    { name: "reason", code: "choice_needed" },
    ...tables.flatMap(({ name }) => told(name, null, null, "undetermined")),
  ];
  const beside = calculated(
    { inputs: tables },
    { trial: { is: "refused", refusal: { code: "figures_wait", facts }, op: null } },
    { form: "work", tried: { args: {}, sent: true } },
  );
  const at = beside.text.indexOf("screen.calculation.sources-differ-says");
  for (const { name } of tables) assert.ok(beside.text.indexOf(`"${name}"`, at) > at, name);
  assert.ok(!beside.keys.includes("calc.standing.undetermined"));
});

// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
test("a result is shown with what was chosen of its figures, each it was made from with its period, and each left out with why", () => {
  const terms = {
    ...{ counts: "c", population: null, definition: null, measuresOn: null },
    figures: {
      ...{ resolution: { by: "accepted", over: { unit: "quarter" } }, combining: "average" },
      ...{ states: { by: "standing", standing: "final" }, named: [] },
    },
  };
  const figures = [
    {
      ...{ input: "rows", count: 2, standings: { final: 1, undetermined: 1 }, unplaced: 1, chosen: null },
      span: { from: "2024-01-01", to: "2024-03-31" },
      listed: [
        { of: { fact: "MNY-1" }, period: DAY("2024-02"), standing: "final" },
        { of: { row: 7 }, period: null, standing: "undetermined" },
      ],
      leftOut: {
        count: 101,
        listed: [
          { of: { row: 8 }, period: { written: "Q1 or Q2" }, standing: "preliminary", why: "other_standing" },
          { of: { row: 9 }, period: DAY("2024"), standing: "final", why: "period_coarser" },
        ],
      },
    },
  ];
  const { keys, text } = calculated({ terms, results: { ...worked().results, figures } });
  for (const key of [
    ...["civil-time.period-unit.quarter", "calc.accepted", "calc.average", "calc.standing.preliminary"],
    ...["calc.other_standing", "calc.period_coarser", "screen.calculation.period-untold"],
    ...["screen.calculation.figures-first"],
  ])
    assert.ok(keys.includes(key), key);
  for (const part of ["MNY-1", "2024-02", "Q1 or Q2", '"count":101']) assert.ok(text.includes(part), part);
  // Rows only counted over a period are said to be that. A table chosen by itself in a calculation that went in is no
  // money figure to go to; and the method names the column that was measured, never the grammar's own field.
  const over = { unit: "month" } as const;
  const [first] = figures;
  const own = { resolution: { by: "natural" }, combining: null, states: null, named: ["early table"] };
  const steps = [
    { as: "by_month", op: "group", from: "rows", by: [], over, measure: { op: "last", field: "balance" } },
    { as: "result", op: "sum", from: "by_month", field: "last" },
  ];
  const output = EXACT("3");
  const trace = [{ step: "result", op: "sum", inputRows: 1, output, setAside: [] }];
  const counted = calculated({
    terms: { ...terms, figures: { ...own, resolution: { by: "asked", over }, named: [] } },
    recipe: { method: "bio-calc/2", inputs: [], steps, output: "result" },
    results: { ...worked().results, trace, figures: [{ ...first, chosen: own }] },
  });
  assert.ok(counted.keys.includes("screen.calculation.combining-counted"));
  assert.ok(counted.text.includes("early table") && !/money\/early/.test(counted.text));
  assert.ok(counted.text.includes('"balance"') && !counted.text.includes('"last"'));
});

const SAMPLE = {
  key: "b".repeat(64),
  set: "a".repeat(64),
  frameHash: "f",
  frameSize: 812,
  seed: "oct-5",
  n: 1,
  method: "m",
  question: "Was it repaired?",
  focus: null,
  by: "mai",
  at: "2026-10-05T10:00:00.000Z",
};
const sampled = (things: readonly object[], more: object = {}) =>
  yes({ given: { draw: SAMPLE, things: page(...things) }, more });
const UNJUDGED: Reading<never> = { is: "refused", refusal: { code: "none_judged" }, op: null };

test("a result in a list has what it was taken from, and says where something under it changed", () => {
  const { text, keys } = drawn(calculation, {
    subject: `draw-${"b".repeat(64)}`,
    readings: { drawn: sampled([]), spot: UNJUDGED, over: yes(page(worked({ status: "stale" }))) },
  });
  assert.ok(text.includes('"part":"812","whole":"903"') && keys.includes("screen.calculation.status-stale"));
  assert.ok(keys.includes("screen.calculation.over-is") && keys.includes("screen.calculation.counting-is"));
});

// canon:xx49fh — Checking a claim: terms and period first, a table, a recipe, a result with its denominator, then acceptance
test("one form stands open where nothing is named, and cells with no sheet are asked about, never dropped", () => {
  const begun = (memory: object, readings: object = {}) => drawn(calculation, { memory, readings });
  assert.deepEqual(
    [begun({}), begun({ form: "table" }), begun({ form: "workbook" })].map(({ keys }) =>
      ["screen.calculation.table-says", "screen.calculation.workbook-says"].filter((key) => keys.includes(key)),
    ),
    [[], ["screen.calculation.table-says"], ["screen.calculation.workbook-says"]],
  );
  const chosen = { passage: PASSAGE, document: { name: "Report", address: null }, excerpt: null };
  const source = { ...calculation.memory.source, table: { words: "", chosen } };
  const table = begun(
    { form: "table", columns: ["id"], source },
    { chosen: yes({ document: "INFO-1", capture: "c".repeat(64) }) },
  ).act(OPS.declareTable);
  const given = (sheet: string) => ({
    typed: (name: string) => ({ "sheet-0": sheet, "range-0": "A1:F9" })[name] ?? "",
    chosen: () => "string",
  });
  assert.deepEqual(table?.args(given("")), { missing: "screen.calculation.sheet-needed" });
  assert.deepEqual((table?.args(given("Data")) as { extent: object }).extent, { sheet: "Data", range: "A1:F9" });
});

// canon:5wzt0c — Items that could not be judged are counted apart by reason, never as no and never as zero
test("what members could not tell, and where they disagree, is counted apart from yes and no", () => {
  const estimate = {
    draw: "b".repeat(64),
    setSize: 812,
    drawn: 40,
    judged: 35,
    yes: 30,
    share: "0.857",
    interval: { confidence: "0.95", low: 560, high: 780, lowShare: "0.69", highShare: "0.95" },
    apart: { couldNotTell: 3, disagree: 1, notVisited: 1 },
    inTension: [],
    assumption: "simple_random_draw",
    grade: { scale: "testimony", letter: "D", author: "ana" },
  };
  const { text, keys } = calculated(
    { inputs: [{ name: "d", ref: { draw: estimate.draw } }] },
    { drawn: sampled([]), spot: yes({ estimate, visits: [] }) },
  );
  for (const [key, count] of [
    ["yes", 30],
    ["no", 5],
    ["unsure", 3],
    ["disagree", 1],
  ] as const)
    assert.ok(new RegExp(`found-${key}","values":\\{"count":${count}\\}`).test(text), key);
  assert.ok(keys.includes("analysis.simple_random_draw"));
});

// canon:mhz15q — A spot-check: freeze a set, draw with a recorded seed, visit, and estimate over the visits
test("a sample is drawn from the set as it is frozen by the same press, with the seed the member wrote", async () => {
  const page = calculated({ inputs: [{ name: "m", ref: { moneyFacts: ["MNY-1", "MNY-2"] } }] }, {}, { form: "draw" });
  const draw = page.act(OPS.recordDraw) as unknown as {
    then: (answer: object) => void;
    args: (given: object) => object;
    first: (args: object, given: object, send: (op: object, args: object) => Promise<object>) => Promise<object>;
  };
  const given = { typed: (name: string) => ({ "n-0": "1", "seed-0": "oct-5", "asked-0": "Was it paid?" })[name] ?? "" };
  const frozen: object[] = [];
  const sent = await draw.first(draw.args(given), given, async (_op, args) => {
    frozen.push(args);
    return { written: { key: "c".repeat(64) } };
  });
  assert.deepEqual(frozen, [{ query: "Reports closed within seven days", ids: ["MNY-1", "MNY-2"], focus: null }]);
  assert.deepEqual(sent, { set: "c".repeat(64), n: 1, seed: "oct-5", question: "Was it paid?", focus: null });
  // Nothing that this page is of lists a sample of such a set, so its own page opens.
  draw.then({ written: { key: SAMPLE.key } });
  assert.ok(page.gone.length === 1 && page.gone[0]?.includes(`draw-${SAMPLE.key}`));
});

// canon:mhz15q — A spot-check: freeze a set, draw with a recorded seed, visit, and estimate over the visits
test("a sample of a table's rows is drawn from the table itself with nothing frozen first, and of two tables from the one chosen", async () => {
  type Drawing = { args: (given: object) => object; first: (...given: readonly unknown[]) => Promise<object> };
  const given = { typed: (name: string) => ({ "n-0": "1", "seed-0": "oct-5", "asked-0": "Was it paid?" })[name] ?? "" };
  const inputs = ["a", "c"].map((one) => ({ name: one, ref: { table: one.repeat(64) } }));
  const sent = async (from: string, of = inputs) => {
    const act = calculated({ inputs: of }, {}, { form: "draw", from }).act(OPS.recordDraw) as unknown as Drawing;
    const args = act.args(given);
    return "missing" in args ? args : act.first(args, given, () => assert.fail("something was sent first"));
  };
  const drawn = { n: 1, seed: "oct-5", question: "Was it paid?", focus: null };
  assert.deepEqual(await sent("", inputs.slice(0, 1)), { ...drawn, set: "a".repeat(64) });
  assert.deepEqual(await sent(""), { missing: "screen.calculation.draw-which-needed" });
  assert.deepEqual(await sent("c".repeat(64)), { ...drawn, set: "c".repeat(64) });
});

const book = {
  calculation: "CALC-1",
  bindings: [],
  comparisons: [],
  recomputes: [],
  atAcceptance: null,
  lint: [],
  methodNotes: [],
  checks: [],
  results: null,
  grade: { inputs: [] },
};

// canon:h1g4tx — Members spot-check a sample picked by a recorded random draw
test("a sample nobody has visited is read back whole, and any member counts a visit to one of its things, on the day it was", () => {
  const thing = { item: "INFO-7", row: null, visits: [] };
  const document = { name: "Report 7", address: null };
  const readings = { drawn: sampled([thing], { "INFO-7": yes(document) }), spot: UNJUDGED, over: yes(page()) };
  const kept = drawn(calculation, { subject: `draw-${SAMPLE.key}`, readings });
  for (const one of ["oct-5", "Was it repaired?", "812", "mai", "Report 7"]) assert.ok(kept.text.includes(one), one);
  assert.ok(kept.keys.includes("screen.calculation.visits-none"));
  const observedAt = { value: "2026-12-20", precision: "day", zone: "America/Los_Angeles" };
  const saw = { observation: "OBS-1", observedAt, where: "Elm St", words: "Still there.", withdrawn: null };
  const visit = drawn(calculation, {
    subject: `draw-${SAMPLE.key}`,
    memory: { form: "visit", testimony: { id: "OBS-1", observedAt } },
    readings: { ...readings, accounts: yes(page(saw)) },
  });
  assert.ok(visit.text.split("Was it repaired?").length > kept.text.split("Was it repaired?").length);
  const sent = visit.act(OPS.recordVisit)?.args({
    typed: () => "",
    chosen: (name: string) => (name.startsWith("item") ? "INFO-7" : "no"),
  });
  assert.deepEqual(sent, {
    draw: SAMPLE.key,
    item: "INFO-7",
    testimony: "OBS-1",
    finding: "no",
    exhibits: [],
    observedAt,
  });
});

// canon:h1g4tx — Members spot-check a sample picked by a recorded random draw
test("a table's row that was drawn goes by its number, with its cells under the table's columns and every visit beneath it", () => {
  const visit = (by: string, finding: string) => ({
    finding,
    by,
    observedAt: null,
    testimony: "OBS-1",
    exhibits: [],
  });
  const row = {
    item: `${SAMPLE.set}:17`,
    row: { row: 17, cells: ["R-204", null, ...Array.from({ length: 12 }, (_, nth) => `cell ${nth}`)] },
    visits: [visit("ana", "yes"), visit("bo", "no")],
  };
  const listed = [{ row: 17, column: "closed", why: "type_mismatch" }];
  const read = (undetermined: object) =>
    drawn(calculation, {
      subject: `draw-${SAMPLE.key}`,
      readings: {
        drawn: sampled([row], { table: yes({ table: { header: ["report", "closed"], undetermined } }) }),
        spot: UNJUDGED,
        over: yes(page()),
      },
    });
  const { view, text, keys } = read({ count: 1, listed });
  assert.ok(text.includes("cell 11"));
  // Nothing is judged where the only thing visited is disputed, and that members disagree is said all the same.
  assert.ok(keys.includes("screen.calculation.visits-disagree") && keys.includes("screen.calculation.found-disagree"));
  // The table lists the first of its unread cells alone, so one it may not have listed is not taken for empty.
  const untold = "screen.calculation.cell-untold";
  assert.ok(
    read({ count: 500, listed: [] }).keys.includes(untold) && !read({ count: 0, listed: [] }).keys.includes(untold),
  );
  assert.ok(text.includes('"row":"17"') && text.includes("report: ") && text.includes("R-204"));
  assert.ok(keys.includes("analysis.type_mismatch"));
  assert.ok(keys.includes("analysis.yes") && keys.includes("analysis.no"));
  // The row's own key tells it from its neighbors and is never shown.
  const said = (at: unknown): readonly string[] =>
    typeof at !== "object" || at === null
      ? []
      : Object.entries(at).flatMap(([name, one]) =>
          name === "key" || name === "place" ? [] : typeof one === "string" ? [one] : said(one),
        );
  assert.ok(!said(view).some((one) => one.includes(row.item)));
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
test("a list of uses of powers is told as that among the tables, never as one read from a hidden document, and a table that stands beside another in no order names it as neither newer nor older", () => {
  const table = (key: string, capture: string | null) => ({
    key,
    capture,
    extent: capture === null ? null : { whole: "export" },
    columns: [],
    rows: 1,
    undetermined: { count: 0, listed: [] },
    leftOut: null,
    vintage: null,
    supersededBy: null,
    unordered: null,
    ...UNSAID,
    by: "ana",
    at: "2026-10-05T10:00:00.000Z",
  });
  const more = { b: named(page()) };
  const { keys } = drawn(calculation, {
    readings: { tables: yes({ given: page(table("a", null), table("b", "b")), more }) },
  });
  assert.ok(keys.includes("screen.calculation.of-uses") && keys.includes("screen.calculation.no-document"));
  for (const one of [
    "screen.subject.document-unseen",
    "screen.calculation.whole-file",
    "screen.calculation.read-in-by",
  ])
    assert.ok(!keys.includes(one), one);
  const beside = { ...table("b", "b"), unordered: "c".repeat(64) };
  const told = drawn(calculation, { readings: { tables: yes({ given: page(beside), more }) } });
  assert.ok(told.keys.includes("screen.calculation.table-unordered") && told.text.includes(`table-${"c".repeat(64)}`));
  assert.ok(!told.keys.includes("screen.calculation.table-newer"));
});

// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
// canon:afjdth — Each dataset starts with its natural resolution, that of the data in the captured document
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
test("a table is read in with what its source says of its data, nothing chosen beforehand, and its page tells it with whose word it is", () => {
  const typing = (given: Record<string, string>) => ({
    typed: (name: string) => given[name.slice(0, name.lastIndexOf("-"))] ?? "",
    chosen: (name: string) => (name.startsWith("type-") ? "string" : null),
  });
  const chosen = { passage: PASSAGE, document: { name: "Report", address: null }, excerpt: null };
  const none = calculation.memory.source;
  const zone = yes("America/Halifax");
  const form = (memory: object, more: object = {}) =>
    drawn(calculation, {
      memory: { form: "table", columns: ["id"], ...memory, source: { ...none, table: { words: "", chosen }, ...more } },
      readings: { chosen: yes({ document: "INFO-1", capture: "c".repeat(64) }), zone },
    }).act(OPS.declareTable);
  const saidIn = (args: unknown) => (args as { readonly said?: unknown } | undefined)?.said;
  assert.equal(saidIn(form({})?.args(typing({}))), null);
  // That a column's phone numbers and addresses are nobody's own goes with it only where the member chose it, and not
  // with another column that comes to stand in its place.
  const asked: string[] = [];
  const keptOf = (column: string, picked: (field: string) => string | null) => {
    const given = { ...typing({}), chosen: (name: string) => (name.startsWith("type-") ? "string" : picked(name)) };
    const args = form({ columns: [column] })?.args(given);
    return (args as { readonly columns: readonly { readonly contacts?: string }[] }).columns[0];
  };
  const site = keptOf("site address", (field) => {
    if (field.startsWith("contacts-")) asked.push(field);
    return field.startsWith("contacts-") ? "not_personal" : null;
  });
  assert.equal(site?.contacts, "not_personal");
  const other = keptOf("home phone", (field) => (asked.includes(field) ? "not_personal" : null));
  assert.ok(other !== undefined && !("contacts" in other));
  const settled = { settled: "preliminary", resolution: "whole", sourceDated: "dated" };
  const words = {
    "standing-words": "Unofficial results",
    "whole-from": "2025-01-01",
    "whole-to": "2025-03-31",
    "source-date": "2025-04-02",
    "source-date-reason": "The letter that came with it",
  };
  assert.deepEqual(form(settled)?.args(typing(words)), { missing: "screen.calculation.standing-needed" });
  const says = {
    standing: { standing: "preliminary", words: "Unofficial results", passage: PASSAGE },
    resolution: { whole: { start: "2025-01-01", end: "2025-03-31" } },
    sourceDate: {
      date: { value: "2025-04-02", precision: "edtf", zone: "America/Halifax" },
      reason: "The letter that came with it",
    },
  };
  assert.deepEqual(saidIn(form(settled, { standing: { words: "", chosen } })?.args(typing(words))), says);

  const key = "a".repeat(64);
  const held = {
    key,
    capture: "c".repeat(64),
    extent: { whole: "file" },
    columns: [],
    rows: 1,
    undetermined: { count: 0, listed: [] },
    leftOut: null,
    vintage: null,
    supersededBy: null,
    unordered: "b".repeat(64),
    ...UNSAID,
    focus: null,
    by: "ana",
    at: "2026-10-05T10:00:00.000Z",
  };
  const shown = (more: object, memory: object = {}) =>
    drawn(calculation, {
      subject: `table-${key}`,
      memory,
      readings: {
        zone,
        table: yes({
          given: { table: { ...held, ...more }, rows: page() },
          more: { from: named(page()), says: yes({ name: "Report", address: null }) },
        }),
      },
    });
  const leaves = (leftOut: object) => shown({ leftOut });
  const lost = leaves({ cells: [{ column: "Home address", count: 3 }], streetsSought: true });
  assert.ok(/cells-left-out","values":\{"column":"Home address","count":3\}/.test(lost.text));
  assert.ok(lost.keys.includes("screen.calculation.cells-left-out-keep"));
  assert.ok(!lost.keys.includes("screen.calculation.streets-unsought"));
  const unsought = leaves({ cells: [], streetsSought: false });
  assert.ok(unsought.keys.includes("screen.calculation.streets-unsought"));
  assert.ok(!unsought.keys.includes("screen.calculation.cells-left-out-keep"));
  const silent = shown({});
  assert.ok(silent.keys.includes("analysis.not_stated") && !silent.keys.includes("calc.standing.final"));
  assert.ok(silent.keys.includes("screen.calculation.source-date-orders"));
  const by = { by: "mai", at: "2026-10-06T10:00:00.000Z" };
  const untold = shown({
    standing: { standing: "undetermined", why: "not_stated", said: by },
    resolution: { rows: { unit: "fiscal_year", body: "Harbour Board" }, said: by },
  });
  assert.ok(untold.keys.includes("screen.calculation.data-untold-why") && !untold.keys.includes("analysis.not_stated"));
  assert.ok(untold.text.includes("Harbour Board"), "whose fiscal year it is");
  const { keys, text } = shown({
    standing: { ...says.standing, said: by },
    resolution: { rows: { unit: "month" }, said: null },
    sourceDate: { ...says.sourceDate, said: by },
  });
  for (const one of ["calc.standing.preliminary", "civil-time.period-unit.month", "screen.calculation.resolution-read"])
    assert.ok(keys.includes(one), one);
  assert.ok(text.includes("Unofficial results") && text.includes("page 1") && text.includes('"member":"mai"'));
  assert.ok(text.includes("The letter that came with it") && !keys.includes("screen.calculation.source-date-orders"));
  const later = (memory: object) =>
    shown({}, { form: "data", ...memory })
      .act(OPS.stateTableData)
      ?.args(typing({}));
  assert.deepEqual(later({}), { missing: "screen.calculation.data-needed" });
  assert.deepEqual(later({ settled: "undetermined" }), {
    table: key,
    capture: held.capture,
    focus: null,
    said: { standing: { standing: "undetermined" }, resolution: null, sourceDate: null },
  });
});

// canon:9aeeeh — A second member's check is optional and disclosed, and the author cannot check their own workbook
test("the author of a spreadsheet is not offered its check, and another member is", () => {
  const offers = (by: string) =>
    calculated({ engine: "workbook", by }, { workbook: named(book) }).keys.includes("screen.calculation.record-check");
  assert.deepEqual([offers("ana"), offers("mai")], [false, true]);
});

const recompute = (more: object = {}) => ({
  outcome: "differs",
  counts: { agree: 40, differ: 23, cannotCompute: 0, volatile: 0, staleCache: 0, uncached: 0 },
  differing: [{ sheet: "Sums", cell: "B2", cached: "812", computed: "811" }],
  cannotCompute: [],
  volatile: [],
  why: null,
  engine: { name: "ironcalc", version: "0.7", agreement: null },
  by: "ana",
  at: "2026-10-05T10:00:00.000Z",
  ...more,
});

// canon:2r71bh — Nothing about a workbook is a gate
// canon:daq5hh — Every statement of a recompute discloses the engine and version, its measured agreement, and "open it in any spreadsheet program"
test("a spreadsheet that differs can be accepted, and whoever accepts it is shown what was found, by how many and by which program", () => {
  const given = { engine: "workbook", status: "differs" };
  const before = calculated(given, { workbook: named(book) });
  const accept = before.act(OPS.acceptCalculation);
  assert.deepEqual(accept?.args({ reason: "It is ours." }), { calculation: "CALC-1", reason: "It is ours." });
  assert.ok(!before.keys.includes("screen.calculation.status-differs"));
  const answer = { calculation: "CALC-1", by: "ana", at: "2026-10-05T10:00:01.000Z", recompute: recompute() };
  accept?.then?.({ written: answer });
  const after = calculated(given, { workbook: named(book) }, before.remembered.at(-1));
  const { keys, text } = after;
  // The act stays drawn, or its receipt would go with it.
  assert.ok(after.act(OPS.acceptCalculation) !== undefined && !keys.includes("screen.calculation.not-accepted"));
  assert.ok(keys.includes("screen.calculation.recompute-at-acceptance"));
  assert.ok(text.includes("Sums!B2") && /recompute-first","values":\{"shown":1,"count":23\}/.test(text));
  assert.ok(text.includes("ironcalc") && keys.includes("screen.calculation.recompute-unmeasured"));
  assert.ok(keys.includes("screen.calculation.recompute-open"));
});

// canon:2r71bh — Nothing about a workbook is a gate
test("any member is shown which time a spreadsheet was worked out was kept with its acceptance, though it isn't the last", () => {
  const recomputes = [recompute(), recompute({ outcome: "agrees", at: "2026-10-06T10:00:00.000Z" })];
  const told = (atAcceptance: number | null) =>
    calculated({ engine: "workbook" }, { workbook: named({ ...book, recomputes, atAcceptance }) }).keys;
  assert.ok(told(0).includes("screen.calculation.recompute-at-acceptance"));
  assert.ok(!told(0).includes("screen.calculation.recomputes-earlier"));
  assert.ok(!told(null).includes("screen.calculation.recompute-at-acceptance"));
});

// canon:h1g4tx — Members spot-check a sample picked by a recorded random draw
test("every sample drawn is listed where a calculation begins, each leading to its own page", () => {
  const { text } = drawn(calculation, { readings: { samples: yes(page(SAMPLE)) } });
  assert.ok(text.includes(`draw-${SAMPLE.key}`) && text.includes("Was it repaired?"));
});

// canon:40mtmb — A workbook the engine cannot recompute is recorded and disclosed as "not recomputed here", with the reason
test("a spreadsheet that wasn't worked out here says why, and counts no cell as none", () => {
  const counts = { agree: 0, differ: 0, cannotCompute: 0, volatile: 0, staleCache: 0, uncached: 0 };
  const told = (why: string, code: string | null) => {
    const more = { outcome: "not_recomputed_here", counts, differing: [], why: { why, code }, engine: null };
    return calculated({ engine: "workbook" }, { workbook: named({ ...book, recomputes: [recompute(more)] }) }).keys;
  };
  const keys = told("no_worker", null);
  assert.ok(told("worker_refused", "not-enabled").includes("sheet-worker.not-enabled"));
  assert.ok(told("file_unread", "document_not_in_use").includes("refusal.document_not_in_use.says"));
  assert.ok(keys.includes("analysis.not_recomputed_here") && keys.includes("analysis.no_worker"));
  assert.ok(keys.includes("screen.calculation.recompute-open") && !keys.includes("screen.calculation.recompute-agree"));
});

// canon:tnxf4b — The removal of cited material is never silent
test("wherever an answer tells that something read in a letter went, its page says so, where nothing is left in the list too", () => {
  const SAID = "screen.subject.removed-from-letter";
  const removed = [{ went: "passage", document: "INFO-9", on: "2026-12-20" }];
  const gone = { ...page(), removed };
  const event = { ...EVENT, participantsRemoved: removed };
  const inForce = {
    given: { answer: "in_force", reason: { knownThrough: "NRF-1" }, version: "STD-1", removed },
    more: {},
  };
  const undated = { triggerRemoved: [], matchRemoved: removed, derivation: { sourceInForce: { heldAs: "practice" } } };
  const table = {
    ...{ ...UNSAID, editionsRemoved: removed, key: "a".repeat(64), capture: "b".repeat(64), extent: { whole: "file" } },
    ...{ columns: [], rows: 3, vintage: null, supersededBy: null, unordered: null, by: "ana", at: "2026-10-05T10:00Z" },
  };
  const office = { of: "office", at: { holder: null, undetermined: "no_line_covers", lines: [], removed } };
  const shown: Readonly<Record<string, readonly string[]>> = {
    lines: about({}, { lines: named(gone) }).keys,
    events: about({}, { events: named(gone) }).keys,
    "a picture": about({}, { graph: named({ ...{ paths: [], atDepth: [], hubs: [], truncated: null }, removed }) })
      .keys,
    documents: about({}, { documents: named(gone) }).keys,
    "names to match": about({}, { naming: yes({ given: gone, more: {} }) }).keys,
    facts: about({}, { facts: named([]), factsWent: yes(removed) }).keys,
    identifiers: about({ removed }).keys,
    holder: about({ kind: "office" }, { who: named(office) }).keys,
    "an event": about({}, { events: named(page(event)) }).keys,
    "an event on the timeline": timed({
      line: lined([happened("EVT-1", day("2024-01-12"))]),
      "about-ENT-1": named({ items: [event], more: false }),
    }).keys,
    "a timeline": timed({ line: lined([], { removed }) }).keys,
    "a proceeding's dates": matter(
      registered,
      {},
      { line: yes({ whatTheyDid: [], whatWeDid: [], refused: [], removed }), "about-ENT-5": named(page()) },
    ).keys,
    "a decision's citation": matter(
      registered,
      {},
      {
        judged: yes({
          given: page({ norm: "STD-1", form: "order", citation: "Order of October 2" }),
          more: { "cites STD-1": yes({ cites: { verdicts: [], unread: [], removed } }) },
        }),
      },
    ).keys,
    "what authorized a figure": trail(
      { "MNY-1": fact({}) },
      [included("MNY-1")],
      { chain: "MNY-1" },
      {
        chain: yes({ given: { chains: [], level: "content", removed }, more: {} }),
      },
    ).keys,
    "what contracts commit to under a rule": rule({}, { whom: { ...WHOM, commitmentsRemoved: removed } }).keys,
    "dates that documents state": timed({
      line: lined([]),
      "dated-ENT-1": yes({ given: page({ document: "INFO-9" }), more: { "went INFO-9": yes({ removed }) } }),
    }).keys,
    "a rule": rule({ removed }).keys,
    "whom a rule binds": rule({}, { whom: { ...WHOM, impositionsRemoved: removed } }).keys,
    "in force on a day": rule({}, {}, { day: "2026-10-08" }, { inForce: yes(inForce) }).keys,
    "a figure's standing": trail({ "MNY-1": fact({ standingRemoved: removed }) }, [included("MNY-1")]).keys,
    "a calculation": calculated({ figuresRemoved: removed }).keys,
    "a document that named them": timed({ line: lined([]), "dated-ENT-1": yes({ given: gone, more: {} }) }).keys,
    "a duty with no day left": matter(
      registered,
      {},
      {
        orders: yes({
          given: {
            obligations: [{ obligation: "DUT-1", obligor: "ENT-2", modality: "duty", occurrences: [], unread: [] }],
          },
          more: { "ahead DUT-1": yes({ ahead: { occurrences: [], undated: [undated], removed: [] } }) },
        }),
      },
    ).keys,
    "a table whose newer version went": drawn(calculation, {
      readings: { tables: yes({ given: page(table), more: {} }) },
    }).keys,
  };
  for (const [what, keys] of Object.entries(shown)) assert.ok(keys.includes(SAID), what);
  for (const { keys } of [about({}), rule(), calculated()]) assert.ok(!keys.includes(SAID));
  // What went is asked for by itself of a person's facts, so nothing else would say that it was not read.
  assert.ok(about({}, { facts: named([]), factsWent: UNREAD }).keys.includes("screen.shell.could-not-read"));
  // A letter by which both a list and a figure of it lack something is told once above the list, and beneath that figure.
  const listed = drawn(moneyTrail, {
    subject: "ENT-1",
    readings: {
      facts: yes({
        given: {
          given: {
            ...gone,
            items: [{ ...figure({ standingRemoved: removed }), otherStates: [], mayBeOne: { facts: [], more: false } }],
          },
          names: NAMES,
        },
        more: {},
      }),
    },
  });
  const told = (keys: readonly string[]): number => keys.filter((key) => key === SAID).length;
  assert.equal(told(listed.keys), 2);
  // One that the trail has already isn't offered to bring in, so what went of it isn't told there again.
  const lacking = { standingRemoved: removed };
  const brought = { brought: named({ ...page(), items: [figure(lacking)] }) };
  const trailed = (form: string) =>
    told(trail({ "MNY-1": fact(lacking) }, [included("MNY-1")], { form }, brought).keys);
  assert.equal(trailed("bring"), trailed(""));
  // On a table's own page one letter is told once, by which both a newer version and what it said of the data went.
  const both = { ...table, ...{ standingRemoved: removed, undetermined: { count: 0, listed: [] }, leftOut: null } };
  const own = (over: object) =>
    drawn(calculation, {
      subject: `table-${table.key}`,
      readings: {
        table: yes({ given: { table: both, rows: page() }, more: { from: named(page()) } }),
        over: yes(over),
        zone: yes("America/Los_Angeles"),
      },
    }).keys;
  assert.equal(told(own(page())), 1);
  // What was worked out over it is a list of its own, which may lack some for the same reason.
  assert.equal(told(own(gone)), 2);
  // A time that went with what set it running is not only said to be none of the duty's.
  const none = { occurrences: [], undated: [], outside: [], notOwed: [], unread: [], removed };
  const past = drawn(dueDate, {
    subject: "DUT-1",
    within: "OCC-1",
    readings: { ...FACTS, occurrences: yes(none), beside: yes({ given: {}, more: { ahead: yes({ ahead: none }) } }) },
  }).keys;
  assert.ok(past.includes("screen.due-date.no-occurrence") && told(past) === 1);
  // canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
  const trigger = { kind: "date", ref: "2026-02-05", when: { value: "2026-02-05", precision: "day" }, label: null };
  const kept = { ...none, removed: [], notOwed: [{ key: "OCC-1", trigger, match: { reason: "Read out late." } }] };
  const off = drawn(dueDate, {
    subject: "DUT-1",
    within: "OCC-1",
    readings: { ...FACTS, occurrences: yes(kept), beside: yes({ given: {}, more: { ahead: yes({ ahead: kept }) } }) },
  });
  assert.ok(off.keys.includes("screen.due-date.not-owed") && !off.keys.includes("screen.due-date.no-occurrence"));
});

const POWER = {
  id: "DUT-1",
  fields: {
    modality: "power",
    obligor: "ENT-2",
    performance: { act: "waive the permit fee", moneyFacts: [], reaches: [] },
    source: { kind: "norm", norm: "NRM-1", path: "§ 4" },
  },
  passagesRemoved: [],
  adoption: { by: "ana", at: "2026-10-05T10:00:00.000Z", clause: "The clerk may waive the fee.", inText: true },
  withdrawn: null,
  inForce: { source: "norm", answer: { answer: "in_force", reason: {} } },
  uses: 1,
  usesRemoved: [],
};
const RULE = { norm: { id: "NRM-1", citation: "P.E.B.L. § 4" }, portions: [{ path: "§ 4" }] };
const byAna = { by: "ana", at: "2026-10-05T10:00:00.000Z" };
/** The page of a power with these acts linked to it, each with its event, or none that is there to see. */
const powerWith = (
  acts: readonly { readonly one: unknown; readonly event?: "unseen" }[],
  { memory = {}, readings = {} }: { readonly memory?: object; readonly readings?: object } = {},
) =>
  drawn(power, {
    subject: "DUT-1",
    memory,
    readings: {
      power: yes({ given: POWER, names: NAMES, beside: [yes(RULE)] }),
      uses: yes({
        given: page(...acts.map((_, nth) => ({ event: `EVT-${nth}`, linked: true, reason: "It cites it.", ...byAna }))),
        names: {
          ...NAMES,
          event: (id: string) =>
            acts[Number(id.slice(4))]?.event ?? {
              ...{ id, kind: "waiver", when: null, putOff: false, participants: [], concerns: [] },
              ...{ within: null, told: null },
            },
        },
        beside: acts.length === 0 ? [] : [yes({ given: { acts: acts.map(({ one }) => one) }, names: NAMES })],
      }),
      askedWork: yes({ given: { asked: [] }, each: [] }),
      proposed: named(page()),
      ...readings,
    },
  });
const said = (more: object) => ({
  ...{ id: "ST-1", act: {}, part: "reason", said: "by_office", words: "It was a hardship.", ...byAna },
  ...{ cites: { document: "INFO-1", extent: { kind: "document", ref: "document" } }, inText: true, proposal: null },
  ...more,
});
const actOf = (reason: object, more: object = {}) => ({
  ...{ act: {}, reason, decision: { is: "not_looked_for", decided: null }, terms: null, withdrawn: [], removed: [] },
  ...more,
});
const noneSaid = { is: "none_stated", read: [{ id: "ST-2", act: {}, part: "reason", document: "INFO-1", ...byAna }] };

// canon:0qkhff — That an office stated no reason is a member's word on a document they read
// canon:xp48ts — What an office decided in a case is never told as whether a rule was followed
test("a reason that nobody looked for, one that a document states none of and one that another reports are three things", () => {
  const decided = {
    decision: {
      is: "stated",
      decided: "denied",
      statements: [said({ id: "ST-3", part: "decision", decided: "denied" })],
    },
  };
  const keys = (reason: object) => powerWith([{ one: actOf(reason, decided) }]).keys;
  const told = [keysIn(gap("nobody"))[0], "office-acts.none_stated", "office-acts.reported"] as const;
  assert.deepEqual(
    [{ is: "not_looked_for" }, noneSaid, { is: "stated", statements: [said({ said: "reported" })] }].map((reason) =>
      told.filter((key) => keys(reason).includes(String(key))),
    ),
    told.map((key) => [key]),
  );
  const doubted = powerWith([{ one: actOf({ is: "stated", statements: [said({ inText: false })] }) }]);
  assert.ok(doubted.keys.includes("screen.power.words-not-found") && doubted.text.includes("It was a hardship."));
});

// canon:jv1xs8 — An obligation is held only by a member's act, adopting it from its source and naming the clause
test("a power is entered on the office's page with its rule, its words and what it lets them decide, and then opened", () => {
  const chosen = { id: "NRM-1", citation: "P.E.B.L. § 4", kind: "ordinance", keepsText: false };
  const office = { id: "ENT-2", kind: "office", label: "City Clerk" };
  const { act, text, gone } = about(
    office,
    { powers: yes({ given: page(POWER), more: { "NRM-1": yes(RULE.norm) } }) },
    { powerRule: yes(RULE) },
    { powerLaw: { words: "", chosen } },
  );
  assert.ok(text.includes("/app/power/DUT-1") && text.includes("waive the permit fee"));
  const enter = act(OPS.declareObligation);
  const typed: Readonly<Record<string, string>> = {
    "power-clause": "The clerk may waive the fee.",
    "power-what": "waive the permit fee",
  };
  const given = { typed: (name: string) => typed[name] ?? "", chosen: () => "§ 4" };
  const sent = enter?.args(given) as { readonly clause: string; readonly fields: Readonly<Record<string, unknown>> };
  assert.deepEqual(
    [sent.clause, sent.fields.modality, sent.fields.obligor, sent.fields.source, sent.fields.trigger, sent.fields.due],
    [
      ...[typed["power-clause"], "power", "ENT-2", { kind: "norm", norm: "NRM-1", path: "§ 4" }],
      ...[
        { kind: "event", eventKind: "discretion", entity: "ENT-2" },
        { basis: "window", date: null },
      ],
    ],
  );
  assert.deepEqual(enter?.args({ ...given, typed: () => "" }), { missing: "screen.person.power-clause-needed" });
  enter?.then?.({ written: { obligation: "DUT-7" } });
  assert.deepEqual(gone, ['"/app/power/DUT-7"']);
});

/** The page of an office on which a duty is being entered, with what is chosen of it. */
const enteringDuty = (duty: object, readings: object = {}, source: object = CHOSEN, held: object = page()) => {
  const more = { duties: yes({ given: held, more: {} }) };
  const page = about({ id: "ENT-2", kind: "office", label: "City Clerk" }, more, readings, {
    duty: { ...person.memory.duty, ...duty },
    source: { ...person.memory.source, duty: source },
  });
  return { ...page, enter: offered(page.view).find(({ options: { key } }) => key === "duty")?.options };
};
const lawOf = (kind: string) => ({ words: "", chosen: { id: "NRM-1", citation: "§ 4", kind, keepsText: false } });
const DUTY_TYPED = { "duty-clause": "within five days of the award", "duty-what": "Post the contract" };

// canon:27322k — Person
// canon:f1g411 — Every due date carries its basis kind from the start
// canon:fgdedr — Only a rule may be called a deadline the law sets
// canon:7x50zn — Members see "obligation" for a duty or a prohibition, and "power" for what an office may do
test("a duty is entered on the office's page by a law or by a policy, each as whose days they are, and then opened", () => {
  const isRead = { dutyRule: yes(RULE) };
  const typed = { ...DUTY_TYPED, "duty-many": "5" };
  const entered = (kind: string, due: string) => enteringDuty({ law: lawOf(kind), event: "award", due }, isRead).enter;
  const sent = (kind: string, due: string) =>
    entered(kind, due)?.args(typing(typed, { "duty-part-NRM-1": "§ 4" })) as {
      readonly clause: string;
      readonly fields: Readonly<Record<string, unknown>>;
    };
  const law = sent("ordinance", "days");
  assert.deepEqual(
    [law.clause, law.fields.modality, law.fields.obligor, law.fields.source, law.fields.trigger, law.fields.due],
    [
      ...[typed["duty-clause"], "duty", "ENT-2", { kind: "norm", norm: "NRM-1", path: "§ 4" }, AWARD],
      { basis: "rule", statedBy: "law", norm: null, after: { days: 5, count: "calendar" }, cites: FROM },
    ],
  );
  assert.deepEqual(sent("policy", "open").fields.due, {
    ...{ basis: "commitment", after: { days: 5, count: "business" }, cites: FROM },
  });
  assert.deepEqual(sent("policy", "same").fields.due, { basis: "commitment", date: null, cites: FROM });
  // None after it is the same day, which is a choice of its own.
  for (const many of ["", "0", "2.5", "3651"])
    assert.deepEqual(entered("policy", "days")?.args(typing({ ...typed, "duty-many": many })), {
      missing: "screen.person.duty-many-needed",
    });
  // A standard's day is nobody's word that a due date can be told as.
  assert.deepEqual(entered("standard", "days")?.args(typing(typed)), { missing: "screen.person.duty-standard" });
  // What a rule forbids is told apart in the list, or it would read as what has to be done.
  const forbidden = { ...POWER, id: "DUT-3", fields: { ...POWER.fields, modality: "prohibition" }, uses: null };
  const { text, keys, enter, gone } = enteringDuty({}, {}, CHOSEN, page(forbidden));
  assert.ok(text.includes("/app/due-date/DUT-3") && keys.includes("obligations.prohibition"));
  // What a report only recommends is told as that.
  const source = { kind: "recommendation", cites: FROM, by: null };
  const advised = { ...forbidden, fields: { ...POWER.fields, modality: "duty", source } };
  assert.ok(enteringDuty({}, {}, CHOSEN, page(advised)).keys.includes("obligations.recommendation"));
  enter?.then?.({ written: { obligation: "DUT-7" } });
  assert.deepEqual(gone, ['"/app/due-date/DUT-7"']);
});

// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
test("a duty due by a deadline rule of the places is sent by that rule's key, and nothing of a duty is chosen beforehand", () => {
  const law = lawOf("policy");
  const asked = (duty: object, source: object = person.memory.source.duty) =>
    enteringDuty({ law, ...duty }, { dutyRule: yes(RULE) }, source).enter?.args(typing(DUTY_TYPED));
  assert.deepEqual(asked({}), { missing: "screen.person.duty-event-needed" });
  assert.deepEqual(asked({ event: "award" }), { missing: "screen.person.duty-due-needed" });
  assert.deepEqual(asked({ event: "award", due: "same" }), { missing: "screen.subject.source-needed" });
  assert.deepEqual(asked({ event: "award", due: "rule" }), { missing: "screen.due-date.rule-needed" });
  const { fields } = asked({ event: "award", due: "rule", rule: "records_answer" }) as { readonly fields: object };
  assert.deepEqual((fields as { readonly due: unknown }).due, { basis: "rule", rule: "records_answer", office: null });
});

// canon:0qkhff — That an office stated no reason is a member's word on a document they read
test("a document is said to state none only where it is cited for the act, and what one says is sent with whose it is", () => {
  const acts = [{ one: actOf({ is: "not_looked_for" }) }];
  const none = (...documents: readonly string[]) => {
    const attestations = documents.map((document) => ({ by: { datedFact: "DF-1", passage: { document } } }));
    return powerWith(acts, {
      memory: { form: "none EVT-0", part: "reason" },
      readings: { behind: named({ attestations }) },
    });
  };
  const bare = none();
  assert.ok(bare.keys.includes("screen.power.none-cited") && bare.act(OPS.stateNoneOfAct) === undefined);
  const asked = { act: { power: "DUT-1", event: "EVT-0" } };
  assert.deepEqual(
    none("INFO-1")
      .act(OPS.stateNoneOfAct)
      ?.args({ chosen: () => "INFO-1" }),
    {
      ...asked,
      ...{ part: "reason", document: "INFO-1" },
    },
  );
  const passage = { document: "INFO-1", extent: { kind: "document", ref: "document" } };
  const stating = powerWith(acts, {
    memory: {
      ...{ form: "state EVT-0", part: "decision" },
      source: { words: "", chosen: { passage, document: { name: "Letter", address: null }, excerpt: null } },
    },
  }).act(OPS.stateOfAct);
  const choose = (whose: string | null) => ({
    typed: () => "is denied",
    chosen: (name: string) => (name.startsWith("whose") ? whose : "denied"),
  });
  assert.deepEqual(stating?.args(choose(null)), { missing: "screen.power.whose-needed" });
  assert.deepEqual(stating?.args(choose("reported")), {
    ...asked,
    ...{ says: { part: "decision", decided: "denied" }, said: "reported", words: "is denied", cites: passage },
  });
});

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("an act that can't be shown reads the same whatever the cause, and an empty list never says that there is none", () => {
  const [hidden, absent] = [powerWith([{ one: null }]), powerWith([{ one: null, event: "unseen" }])];
  assert.equal(hidden.text, absent.text);
  assert.ok(hidden.keys.includes("screen.power.cant-show") && !hidden.text.includes("It cites it."));
  const empty = powerWith([]).keys;
  assert.ok(empty.includes("screen.power.no-acts") && empty.includes("screen.power.to-timeline"));
  assert.ok(!hidden.keys.includes("screen.power.no-acts"));
});

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
test("what a document says of acts is asked for by act and document, and what is proposed is taken up, changed or set aside", () => {
  const read = { one: actOf({ is: "not_looked_for" }) };
  const passage = { document: "INFO-1", extent: { kind: "document", ref: "document" } };
  const chosen = { passage, document: { name: "Letter", address: null }, excerpt: null };
  const asking = (source: object | null) =>
    powerWith([read, { one: null }, { ...read, event: "unseen" }], {
      memory: { form: "ask", source: { words: "", chosen: source } },
      readings: { projects: yes([{ project: "PROJ-1", name: "Fees", position: "joined" }]) },
    });
  const form = asking(chosen);
  assert.deepEqual(
    [...form.text.matchAll(/"value":"(EVT-\d)"/gu)].map(([, id]) => id),
    ["EVT-0"],
  );
  const given = (events: readonly string[]) => ({ ticked: () => events, chosen: () => "PROJ-1" });
  const ask = form.act(OPS.askForOfficeActs);
  assert.deepEqual(ask?.args(given([])), { missing: "screen.power.ask-acts-needed" });
  assert.deepEqual(
    asking(null)
      .act(OPS.askForOfficeActs)
      ?.args(given(["EVT-0"])),
    {
      missing: "screen.power.ask-document-needed",
    },
  );
  assert.deepEqual(ask?.args(given(["EVT-0"])), {
    ...{ project: "PROJ-1", document: "INFO-1", acts: [{ power: "DUT-1", event: "EVT-0" }] },
  });

  const proposal = {
    ...{ act: { power: "DUT-1", event: "EVT-0" }, says: { part: "decision", decided: "granted" }, said: "by_office" },
    ...{ words: "is waived", cites: passage, why: "It says that the fee was waived." },
  };
  const held = { id: "WP-1", request: null, proposal, by: "ai-1", machine: true, at: byAna.at };
  const proposed = (memory: object, reading: unknown = named(page(held))) => {
    const page_ = powerWith([read], { memory, readings: { proposed: reading } });
    const by = (op: { readonly name: string }, key: string) =>
      offered(page_.view).find((one) => one.op === op.name && one.options.key === key)?.options;
    return { ...page_, by };
  };
  const { by, text, keys, remembered } = proposed({});
  assert.ok(text.includes("is waived") && text.includes(proposal.why) && keys.includes("office-acts.granted"));
  const asIs = { proposal: "WP-1", taken: { uptake: "as_proposed" } };
  assert.deepEqual(by(OPS.acceptOfficeActsProposal, "WP-1")?.args({}), asIs);
  const aside = by(OPS.setAsideOfficeActsProposal, "WP-1");
  assert.deepEqual(
    ["Not this act.", " "].map((typed) => aside?.args({ typed: () => typed })),
    ["Not this act.", null].map((reason) => ({ proposal: "WP-1", reason })),
  );
  aside?.then?.({});
  assert.deepEqual(remembered, [{ decided: [{ held, how: "aside" }] }]);

  const change = proposed({ changing: "WP-1", part: "decision" }).by(OPS.acceptOfficeActsProposal, "changed-WP-1");
  const changed = (words: string, decided: string) =>
    change?.args({ typed: () => words, chosen: (name: string) => (name.startsWith("decided") ? decided : "") });
  assert.deepEqual(changed("is waived", ""), asIs);
  assert.deepEqual(changed("is waived in part", "granted_in_part"), {
    proposal: "WP-1",
    taken: {
      uptake: "edited",
      content: { ...proposal, says: { part: "decision", decided: "granted_in_part" }, words: "is waived in part" },
    },
  });

  // Once decided on here it stays for its receipt, though it is listed no more.
  const done = proposed({ decided: [{ held, how: "taken" }] }, named(page()));
  assert.deepEqual(done.by(OPS.acceptOfficeActsProposal, "WP-1")?.args({}), {
    missing: "screen.power.proposal-decided",
  });
  assert.ok(done.act(OPS.setAsideOfficeActsProposal) === undefined && !done.keys.includes("screen.power.change"));
  const isTold = (reading: unknown) => proposed({}, reading).keys.includes("screen.power.proposed");
  assert.deepEqual([isTold(named(page())), isTold(UNREAD)], [false, true]);
});

const TIME = {
  key: "OCC-1",
  trigger: { kind: "date", ref: "2026-03-01", when: day("2026-03-01"), label: null },
  triggerRemoved: [],
  matchRemoved: [],
  due: { due: day("2026-03-01"), basisKind: "rule", lawSet: true, statedBy: "law", trace: {} },
  state: "overdue",
  reason: null,
  met: null,
  match: null,
  evidence: [],
  derivation: { sourceInForce: { heldAs: "practice" }, level: "meaning" },
};
const MATCHED = { event: "EVT-1", exception: null, payment: null, by: "ben", at: "2026-12-01T10:00:00Z", reason: "" };
const REPORT = {
  id: "DUT-1",
  version: 1,
  passagesRemoved: [],
  fields: {
    modality: "duty",
    obligor: "ENT-2",
    performance: { act: "File the report" },
    source: { kind: "practice", statement: "Reports are filed.", cites: [] },
    trigger: { kind: "date", date: day("2026-03-01") },
    due: { basis: "rule", statedBy: "law", norm: null, date: null, cites: FROM },
    matter: { proceeding: "ENT-5" },
    reported: [],
  },
  adoption: { clause: "paragraph 4", by: "ana", at: "2026-10-05T10:00:00.000Z", inText: null },
  versions: [{ version: 1, dueInText: true }],
  withdrawn: null,
};
const NO_TIMES = { occurrences: [], undated: [], outside: [], notOwed: [], unread: [], removed: [] };
/** The page of one time that a duty falls due, or, with none, of one that isn't there. */
const oneTime = (duty: object, time: object | null, memory: object = {}, readings: object = {}) =>
  drawn(dueDate, {
    subject: "DUT-1",
    within: "OCC-1",
    memory,
    readings: {
      ...FACTS,
      duty: named(duty),
      beside: yes({ given: duty, more: { ahead: yes({ ahead: NO_TIMES }) } }),
      occurrences: yes({ ...NO_TIMES, occurrences: time === null ? [] : [time] }),
      ...readings,
    },
  });
type Sent = Record<string, unknown>;
/** The program as an act asks it first: the duty, and what met its one time. */
const asIs =
  (duty: object, match: object | null) =>
  async ({ name }: { readonly name: string }) =>
    name === OPS.readObligation.name ? duty : { ...NO_TIMES, occurrences: [{ ...TIME, match }] };

// canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
test("a member says which event met a duty, of those up to today, and nothing is sent once another's word stands there", async () => {
  const { view, remembered, keys } = oneTime(REPORT, TIME);
  assert.ok(keys.includes("screen.subject.overdue-asks"));
  pressed(view, "open-met")({});
  const { meeting } = remembered[0] as { meeting: object };
  assert.deepEqual(meeting, { of: "OCC-1", whose: "", from: "2025-03-01" });
  const memory = { meeting: { ...meeting, whose: "ENT-2" } };
  const address = { subject: "DUT-1", within: "OCC-1", secret: null };
  assert.ok("happened" in dueDate.asks(address, { ...dueDate.memory, ...memory }, null, null, () => NOW));
  // An empty list says what it leaves out.
  const none = oneTime(REPORT, TIME, memory, { happened: named(page()) }).keys;
  assert.ok(none.includes("screen.due-date.met-none") && none.includes("screen.due-date.met-undated"));
  const form = oneTime(REPORT, TIME, memory, { happened: named(page(EVENT)) });
  const act = form.act(OPS.matchOccurrence);
  assert.deepEqual(act?.args(typing()), { missing: "screen.due-date.met-needed" });
  const anyField = { ...typing(), chosen: () => "EVT-1" };
  const args = act?.args(anyField) as Sent;
  assert.deepEqual(args, {
    ...{ obligation: "DUT-1", occurrence: "OCC-1", event: "EVT-1", exception: null, payment: null },
    reason: "Because the minutes say so.",
  });
  const changed = { missing: "screen.due-date.met-changed" };
  assert.deepEqual(await act?.first?.(args, anyField, asIs(REPORT, null)), args);
  assert.deepEqual(await act?.first?.(args, anyField, asIs(REPORT, MATCHED)), changed);
  assert.deepEqual(await act?.first?.(args, anyField, asIs({ ...REPORT, version: 2 }, null)), changed);
  assert.equal((form.remembered.at(-1) as Sent).again, 1);
  // One that was met says by which event, by whose word and why.
  const met = oneTime(REPORT, {
    ...TIME,
    state: "met",
    met: day("2026-02-20"),
    match: { ...MATCHED, reason: "Stamped." },
  });
  assert.ok(met.keys.includes("screen.due-date.met-says") && met.text.includes("Stamped."));
  assert.ok(met.keys.includes("screen.due-date.met-say-other"));
  // It can be taken back, while it is the word shown; then who did and why stand beside what had been said.
  const back = met.act(OPS.matchOccurrence);
  const none3 = { event: null, exception: null, payment: null };
  const taking = back?.args(typing()) as Sent;
  assert.deepEqual(taking, {
    ...{ obligation: "DUT-1", occurrence: "OCC-1", ...none3 },
    reason: "Because the minutes say so.",
  });
  assert.deepEqual(await back?.first?.(taking, typing(), asIs(REPORT, MATCHED)), taking);
  assert.deepEqual(await back?.first?.(taking, typing(), asIs(REPORT, null)), changed);
  const matchTakenBack = {
    match: { ...MATCHED, reason: "Stamped." },
    ...{ by: "cy", at: "2026-12-02T10:00:00Z", reason: "It answers another." },
  };
  const taken = oneTime(REPORT, { ...TIME, matchTakenBack });
  assert.ok(taken.keys.includes("screen.due-date.met-taken-back-by") && taken.text.includes("It answers another."));
  assert.ok(taken.text.includes("Stamped.") && taken.act(OPS.matchOccurrence) === undefined);
  // A duty that says itself how many days it gives, whose last day may move.
  const after = { days: 5, count: "calendar" };
  const own = { ...REPORT, fields: { ...REPORT.fields, due: { basis: "commitment", after, cites: FROM } } };
  const notes = [{ code: "last_day_closed", fills: { from: "2026-03-07", to: "2026-03-09" } }];
  const trace = {
    ...{ amount: 5, count: "calendar", units: "days", direction: "forward", starts: "act", rule: null, citation: FROM },
    ...{ anchor: day("2026-03-02"), skipped: [], roll: [], notes },
  };
  const due = { due: { candidates: [day("2026-03-07"), day("2026-03-09")] }, statedBy: "body", trace };
  const counted = oneTime(own, { ...TIME, due: { ...due, basisKind: "commitment", lawSet: false } });
  assert.ok(counted.keys.includes("screen.due-date.own-days") && counted.keys.includes("screen.due-date.uncertain"));
  assert.ok(!counted.keys.includes("screen.due-date.basis"));
});

// canon:43wr4h — How this date was worked out
test("a duty is withdrawn with a reason, and then says who did and why, and asks nothing more", async () => {
  const act = oneTime(REPORT, TIME).act(OPS.withdrawObligation);
  const args = act?.args(typing()) as Sent;
  assert.deepEqual(args, { obligation: "DUT-1", reason: "Because the minutes say so." });
  const withdrawn = { by: "ben", at: "2026-12-01T10:00:00Z", reason: "Held twice." };
  const gone = { ...REPORT, withdrawn };
  assert.deepEqual(await act?.first?.(args, typing(), asIs(REPORT, null)), args);
  assert.deepEqual(await act?.first?.(args, typing(), asIs(gone, null)), { missing: "screen.due-date.met-changed" });
  const { keys, text, acts } = oneTime(gone, TIME);
  assert.ok(keys.includes("screen.due-date.withdrawn") && text.includes("Held twice."));
  for (const op of [OPS.withdrawObligation, OPS.matchOccurrence]) assert.ok(!acts.includes(op.name));
  assert.ok(!keys.includes("screen.subject.overdue-asks") && !keys.includes("screen.due-date.met-say"));
  // What was overdue then is told as that, and not as if it still asked for something.
  assert.ok(keys.includes("screen.due-date.overdue-at-withdrawal") && !keys.includes("obligations.overdue"));
  assert.ok(oneTime(gone, { ...TIME, state: "pending" }).keys.includes("screen.due-date.not-due-at-withdrawal"));
  // Withdrawn before its day it has no time, and that isn't said to have been corrected.
  assert.ok(!oneTime(gone, null).keys.includes("screen.due-date.no-occurrence"));
  assert.ok(oneTime(REPORT, null).keys.includes("screen.due-date.no-occurrence"));
});

const USES = {
  ...{ of: "uses", powers: ["DUT-1"], office: "ENT-2", from: "2025-01-01", to: null, classBy: null },
  ...{ undated: 2, canceled: 0, unlinked: 14 },
};
const ACT_COLUMNS = [
  ...["event", "act", "provision", "covered", "decider", "subject", "subject_class", "relationship"],
  ...["date", "month", "year", "reason_said", "reason", "decision_said", "decision"],
];
const ACT_CELLS = [
  ...["EVT-1", "waiver", 'STD-1#"§ 4"', "yes", "ENT-3; ENT-4", "ENT-5", null, "none held"],
  ...["2026-02-03", "2026-02", "2026", "not_looked_for", null, "stated", "granted"],
];
const actsTable = (more: object = {}) => ({
  ...UNSAID,
  ...{ key: "f".repeat(64), capture: null, extent: null, rows: 1, focus: "PROJ-1", frozen: USES, leftOut: null },
  ...{ columns: ACT_COLUMNS.map((name) => ({ name, type: "string", resolves: null })), vintage: null },
  ...{ undetermined: { count: 0, listed: [] }, supersededBy: null, unordered: null, ...byAna },
  ...more,
});
/** What cells are named by: everybody by a name, an event by its kind, and the one rule by its citation. */
const NAMING = {
  names: {
    ...NAMES,
    event: () => ({ kind: "waiver", when: null, putOff: false, participants: [], concerns: [], within: null }),
  },
  rules: new Map([["STD-1", yes({ citation: "P.E.B.L." })]]),
};
/** The page of a table of acts. */
const actsPage = (table: object = {}, memory: object = {}, readings: object = {}) => {
  const given = { table: actsTable(table), rows: page({ row: 1, cells: ACT_CELLS }) };
  const of = named([{ id: "DUT-1", name: { act: "waive the permit fee" } }]);
  return drawn(calculation, {
    subject: `table-${"f".repeat(64)}`,
    memory,
    readings: {
      table: yes({ given, more: { rows: yes({ given, ...NAMING }), of, stands: yes({ now: "differ" }) } }),
      ...readings,
    },
  });
};
/** What the first row of the first table of a view shows, by its columns. */
function cellsShown(view: unknown): string {
  if (typeof view !== "object" || view === null) return "";
  const at = view as { rows?: readonly unknown[]; columns?: readonly { cell: (row: unknown) => unknown }[] };
  if (Array.isArray(at.columns) && typeof at.columns[0]?.cell === "function")
    return JSON.stringify(at.columns.map(({ cell }) => cell(at.rows?.[0])));
  return Object.values(view).map(cellsShown).join("");
}
const COUNTED = {
  ...{ all: 300, counted: 61, apart: [{ why: "reason_not_looked_for", acts: 239 }] },
  beside: { undated: 2, canceled: 0, outside: null, unlinked: 14, takenBack: 1 },
};
const measuring = (measure: object, behind: unknown = null) =>
  yes({ given: { measure: { by: "decision", within: [], ...measure }, acts: COUNTED, behind }, ...NAMING });
const ALIKE = { measures: { kind: "consistency", alike: ["decider", "provision"] } };
const group = (more: object) => ({
  ...{ values: ["ENT-3", 'STD-1#"§ 4"'], acts: 20, commonest: "granted" },
  endings: [
    { ended: "granted", acts: 12 },
    { ended: "denied", acts: 8 },
  ],
  ...more,
});
const like = (...groups: readonly object[]) => ({ like: groups, tied: { groups: 1, acts: 6 }, more: 0 });
/** The page of a measure over a table of acts, with what is behind it. */
const measured = (kind: string, behind: unknown, memory: object = {}, more: object = {}, readings: object = {}) =>
  calculated(
    {
      ...{ kind, focus: "PROJ-1", inputs: [{ name: "acts", ref: { table: "f".repeat(64) } }] },
      terms: { counts: "ended in one of these ways: Denied", population: "", definition: "", figures: null },
      results: { ...worked().results, trace: worked().results.trace.map((one) => ({ ...one, step: "share" })) },
    },
    { measured: yes({ given: {}, more: { behind, ...more } }), ...readings },
    memory,
  );
const ticking = (ticks: Readonly<Record<string, readonly string[]>>, typed: Readonly<Record<string, string>> = {}) => ({
  ticked: (name: string) => ticks[name] ?? [],
  typed: (name: string) => typed[name] ?? "",
  chosen: () => null,
});

// canon:s0qr67 — Values that could not be counted are counted apart and stated, never counted as zero
// canon:af60xm — A table of a duty's occurrences gives their states, and never says whether the duty was followed
test("a table of acts says what it is of and what it leaves out before any act, and one of a duty's acts is never called uses", () => {
  const { keys, text, act } = actsPage();
  const order = ["of-uses", "acts-of", "acts-undated", "acts-unlinked", "acts-linked-only", "acts-differ", "acts-rows"];
  const places = order.map((key) => keys.indexOf(`screen.calculation.${key}`));
  assert.ok(
    places.every((at, nth) => at > (places[nth - 1] ?? -1)),
    JSON.stringify(places),
  );
  assert.ok(text.includes("waive the permit fee") && !keys.includes("screen.calculation.acts-canceled"));
  // It is made anew by the same asking, for the same project.
  const again = { powers: ["DUT-1"], office: "ENT-2", from: "2025-01-01", to: null, classBy: null, focus: "PROJ-1" };
  assert.deepEqual(act(OPS.freezeUses)?.args({}), again);
  // And for none by whoever hasn't joined that one, which is said.
  const outside = actsPage({}, {}, { projects: yes([]) });
  assert.deepEqual(outside.act(OPS.freezeUses)?.args({}), { ...again, focus: null });
  assert.deepEqual(
    [keys, outside.keys].map((all) => all.includes("screen.calculation.acts-again-not-joined")),
    [false, true],
  );
  const { of: _, powers: __, unlinked: ___, office: ____, ...days } = USES;
  const duty = { frozen: { ...days, of: "occurrences", obligation: "DUT-9", outside: 0 } };
  const listed = drawn(calculation, { readings: { tables: yes({ given: page(actsTable(duty)), more: {} }) } }).keys;
  for (const told of [actsPage(duty).keys, listed])
    assert.ok(told.includes("screen.calculation.of-duty") && !told.includes("screen.calculation.of-uses"));
  assert.ok(!actsPage(duty).keys.includes("screen.calculation.measure"));
});

// canon:7x50zn — Members see "obligation" for a duty or a prohibition, and "power" for what an office may do
test("who acted, under which rule and how is told by name in a table's cells and in a group of like cases alike", () => {
  const { view } = actsPage();
  const row = `${cellsShown(view)}${JSON.stringify(panels(view))}`;
  for (const said of ["Name of ENT-3", "Name of ENT-4", "Name of ENT-5", "office-acts.granted", "P.E.B.L."])
    assert.ok(row.includes(said), said);
  // An empty cell says why, by the cell beside it, and one that says that nothing is held says that.
  assert.ok(row.includes("acts-table.not_looked_for") && row.includes("screen.calculation.acts-none-held"));
  const { text } = measured("consistency", measuring(ALIKE, like(group({}))));
  for (const said of ["Name of ENT-3", "P.E.B.L.", "§ 4", "acts-table.decider"]) assert.ok(text.includes(said), said);
});

// canon:9pqt3j — What is measured over uses of powers: outcome shares, consistency, change after a norm changed, reasons missing or repeated, waivers
test("each of the six questions is asked with only what it needs, and worked out only once which acts count was looked at for it", async () => {
  const table = "f".repeat(64);
  const columns = yes({ by: "decision", columns: [{ column: "decider", called: null, ofPeople: false }] });
  const form = (measure: object, readings: object = {}) =>
    actsPage(
      {},
      { form: "measure", measuring: { kind: "", within: [], asked: null, ...measure } },
      { columns, ...readings },
    );
  const FIELDS = ["measure-ended", "measure-day", "measure-alike"].map((key) => `screen.calculation.${key}`);
  const needs = (kind: string) => FIELDS.filter((key) => form({ kind }).keys.includes(key));
  assert.deepEqual(needs("outcome_share"), FIELDS.slice(0, 1));
  assert.deepEqual(needs("before_after"), FIELDS.slice(0, 2));
  assert.deepEqual(needs("consistency"), FIELDS.slice(2));
  for (const kind of ["reasons_missing", "reasons_repeated", "waiver_share"]) {
    assert.deepEqual(needs(kind), []);
    const asking = form({});
    choosing(asking.view, "measure-0")(kind);
    assert.deepEqual(asking.remembered, [
      { tried: null, measuring: { kind, within: [], asked: { table, measures: { kind }, within: [] } } },
    ]);
  }
  const looked = (kind: string, given: object): unknown => {
    const asking = form({ kind });
    pressed(asking.view, "which-count")(given);
    const [{ tried, measuring: now }] = asking.remembered as [{ tried: unknown; measuring: { asked: unknown } }];
    return tried ?? now.asked;
  };
  const all = ["granted", "granted_in_part", "denied", "imposed", "not_imposed", "other"];
  const asked = { table, measures: { kind: "outcome_share", ended: ["denied"] }, within: [] };
  assert.deepEqual(looked("outcome_share", ticking({ "ended-0": ["denied"] })), asked);
  assert.deepEqual(looked("outcome_share", ticking({ "ended-0": all })), {
    missing: "screen.calculation.measure-ended-all",
  });
  assert.deepEqual(looked("before_after", ticking({ "ended-0": ["denied"] })), {
    missing: "screen.calculation.measure-day-needed",
  });
  assert.deepEqual(looked("consistency", ticking({ "alike-0": ["decider"] })), {
    ...{ table, measures: { kind: "consistency", alike: ["decider"] }, within: [] },
  });
  const ready = form({ kind: "outcome_share", asked }, { counted: measuring({ measures: asked.measures }) });
  const work = ready.act(OPS.createCalculation);
  assert.ok(work?.first);
  const typed = { "question-0": "How often is a waiver denied?" };
  assert.deepEqual(work.args(ticking({ "ended-0": ["granted"] }, typed)), {
    missing: "screen.calculation.measure-look-needed",
  });
  const args = work.args(ticking({ "ended-0": ["denied"] }, typed)) as Record<string, unknown>;
  assert.deepEqual([args.question, args.evidenceOf, args.focus], [typed["question-0"], [], "PROJ-1"]);
  assert.equal((args.terms as { counts: string }).counts, "ended in one of these ways: Denied");
  const give = { kind: "outcome_share", inputs: [{ name: "acts" }], recipe: { steps: [] }, period: { value: "2025" } };
  const sent = await work.first(args, {}, async (op: { name: string }, to: unknown) => {
    assert.deepEqual([op.name, to], ["compose_measure", { asked }]);
    return { give };
  });
  assert.deepEqual(sent, { ...args, ...give });
});

// canon:k1agqy — Every measure over uses of powers states its denominator, its population and its derivation
// canon:xw0xb7 — Groups in a measure of what offices did stand in no order of merit
test("which acts count and which don't stands before the number, and a list behind it has counts and no share", () => {
  const by = {
    by: [
      { value: "ENT-4", part: 3, of: 11 },
      { value: "ENT-3", part: 9, of: 9 },
    ],
    ...{ before: null, untold: 4, ofPeople: false, more: 0 },
  };
  const shares = { measures: { kind: "outcome_share", ended: ["denied"] } };
  const more = {
    columns: yes({ by: "decision", columns: [{ column: "decider", called: null, ofPeople: false }] }),
    shown: measuring(shares, by),
  };
  const { text, keys, act } = measured("outcome_share", measuring(shares), { shownBy: "decider" }, more);
  const places = ["measure-counts", "reason_not_looked_for", '"part":"812"', "89.9%", "Name of ENT-4", "Name of ENT-3"];
  const at = places.map((one) => text.indexOf(one));
  assert.ok(
    at.every((place, nth) => place > (at[nth - 1] ?? -1)),
    JSON.stringify(at),
  );
  assert.ok(text.includes('"part":"3","whole":"11"') && keys.includes("screen.calculation.measure-by-untold"));
  // The result and its one step in the method say the share; the list behind it says none.
  assert.equal(text.split("89.9%").length, 3);
  assert.equal(text.split("%").length, 3);
  // Nor is it worked out again over another table.
  assert.ok(!keys.includes("screen.calculation.work") && act(OPS.acceptCalculation));
  // While what counts can't be read, no number stands without it.
  const unread = measured("outcome_share", UNREAD);
  assert.ok(unread.keys.includes("screen.shell.could-not-read"));
  assert.ok(!unread.text.includes("89.9%") && !unread.text.includes("812"));
  // No sample is drawn of acts, on which a member would then say yes or no.
  assert.ok(!keys.includes("screen.calculation.draw") && !actsPage().keys.includes("screen.calculation.draw"));
  const ownOfActs = { tells: yes({ states: false, people: [], measured: false, ofActs: true }) };
  for (const tells of [ownOfActs, { tells: UNREAD }])
    assert.ok(!calculated({}, tells).keys.includes("screen.calculation.draw"));
  assert.ok(calculated().keys.includes("screen.calculation.draw"));
  // A member's own recipe under one of these kinds is a calculation like any other.
  const own = measured("outcome_share", { is: "refused", refusal: { code: "not_a_measure" }, op: null });
  assert.ok(own.keys.includes("screen.calculation.work") && !own.keys.includes("screen.calculation.measure-counted"));
});

const BY_ZERO = { undetermined: true, why: "division_by_zero" };
// canon:9pqt3j — What is measured over uses of powers: outcome shares, consistency, change after a norm changed, reasons missing or repeated, waivers
test("in a list a comparison before a day and since has both numbers and what it counts, and its method tells who by name", () => {
  const steps = [
    ["before_share", "4", "41"],
    ["share", "12", "20"],
  ].map(([step, numerator, denominator]) => ({
    ...{ step, op: "share", inputRows: 41, setAside: [] },
    output: { numerator: EXACT(numerator as string), denominator: EXACT(denominator as string), value: EXACT("0.5") },
  }));
  const two = worked({
    kind: "before_after",
    terms: {
      counts: "ended in one of these ways: Denied",
      population: "one group alone",
      definition: "",
      figures: null,
    },
    results: { ...worked().results, trace: steps },
  });
  const { text } = actsPage({}, {}, { over: yes(page(two)) });
  for (const said of ['"part":"4","whole":"41"', '"part":"12","whole":"20"', "Denied", "one group alone"])
    assert.ok(text.includes(said), said);
  // Beside them stands that they are out of the acts that count alone; a side without one is undetermined.
  assert.ok(actsPage({}, {}, { over: yes(page(two)) }).keys.includes("screen.calculation.over-measures"));
  const [before, since] = steps;
  const none = { ...before, output: { numerator: EXACT("0"), denominator: EXACT("0"), value: BY_ZERO } };
  const oneSided = { ...two, results: { ...two.results, trace: [none, since] } };
  assert.ok(actsPage({}, {}, { over: yes(page(oneSided)) }).keys.includes("calc.division_by_zero"));
  const where = [{ field: "decider", test: "eq", value: "ENT-3" }];
  const [step] = steps;
  const one = calculated(
    {
      ...{ kind: "outcome_share", inputs: [{ name: "acts", ref: { table: "f".repeat(64) } }] },
      recipe: { inputs: [], steps: [{ as: "counted", op: "select", from: "acts", where }] },
      results: { ...worked().results, trace: [{ ...step, step: "counted" }] },
    },
    {
      measured: yes({
        given: {},
        more: { behind: measuring({ measures: { kind: "outcome_share", ended: ["denied"] } }) },
      }),
    },
  ).text;
  assert.ok(one.includes("Name of ENT-3") && one.includes("acts-table.decider"));
});

// canon:5bxtm2 — How often like cases ended alike is counted among the acts that have a like
test("those that ended otherwise are asked of one group by its values and every ending but its commonest and “something else”, and not of a tied one", () => {
  const behind = measuring(ALIKE, like(group({}), group({ values: ["ENT-4", 'STD-1#"§ 4"'], commonest: null })));
  const { view, text, remembered } = measured("consistency", behind);
  assert.throws(() => pressed(view, `otherwise ${JSON.stringify(["ENT-4", 'STD-1#"§ 4"'])}`));
  assert.ok(text.includes("Who decided: Name of ENT-3"));
  pressed(view, `otherwise ${JSON.stringify(group({}).values)}`)({});
  const [{ measuring: now }] = remembered as [{ measuring: object }];
  const within = [
    { column: "decider", value: "ENT-3" },
    { column: "provision", value: 'STD-1#"§ 4"' },
  ];
  const measures = { kind: "outcome_share", ended: ["granted_in_part", "denied", "imposed", "not_imposed"] };
  assert.deepEqual(now, { kind: "outcome_share", within, asked: { table: "f".repeat(64), measures, within } });
  // Its form stands open beneath it, with nothing more to choose.
  const open = measured(
    "consistency",
    behind,
    { form: "measure", measuring: now },
    {},
    { counted: measuring({ measures, within }) },
  );
  assert.ok(open.keys.includes("screen.calculation.measure-otherwise-more"));
  assert.ok(!open.keys.includes("screen.calculation.measure-look"));
  const typed = { "question-0": "How often otherwise?" };
  assert.ok("question" in (open.act(OPS.createCalculation)?.args(ticking({}, typed)) as object));
});

// canon:75fk2q — A figure over how a duty's occurrences stand stays inside the team
// canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
test("a result or a table that has to stay in the team says so once, by the first reason that holds, on a member's own recipe too, and where that can't be read", () => {
  const LINES = ["states", "people", "acts", "untold"].map((one) => `screen.calculation.team-${one}`);
  const lines = (keys: readonly string[]) => keys.filter((key) => LINES.includes(key));
  const goes = { states: false, people: [], measured: false, ofActs: false };
  const column = [{ table: "f".repeat(64), column: "reason" }];
  const told = (tells: object) => lines(calculated({}, { tells: yes({ ...goes, ...tells }) }).keys);
  assert.deepEqual(told({}), []);
  assert.deepEqual(told({ states: true, people: column, ofActs: true }), ["screen.calculation.team-states"]);
  assert.deepEqual(told({ people: column, ofActs: true }), ["screen.calculation.team-people"]);
  assert.deepEqual(told({ ofActs: true }), ["screen.calculation.team-acts"]);
  assert.deepEqual(lines(calculated({}, { tells: UNREAD }).keys), ["screen.calculation.team-untold"]);
  assert.deepEqual(lines(actsPage().keys), ["screen.calculation.team-acts"]);
  const classBy = { by: "table", table: "e".repeat(64), column: "Race", ofPeople: true };
  assert.deepEqual(lines(actsPage({ frozen: { ...USES, classBy } }).keys), ["screen.calculation.team-people"]);
});

// canon:1q03pn — People may be compared by race, ethnicity, sex, age or the like, inside the team
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
// canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
test("a table is made of whole powers, a column that gives a class is asked whether it is of people, and one that names its rows is declared with its identifiers", () => {
  const resolves = { space: "person" };
  const classes = {
    ...{ key: "e".repeat(64), capture: "b", extent: { whole: "file" }, vintage: null, supersededBy: null },
    ...{ unordered: null, rows: 3, ...UNSAID, ...byAna },
    columns: [
      { name: "Applicant", resolves },
      { name: "Race", resolves: null },
    ],
  };
  const power2 = { ...POWER, id: "DUT-2", fields: { ...POWER.fields, performance: { act: "grant a variance" } } };
  const freeze = (memory: object) =>
    powerWith([], {
      memory: { form: "freeze", office: "ENT-2", ...memory },
      readings: { powers: yes({ given: page(POWER, power2), more: {} }), projects: yes([]) },
    });
  const args = (memory: object, chosen: Readonly<Record<string, string>> = {}) =>
    freeze(memory)
      .act(OPS.freezeUses)
      ?.args({ ...ticking({ "table-powers-0": ["DUT-1", "DUT-2"] }), chosen: (name: string) => chosen[name] ?? null });
  assert.deepEqual(args({}), { missing: "screen.power.table-class-needed" });
  assert.deepEqual(args({ classBy: "none" }), {
    ...{ powers: ["DUT-1", "DUT-2"], office: "ENT-2", from: null, to: null, classBy: null, focus: null },
  });
  const byTable = { classBy: "table", table: classes, classColumn: "Race" };
  assert.deepEqual(args(byTable), { missing: "screen.power.table-people-needed" });
  const said = args(byTable, { [`table-people-${"e".repeat(64)}-Race-0`]: "yes" }) as { classBy: object };
  assert.deepEqual(said.classBy, { by: "table", table: "e".repeat(64), column: "Race", ofPeople: true });
  // The column that names whom each row is of gives no class.
  assert.deepEqual(args({ ...byTable, classColumn: "Applicant" }), { missing: "screen.power.table-column-needed" });
  assert.ok(freeze({}).keys.includes("screen.power.table-says"));

  const from = { passage: PASSAGE, document: { name: "Applicants", address: null }, excerpt: null };
  const form = drawn(calculation, {
    memory: {
      ...{ form: "table", columns: ["Applicant", "Race"] },
      source: { ...calculation.memory.source, table: { words: "", chosen: from } },
    },
    readings: { chosen: yes({ document: "INFO-1", capture: "c".repeat(64) }), zone: yes("America/Los_Angeles") },
  });
  const chosen: Readonly<Record<string, string>> = {
    ...{ "type-0-0": "string", "type-1-0": "string", "identifies-Applicant-0": "person" },
  };
  const declared = form.act(OPS.declareTable)?.args({
    ...{ typed: () => "", ticked: () => [], picked: () => [] },
    chosen: (name: string) => chosen[name] ?? null,
  }) as { columns: readonly { role: unknown; resolves: unknown }[] };
  assert.deepEqual(
    declared.columns.map(({ role, resolves: by }) => [role, by]),
    [
      ["person_key", resolves],
      [null, null],
    ],
  );
});
