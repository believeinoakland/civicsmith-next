// A search answered: a page of each lane, or of one from a position; its counts; and the values of a field.
import type { Holding } from "@civicsmith/found-query";
import type { FindItem } from "@civicsmith/kernel-dimension";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ContentFound, observationsNamed } from "@civicsmith/slice-content";
import type {
  AskRead,
  DocumentTold,
  FieldUncounted,
  Lane,
  LaneAnswer,
  LaneCount,
  LevelTold,
  ObservationTold,
  PositionMalformed,
  SearchAnswer,
  SearchAsk,
  SearchRefused,
  TextTally,
} from "../contract.ts";
import { type AskReadOnce, readAsk } from "./asking.ts";
import { Call } from "./call.ts";
import { itemHolds } from "./judging.ts";
import { countOfLane, type LanePage, type LanePlace, pageOfLane, type Ready } from "./lanes.ts";
import type { Found } from "./looking.ts";
import { accept, refuse } from "./outcome.ts";
import { type UnitHeld, unitHolds } from "./passages-lane.ts";
import { type Made, opened, sealed } from "./positions.ts";
import { type DocumentHeld, type ItemHeld, isDocumentId, isObservationId } from "./reading.ts";
import type { FindState } from "./state.ts";
import { laneTogether } from "./states.ts";
import { tallyOf } from "./tally.ts";
import {
  ASSISTANT_HITS_MAX,
  byText,
  DOCUMENTS_AT_ONCE,
  HITS_MAX,
  inGroups,
  limitOf,
  plain,
  VALUES_MAX,
} from "./values.ts";

/** The most hits a call is given at once. */
// canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
export const mostFor = ({ class: is }: CallContext): number => (is === "assistant" ? ASSISTANT_HITS_MAX : HITS_MAX);

// ---- by which reading ----

/** The reading a search is answered by: which, and, where the wider one was run since all of the parts found nothing,
 *  the lanes that were not looked in whole by all of them. */
type Reading = { readonly joined: "all" | "any"; readonly cut: readonly Lane[] | null };

const isEmpty = ({ answer }: LanePage): boolean => !answer.searched || answer.hits.length === 0;
const isWhole = ({ answer, next }: LanePage): boolean =>
  answer.searched ? answer.looked === "whole" && next === null : answer.not.why !== "unreadable";

/** Decides the reading at the first page: all the parts, or, where they find nothing in any lane and a wider reading
 *  exists, any of them; with the pages it was decided by. */
// canon:k8nvg1 — When all the words find nothing, the any-of-them reading is run and the answer says so
function decide(
  read: AskReadOnce,
  join: SearchAsk["join"],
  pages: (ready: readonly Ready[]) => readonly LanePage[],
): (Reading & { readonly ready: readonly Ready[]; readonly first: readonly LanePage[]; readonly asked: Read }) | null {
  const by = read.by(join === "any" ? "any" : "all");
  if (by === null) return null;
  const first = pages(by.ready);
  const asIs = { joined: join === "any" ? "any" : "all", cut: null, first, ready: by.ready, asked: by.asking } as const;
  if (!read.widens || !first.every(isEmpty)) return asIs;
  const wider = read.by("any");
  // Never said as none for any of them: the query is refused.
  if (wider === null) return null;
  const cut = first.filter((page) => !isWhole(page)).map(({ answer }) => answer.lane);
  return { joined: "any", cut, first: pages(wider.ready), ready: wider.ready, asked: wider.asking };
}
type Read = NonNullable<ReturnType<AskReadOnce["by"]>>["asking"];

function readTold(call: Call, read: AskReadOnce, asked: Read, { joined, cut }: Reading): AskRead {
  return {
    read: { warnings: asked.warnings, sort: asked.sort } as AskRead["read"],
    joined,
    allFoundNone: cut === null ? null : { cut },
    within: read.scope.told,
    notSearched: call.words.notSearched,
    unread: call.fresh.unread,
    at: call.at,
    zone: call.zone,
  };
}

// ---- the levels ----

type LaneSeen = { readonly lane: Lane; readonly found: "some" | "none" | "not_looked"; readonly whole: boolean };
const seenIn = (answer: LaneAnswer | LaneCount): LaneSeen => ({
  lane: answer.lane,
  found: !answer.searched
    ? "not_looked"
    : ("hits" in answer ? answer.hits.length : answer.n + answer.undetermined) > 0
      ? "some"
      : "none",
  whole: answer.searched && answer.looked === "whole",
});

/** What was found at the levels of the lanes looked in, or at all four. */
// canon:y24kyr — Four levels, in any order
// canon:5bp3ng — Absence at one level is not evidence of absence at the next
function levelsOf(
  call: Call,
  answers: readonly (LaneAnswer | LaneCount)[],
  tally: TextTally | null,
  isOne: boolean,
): readonly LevelTold[] {
  const seen = answers.map(seenIn);
  const { lanes, notSearched } = call.words;
  const told = (["meaning", "content", "documents", "internet"] as const).map((level): LevelTold => {
    const of = lanes.filter((one) => one.level === level).map(({ lane }) => seen.find((one) => one.lane === lane));
    const looked = of.filter((one) => one !== undefined && one.found !== "not_looked");
    return {
      level,
      found: looked.some((one) => one?.found === "some") ? "some" : looked.length > 0 ? "none" : "not_looked",
      whole:
        of.length > 0 &&
        of.every((one) => one?.whole === true) &&
        (level !== "meaning" || notSearched.length === 0) &&
        // A lane looked in whole says nothing of the text that no program has read, which the tally alone tells.
        (level !== "content" || tally?.allSearched === true),
    };
  });
  if (!isOne) return told;
  const level = lanes.find(({ lane }) => lane === answers[0]?.lane)?.level;
  return told.filter((one) => one.level === level);
}

/** The tally of an answer that looked in passages, where the ask wants one. */
function tallyFor(
  call: Call,
  ask: SearchAsk,
  ready: readonly Ready[],
  answers: readonly (LaneAnswer | LaneCount)[],
): TextTally | null {
  if (ask.tally === false) return null;
  const passages = ready.find(({ lane }) => lane === "passages");
  const isSearched = answers.some(({ lane, searched }) => lane === "passages" && searched);
  if (!isSearched || passages?.asks !== true) return null;
  const { ways, scope } = passages.looking.ask;
  return tallyOf(call, ways, scope);
}

// ---- what hits name ----

/** The documents and observations an answer's hits name. */
function namedBy(answers: readonly LaneAnswer[]): readonly Id<string>[] {
  const named = answers.flatMap((answer): readonly string[] => {
    if (!answer.searched) return [];
    switch (answer.of) {
      case "documents":
      case "passages":
        return answer.hits.map(({ document }) => document);
      case "content":
        return answer.hits.map(({ piece }) => piece.document);
      case "records":
        return answer.hits.flatMap(({ found }) => found.cites.map(({ document }) => String(document)));
      default:
        return [];
    }
  });
  return [...new Set(named)] as Id<string>[];
}

/** The documents named, as an answer tells them, those the call does not see left out. */
export function documentsTold(call: Call, ids: readonly Id<string>[]): readonly DocumentTold[] {
  const documents = ids.filter(isDocumentId);
  call.facts.held.ready(documents);
  call.facts.texts.ready(documents);
  call.facts.data.ready(documents);
  return documents.flatMap((id) => call.facts.told(id) ?? []);
}
const observationsTold = (call: Call, ids: readonly Id<string>[]): readonly ObservationTold[] =>
  [...inGroups(ids.filter(isObservationId), DOCUMENTS_AT_ONCE)].flatMap((group) =>
    observationsNamed(call.state.given.contents, call.ctx, group).flatMap((one) => one ?? []),
  );

// ---- a search ----

type Placed = { readonly lane: Lane; readonly place: LanePlace; readonly reading: Reading };
const placeMade = (ctx: CallContext, ask: SearchAsk): Made => ({
  read: "search",
  caller: ctx.caller,
  ask: ask as unknown as JsonValue,
});

// canon:9tr6f2 — The query language
// canon:h231mb — One search answers in lanes, each in its own order, with no ranking or total across them
// canon:xy94zf — An answer is an envelope that states the limit applied and whether it was cut
// canon:x2ecqv — A member's own search, view or read is not an observation
export function answered(
  state: FindState,
  ctx: CallContext,
  asked: { readonly ask: SearchAsk; readonly after: string | null; readonly limit: number },
): Outcome<SearchAnswer, SearchRefused | PositionMalformed> {
  const { ask, after } = asked;
  const call = new Call(state, ctx);
  const read = readAsk(call, ask);
  if (!read.ok) return read;
  const limit = limitOf(asked.limit, mostFor(ctx));
  const made = placeMade(ctx, ask);
  const secret = state.secret();
  const from = after === null ? null : opened<Placed>(secret, made, after);
  if (after !== null && (from === null || !read.value.lanes.includes(from.lane))) return refuse("position_malformed");
  const pages = (ready: readonly Ready[]): readonly LanePage[] => ready.map((one) => pageOfLane(one, null, limit));

  let reading: Reading;
  let ready: readonly Ready[];
  let first: readonly LanePage[];
  let query: Read;
  if (from !== null) {
    const by = read.value.by(from.reading.joined);
    if (by === null) return refuse("query_too_large");
    ready = by.ready.filter(({ lane }) => lane === from.lane);
    reading = from.reading;
    first = ready.map((one) => pageOfLane(one, from.place, limit));
    query = by.asking;
  } else {
    const decided = decide(read.value, ask.join, pages);
    if (decided === null) return refuse("query_too_large");
    ({ ready, first, asked: query } = decided);
    reading = { joined: decided.joined, cut: decided.cut };
  }
  const lanes = first.map(({ answer: found, next }): LaneAnswer => {
    const answer = laneTogether(call, found);
    if (!answer.searched || next === null) return answer;
    const place: Placed = { lane: answer.lane, place: next, reading };
    return { ...answer, next: sealed(secret, made, place as unknown as JsonValue) };
  });
  const named = namedBy(lanes);
  const tally = tallyFor(call, ask, ready, lanes);
  return accept(
    plain({
      ...readTold(call, read.value, query, reading),
      lanes,
      levels: levelsOf(call, lanes, tally, from !== null),
      tally,
      documents: documentsTold(call, named),
      observations: observationsTold(call, named),
      limit,
    }),
  );
}

// ---- its counts ----

type Counts = AskRead & Pick<SearchAnswer, "levels" | "tally"> & { readonly lanes: readonly LaneCount[] };

/** The reading a search's first page would be answered by, whatever is then counted of it. */
const decided = (read: AskReadOnce, join: SearchAsk["join"]) =>
  decide(read, join, (ready) => (join === null && read.widens ? ready.map((one) => pageOfLane(one, null, 1)) : []));

// canon:1y40v2 — Without the assistant: "Find and count", the team's own templates, and standing questions that still run
export function counted(
  state: FindState,
  ctx: CallContext,
  { ask }: { readonly ask: SearchAsk },
): Outcome<Counts, SearchRefused> {
  const call = new Call(state, ctx);
  const read = readAsk(call, ask);
  if (!read.ok) return read;
  const by = decided(read.value, ask.join);
  if (by === null) return refuse("query_too_large");
  const lanes = by.ready.map((one) => countOfLane(one));
  const tally = tallyFor(call, ask, by.ready, lanes);
  return accept(
    plain({
      ...readTold(call, read.value, by.asked, by),
      lanes,
      levels: levelsOf(call, lanes, tally, false),
      tally,
    }),
  );
}

/** The words a thing of a lane holds in a field, `null` where that is undetermined. */
function wordsHeld(call: Call, lane: Lane, field: string, { thing }: Found<never>): readonly string[] | null {
  if (lane === "team") return keysOf(itemHolds(call, thing as ItemHeld, field));
  if (lane === "documents") return keysOf(call.facts.holding(field, (thing as DocumentHeld).document));
  if (lane === "passages") return keysOf(unitHolds(thing as UnitHeld, field.split(":")[1] ?? ""));
  if (lane === "content") return pieceHolds(thing as ContentFound, field.split(":")[1] ?? "");
  const item = thing as FindItem;
  if (field === "type") return [item.type];
  if (field === "about") return item.concerns;
  const name = field.slice(lane.length + 1);
  const shown = item.shown.filter(({ part }) => part === name);
  return shown.some(({ value }) => value === null) ? null : shown.map(({ value }) => String(value));
}
/** Whether a thing may hold more in a field than the call is told, as a document that also holds a text kept from it
 *  may name others. */
// canon:8ghvb1 — Undetermined is a first-class answer
const isHeldInPart = (call: Call, lane: Lane, field: string, { thing }: Found<never>): boolean =>
  lane === "documents" && field === "about" && call.keptIn((thing as DocumentHeld).document) !== null;
const keysOf = (held: Holding | null): readonly string[] | null => {
  if (held === null) return [];
  if (held.holds === "keys") return held.keys;
  return held.holds === "grade" && held.letter !== null ? [held.letter] : null;
};
function pieceHolds({ piece }: ContentFound, part: string): readonly string[] | null {
  const { cap } = piece.standing;
  const values: Readonly<Record<string, string | null>> = {
    place: piece.place.kind,
    stale: piece.stale ? "yes" : "no",
    made_by: piece.madeBy,
    cap: cap.cap === "letter" ? cap.letter : cap.cap,
    how: piece.how,
  };
  const value = values[part] ?? null;
  return value === null ? null : [value];
}

/** Whether a lane's own things hold a field whose values can be listed. A part of an arm is named as a query writes
 *  it. */
function isListed(call: Call, lane: Lane, name: string): boolean {
  const [arm = "", part = ""] = name.split(":");
  if (part !== "") {
    const holds = lane === "passages" ? "passage" : lane;
    const parts = call.words.arms.find((one) => one.name === arm && one.name === holds)?.parts ?? [];
    return parts.some((one) => one.name === part && one.holds === "closed" && part !== "cap_under" && part !== "cited");
  }
  const field = call.words.fields.find((one) => one.name === name);
  if (field === undefined || !field.of.includes(lane)) return false;
  // A dimension shows an id among other things, and says by its list alone which values there are.
  const isOwners = field.name.startsWith(`${lane}.`);
  return field.holds === "closed" || (!isOwners && (field.holds === "id" || field.holds === "grade"));
}

type ValuesCounted = AskRead & {
  readonly counted: LaneCount;
  readonly values: readonly { readonly value: string; readonly n: number }[];
  readonly undetermined: number;
  readonly more: boolean;
};

// canon:1wby8k — The five things a search surface does
// canon:m3nb22 — A count is a disclosure
export function valuesCounted(
  state: FindState,
  ctx: CallContext,
  { ask, lane, field }: { readonly ask: SearchAsk; readonly lane: string; readonly field: string },
): Outcome<ValuesCounted, SearchRefused | FieldUncounted> {
  const call = new Call(state, ctx);
  const read = readAsk(call, ask);
  if (!read.ok) return read;
  const by = decided(read.value, ask.join);
  if (by === null) return refuse("query_too_large");
  const ready = by.ready.find((one) => one.lane === lane);
  if (ready === undefined) return refuse("lane_unknown");
  if (!isListed(call, ready.lane, field)) return refuse("field_uncounted");
  const values = new Map<string, number>();
  let undetermined = 0;
  const all = countOfLane(ready, (found) => {
    const held = wordsHeld(call, ready.lane, field, found);
    if (held === null || isHeldInPart(call, ready.lane, field, found)) undetermined += 1;
    for (const value of new Set(held ?? [])) values.set(value, (values.get(value) ?? 0) + 1);
  });
  const inOrder = [...values].map(([value, n]) => ({ value, n })).sort((a, b) => b.n - a.n || byText(a.value, b.value));
  return accept(
    plain({
      ...readTold(call, read.value, by.asked, by),
      counted: all,
      values: inOrder.slice(0, VALUES_MAX),
      undetermined,
      more: inOrder.length > VALUES_MAX,
    }),
  );
}
