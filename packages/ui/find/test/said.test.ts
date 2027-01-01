// What these screens say that was looked for, and in what: never more than the op says. They need no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn, type Reading, type Screen, type ScreenView } from "@civicsmith/ui-shell";
import { ask } from "../src/ask.ts";
import { explore } from "../src/explore.ts";
import { find } from "../src/find.ts";
import { findIn } from "../src/find-in.ts";
import { laneNamed } from "../src/parts.ts";

const AT = "2026-10-04T16:12:00.000Z";
const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });
const WAITING: Reading<never> = { is: "waiting" };
type Given = {
  readonly memory?: object;
  readonly readings?: Readonly<Record<string, Reading<never>>>;
  readonly subject?: string | null;
};
/** A screen as it stands with what is given, by the words it says and everything drawn on it. */
function drawn<R, M>(screen: Screen<R, M>, { memory, readings = {}, subject = null }: Given = {}) {
  const view = screen.draw({
    address: { subject, within: null, secret: null },
    beside: null,
    me: { member: "ana", active: true, administrator: false, founder: false, capabilities: ["contribute"] },
    readings: new Proxy(readings, { get: (given, name: string) => given[name] ?? WAITING }),
    memory: { ...screen.memory, ...memory },
    remember: () => {},
    offers: () => true,
    go: () => {},
    liking: { language: "en" },
    now: () => Date.parse(AT),
  } as unknown as ScreenView<R, M>);
  const keys = keysIn(view) as readonly string[];
  return { says: (key: string) => keys.includes(key), has: (text: string) => JSON.stringify(view).includes(text) };
}

const WHOLE = { in: "whole", widenedFrom: null };
const place = { kind: "pdf-page", ref: "page 1", page: 0 };
const foundIn = (kind: string, cameOut: string, over: object = {}, memory: object = {}) =>
  drawn(findIn, {
    subject: "INFO-1",
    memory: { asked: { kinds: [kind], term: null }, ...memory },
    readings: {
      found: yes({
        given: {
          ...{ matches: [], next: null, limit: 25, kinds: [{ kind, cameOut }], readIn: "en", notRead: [] },
          ...{ inScope: 1, lookedIn: 1, recordedUnread: [], recordedUntold: [], documents: [], at: AT },
          within: { in: "documents", documents: 1, others: 0 },
          ...over,
        },
        each: [],
      }),
    },
  });

// canon:r36beb — "Find in this", and browse
// canon:6wqsfr — "No reader exists" is recorded as a condition of its own, and never as a look that found nothing
test("of minutes it is said that a vote may stand there unlisted, and of nothing what it was that wasn't found", () => {
  const notRead = [{ document: "INFO-1", kinds: ["events"], why: "numbered_only" }];
  const minutes = foundIn("events", "none_so_far", { notRead });
  assert.ok(minutes.says("screen.find-in.only-numbered") && minutes.says("screen.find-in.none-so-far"));
  const item = { key: "M101/26", label: "The lease", facts: {}, places: [place], machineRead: false };
  const event = {
    ...{ key: "a", kind: "events", document: "INFO-1", place, words: "The lease", part: "body", says: "document" },
    ...{ hidden: false, machineRead: false, read: { as: "event", item }, row: null, recorded: [], recordedMore: false },
  };
  assert.ok(foundIn("events", "found", { matches: [event], notRead }).says("screen.find-in.only-numbered"));
  const people = foundIn("people", "nothing");
  assert.ok(people.says("screen.find-in.nobody") && people.says("screen.find-in.only-named"));
  assert.ok(foundIn("money", "nothing").says("screen.find-in.none-recognized"));
  const empty = foundIn("money", "no_documents", { inScope: 0, lookedIn: 0 });
  assert.ok(empty.says("screen.find-in.no-documents") && !empty.says("screen.find-in.none-recognized"));
  // What is recorded from the page isn't said of the words that were matched.
  const recorded = [
    { lane: "money", record: "MNY-1", type: "money_fact", by: "bo" },
    { lane: "money", record: "MNY-2", type: "money_fact", by: "bo" },
  ];
  const beside = foundIn("events", "found", { matches: [{ ...event, recorded }], notRead });
  assert.ok(beside.says("screen.find-in.recorded") && beside.says("screen.find-in.recorded-by"));
});

const lane = (over: object = {}) => ({
  ...{ lane: "passages", searched: true, of: "passages", hits: [], looked: "whole" },
  ...{ order: { by: "relevance" }, next: null, ...over },
});
const answer = (allSearched: boolean, over: object = {}) => ({
  ...{ read: { warnings: [], sort: null }, joined: "all", allFoundNone: null, within: WHOLE, notSearched: [] },
  ...{ unread: false, at: AT, zone: null, lanes: [lane()], documents: [], observations: [], limit: 10 },
  levels: [{ level: "content", found: "none", whole: allSearched }],
  tally: {
    ...{ inScope: 2, cuts: [], counted: 2, whole: allSearched ? 2 : 1, underway: 0, none: [], notYet: 0, held: [] },
    ...{ part: allSearched ? [] : [{ why: "unread", documents: 1 }], uncaptured: 0, undetermined: 0, readBetter: [] },
    ...{ nothingReads: null, allSearched },
  },
  ...over,
});
const searched = (given: object, each: readonly Reading<never>[] = []) =>
  drawn(find, { memory: { words: "sewer fund" }, readings: { found: yes({ given, each }) } });

// canon:5bp3ng — Absence at one level is not evidence of absence at the next
test("that nothing matches, or holds all of the words, is said only where all text was searched", () => {
  const [whole, part] = [searched(answer(true)), searched(answer(false))];
  assert.ok(whole.says("screen.find.nothing") && whole.says("screen.find.none-whole"));
  assert.ok(part.says("screen.find.nothing-so-far") && !part.says("screen.find.nothing"));
  assert.ok(part.says("screen.find.none-in-part") && !part.says("screen.find.none-whole"));
  const widened = (all: boolean) => searched(answer(all, { joined: "any", allFoundNone: { cut: [] } }));
  assert.ok(widened(true).says("screen.find.none-of-all") && widened(true).says("screen.find.nor-any-of-them"));
  assert.ok(widened(false).says("screen.find.none-of-all-so-far") && widened(false).says("screen.find.nor-any-so-far"));
  const late = searched(answer(true, { unread: true }));
  assert.ok(late.says("screen.find.nothing-so-far") && !late.says("screen.find.nothing"));
  // No further look reaches text that nobody has read.
  assert.ok(!widened(false).says("screen.find.look-on-for-all"));
});

// canon:crnvxr — Find
test("a record found is said by what a member needs of it, and leads to its own page", () => {
  const found = {
    ...{ record: "EVT-2026-0003", type: "event", concerns: ["ENT-1"], cites: [], valid: null },
    ...{ grounds: { basis: { cites: [] }, grade: { scale: "capture", letter: "B" } } },
    ...{ undeterminedAt: false, undetermined: [] },
    shown: [
      ...[{ part: "kind", value: "signing" }],
      ...[{ part: "when", value: "2026-09-01" }],
      ...[{ part: "by", value: "ann" }],
      ...[{ part: "recorded", value: "2026-12-31T20:50:42.763Z" }],
      ...[{ part: "precision", value: "day" }],
      ...[{ part: "zone", value: "America/Halifax" }],
    ],
  };
  const lanes = [lane({ lane: "time", of: "records", hits: [{ key: "r", found }] })];
  const names = yes([{ id: "ENT-1", label: "Dray and Sons", kind: "institution" }]);
  const { has } = searched(answer(true, { lanes }), [names]);
  assert.ok(has("Dray and Sons") && has('"event"'));
  const marked = (...shown: readonly object[]) =>
    searched(
      answer(true, {
        lanes: [lane({ lane: "ties", of: "records", hits: [{ key: "r", found: { ...found, shown } }] })],
      }),
    );
  const machine = marked({ part: "inferred", value: true }, { part: "stale", value: AT });
  assert.ok(machine.says("mark.origin.machine.name") && machine.says("screen.document.given-no-longer"));
  assert.ok(!marked({ part: "inferred", value: false }).says("mark.origin.machine.name"));
  for (const kept of ["America/Halifax", "2026-12-31T20:50:42.763Z", '"ann"', '"ENT-1"']) assert.ok(!has(kept), kept);
});

// canon:crnvxr — Find
test("each part of the record has a name of its own", () => {
  const lanes = ["time", "calendar", "analysis", "understanding", "question_reading", "money", "obligations", "norms"];
  const names = [...lanes, "contracts", "organisations", "people", "ties"].map(laneNamed);
  assert.equal(new Set(names).size, names.length);
  assert.ok(!names.includes("screen.find.lane-other"));
});

// canon:r36beb — "Find in this", and browse
test("the team's questions are listed by their keeper, and a list of what is held says that it has none of them", () => {
  const question = {
    ...{
      question: "INQ-1",
      words: "Was it voted on?",
      state: "open",
      origin: { from: "member" },
      askedBy: "bo",
      at: AT,
    },
    ...{ limited: false, about: [], claim: null, published: false },
  };
  const given = { asked: yes({ items: [question], next: null }) };
  const listed = drawn(find, { memory: { kind: "inquiry" }, readings: given });
  assert.ok(listed.has("Was it voted on?") && listed.says("screen.find.browse-questions"));
  assert.ok(listed.says("screen.find.asked") && !listed.says("mark.origin.machine.name"));
  // One that the machine raised is never said to be asked by anybody, and a project's are said to be its own alone.
  const origin = { from: "machine", instances: [], more: false, why: null, takenUp: null };
  const raised = drawn(find, {
    subject: "PROJ-1",
    memory: { kind: "inquiry" },
    readings: { asked: yes({ items: [{ ...question, origin, askedBy: null, state: "surfaced" }], next: null }) },
  });
  assert.ok(raised.says("screen.question.surfaced") && raised.says("mark.origin.machine.name"));
  assert.ok(raised.says("screen.find.browse-questions-drawn") && !raised.says("screen.find.asked"));
  // What the list can't be narrowed by is said, and never that there is none.
  const only = { is: "watched", since: null };
  const narrowed = drawn(find, { memory: { kind: "inquiry", only }, readings: given });
  assert.ok(narrowed.says("screen.find.left-out-kinds") && !narrowed.says("screen.find.nothing-listed"));

  const item = (over: object) => ({
    ...{ kind: "document", id: "INFO-1", name: null, state: "collected", changed: AT, awaitsReview: false },
    ...{ marks: null, data: null, ...over },
  });
  const items = [
    item({ address: "https://www.example.org/closings" }),
    item({ kind: "goal", id: "GOAL-1", begins: { text: "Mend the quay", machineWritten: false } }),
  ];
  const rest = {
    next: null,
    limit: 25,
    total: 2,
    awaitingReview: 0,
    leftOut: [],
    within: WHOLE,
    unread: false,
    at: AT,
  };
  const held = drawn(find, { readings: { listed: yes({ items, ...rest }) } });
  assert.ok(held.says("screen.find.browse-not-in") && !held.says("screen.find.no-title"));
  assert.ok(held.has("https://www.example.org/closings") && held.has("Mend the quay"));
});

test("Search with nothing typed says what is missing", () => {
  assert.ok(drawn(ask, { memory: { words: "", empty: true } }).says("screen.find.look-words-needed"));
  assert.ok(!drawn(ask).says("screen.find.look-words-needed"));
  const looking = { for: "from", words: "" };
  assert.ok(drawn(explore, { memory: { looking } }).says("screen.find.look-words-needed"));
});

// canon:cn5er6 — The member reads each chain: every step cited and graded, the weakest step setting the chain's grade
test("a chain with a step that cites nothing is never said to cite its sources", () => {
  const checked = (...cites: readonly (readonly string[])[]) => {
    const hops = cites.map((cited, n) => ({
      ...{ id: `REL-${n}`, owner: "@civicsmith/substrate-time", kind: "concerns", forward: true, cites: cited },
      ...{ leaves: `ENT-${n + 1}`, reaches: `ENT-${n + 2}`, undetermined: false, derivation: null },
      presented: { presented: "graded", grade: { scale: "connection", letter: "D" }, ends: null },
    }));
    const path = { hops, grade: { scale: "connection", letter: "D" }, lead: false, undetermined: false };
    const opened = { at: "found REL-0 REL-1", path };
    const walk = {
      ...{ paths: [path], reached: true, level: null, hubs: [], truncated: null, atDepth: [], visited: 3, depth: 8 },
      removed: [],
    };
    return drawn(explore, {
      subject: "ENT-1",
      memory: { to: { id: "ENT-3", name: "T. Fenn", place: null }, checking: opened, opened },
      readings: {
        between: yes({ given: walk, each: [] }),
        checked: yes({ hops: hops.map(() => ({ rederived: false })), matches: true, lead: false }),
        cited: yes({ given: [], each: [] }),
      },
    });
  };
  assert.ok(checked(["INFO-1"], ["INFO-1"]).says("screen.explore.checked-cited"));
  const lead = checked(["INFO-1"], []);
  assert.ok(lead.says("screen.explore.checked-uncited") && !lead.says("screen.explore.checked-cited"));
  assert.ok(lead.says("screen.explore.lead") && lead.says("screen.explore.checked-rest"));
});

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("a thing that isn't there to be seen is said not to be, and one with no name to have none", () => {
  const from = (absent: boolean) => {
    const start = { id: "ENT-9", name: null, is: "unstated", person: false, says: "screen.explore.not-named" };
    return drawn(explore, { subject: "ENT-9", readings: { start: yes([{ ...start, ...(absent && { absent }) }]) } });
  };
  assert.ok(from(true).says("screen.explore.nothing-there") && !from(true).says("screen.explore.follow"));
  assert.ok(from(false).says("screen.explore.not-named") && !from(false).says("screen.explore.nothing-there"));
});

// canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
test("of a date just recorded it is said where the passage wasn't found to give it, or where that can't be told", () => {
  const read = { as: "date", date: "2026-09-14" };
  const match = {
    ...{ key: "d", kind: "dates", document: "INFO-1", place, words: "14 September 2026", part: "body" },
    ...{ says: "document", hidden: false, machineRead: false, read, row: null, recorded: [], recordedMore: false },
  };
  const recorded = (inText: boolean | null) =>
    foundIn("dates", "found", { matches: [match] }, { done: [{ key: "d", doing: "dated", inText }] });
  assert.ok(recorded(false).says("screen.subject.day-not-found"));
  assert.ok(recorded(null).says("screen.subject.day-untold"));
  const given = recorded(true);
  assert.ok(given.says("screen.find-in.recorded-now") && !given.says("screen.subject.day-not-found"));
});
