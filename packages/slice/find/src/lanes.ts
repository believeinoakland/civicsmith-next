// The lanes a call looks in: what each is asked, how its things are given, and a page or a count of each.
import type { Term } from "@civicsmith/found-query";
import { unitsNamed } from "@civicsmith/intake-acquisition";
import type { FindItem } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import type { ContentFound } from "@civicsmith/slice-content";
import type { Cut, Lane, LaneAnswer, LaneCount, LaneHits, MatchKey, NotSearched, OrderTold } from "../contract.ts";
import type { Asking } from "./asking.ts";
import type { Call } from "./call.ts";
import { lookInContent } from "./content-lane.ts";
import { documentColumn, lookInDocuments } from "./documents-lane.ts";
import { Given } from "./given.ts";
import { keyOf, passageKey } from "./keys.ts";
import { distinct, type Found, type LaneAsk, LaneWalk, type LookIn, type Place, START } from "./looking.ts";
import { lookInPassages, type UnitHeld } from "./passages-lane.ts";
import { planFor, TOO_LARGE } from "./plan.ts";
import { type DocumentHeld, type ItemHeld, isObservationId } from "./reading.ts";
import { lookInRecords } from "./records-lane.ts";
import type { Scope } from "./scope.ts";
import { lookInSubjects, type SubjectFound } from "./subjects-lane.ts";
import { lookInTeam, teamColumn, teamHit, termsIn } from "./team-lane.ts";
import { excerptOf, termsOf } from "./tokens.ts";
import { LaneUnreadable } from "./unreadable.ts";
import { COUNT_LOOKS, DOCUMENTS_AT_ONCE, idOf, inGroups, PAGE_LOOKS } from "./values.ts";

/** A place in a lane's order: the look it is in, and what was given of that look on earlier pages. */
export type LanePlace = { readonly look: Place; readonly given: string };
const FIRST: LanePlace = { look: START, given: "" };

/** One lane made ready to be looked in, or why it is not looked in. */
export type Ready = { readonly lane: Lane } & (
  | { readonly asks: false; readonly not: NotSearched }
  | { readonly asks: true; readonly looking: Looking }
);

/** Things of one kind of lane, whatever they are, with how they are made hits. */
type Kind<T> = {
  readonly lookIn: LookIn<T>;
  readonly hits: (call: Call, found: readonly Found<T>[], terms: readonly Term[]) => LaneHits;
  /** What names a thing for as long as it is held, and the documents and observations it rests on. */
  readonly names: (found: Found<T>) => { readonly key: MatchKey; readonly held: string; readonly place: unknown };
};
/** What an answer counts and keeps of a thing found. */
export type Named = ReturnType<Kind<unknown>["names"]> & { readonly undetermined: boolean };

export type PageOf = LaneHits & {
  readonly cuts: readonly Cut[];
  readonly next: LanePlace | null;
};
/** What is asked of a lane that is looked in, with its things' kind closed over. */
export type Looking = {
  readonly ask: LaneAsk;
  readonly page: (after: LanePlace | null, limit: number, looks?: number) => PageOf;
  /** Goes through its things, look after look, until they or the looks end; answers what cut it. */
  readonly through: <R>(
    looks: number,
    take: (found: Found<never>, names: Named) => R | undefined,
  ) => {
    readonly cuts: readonly Cut[];
    readonly stopped: R | undefined;
  };
};

const documents: Kind<DocumentHeld> = {
  lookIn: lookInDocuments,
  hits: (_, found) => ({
    of: "documents",
    hits: found.map(({ thing, undetermined }) => ({
      key: keyOf(thing.document),
      undetermined,
      document: thing.document as Id<"INFO">,
    })),
  }),
  names: ({ thing }) => ({ key: keyOf(thing.document), held: thing.document, place: null }),
};

/** The units of passages found, as acquisition gives them now, by their place among them. */
function unitsOf(call: Call, found: readonly Found<UnitHeld>[]) {
  return [...inGroups(found, DOCUMENTS_AT_ONCE)].flatMap((group) =>
    unitsNamed(
      call.state.given.acquiring,
      call.ctx,
      group.map(({ thing: { document, unit } }) => ({ document, unit })),
    ),
  );
}

const passages: Kind<UnitHeld> = {
  lookIn: lookInPassages,
  // canon:rg6180 — Content comes into being on the first reference to it; searching creates none
  // canon:pzyr5w — Text from the envelope is never presented as the document's own text
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  hits: (call, found, terms) => {
    const units = unitsOf(call, found);
    return {
      of: "passages",
      hits: found.flatMap(({ thing, undetermined }, n) => {
        const unit = units[n];
        // One read again a moment ago is found at its new reading by the next search.
        if (unit === null || unit === undefined) return [];
        return [
          {
            key: passageKey(thing.document, unit.place),
            undetermined,
            document: thing.document as Id<"INFO">,
            unit: unit.unit,
            part: unit.kind,
            says: unit.says,
            hidden: unit.hidden,
            place: unit.place,
            excerpt: excerptOf(unit.text, terms),
            machineRead: unit.machineRead,
          },
        ];
      }),
    };
  },
  // A passage is held by its number in the reading here, and by its place once it is picked.
  names: ({ thing }) => ({ key: keyOf(thing.document, String(thing.unit)), held: thing.document, place: thing.unit }),
};

const team: Kind<ItemHeld> = {
  lookIn: lookInTeam,
  hits: (_, found, terms) => ({
    of: "team",
    hits: found.map((one) => ({ key: keyOf(one.thing.item), ...teamHit(one, terms) })),
  }),
  names: ({ thing }) => ({ key: keyOf(thing.item), held: thing.item, place: null }),
};

const content: Kind<ContentFound> = {
  lookIn: lookInContent,
  hits: (_, found) => ({
    of: "content",
    hits: found.map(({ thing: { piece, around }, undetermined }) => ({
      key: keyOf(piece.document, piece.address),
      undetermined,
      piece,
      excerpt: around,
    })),
  }),
  names: ({ thing: { piece } }) => ({
    key: keyOf(piece.document, piece.address),
    held: piece.document,
    place: piece.place,
  }),
};

const subjects: Kind<SubjectFound> = {
  lookIn: lookInSubjects,
  hits: (_, found) => ({
    of: "subjects",
    hits: found.map(({ thing: { entity, by }, undetermined }) => ({
      key: keyOf(entity.id),
      undetermined,
      subject: entity,
      by,
    })),
  }),
  names: ({ thing: { entity } }) => ({ key: keyOf(entity.id), held: entity.id, place: null }),
};

const records: Kind<FindItem> = {
  lookIn: lookInRecords,
  hits: (_, found) => ({
    of: "records",
    hits: found.map(({ thing, undetermined }) => ({ key: keyOf(thing.record), undetermined, found: thing })) as never,
  }),
  names: ({ thing }) => ({ key: keyOf(thing.record), held: thing.record, place: null }),
};

/** The order a lane's things are given in. */
// canon:gtsnmp — The default order is relevance
function orderFor(call: Call, lane: Lane, { sort, ways }: Pick<Asking, "sort"> & { ways: LaneAsk["ways"] }): OrderTold {
  if (sort?.by === "field") {
    const { field, descending } = sort;
    const listed = call.words.fields.find((one) => one.name === field);
    const isHeld = listed?.of.includes(lane) === true && listed.sortable;
    const isColumn =
      lane === "documents"
        ? documentColumn(field) !== null
        : lane === "team"
          ? teamColumn(field) !== null
          : field === "type" || field.startsWith(`${lane}.`);
    if (isHeld && isColumn) return { by: "field", field, descending };
  }
  const isText = lane === "documents" || lane === "passages" || lane === "team";
  const hasWords = ways.some((way) => way.some((one) => one.by === "words" && termsOf(one.words).length > 0));
  return isText && hasWords ? { by: "relevance" } : { by: "own" };
}

/** The documents carried over to a lane from where the call looks. */
function carriedTo(lane: Lane, scope: Scope): readonly Id<string>[] | null {
  if (lane === "team") return scope.named?.documents ?? null;
  const { documents: named } = scope;
  if (lane !== "content" || named === null) return named;
  // A piece of a member's observation rests on that observation, in a document's place.
  const observed = [...(scope.named?.others ?? scope.marked ?? [])]
    .filter((id) => isObservationId(id) && (scope.marked === null || scope.marked.has(id)))
    .map(idOf);
  return [...named, ...observed];
}

/** Makes one lane ready: what it is asked, or why it is not looked in. */
export function readied(call: Call, asking: Asking, lane: Lane): Ready | typeof TOO_LARGE {
  const { scope, on, tree } = asking;
  const plan = planFor(call.words, lane, tree, on !== null);
  if (plan === TOO_LARGE) return TOO_LARGE;
  if (!plan.asks) return { lane, asks: false, not: { why: plan.why } };
  // No subject awaits a review, and none says when it changed.
  if (lane === "subjects" && (scope.since !== null || scope.awaiting))
    return { lane, asks: false, not: { why: "asks_elsewhere" } };
  const { ways } = plan;
  const ask: LaneAsk = { lane, ways, scope, order: orderFor(call, lane, { sort: asking.sort, ways }), on };
  const over = <T>(kind: Kind<T>): Ready => ({ lane, asks: true, looking: lookingAt(call, ask, kind) });
  switch (lane) {
    case "documents":
      return over(documents);
    case "passages":
      return over(passages);
    case "team":
      return over(team);
    case "content":
      return over(content);
    case "subjects":
      return over(subjects);
    default:
      return over(records);
  }
}

function lookingAt<T>(call: Call, ask: LaneAsk, kind: Kind<T>): Looking {
  const walk = new LaneWalk(call, ask, kind.lookIn, carriedTo(ask.lane, ask.scope));
  const terms = termsIn(ask.ways);
  return {
    ask,
    page: (after, limit, looks = PAGE_LOOKS) => {
      const { found, cuts, next } = pageThrough(walk, after ?? FIRST, limit, looks);
      return { ...kind.hits(call, found, terms), cuts, next };
    },
    through: (looks, take) => {
      let place: Place | null = START;
      let cuts: readonly Cut[] = [];
      const lost: Cut[] = [];
      for (let n = 0; n < looks && place !== null; n++) {
        const look = walk.look(place, Number.MAX_SAFE_INTEGER);
        for (const one of look.found) {
          const stopped = take(one as unknown as Found<never>, {
            ...kind.names(one),
            undetermined: one.undetermined.length > 0,
          });
          if (stopped !== undefined) return { cuts, stopped };
        }
        if (look.lost) lost.push({ by: "own_bound" });
        place = look.next;
        cuts = place === null ? [] : look.cuts.length > 0 ? look.cuts : [{ by: "own_bound" }];
      }
      return { cuts: distinct([...lost, ...cuts]), stopped: undefined };
    },
  };
}

/** One page: looks one after another, each taken up where the last ended, until the page is full, nothing is left, or
 *  as many looks were made as one page may.
 *
 *  A look in the order of the rows it reads is taken up after the last thing given, wherever that is now. Any other is
 *  made again, and what it gave is known by what it is: the order may have changed since, and so may what there is. */
// canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
function pageThrough<T>(
  walk: LaneWalk<T>,
  from: LanePlace,
  limit: number,
  looks: number,
): { readonly found: readonly Found<T>[]; readonly cuts: readonly Cut[]; readonly next: LanePlace | null } {
  const page: Found<T>[] = [];
  const lost: Cut[] = [];
  let place = from;
  for (let n = 1; ; n++) {
    const given = new Given(place.given);
    const room = limit - page.length;
    const look = walk.look(place.look, given.size + room);
    if (look.lost) lost.push({ by: "own_bound" });
    const rest = look.found.filter(({ id }) => !given.has(id));
    const taken = rest.slice(0, room);
    page.push(...taken);
    if (taken.length < rest.length) {
      const at = taken.at(-1)?.at;
      for (const { id } of at === undefined ? taken : []) given.add(id);
      return {
        found: page,
        cuts: distinct([...lost, ...look.cuts]),
        next: at === undefined ? { ...place, given: given.kept() } : { look: { ...place.look, at }, given: "" },
      };
    }
    if (look.next === null) return { found: page, cuts: distinct(lost), next: null };
    place = { look: look.next, given: "" };
    if (page.length < limit && n < looks) continue;
    const cuts = look.cuts.length > 0 || page.length === limit ? look.cuts : [{ by: "own_bound" } as const];
    return { found: page, cuts: distinct([...lost, ...cuts]), next: place };
  }
}

const told = (cuts: readonly Cut[]) => {
  const [first, ...rest] = cuts;
  return first === undefined
    ? ({ looked: "whole" } as const)
    : ({ looked: "bounded", cuts: [first, ...rest] as const } as const);
};

export { told as lookedAs };

/** Runs what looks in a lane, or answers that its owner could not. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function orUnreadable<T>(run: () => T): T | { readonly not: Extract<NotSearched, { why: "unreadable" }> } {
  try {
    return run();
  } catch (error) {
    if (!(error instanceof LaneUnreadable)) throw error;
    return { not: { why: "unreadable", code: error.why as never } };
  }
}

export type LanePage = { readonly answer: LaneAnswer; readonly next: LanePlace | null };

/** A lane's page as an answer gives it, without its position. */
export function pageOfLane(ready: Ready, after: LanePlace | null, limit: number): LanePage {
  const { lane } = ready;
  if (!ready.asks) return { answer: { lane, searched: false, not: ready.not }, next: null };
  const { ask, page } = ready.looking;
  const read = orUnreadable(() => page(after, limit));
  if ("not" in read) return { answer: { lane, searched: false, not: read.not }, next: null };
  const { cuts, next, ...hits } = read;
  return { answer: { lane, searched: true, order: ask.order, next: null, ...told(cuts), ...hits }, next };
}

// canon:m3nb22 — A count is a disclosure
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
export function countOfLane(ready: Ready, take: (found: Found<never>) => void = () => undefined): LaneCount {
  const { lane } = ready;
  if (!ready.asks) return { lane, searched: false, not: ready.not };
  let [n, undetermined] = [0, 0];
  const read = orUnreadable(() =>
    ready.looking.through(COUNT_LOOKS, (found, names) => {
      if (names.undetermined) undetermined += 1;
      else {
        n += 1;
        take(found);
      }
    }),
  );
  if ("not" in read) return { lane, searched: false, not: read.not };
  return { lane, searched: true, n, undetermined, ...told(read.cuts) };
}
