// Two people of one name on Your ties and on Declared bias: told apart where one is chosen, and wherever the one chosen
// is shown after that, by what whoever reads it may see.
import assert from "node:assert/strict";
import test from "node:test";
import type { Entity } from "@civicsmith/substrate-entities";
import type { Chosen, Found } from "@civicsmith/ui-apart";
import { keysIn, type Reading, type Screen, type ScreenView, type View } from "@civicsmith/ui-shell";
import { bias } from "../src/bias.ts";
import type { Draft } from "../src/bias-seen.ts";
import { begun, editing } from "../src/bias-writing.ts";
import { theirTies, ties } from "../src/ties.ts";

const AT = "2026-12-30T10:00:00.000Z" as Entity["registered"];
const FENN = "ENT-2026-0001" as Entity["id"];
const OTHER = "ENT-2026-0002" as Entity["id"];
const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });
const UNREAD: Reading<never> = { is: "unreached" };
const each = (given: unknown, ...all: readonly Reading<never>[]) => yes({ given, each: all });

const person = (id: Entity["id"]): Entity => ({
  ...{ id, kind: "person", label: "Tobias Fenn", aliases: [], identifiers: [], registered: AT, removed: [] },
});
const FOUND: Found = { items: [person(FENN), person(OTHER)], next: null, who: { [FENN]: UNREAD, [OTHER]: UNREAD } };
const LABELS = yes([{ id: FENN, label: "Tobias Fenn", kind: "person" }]);
const chosen = (shared: boolean) =>
  yes({ entity: person(FENN), others: { is: "read", value: { shared, who: null } } } satisfies Chosen);

const told = (view: View) => {
  const keys: readonly string[] = keysIn(view);
  const count = (key: string): number => keys.filter((one) => one === key).length;
  return {
    apart: count("screen.subject.added-on"),
    unread: count("screen.apart.others-unread"),
    more: count("screen.subject.choose-more"),
    needed: count("screen.find.look-words-needed"),
    text: JSON.stringify(view),
  };
};
/** A screen as it stands, by what it says of those of one name. What isn't given is still being asked for. */
const drawn = <R, M>(screen: Screen<R, M>, memory: object, readings: Readonly<Record<string, Reading<never>>>) =>
  told(
    screen.draw({
      address: { subject: null, within: null, secret: null },
      beside: null,
      me: { member: "ana", active: true, administrator: false, founder: false, capabilities: ["contribute"] },
      readings: new Proxy(readings, { get: (given, name: string) => given[name] ?? { is: "waiting" } }),
      memory: { ...screen.memory, ...memory },
      remember: () => {},
      offers: () => true,
      now: () => Date.parse(AT),
      liking: { theme: "device", pace: "promptly", sounds: false, language: "en" },
    } as unknown as ScreenView<R, M>),
  );
const PAGE = `/app/person/${FENN}`;

// canon:b2hfhj — There is one entity per person across every role and every source
// canon:s51pvn — Declaring your own ties
test("whom a tie is to is told apart as they are chosen, in the member's list and in the administrators'", () => {
  const offered = (next: string | null) => drawn(ties, { words: "fenn" }, { found: yes({ ...FOUND, next }) });
  assert.deepEqual(
    [offered(null), offered(`s:${OTHER}`)].map(({ apart, more }) => [apart, more]),
    [
      [2, 0],
      [2, 1],
    ],
  );
  assert.deepEqual(
    [null, ""].map((words) => drawn(ties, { words }, {}).needed),
    [0, 1],
  );
  const one = drawn(ties, { chosen: { id: FENN, name: "Tobias Fenn" } }, { apart: chosen(true) });
  assert.ok(one.apart === 1 && one.text.includes(PAGE));

  const tie = {
    ...{ id: "LIN-2026-0001", kind: "related_to", capacity: null, to: { entity: FENN } },
    basis: { testimony: { author: "ana", statement: "My mother's brother." } },
    ...{ attribution: "team", by: "ana", at: AT, withdrawn: null },
  };
  const back = { ...tie, id: "LIN-2026-0002", withdrawn: { by: "ana", at: AT, reason: "A slip." } };
  const listed = (apart: Reading<never>) => {
    const held = each([tie, back], LABELS, apart);
    return [drawn(ties, {}, { ties: held }), told(theirTies(held))].map(({ apart, unread }) => [apart, unread]);
  };
  const both = (...counts: readonly number[]) => [counts, counts];
  assert.deepEqual(listed(chosen(true)), both(2, 0));
  assert.deepEqual(listed(chosen(false)), both(0, 0));
  // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
  assert.deepEqual(listed(UNREAD), both(0, 2));
});

// canon:8fbmdz — A statement's subject is a registry entry, never free text
test("whom a statement is about is told apart as they are chosen, as it is written, and as it stands", () => {
  const statement: Draft = {
    ...{ id: "s1", kind: "scrutiny", effect: null, subject: FENN, subjectName: "Tobias Fenn", text: "Read closely." },
    ...{ justification: "They report on themselves.", citations: [], overrides: null, locked: false, measure: null },
    ...{ drafted: { text: null, justification: null }, from: null },
  };
  const lens = each({ lens: { inForce: false, pinsNotInForce: [] }, total: 0, next: null });
  const writing = begun(0, null, { statements: [statement] });
  const written = { lens, apart: each([], chosen(true)) };
  const edit = editing(writing, 0);
  const choosing = { ...writing, edit: { ...edit, subject: null, looked: "fenn" } };
  assert.equal(drawn(bias, { view: "sets", writing: choosing }, { lens, found: yes(FOUND) }).apart, 2);
  const needed = (typed: object) =>
    drawn(bias, { view: "sets", writing: { ...writing, edit: { ...edit, subject: null, ...typed } } }, { lens }).needed;
  assert.deepEqual([{}, { looked: "" }, { passagesFor: "" }].map(needed), [0, 1, 1]);
  for (const at of [writing, { ...writing, edit }]) {
    const { apart, text } = drawn(bias, { view: "sets", writing: at }, written);
    assert.ok(apart === 1 && text.includes(PAGE));
  }

  const content = {
    ...{ title: "A set", opening: null, statements: [statement], doesNotEnforce: null, source: null },
    drafted: { title: null, opening: null, doesNotEnforce: null },
  };
  const set = {
    ...{ set: "BIAS-1", project: null, state: "draft", standing: 1, offered: null, content },
    shown: { revision: 1, standsAt: "draft", by: "ana", at: AT },
  };
  const stands = (apart: Reading<never>) =>
    drawn(bias, { view: "sets", set: "BIAS-1" }, { lens, set: each(set, LABELS, apart) });
  assert.deepEqual(
    [chosen(true), chosen(false), UNREAD].map(stands).map(({ apart, unread }) => [apart, unread]),
    [
      [1, 0],
      [0, 0],
      [0, 1],
    ],
  );
});
