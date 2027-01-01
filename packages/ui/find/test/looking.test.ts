// What the screens of Find say so that one thing is told from another: a match by the words around it, a sum by its
// amount and how far it had gone, a determination by its act and its rules; that a date needs no question; and what a
// kept question can't look through. They need no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import { actsIn, keysIn, type Reading, type Screen, type ScreenView } from "@civicsmith/ui-shell";
import { ask } from "../src/ask.ts";
import { explore } from "../src/explore.ts";
import { find } from "../src/find.ts";
import { findIn } from "../src/find-in.ts";
import { OPS } from "../src/ops.ts";

const AT = "2026-10-04T16:12:00.000Z";
const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });
const WHOLE = { in: "whole", widenedFrom: null };
type Given = { readonly subject?: string; readonly memory?: object; readonly readings?: object };
/** A screen as it stands with what is given, and what it was made to remember. */
function drawn<R, M>(screen: Screen<R, M>, { subject, memory, readings = {} }: Given) {
  const remembered: object[] = [];
  const view = screen.draw({
    address: { subject: subject ?? null, within: null, secret: null },
    ...{ beside: null, offers: () => true, go: () => {}, liking: { language: "en" }, now: () => Date.parse(AT) },
    me: { member: "ana", active: true, administrator: false, founder: false, capabilities: [], expertise: [] },
    readings: new Proxy(readings as Record<string, unknown>, {
      get: (given, name: string) => given[name] ?? { is: "waiting" },
    }),
    memory: { ...screen.memory, ...memory },
    remember: (some: object) => void remembered.push(some),
  } as unknown as ScreenView<R, M>);
  const [keys, text] = [keysIn(view) as readonly string[], JSON.stringify(view)];
  return { view, remembered, text, acts: actsIn(view), says: (key: string) => keys.includes(key) };
}

// ---- find in this ----

const PLACE = { kind: "text-para", ref: "paragraph 1" };
const match = (key: string, kind: string, read: object, more: object) => ({
  ...{ key, kind, document: "INFO-1", place: PLACE, words: "vote", part: "body", says: "document", hidden: false },
  ...{ machineRead: false, read, row: null, recorded: [], recordedMore: false, ...more },
});
const foundIn = (matches: readonly object[], memory: object = {}, zone: unknown = "America/Los_Angeles") =>
  drawn(findIn, {
    subject: "INFO-1",
    memory: { asked: { kinds: ["dates", "term"], term: "vote" }, ...memory },
    readings: {
      ...{ zone: yes({ zone }), questions: yes({ items: [{ question: "INQ-1", words: "Why?" }], next: null }) },
      found: yes({
        given: {
          ...{ matches, next: null, limit: 25, readIn: "en", notRead: [], inScope: 1, lookedIn: 1 },
          kinds: [
            { kind: "dates", cameOut: "found" },
            { kind: "term", cameOut: "found" },
          ],
          ...{ recordedUnread: [], recordedUntold: [], documents: [], within: { in: "documents" }, at: AT },
        },
        each: [],
      }),
    },
  });

// canon:r36beb — "Find in this", and browse
test("a word that was looked for is shown among the words around it, with what was left out told", () => {
  const around = { text: "No vote was taken", matches: [{ from: 3, to: 7 }], cutBefore: true, cutAfter: false };
  const { text } = foundIn([match("t", "term", { as: "term" }, { around })]);
  assert.ok(text.includes("…No ") && text.includes(" was taken") && !text.includes("taken…"));
});

type Pressed = {
  readonly args: (given: object) => unknown;
  readonly next: (
    answer: object,
    given: object,
    send: (op: object, args: unknown) => Promise<unknown>,
  ) => Promise<void>;
  readonly then: (answer: object) => void;
};
function pressed(view: unknown, op: string): Pressed | undefined {
  if (typeof view !== "object" || view === null) return undefined;
  const at = view as { readonly is?: string; readonly op?: string; readonly options?: Pressed };
  if (at.is === "act" && at.op === op) return at.options;
  return Object.values(view)
    .map((one) => pressed(one, op))
    .find((one) => one !== undefined);
}

// canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
test("a date is recorded because a member asks, kept with the question they chose where it can be, and said to stand by itself where it can't", async () => {
  const date = match("d", "dates", { as: "date", date: "2026-09-14" }, { words: "September 14" });
  const given = (value: string, question: string | null) => ({
    typed: (name: string) => (name === "dated-value-d" ? value : ""),
    chosen: (name: string) => (name === "for" ? question : name === "dated-kind-d" ? "issued" : null),
  });
  /** What a press sends, and what the page then keeps of it. */
  const press = async (question: string | null, isRefused = false) => {
    const { view, remembered } = foundIn([date], { open: { key: "d", doing: "dated" } });
    const act = pressed(view, OPS.askForDate.name) ?? assert.fail("the form has its act");
    const sent: unknown[] = [];
    const typed = given("2026-09-14", question);
    await act
      .next({}, typed, async (op, args) => {
        sent.push([(op as { readonly name: string }).name, args]);
        if (isRefused) throw new Error("document_not_requested");
      })
      .catch(() => undefined);
    act.then({ written: { inText: true } });
    const [{ done: [kept] = [] } = {}] = remembered as { readonly done?: readonly object[] }[];
    return { args: act.args(typed), sent, kept };
  };
  const fact = {
    ...{ passage: { document: "INFO-1", extent: PLACE }, kind: "issued", value: "2026-09-14", method: "typed" },
  };
  const held = { key: "d", doing: "dated", inText: true };
  assert.deepEqual(await press(null), { args: fact, sent: [], kept: held });
  const also = { document: "INFO-1", requestedBy: "INQ-1", facts: [{ ...fact, grade: null }] };
  assert.deepEqual(await press("INQ-1"), { args: fact, sent: [[OPS.recordDatedFacts.name, also]], kept: held });
  const { kept } = await press("INQ-1", true);
  assert.deepEqual(kept, { ...held, apart: true });
  assert.ok(foundIn([date], { done: [kept] }).says("screen.find-in.dated-apart"));

  // A month comes with the team's zone, and isn't sent without one.
  const argsOf = (zone: unknown) =>
    pressed(foundIn([date], { open: { key: "d", doing: "dated" } }, zone).view, OPS.askForDate.name)?.args(
      given("2026-09", null),
    );
  const month = { value: "2026-09", precision: "edtf", zone: "America/Halifax" };
  assert.deepEqual(argsOf("America/Halifax"), { ...fact, value: month });
  assert.deepEqual(argsOf(null), { missing: "screen.find-in.zone-needed" });
});

// ---- a list ----

type Each = {
  readonly each: {
    readonly then: (answer: unknown) => readonly { readonly request: { readonly op: string } }[];
    readonly through: readonly ((read: unknown) => unknown)[];
  };
};
const ITEM = { state: null, changed: AT, awaitsReview: false, marks: null, data: null };
const listing = (items: readonly object[]) => ({
  ...{ items, next: null, limit: 25, total: items.length, awaitingReview: 0, leftOut: [], within: WHOLE },
  ...{ unread: false, at: AT },
});

// canon:r36beb — "Find in this", and browse
// canon:b2hfhj — There is one entity per person across every role and every source
test("in a list a determination goes by its act and its rules, and two of one name by what the record has of each", () => {
  const items = [
    { ...ITEM, kind: "determination", id: "DET-1", name: null },
    { ...ITEM, kind: "subject", id: "ENT-1", name: "Tobias Fenn" },
    { ...ITEM, kind: "subject", id: "ENT-2", name: "tobias  fenn" },
    { ...ITEM, kind: "subject", id: "ENT-3", name: "Ana Rao" },
  ];
  const given = listing(items);
  const address = { subject: null, within: null, secret: null };
  const { each } = find.asks(address, find.memory, null, null, () => 0)["listed"] as unknown as Each;
  const asked = each.then(given).map(({ request }) => request.op);
  assert.deepEqual(asked, [OPS.readDetermination.name, "read_entity", "read_entity"]);

  const act = { act: { event: "EVT-1", office: "ENT-9" }, norms: [{ norm: "STD-1" }] };
  const names = [
    yes({ of: "office", is: [{ id: "ENT-9", label: "City Clerk", kind: "office" }] }),
    yes({ of: "rules", is: [{ id: "STD-1", name: { kind: "ordinance", citation: "Code 2.04", superseded: false } }] }),
    yes({
      ...{ of: "event" },
      is: { kind: "vote", putOff: false, when: { value: "2026-09-14", precision: "day", zone: "America/Halifax" } },
    }),
  ];
  const record = (value: string) =>
    yes({ entity: yes({ entity: { identifiers: [{ space: "person", value }], registered: AT } }) });
  const listed = (...came: readonly Reading<never>[]) => {
    const read = each.through.reduce<unknown>((value, through) => through(value), { given, each: came });
    return drawn(find, { readings: { listed: yes(read) } });
  };
  const shown = listed(yes({ judged: { act, each: names } }), record("P-77"), record("P-78"));
  for (const words of ["City Clerk", "Code 2.04", "2026-09-14", "P-77", "P-78"])
    assert.ok(shown.text.includes(words), words);
  assert.ok(shown.says(codeWord("time", "vote")) && shown.says("screen.find.kind-determination"));
  assert.ok(!shown.says("screen.find.no-title"));
  const unread = listed({ is: "unreached" }, { is: "unreached" }, { is: "unreached" });
  assert.ok(unread.says("screen.action.name-unread") && unread.says("screen.subject.who-unread"));
});

// ---- money between two ----

// canon:dpybr6 — Read just the figures you need, each with its stage and period
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("each sum in a chain says its amount, how far it had gone and its year, and leads to it; unread, that is said", () => {
  const hop = (id: string) => ({
    ...{
      id,
      owner: "@civicsmith/substrate-money",
      kind: "money_flow",
      forward: true,
      leaves: "ENT-1",
      reaches: "ENT-2",
    },
    ...{ cites: ["INFO-1"], undetermined: false, derivation: null },
    presented: { presented: "graded", grade: { scale: "connection", letter: "B" }, ends: null },
  });
  const path = (id: string) => ({ hops: [hop(id)], grade: { scale: "connection", letter: "B" }, lead: false });
  const given = {
    paths: ["MNY-1", "MNY-2"].map((id) => ({ ...path(id), undetermined: false })),
    ...{
      reached: null,
      level: null,
      hubs: [],
      truncated: null,
      atDepth: [],
      visited: 2,
      at: AT,
      depth: 2,
      removed: [],
    },
  };
  const memory = { ...explore.memory, today: "2026-10-04" };
  const address = { subject: "ENT-1", within: null, secret: null };
  const asks = explore.asks(address, memory, null, null, () => 0)["around"] as unknown as Each;
  const [first] = asks.each.then(given);
  assert.deepEqual(first?.request, { to: "op", op: OPS.factLabelsOf.name, args: { ids: ["MNY-1", "MNY-2"] } });

  const side = { stated: true, entity: "ENT-1" };
  const label = (figure: string, stage: string, more: object = {}) => ({
    ...{
      figure,
      currency: "USD",
      kind: "payment",
      phase: "actual",
      stage,
      standing: "final",
      payer: side,
      payee: side,
    },
    ...{ period: { period: null, fiscal: { label: "FY 2025-26", body: null } }, withdrawn: false, ...more },
  });
  const sums = [
    { id: "MNY-1", label: label("$5,000", "encumbered", { inText: { amount: false, period: null } }) },
    { id: "MNY-2", label: label("1,200", "paid") },
  ];
  const shown = (...each: readonly Reading<never>[]) =>
    drawn(explore, { subject: "ENT-1", memory, readings: { around: yes({ given, each }), sums: yes({ sums: [] }) } });
  const told = shown(yes({ sums }));
  for (const words of ["$5,000", "1,200 USD", "FY 2025-26", "/app/money/MNY-1", "/app/money/MNY-2"])
    assert.ok(told.text.includes(words), words);
  for (const key of [codeWord("money", "encumbered"), codeWord("money", "paid"), "screen.money.amount-not-found"])
    assert.ok(told.says(key), key);
  assert.ok(!told.says("screen.person.graph-stage-unread"));
  assert.ok(shown({ is: "unreached" }).says("screen.person.graph-stage-unread"));
  assert.ok(!shown({ is: "waiting" }).says("screen.person.graph-stage-unread"));
});

// ---- what is kept asked ----

// canon:emxbh9 — Every passage answer carries its level, the documents in scope and a tally of their captures by state
test("of a kept question whose last look left something out, a press shows what, as the search by hand tells it", () => {
  const SEARCH = { search: { query: "sewer", within: { in: "whole", from: null }, only: null, lanes: null } };
  const kept = (whole: boolean) => ({
    ...{ question: "STQ-1", words: "Why?", ask: SEARCH, every: "weekly", until: "2026-12-31", full: false },
    ...{ state: { state: "running", next: null }, look: { at: AT, looked: true, whole } },
  });
  const shown = (whole: boolean, memory: object = {}, readings: object = {}) =>
    drawn(ask, { memory, readings: { kept: yes({ items: [kept(whole)], next: null }), ...readings } });
  assert.ok(shown(false).says("screen.ask.lacked-see") && !shown(true).says("screen.ask.lacked-see"));

  const lacking = { question: "STQ-1", ask: SEARCH };
  const address = { subject: null, within: null, secret: null };
  const asked = ask.asks(address, { ...ask.memory, lacking } as never, null, null, () => 0)["lacked"];
  assert.ok(JSON.stringify(asked).includes(`"op":"${OPS.search.name}"`));
  const tally = {
    ...{ inScope: 3, cuts: [], counted: 3, whole: 1, part: [], underway: 0, none: [], notYet: 2, held: [] },
    ...{ uncaptured: 0, undetermined: 0, readBetter: [], nothingReads: null, allSearched: false },
  };
  const search = {
    ...{ read: { warnings: [], sort: null }, joined: "all", allFoundNone: null, within: WHOLE, notSearched: [] },
    ...{ unread: false, at: AT, zone: null, lanes: [], tally, documents: [], observations: [], limit: 1 },
    levels: [{ level: "content", found: "none", whole: false }],
  };
  const told = shown(false, { lacking }, { lacked: yes({ search }) });
  assert.ok(told.says("screen.ask.lacked-now") && told.says("screen.find.text-not-yet"));
  const found = { notRead: [], recordedUnread: [], recordedUntold: [], documents: [], next: null };
  assert.ok(shown(false, { lacking }, { lacked: yes({ found }) }).says("screen.ask.lacked-none"));
});
