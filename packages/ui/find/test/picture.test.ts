// The chain to the end chosen in the picture of Explore connections, and what is said of a fact about a person whose
// passage wasn't found to state it. They need no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn, type Reading, type Screen, type ScreenView } from "@civicsmith/ui-shell";
import { explore } from "../src/explore.ts";
import { weigh } from "../src/explore-joined.ts";
import type { Hop } from "../src/explore-kinds.ts";
import { findIn } from "../src/find-in.ts";

const AT = "2026-10-04T16:12:00.000Z";
const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });
/** A screen as it stands with what is given, and what it was made to remember. */
function drawn<R, M>(
  screen: Screen<R, M>,
  subject: string,
  memory: object,
  readings: Readonly<Record<string, Reading<never>>>,
) {
  const remembered: object[] = [];
  const view = screen.draw({
    address: { subject, within: null, secret: null },
    beside: null,
    me: { member: "ana", active: true, administrator: false, founder: false, capabilities: ["contribute"] },
    readings: new Proxy(readings, { get: (given, name: string) => given[name] ?? { is: "waiting" } }),
    memory: { ...screen.memory, ...memory },
    remember: (some: object) => void remembered.push(some),
    offers: () => true,
    go: () => {},
    liking: { language: "en" },
    now: () => Date.parse(AT),
  } as unknown as ScreenView<R, M>);
  return { view, remembered, says: (key: string) => (keysIn(view) as readonly string[]).includes(key) };
}
/** The first part of a view that is so. */
function partOf<Part>(view: unknown, isSo: (one: Readonly<Record<string, unknown>>) => boolean): Part | undefined {
  if (typeof view !== "object" || view === null) return undefined;
  const one = view as Readonly<Record<string, unknown>>;
  if (isSo(one)) return view as Part;
  return Object.values(one)
    .map((part) => partOf<Part>(part, isSo))
    .find((part) => part !== undefined);
}

// ---- the chain in the picture ----

const hop = (n: number, leaves: number, reaches: number, forward = true): Hop =>
  ({
    ...{ id: `line-${n}`, owner: "@civicsmith/substrate-organisations", kind: "line_part_of", forward },
    ...{ leaves: `ENT-${leaves}`, reaches: `ENT-${reaches}`, cites: ["INFO-9"], undetermined: false, derivation: null },
    presented: { presented: "graded", grade: { scale: "connection", letter: "B" }, ends: null },
  }) as unknown as Hop;
const walk = (chains: readonly (readonly Hop[])[], depth: number): Reading<never> =>
  yes({
    given: {
      ...{ paths: chains.map(weigh), reached: true, level: null, hubs: [], truncated: null, atDepth: [] },
      ...{ visited: 5, at: AT, depth, removed: [] },
    },
    each: [],
  });
/** The direct chain, from `ENT-1` to `ENT-5`; and a step from the same start to `ENT-9`, which is not on it. */
const CHAIN = [hop(1, 1, 2), hop(2, 2, 3), hop(3, 3, 4), hop(4, 4, 5)];
const ASIDE = hop(9, 1, 9);

type Drawing = {
  readonly key?: string;
  readonly on?: { readonly click?: (event: object) => void };
  readonly children?: readonly Drawing[];
};
/** Explore connections from `ENT-1` to `ENT-5`, with what its picture draws: the things and the steps, by their keys. */
function explored(around: readonly (readonly Hop[])[], memory: object = {}) {
  const to = { id: "ENT-5", name: "Dray and Sons", place: null };
  const readings = { around: walk(around, 2), between: walk([CHAIN], 8) };
  const { view, remembered, says } = drawn(explore, "ENT-1", { to, ...memory }, readings);
  type Sized = { readonly draw: (sizes: object) => Drawing };
  const sized = partOf<Sized>(view, (one) => one["is"] === "sized") ?? assert.fail("no picture");
  const all = (one: Drawing): readonly Drawing[] => [one, ...(one.children ?? []).flatMap(all)];
  const parts = all(sized.draw({ letters: () => 10, kept: (_: string, work: () => object) => work() }));
  const keys = (of: string) => parts.flatMap(({ key }) => (key?.startsWith(of) ? [key.slice(of.length)] : []));
  return {
    things: keys("t-ENT-"),
    steps: keys("s-line-"),
    press: (thing: number) => parts.find(({ key }) => key === `t-ENT-${thing}`)?.on?.click?.({}),
    remembered,
    notDrawn: says("screen.explore.chain-not-drawn"),
  };
}

// canon:y0f0b8 — Follow from here: every connection within bounds, and the most direct path by a fact-based order
test("the picture reaches the end chosen by the most direct chain, and pressing that end keeps every step to it", () => {
  const { things, steps, press, remembered, notDrawn } = explored([[CHAIN[0] as Hop], [ASIDE], CHAIN.slice(0, 2)]);
  // What is around the start first, then the rest of the chain, from near to far.
  assert.deepEqual(things, ["1", "2", "9", "3", "4", "5"]);
  assert.deepEqual(steps, ["1", "9", "2", "3", "4"]);
  assert.equal(notDrawn, false);
  press(5);
  const [{ trail, steps: kept }] = remembered as [
    { readonly trail: readonly string[]; readonly steps: Readonly<Record<string, readonly Hop[]>> },
  ];
  assert.deepEqual(trail, ["ENT-1", "ENT-5"]);
  assert.deepEqual(
    kept["ENT-5"]?.map(({ id }) => id),
    ["line-1", "line-2", "line-3", "line-4"],
  );
});

test("from another center the chain goes on where it is on it, and is said not to be drawn where it isn't", () => {
  const on = explored([[CHAIN[2] as Hop], [hop(2, 3, 2, false)]], {
    trail: ["ENT-1", "ENT-3"],
    steps: { "ENT-3": CHAIN.slice(0, 2) },
  });
  assert.deepEqual([on.things, on.notDrawn], [["3", "4", "2", "5"], false]);
  const end = explored([[hop(4, 5, 4, false)]], { trail: ["ENT-1", "ENT-5"], steps: { "ENT-5": CHAIN } });
  assert.deepEqual([end.things, end.notDrawn], [["5", "4"], false]);
  const aside = explored([[hop(9, 9, 1, false)]], { trail: ["ENT-1", "ENT-9"], steps: { "ENT-9": [ASIDE] } });
  assert.deepEqual([aside.things, aside.notDrawn], [["1", "9"], true]);
});

// ---- a fact about a person ----

const MATCH = {
  ...{ key: "a", kind: "people", document: "INFO-1", place: { kind: "pdf-page", ref: "page 3", page: 2 } },
  ...{ words: "L. Chen", part: "body", says: "document", hidden: false, machineRead: false, row: null },
  ...{ read: { as: "people", entity: "ENT-1", name: "L. Chen", by: "words" }, recorded: [], recordedMore: false },
};
const people = (memory: object) =>
  drawn(
    findIn,
    "INFO-1",
    { asked: { kinds: ["people"], term: null }, ...memory },
    {
      zone: yes({ zone: "America/Los_Angeles" }),
      found: yes({
        given: {
          ...{ matches: [MATCH], next: null, limit: 25, kinds: [{ kind: "people", cameOut: "found" }], readIn: "en" },
          ...{ notRead: [], inScope: 1, lookedIn: 1, recordedUnread: [], recordedUntold: [], documents: [], at: AT },
          within: { in: "documents", documents: 1, others: 0 },
        },
        each: [yes([{ id: "ENT-1", label: "L. Chen", kind: "person" }])],
      }),
    },
  );
/** A fact recorded from the passage, by what a read of the person's facts then answers, and the screen as it goes on. */
async function recorded(read: () => Promise<unknown>) {
  const { view, remembered } = people({ open: { key: "a", doing: "person" } });
  type Options = {
    readonly next: (answer: object, given: object, send: (op: object, args: object) => unknown) => Promise<void>;
    readonly then: (answer: object) => void;
  };
  const isAct = (one: Readonly<Record<string, unknown>>) => one["is"] === "act" && one["op"] === "record_person_fact";
  const { options } = partOf<{ readonly options: Options }>(view, isAct) ?? assert.fail("no act");
  const answer = { written: { fact: "PF-2" } };
  const sent: unknown[] = [];
  // The shell goes on where a step after an act was refused or not answered.
  await options
    .next(answer, {}, (op, args) => {
      sent.push([(op as { readonly name: string }).name, args]);
      return read();
    })
    .catch(() => {});
  options.then(answer);
  assert.deepEqual(sent, [["person_facts_of", { person: "ENT-1" }]]);
  const [memory] = remembered as [object];
  const { says } = people(memory);
  assert.ok(says("screen.find-in.recorded-now"));
  assert.ok(!says("screen.subject.day-not-found") && !says("screen.subject.day-untold"));
  return [says("screen.find-in.fact-not-found"), says("screen.find-in.fact-in-text-untold")];
}
// canon:8ghvb1 — Undetermined is a first-class answer
test("of a fact just recorded it is said where its passage wasn't found to state it, or where that can't be told", async () => {
  const facts = (inText: boolean | null) => async () => [
    { id: "PF-1", inText: true },
    { id: "PF-2", inText },
  ];
  assert.deepEqual(await recorded(facts(false)), [true, false]);
  assert.deepEqual(await recorded(facts(true)), [false, false]);
  assert.deepEqual(await recorded(facts(null)), [false, true]);
  assert.deepEqual(await recorded(() => Promise.reject(new Error("refused"))), [false, true]);
});
