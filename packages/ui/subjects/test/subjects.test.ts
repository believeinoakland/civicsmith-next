// What these screens say and offer, drawn from given readings. They need no browser.
import assert from "node:assert/strict";
import test from "node:test";
import * as capture from "@civicsmith/intake-capture";
import * as find from "@civicsmith/slice-find";
import * as following from "@civicsmith/slice-following";
import * as registers from "@civicsmith/slice-registers";
import * as entities from "@civicsmith/substrate-entities";
import * as organisations from "@civicsmith/substrate-organisations";
import * as ties from "@civicsmith/substrate-ties";
import * as time from "@civicsmith/substrate-time";
import * as traverse from "@civicsmith/substrate-traverse";
import { actsIn, keysIn, misnamed, type Reading, type Screen, type ScreenView } from "@civicsmith/ui-shell";
import { OPS } from "../src/ops.ts";
import { people } from "../src/people.ts";
import { person } from "../src/person.ts";
import { heldFor } from "../src/person-stating.ts";

const NOW = Date.parse("2026-12-24T12:00:00.000Z");
const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });
const UNREAD: Reading<never> = { is: "refused", refusal: { code: "failed" }, op: null };
const NAMES = {
  entity: (id: string) => ({ label: `Name of ${id}`, kind: "office" }),
  document: () => ({ name: "City roster", address: null }),
  event: () => ({ kind: "meeting", when: null, putOff: false }),
};
const named = (given: unknown): Reading<never> => yes({ given, names: NAMES });
const page = (...items: readonly unknown[]) => ({ items, next: null });

/** An act as a screen offers it. */
type Offered = {
  readonly op: string;
  readonly row: string;
  readonly options: {
    readonly key?: string;
    readonly label?: unknown;
    readonly args: (given: object) => unknown;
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

type Given = { readonly subject?: string; readonly memory?: object; readonly readings: object };
/** A screen as it stands with what is given: the words it says, the acts it offers, and all it is made of, as text. */
function drawn<R, M>(screen: Screen<R, M>, { subject, memory, readings }: Given) {
  const remembered: object[] = [];
  const view = screen.draw({
    address: { subject: subject ?? null, within: null, secret: null },
    beside: null,
    me: { member: "ana" },
    readings,
    memory: { ...screen.memory, ...memory },
    remember: (more: object) => remembered.push(more),
    offers: () => true,
    go: () => {},
    now: () => NOW,
  } as unknown as ScreenView<R, M>);
  const offers = offered(view);
  // The shell throws at two acts that nothing tells apart, and the whole page with it.
  const told = offers.map(({ op, row, options: { key, label } }) => JSON.stringify([op, row, key, label]));
  assert.equal(new Set(told).size, told.length);
  const act = (op: { readonly name: string }) => offers.find((one) => one.op === op.name)?.options;
  return { keys: keysIn(view) as readonly string[], acts: actsIn(view), text: JSON.stringify(view), act, remembered };
}

const CLERK = {
  id: "ENT-1",
  kind: "person",
  label: "Asha Rao",
  aliases: ["Asha Rao", "A. Rao"],
  identifiers: [],
  registered: "2026-10-05T10:00:00.000Z",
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
          graph: named({ paths: [], atDepth: [], hubs: [], truncated: null }),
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
    ...capture,
    ...find,
    ...following,
    ...registers,
    ...ties,
    ...time,
    ...traverse,
    ...entities,
    ...organisations,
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
        list: yes({ rows: [{ entity: office, documents: yes(page()), who: named({ of: "office", at }) }], next: null }),
      },
    });
  const held = listed({ holder: "ENT-1", line: line() });
  assert.ok(held.keys.includes("screen.subject.held-by"));
  assert.ok(held.text.includes("City roster") && held.text.includes("page 1"));
  const untold = listed({ holder: null, undetermined: "no_line_covers", lines: [] }).keys;
  assert.ok(untold.includes("organisations.no_line_covers"));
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
  const identity = named({ person: "ENT-1", records: ["ENT-1"], claims: [] });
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
  const identity = named({ person: "ENT-1", records: ["ENT-1"], claims: [] });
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
  assert.equal(acts.filter((op) => op === OPS.testify.name).length, 1);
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
  grade: { scale: "subject", letter: "A" },
  note: "",
  by: "bo",
  at: "2026-10-05T10:00:00.000Z",
  withdrawn: null,
  ...more,
});
// canon:j4vmk8 — Where two records may be the same person, the member records a graded claim; records are never merged
test("a claim is told of the two records it is about, and what both have is no reason that they are two", () => {
  const cluster = (...claims: readonly object[]) =>
    about({}, { identity: named({ person: "ENT-1", records: ["ENT-1", "ENT-7", "ENT-8"], claims }) });
  const { text, keys } = cluster(between("IDC-1", "ENT-1", "ENT-7"), between("IDC-2", "ENT-7", "ENT-8"));
  assert.equal(text.split('"ENT-7"').length - 1, 2);
  assert.ok(text.includes('"ENT-8"') && keys.includes("screen.person.same-through"));
  const apart = cluster(between("IDC-1", "ENT-1", "ENT-7", { kind: "not_same_as" })).keys;
  assert.ok(apart.includes("screen.person.compared-identifiers") && !apart.includes("screen.person.basis-identifiers"));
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
  assert.equal(acts.filter((op) => op === OPS.testify.name).length, 2);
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
  const identity = named({ person: "ENT-1", records: ["ENT-1"], claims: [] });
  const sought = { ...person.memory.source, state: { words: "x", chosen: null } };
  const cut = { items: [], next: "p" };
  const graph = named({ paths: [], atDepth: [], hubs: [{ node: "ENT-1" }], truncated: null });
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
  assert.ok(keys.includes("following.fee") && keys.includes("screen.person.follow-somebody"));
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
  const held = { entity: "ENT-1", lines: [], held: [], truncated: false };
  const keys = row({}, { of: "person", posts: page(line()), on: yes(held), day: "2026-12-24" });
  assert.ok(keys.includes("screen.subject.no-end"));
  const undetermined = [{ line: line({ kind: "part_of" }), why: "x" }];
  assert.ok(
    row({ kind: "body" }, { of: "organization", at: { ...held, undetermined } }).includes(
      "organisations.line_undetermined",
    ),
  );
});
