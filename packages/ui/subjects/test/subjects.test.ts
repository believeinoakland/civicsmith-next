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
};
const named = (given: unknown): Reading<never> => yes({ given, names: NAMES });
const page = (...items: readonly unknown[]) => ({ items, next: null });

type Given = { readonly subject?: string; readonly memory?: object; readonly readings: object };
/** A screen as it stands with what is given: the words it says, the acts it offers, and all it is made of, as text. */
function drawn<R, M>(screen: Screen<R, M>, { subject, memory, readings }: Given) {
  const view = screen.draw({
    address: { subject: subject ?? null, within: null, secret: null },
    beside: null,
    me: { member: "ana" },
    readings,
    memory: { ...screen.memory, ...memory },
    remember: () => {},
    offers: () => true,
    go: () => {},
    now: () => NOW,
  } as unknown as ScreenView<R, M>);
  return { keys: keysIn(view) as readonly string[], acts: actsIn(view), text: JSON.stringify(view) };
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

// canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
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
    { offices: yes({ given: page(post), more: {} }), officeNames: named(page(post)) },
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
