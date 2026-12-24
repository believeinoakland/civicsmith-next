// By which arrival a filing's document came to the team, and whether whoever gave it has withdrawn it. Nothing else
// chooses the one, reads the other, or keeps either: `FILING.came` alone holds what is chosen here. What follows from
// what is known of an arrival stands in `ARRIVAL_TABLE` and nowhere else: the functions below only find the row.
import {
  type ArrivalId,
  arrivalNamed,
  arrivalsOf,
  arrivalsUntold,
  heldDocuments,
  holdersOf,
  type InformationId,
} from "@civicsmith/intake-capture";
import { type ArrivalGiven, arrivalsGiven, type Withdrawn, withdrawnOf } from "@civicsmith/intake-sources";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { EntryDay } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { dayOf, firstInstantOf } from "./record.ts";
import type { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

/** The arrival a filing's document came by, for good, though somebody states since that a person gave it, or that none
 *  did: that is asked of `intake/sources` each time (`senderAsked`), and never kept here. `broughtAt` is when a member
 *  brought it in, `null` for what came through the inbox, whose instant `intake/sources` knows but in a team's copy put
 *  back; `not_told`, that it isn't known which arrival it was. */
export type Came = { readonly arrival: ArrivalId; readonly broughtAt: Instant | null } | "not_told";

// ---- the table ----

/** When an arrival reached the team beside the day the response came: on it or `since`; `before`, which one that entered
 *  the record before that day did, whenever that was; or `unknown`. */
type Reached = "since" | "before" | "unknown";
/** Whether another filing of the document on that edition, but one taken back, came by an arrival; `perhaps` where it
 *  isn't known by which that one came and the arrival was there as it was filed. A response kept as come by one that no
 *  person can have given came by the only such one that was there then, and perhaps by each of several. */
type Taken = "no" | "yes" | "perhaps";
/** What an arrival is to a response: it `fits`; it `may`, which nobody can tell; or it is `out`. */
type Fit = "fits" | "may" | "out";

/** What is left to choose from, where the member named none: `none_told`, no arrival, and there may be some; `some_untold`,
 *  some, and there may be others; and where every one is told: `none_fits`; `in_doubt`, one that only may is among them;
 *  `nobodys`, all fit, and no person can have given any; `one` fits, and somebody may have given it; `several` do. Or what
 *  the member said: `named` one; one that no person can have given (`named_nobodys`); one that isn't there; or that they
 *  can't tell. */
type Choice =
  | "none_told"
  | "some_untold"
  | "none_fits"
  | "in_doubt"
  | "nobodys"
  | "one"
  | "several"
  | "named"
  | "named_nobodys"
  | "named_unknown"
  | "cannot_tell";
/** What is kept, `it` being the arrival itself and `none` that no person can have given it; or why nothing is filed. */
type Chosen = "it" | "none" | "not_told" | C.ArrivalUnclear | "arrival_unknown";

/** What an archive that held a file's bytes is to that file: `followed`, the file is known to have been cut from it, or
 *  from a copy made of it, by what the call may see; `past_unseen`, it is so only through something the call may not see;
 *  `perhaps`, something the file came in is expunged, which may have been the team's copy of this one; or `apart`, none of
 *  these, all that the file came in being held. */
type Stood = "followed" | "past_unseen" | "perhaps" | "apart";
/** Whether what such an archive came by is one of the file's arrivals: whoever asks, for whoever may see the archive, or
 *  for nobody. */
type Counts = "always" | "if_seen" | "never";

/** Of a document that is the team's own copy too (`isTeamsCopy`), the arrival it came by: its `own`; that of the page or
 *  the archive it was cut from; that of the `original` the copy was made of, or one of which it can't be told that it
 *  isn't; none kept; or not told. */
type Rests = "own" | "cut_from" | "original" | "none" | "not_told";

/** When a response came to be in the record: through the inbox; or brought in by a member on the day it came, on a later
 *  one, or before, as where they named an arrival of an earlier day. */
type Brought = "through_inbox" | "that_day" | "later" | "earlier";

/** What is known of whoever sent a response: what `intake/sources` answers of its arrival, `none` standing too for one
 *  that no person can have given; that it `refused` to, as of one that was purged; or that it isn't told which it was. */
type Asked = Withdrawn | "refused" | "not_told";
/** What follows for the response: what bars it, a receipt too; whether an owner may close it as withdrawn; whether it is
 *  said that nobody can tell; and whether, itself new, it is filed beside one of the same sender's that waits to be closed
 *  so. */
type Sender = {
  readonly bar: "sender_withdrew" | "source_protected" | null;
  readonly closes: boolean;
  readonly untold: boolean;
  readonly isAnew: boolean;
};

/** Every case of by which arrival a response came, and of what its giver's withdrawal does.
 *
 *  What isn't a column makes no difference: whether a source is stated for an arrival, somebody has still to say, or a
 *  member says that no one gave it, since that may be stated otherwise yet; whether it came through the inbox, but for when
 *  it reached the team; whether it is the document's own or that of what it was made from, but for a redacted copy
 *  (`rests`); and whether its giver has withdrawn it, which is no reason to take another. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:yq4kcs — Only the submitter redacts its own material
export const ARRIVAL_TABLE = {
  /** One arrival, of those by which the document is what somebody sent (`rests`), no other being counted or told of: when
   *  it reached the team, and whether another filing took it. */
  fits: {
    since: { no: "fits", perhaps: "may", yes: "out" },
    unknown: { no: "may", perhaps: "may", yes: "out" },
    before: { no: "out", perhaps: "out", yes: "out" },
  },
  /** All of them together. */
  chosen: {
    none_told: "not_told",
    some_untold: "arrival_unclear",
    none_fits: "arrival_unclear",
    in_doubt: "arrival_unclear",
    nobodys: "none",
    one: "it",
    several: "arrival_unclear",
    named: "it",
    named_nobodys: "none",
    named_unknown: "arrival_unknown",
    cannot_tell: "not_told",
  },
  /** Which archives a file counts as having come in. What is said of whether an expunged one was the team's copy makes no
   *  difference: one that somebody sent before the team made the same is told as sent alone. */
  stood: { followed: "always", past_unseen: "if_seen", perhaps: "if_seen", apart: "never" },
  /** Whether the document is what somebody sent, though the team made a copy with the same bytes. */
  rests: { own: true, cut_from: true, original: false, none: false, not_told: false },
  /** From when a withdrawal of whoever gave it counts. Of what came through the inbox `intake/sources` goes by when that
   *  was, and by this only where it isn't known. */
  counts: { through_inbox: "the_day", that_day: "its_arrival", later: "the_day", earlier: "its_arrival" },
  /** Whether whoever sent it has withdrawn it. */
  sender: {
    stands: { bar: "sender_withdrew", closes: true, untold: false, isAnew: false },
    waits: { bar: "source_protected", closes: false, untold: false, isAnew: true },
    ended: { bar: null, closes: false, untold: false, isAnew: true },
    none: { bar: null, closes: false, untold: false, isAnew: true },
    unstated: { bar: null, closes: false, untold: true, isAnew: true },
    not_told: { bar: null, closes: false, untold: true, isAnew: false },
    refused: { bar: "source_protected", closes: false, untold: false, isAnew: false },
  },
} as const satisfies {
  readonly fits: Readonly<Record<Reached, Readonly<Record<Taken, Fit>>>>;
  readonly chosen: Readonly<Record<Choice, Chosen>>;
  readonly stood: Readonly<Record<Stood, Counts>>;
  readonly rests: Readonly<Record<Rests, boolean>>;
  readonly counts: Readonly<Record<Brought, "the_day" | "its_arrival">>;
  readonly sender: Readonly<Record<Asked, Sender>>;
};

// ---- what is known of each arrival ----

/** An arrival by which a response may have come. `isNobodys` is that no person gave it and none can be said to have, as
 *  when it was fetched: which of several such it was makes no difference, and none is kept (`null`). */
type Arrival = Omit<ArrivalGiven, "gave" | "fromCopy"> & {
  readonly gave: C.ArrivalShown["gave"];
  readonly isNobodys: boolean;
};
/** What a document was made from, itself first, and what that was made from in its turn, those since expunged among
 *  them, but for what lies behind a redacted copy, which the team made. */
function madeFrom(state: State, document: string): ReadonlySet<string> {
  const all = new Set([document]);
  // What is added to it on the way is gone through too.
  for (const one of all)
    for (const { came, from } of arrivalsOf(state.given.capturing, one as InformationId))
      if (from !== null && came !== "redacted") all.add(from);
  return all;
}
/** Every document of which one is itself a redacted copy: the same bytes may be a copy of several. How it came still tells
 *  of one that is no longer held. */
export const originalsOf = (state: State, copy: Id<string>): readonly InformationId[] => [
  ...new Set(
    arrivalsOf(state.given.capturing, copy).flatMap(({ came, from }) =>
      came === "redacted" && from !== null ? [from] : [],
    ),
  ),
];
/** That the team made `copy` by taking something out of `original`. */
export type Covering = { readonly copy: InformationId; readonly original: InformationId };
const heldFor = (state: State, ctx: CallContext, document: string) =>
  heldDocuments(state.given.capturing, ctx, [document as Id<string>])[0] ?? null;
const isTold = (state: State, ctx: CallContext, document: string): boolean => heldFor(state, ctx, document) !== null;
/** Every document that holds the bytes of this one, itself among them, an archive too; those in which they came once more
 *  though no arrival says so; and what each was cut from in its turn. It applies no sight, so whoever asks tells of none
 *  to a call that may not see it. */
function holding(state: State, ctx: CallContext, document: Id<string>): ReadonlySet<string> {
  const { capturing } = state.given;
  const capture = heldFor(state, ctx, document)?.capture ?? null;
  const same = capture === null ? [] : holdersOf(capturing, capture).map((one) => one.document);
  const all = [document, ...same, ...arrivalsUntold(capturing, document)];
  return new Set(all.flatMap((one) => [...madeFrom(state, one)]));
}
const isGone = (state: State, document: string): boolean =>
  arrivalsOf(state.given.capturing, document as InformationId).length === 0;
/** Whether a document since expunged was the team's own redacted copy, which each file cut from it still tells: `files` are
 *  those that may have been. */
const wasCopy = (state: State, document: string, files: Iterable<string>): boolean =>
  isGone(state, document) &&
  [...files].some((one) =>
    arrivalsOf(state.given.capturing, one as InformationId).some(
      ({ from, fromCopy }) => from === document && fromCopy === true,
    ),
  );
/** What `intake/sources` tells of the arrivals of a document that a person gave, or may have; none for a call it refuses. */
function givenOf(state: State, ctx: CallContext, document: Id<string>): readonly ArrivalGiven[] {
  const given = arrivalsGiven(state.given.sources, ctx, document);
  return given.ok ? given.value.arrivals : [];
}
/** `some`, each original of a redacted copy among them that held the same file, and what each of these was cut from. */
function followed(state: State, some: Iterable<string>, holds: ReadonlySet<string>): ReadonlySet<string> {
  const all = new Set(some);
  // What is added to it on the way is gone through too.
  for (const one of all) {
    for (const its of madeFrom(state, one)) all.add(its);
    for (const original of originalsOf(state, one as InformationId)) if (holds.has(original)) all.add(original);
  }
  return all;
}
/** All in which a document counts as having stood, by `ARRIVAL_TABLE.stood`: itself first, what it was cut from, and what
 *  that was cut from in its turn. */
function cutFrom(state: State, ctx: CallContext, document: Id<string>): ReadonlySet<string> {
  const { capturing } = state.given;
  const isSeen = (one: string): boolean => isTold(state, ctx, one);
  const holds = holding(state, ctx, document);
  const untold = arrivalsUntold(capturing, document);
  const known = followed(state, [document, ...untold.filter(isSeen)], holds);
  const behind = followed(state, [document, ...untold], holds);
  /** Whether something was expunged that may have been a redacted archive: each file cut from it still tells that it was
   *  one; of one from which the bytes came untold nothing does. */
  const isLost = (one: string): boolean =>
    isGone(state, one) &&
    (untold.some((its) => its === one) ||
      [...holds].some((file) =>
        arrivalsOf(capturing, file as InformationId).some(({ from, came }) => from === one && came === "unpacked"),
      ));
  const mayBeAny = [...behind].some(isLost);
  const capture = heldFor(state, ctx, document)?.capture ?? null;
  // A document of the same bytes that was cut from nothing is no archive, and was none's file.
  const isInArchive = (one: string): boolean =>
    madeFrom(state, one).size > 1 || heldFor(state, ctx, one)?.capture !== capture;
  const stoodIn = (one: string): Stood => {
    if (known.has(one)) return "followed";
    if (behind.has(one)) return "past_unseen";
    return mayBeAny && isInArchive(one) ? "perhaps" : "apart";
  };
  const counts = (one: string): boolean => {
    const its: Counts = ARRIVAL_TABLE.stood[stoodIn(one)];
    return its === "always" || (its === "if_seen" && isSeen(one));
  };
  return followed(state, [...known, ...holds].filter(counts), holds);
}
/** Every covering behind a document whose copy is still held: of itself, and of the archive or the page it was cut from. */
export const coveringsOf = (state: State, ctx: CallContext, document: Id<string>): readonly Covering[] =>
  [...cutFrom(state, ctx, document)].flatMap((copy) =>
    originalsOf(state, copy as InformationId).map((original) => ({ copy: copy as InformationId, original })),
  );
/** Those by which something may have been left out of the document: not of an archive that held the same file. */
function leavingOut(state: State, ctx: CallContext, document: Id<string>): readonly Covering[] {
  const cut = cutFrom(state, ctx, document);
  return coveringsOf(state, ctx, document).filter(({ original }) => !cut.has(original));
}
/** Whether what a document was cut from, or itself, is a redacted copy whose original isn't known to have held the same
 *  file; or one since expunged, of which that can't be told. */
function isBehindCopy(state: State, ctx: CallContext, document: Id<string>): boolean {
  if (leavingOut(state, ctx, document).length > 0) return true;
  const files = holding(state, ctx, document);
  return [...cutFrom(state, ctx, document)].some((one) => wasCopy(state, one, files));
}
/** Whether a document is the team's own copy and nothing else: a redacted copy, whose bytes may be what somebody sent by one
 *  arrival and not by another (`isAsSent`); or cut from one, as a file of a redacted archive is, also once that is
 *  expunged, and not known to the call to have come whole in any other way, itself or from an archive that is no such copy.
 *  `past` are those asked about already. */
// canon:yq4kcs — Only the submitter redacts its own material
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export function isTeamsCopy(
  state: State,
  ctx: CallContext,
  document: Id<string>,
  past: ReadonlySet<string> = new Set(),
): boolean {
  if (originalsOf(state, document).length > 0) return true;
  if (!isBehindCopy(state, ctx, document)) return false;
  const cut = cutFrom(state, ctx, document);
  // An archive that was no copy was itself sent or fetched, or cut from one that was; a part of a page or of a register's
  // file, since expunged, came with that.
  const cameWhole = (one: string): boolean =>
    arrivalsOf(state.given.capturing, one as InformationId).some(
      ({ came, from, fromCopy }) =>
        from === null || fromCopy === false || (came !== "unpacked" && came !== "redacted" && isGone(state, from)),
    );
  if ([...cut].some(cameWhole)) return false;
  if (givenOf(state, ctx, document).some(({ of, fromCopy }) => fromCopy === false || cut.has(of))) return false;
  // An archive that held it and is gone, or was cut from one that is, still tells that it did.
  const passed = new Set([...past, document]);
  const files = holding(state, ctx, document);
  return !coveringsOf(state, ctx, document).some(
    ({ original }) =>
      cut.has(original) &&
      !passed.has(original) &&
      !wasCopy(state, original, files) &&
      !isTeamsCopy(state, ctx, original, passed),
  );
}

/** Every arrival of a document that the call may be told of, and of what it was made from, the first first: those that
 *  `intake/sources` says a person gave, or may have; and beside them each other. A response can have come by those in
 *  `arrivals` alone; `originals` are those of the original of a redacted copy (`ARRIVAL_TABLE.rests`). `whole` is false
 *  where there may be more of the first. */
export function arrivalsHere(
  state: State,
  ctx: CallContext,
  document: Id<string>,
): Outcome<
  { readonly arrivals: readonly Arrival[]; readonly originals: readonly Arrival[]; readonly whole: boolean },
  C.DocumentUnknown
> {
  const { capturing, sources } = state.given;
  const given = arrivalsGiven(sources, ctx, document);
  if (!given.ok) return refuse("document_unknown");
  const found = new Map<string, Arrival>(
    given.value.arrivals.map((one) => [one.arrival, { ...one, isNobodys: false }]),
  );
  const looked = new Set<string>();
  const look = (of: InformationId): void => {
    if (looked.has(of) || !isTold(state, ctx, of)) return;
    looked.add(of);
    for (const { arrival, at, by, came, from } of arrivalsOf(capturing, of)) {
      if (from !== null) look(from);
      else if (!found.has(arrival)) {
        // Of these a member said that no one gave them, and may say otherwise yet.
        const isNobodys = came !== "given" && came !== "pulled";
        // One of an archive that `document` isn't known to be cut from is told of that archive alone.
        const its = isNobodys ? undefined : givenOf(state, ctx, of).find((one) => one.arrival === arrival);
        if (its !== undefined) {
          found.set(arrival, { ...its, isNobodys });
          continue;
        }
        const throughInbox = came === "pulled";
        // `intake/sources` tells of none that is no one's, so when one of them came to the inbox isn't known here.
        const reached = throughInbox ? null : at;
        const own = by === ctx.caller;
        found.set(arrival, { arrival, of, at, reached, throughInbox, own, gave: "no_one", isNobodys });
      }
    }
  };
  const cut = cutFrom(state, ctx, document);
  for (const one of cut) look(one as InformationId);
  const all = [...found.values()].sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  const isSent = ({ arrival }: Arrival): boolean => ARRIVAL_TABLE.rests[restsOn(state, ctx, document, arrival)];
  // What `intake/sources` can't tell of may lie behind an original alone, and then none is missing here.
  const isCutKnown = (): boolean =>
    coveringsOf(state, ctx, document).length > 0 &&
    [...cut, ...arrivalsUntold(capturing, document)].every((one) => isTold(state, ctx, one));
  return accept({
    arrivals: all.filter(isSent),
    originals: all.filter((one) => !isSent(one)),
    whole: given.value.whole || isCutKnown(),
  });
}

function reachedOf(state: State, { at, reached }: Arrival, received: EntryDay): Reached {
  if (dayOf(state, reached ?? at) < received) return "before";
  return reached === null ? "unknown" : "since";
}
/** Another filing of the same document on that edition: by which arrival it came, and when it was filed. `null` is, as in
 *  `FILING.came` of a response, that no person can have given it. */
export type Other = { readonly came: Came | null; readonly at: Instant };
/** `among` are all by which a response from the document can have come. */
function takenOf({ arrival, at, isNobodys }: Arrival, among: readonly Arrival[], others: readonly Other[]): Taken {
  const takes = ({ came, at: filed }: Other): Taken => {
    if (came !== null && came !== "not_told") return came.arrival === arrival ? "yes" : "no";
    const wasThere = (its: Instant): boolean => Date.parse(its) <= Date.parse(filed);
    if (!wasThere(at) || (came === null && !isNobodys)) return "no";
    const isOnly = came === null && among.filter((one) => one.isNobodys && wasThere(one.at)).length === 1;
    return isOnly ? "yes" : "perhaps";
  };
  const all = others.map(takes);
  return all.includes("yes") ? "yes" : all.includes("perhaps") ? "perhaps" : "no";
}

// ---- which it was ----

const cameBy = ({ arrival, at, throughInbox }: Arrival): Came => ({ arrival, broughtAt: throughInbox ? null : at });

/** The arrival by which a response came that a member files from its document: the one they name, or else what the table
 *  has for the arrivals there are; `null` where no person can have given it. One of an original's is refused for the copy.
 *  `others` are the other filings of it. */
export function arrivalChosen(
  state: State,
  ctx: CallContext,
  {
    document,
    received,
    named,
    others,
  }: {
    readonly document: Id<string>;
    readonly received: EntryDay;
    readonly named: C.CameNamed | null;
    readonly others: readonly Other[];
  },
): Outcome<Came | null, C.DocumentUnknown | C.CopyNotFitting | C.ArrivalUnclear | "arrival_unknown"> {
  const here = arrivalsHere(state, ctx, document);
  if (!here.ok) return here;
  const { arrivals, originals, whole } = here.value;
  const isNamed = ({ of, at }: Arrival): boolean =>
    named !== null && named !== "not_told" && of === named.of && at === named.at;
  // One of an original's is told from one that isn't there.
  if (originals.some(isNamed)) return refuse("copy_not_fitting");
  const left = arrivals.flatMap((one) => {
    const fit = ARRIVAL_TABLE.fits[reachedOf(state, one, received)][takenOf(one, arrivals, others)];
    return fit === "out" ? [] : [{ one, fit }];
  });
  const choose = (): { readonly is: Choice; readonly one?: Arrival } => {
    if (named === "not_told") return { is: "cannot_tell" };
    if (named !== null) {
      const one = arrivals.find(isNamed);
      return one === undefined ? { is: "named_unknown" } : { is: one.isNobodys ? "named_nobodys" : "named", one };
    }
    if (!whole) return { is: arrivals.length === 0 ? "none_told" : "some_untold" };
    const [first, ...more] = left;
    if (first === undefined) return { is: "none_fits" };
    if (left.some(({ fit }) => fit === "may")) return { is: "in_doubt" };
    if (left.every(({ one }) => one.isNobodys)) return { is: "nobodys" };
    return more.length === 0 ? { is: "one", one: first.one } : { is: "several" };
  };
  const { is, one } = choose();
  const chosen: Chosen = ARRIVAL_TABLE.chosen[is];
  switch (chosen) {
    case "it":
      if (one === undefined) throw new TypeError(`docket: no arrival is meant by ${is}`);
      return accept(cameBy(one));
    case "none":
      return accept(null);
    case "not_told":
      return accept("not_told");
    default:
      return refuse(chosen);
  }
}

/** Whether an archive or a page is known to have held a document's bytes, though the two can't be followed to each other. Of
 *  one since expunged from which they came untold it isn't: it may have been the original of a redacted copy
 *  (`arrivalsUntold`). */
const isKnownToHold = (state: State, ctx: CallContext, one: string, document: Id<string>): boolean =>
  holding(state, ctx, document).has(one) &&
  !(isGone(state, one) && arrivalsUntold(state.given.capturing, document).some((its) => its === one));
/** Of which document an arrival is, beside one that rests on it. Its name still tells that once that one is expunged. Where
 *  one that lay between them was, so that they can't be followed to each other, `intake/sources` still tells whether the
 *  document's bytes came by it. Where that isn't told either, it counts as the original's of a redacted copy, whether or not
 *  anything still says that there was one: a copy that somebody had sent as well, or that was limited, tells of itself no
 *  more once it is expunged. */
function restsOn(state: State, ctx: CallContext, document: Id<string>, arrival: ArrivalId): Rests {
  const its = arrivalNamed(state.given.capturing, arrival)?.document;
  if (its === document) return "own";
  if (its !== undefined && (cutFrom(state, ctx, document).has(its) || isKnownToHold(state, ctx, its, document)))
    return "cut_from";
  const isSent = givenOf(state, ctx, document).some((one) => one.arrival === arrival && one.fromCopy === false);
  return isSent ? "cut_from" : "original";
}
/** Whether a document that is the team's own copy (`isTeamsCopy`) is what somebody sent all the same, by the arrival a
 *  filing came by; and while that isn't chosen yet, whether any may be named by which it is: one of its own, or of what it
 *  was cut from, which may have been expunged. */
export function isAsSent(
  state: State,
  ctx: CallContext,
  document: Id<string>,
  came: Came | null | "not_chosen",
): boolean {
  if (came === "not_chosen") {
    const ways = [...cutFrom(state, ctx, document)].map((one) =>
      arrivalsOf(state.given.capturing, one as InformationId),
    );
    return ways.some((all) => all.length === 0 || all.some(({ from }) => from === null));
  }
  const rests = came === null ? "none" : came === "not_told" ? came : restsOn(state, ctx, document, came.arrival);
  return ARRIVAL_TABLE.rests[rests];
}

// ---- whether its giver withdrew ----

/** The first instant at which a response may have been given, for `withdrawnOf`: when its arrival was brought in, or the
 *  first of the day it came. */
function givenFrom(state: State, broughtAt: Instant | null, received: EntryDay): Instant {
  const brought = (): Brought => {
    if (broughtAt === null) return "through_inbox";
    const day = dayOf(state, broughtAt);
    return day === received ? "that_day" : day > received ? "later" : "earlier";
  };
  const isItsOwn = ARRIVAL_TABLE.counts[brought()] === "its_arrival";
  return isItsOwn && broughtAt !== null ? broughtAt : firstInstantOf(state, received);
}
/** A response as its sender's withdrawal is asked of. */
type Sent = {
  readonly kind: C.FilingKind;
  readonly filedOn: Id<string> | null;
  readonly came: Came | null;
  readonly received: EntryDay | null;
};
/** What follows of a filing from whether whoever sent it has withdrawn it, asked of the arrival it came by alone. Of what
 *  is no response nothing does. */
export function senderAsked(state: State, ctx: CallContext, { kind, filedOn, came, received }: Sent): Sender {
  const asked = (): Asked => {
    if (kind !== "response" || filedOn === null || received === null || came === null) return "none";
    if (came === "not_told") return "not_told";
    const { arrival, broughtAt } = came;
    const given = givenFrom(state, broughtAt, received);
    const found = withdrawnOf(state.given.sources, ctx, { document: filedOn, arrival, given }, "public");
    return found.ok ? found.value : "refused";
  };
  return ARRIVAL_TABLE.sender[asked()];
}
