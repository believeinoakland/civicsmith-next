// The consumer, by which a determination that came to read undetermined is told of. It goes round: once something moved
// that a determination may rest on, and once a day whatever the feeds told, it works out of each one, a batch at a
// firing, how it stands, and writes what is new. A signal lost thus costs a day at most, and no read waits for it.
//
// A round goes through the determinations in the order they were made and begins again only once it is through, so none
// waits behind another that moves often. Where it goes on is kept (`KEPT`), and moved in the transaction that wrote
// what was found there; so it may be stopped at any instant, and run twice.
import { canonicalJson, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { cascadesSetOff } from "@civicsmith/kernel-record";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { importChangesAfter } from "@civicsmith/slice-import";
import {
  keepNorms,
  type NormAnswersChanged,
  type NormAnswersPosition,
  normAnswersChangedAfter,
} from "@civicsmith/slice-norm-answers";
import { movesAfter } from "@civicsmith/slice-publication";
import { normsChangedAfter } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { pairOf } from "./answers.ts";
import { renewBundle } from "./bundles.ts";
import { type Compared, compared, keepCompared } from "./copies.ts";
import { judgedEyes, wholeEyes } from "./eyes.ts";
import { addToFall, beginFall, endFall, fallNow } from "./falls.ts";
import { takeEditions, tell } from "./feed.ts";
import { clearSpent } from "./flags.ts";
import { isGone } from "./gone.ts";
import { type DeterminationKept, determinationKept, latestLook, lineOf, supersededBy } from "./kept.ts";
import { FEEDS, type Feed, gather, hasMore, lastKept, WAKING } from "./moves.ts";
import { arrivalsKept, documentsClosed } from "./named.ts";
import { mayBeKept } from "./norms.ts";
import { normKey, sameAct } from "./spelling.ts";
import { ownSight, standingOf, standingTold } from "./standing.ts";
import { idOf, keep, runIn, type State } from "./state.ts";
import { COMPARISON_WORDS, DETERMINATION, JUDGED, KEPT, RESTATED, RESTS } from "./tables.ts";
import { accept, must, readAs, written } from "./values.ts";
import { takeAddresses, takeFromComparisons } from "./went.ts";

/** How many determinations one firing looks at, how many pieces it compares with a newer copy, and how much of each feed
 *  it reads. */
const BATCH = 50;
const COMPARED = 40;
const PAGE = 200;
/** How long after a round that looked at everything the next one does. */
const EVERY = 24 * 60 * 60 * 1000;

// ---- what tells that something moved ----

/** The feeds of `moves.ts` by which a determination can fall. What moves under a finding of ours only stirs. */
const BEARING: readonly Feed[] = WAKING.filter((feed) => feed !== "questions");

/** A place in one of them, as its owner gives it. */
type Place = string | number;
type Page = { readonly bears: boolean; readonly next: Place | null };
/** The other feeds: whether a page of one tells of anything by which a finding may fall, come back, or be published, or by
 *  which a note comes to be kept from what a search reads. */
type Hearing = { readonly name: string; readonly read: (after: Place | null, limit: number) => Page };
const STANDS_STILL: ReadonlySet<string> = new Set(["linked", "case_file", "flagged", "flag_cleared", "publisher_said"]);
const bears = ({ happened }: { readonly happened: string }): boolean => !STANDS_STILL.has(happened);
function hearings(state: State): readonly Hearing[] {
  const { publication, importing, held, norms, record, whole } = state.given;
  const projects = state.rows(
    sql`SELECT DISTINCT d.project FROM ${RESTS} r JOIN ${DETERMINATION} d ON d.determination = r.determination WHERE r.arm = 'held' ORDER BY d.project`,
  );
  return [
    {
      name: "published",
      read: (after, limit) => {
        const { items, next } = movesAfter(publication, after as never, limit);
        return { bears: items.some(bears), next };
      },
    },
    {
      name: "imported",
      read: (after, limit) => {
        const { items, next } = importChangesAfter(importing, after as never, limit);
        return { bears: items.some(bears), next };
      },
    },
    {
      name: "declared",
      read: (after, limit) => {
        const { changes, next } = normsChangedAfter(norms, after as never, limit);
        const bearing = changes.some((one) => "norm" in one && one.did !== "released" && mayBeKept(state, one.norm));
        return { bears: bearing, next };
      },
    },
    {
      name: "removed",
      read: (after, limit) => {
        const { cascades, next } = must(
          cascadesSetOff(record, whole(), "corpus", after as never, limit),
          "what documents set off",
        );
        return { bears: cascades.some(({ event }) => isGone(state, String(event.source))), next };
      },
    },
    { name: "arrived", read: (after, limit) => arrivalsKept(state, after, limit) },
    { name: "changed", read: (after, limit) => documentsClosed(state, after, limit) },
    ...projects.map(({ project }) => ({
      name: `held ${project}`,
      read: (after: Place | null, limit: number) => {
        const { moved, next } = held.movedAfter(idOf(project), after as number | null, limit);
        return { bears: moved.length > 0, next };
      },
    })),
  ];
}
const PLACE = "heard: ";
const placeIn = (state: State, { name }: Hearing): Place | null => {
  const kept = state.kept(`${PLACE}${name}`);
  return kept === null ? null : readAs<Place>(kept);
};
const toHear = (state: State, one: Hearing): boolean => {
  const after = placeIn(state, one);
  const { next } = one.read(after, 1);
  return next !== null && next !== after;
};

// ---- where a round stands ----

/** A round under way: after which determination it goes on; when it began; and whether it compares the pieces with the
 *  newer copies of their documents too, which no feed tells of here. */
type Round = { readonly after: number; readonly began: Instant; readonly isWhole: boolean };
const ROUND = "round";
const ENDED = "whole round ended";
/** That something bears on how a determination stands since the last round began. */
const OWED = "round owed";
/** The last entry of `moves.ts` that a round took in. */
const TAKEN = "moves taken in";
const roundNow = (state: State): Round | null => {
  const kept = state.kept(ROUND);
  return kept === null ? null : readAs<Round>(kept);
};
const forget = (tx: Transaction, name: string): void => void runIn(tx, sql`DELETE FROM ${KEPT} WHERE name = ${name}`);
const isOwed = (state: State): boolean =>
  state.kept(OWED) !== null || lastKept(state, BEARING) > Number(state.kept(TAKEN) ?? 0);
/** When the next round that looks at everything is due; the present, where there was none. */
const nextWhole = (state: State, now: Instant): Instant => {
  const ended = state.kept(ENDED);
  return ended === null ? now : instantAt(Date.parse(ended) + EVERY, "millisecond");
};
/** Has everything looked at again, as after a copy is put back. */
export const oweWhole = (tx: Transaction): void => {
  for (const name of [ROUND, ENDED]) forget(tx, name);
};
/** What of this file's a copy put back starts anew. */
export const forgetHeard = (tx: Transaction): void =>
  void runIn(tx, sql`DELETE FROM ${KEPT} WHERE name LIKE ${`${PLACE}%`} OR name IN (${OWED}, ${TAKEN}, ${ANSWERS})`);

function begin(state: State): Round | null {
  const began = state.instant();
  const isWhole = nextWhole(state, began) <= began;
  if (!isWhole && !isOwed(state)) return null;
  const round = { after: 0, began, isWhole };
  state.transact(null, (tx) => {
    forget(tx, OWED);
    keep(tx, TAKEN, lastKept(state, BEARING));
    return accept(keep(tx, ROUND, written(round)));
  });
  return round;
}

// ---- one determination ----

type Noted = "none" | "noted";
/** The note of a fall, by how the determination stands: a fall is told once, with the note that a To-do is read from, and
 *  which stays, with when it ended, once it has;
 *  a further cause is added and told to nobody; and one that reads live again by itself is told as settled. */
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
// canon:89dx9s — The machine's own writes are three mechanical marks that decide nothing
const NOTES: Readonly<Record<Noted, Readonly<Record<"live" | "undetermined", "nothing" | "note" | "add" | "end">>>> =
  Object.freeze({
    none: { live: "nothing", undetermined: "note" },
    noted: { live: "end", undetermined: "add" },
  });
function noteStanding(state: State, tx: Transaction, kept: DeterminationKept): void {
  // One in whose place another was made that not all of the project are told of goes on as before, and the feed tells nothing.
  const standing = standingTold(judgedEyes(state, ownSight(state, kept.project), kept), kept);
  if (standing.is === "superseded") return;
  const isQuiet = standingOf(state, kept).is === "superseded";
  const { determination } = kept;
  const fall = fallNow(state, determination);
  const causes = standing.is === "live" ? [] : standing.causes;
  switch (NOTES[fall === null ? "none" : "noted"][standing.is]) {
    case "note":
      beginFall(state, tx, determination, latestLook(state, determination).act, causes);
      return isQuiet ? undefined : tell(state, tx, kept, "unsettled");
    case "add":
      return fall === null ? undefined : addToFall(tx, fall, causes);
    case "end":
      endFall(state, tx, determination);
      return isQuiet ? undefined : tell(state, tx, kept, "settled");
    case "nothing":
  }
}
type Harm = Awaited<ReturnType<C.EffectsOfBreach["compared"]>>;
/** Works out how one stands within the transaction, so that whatever a member recorded meanwhile wins. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
function lookAt(
  state: State,
  tx: Transaction,
  determination: string,
  found: readonly Compared[],
  harm: Harm | null,
): void {
  const kept = determinationKept(state, determination);
  if (kept === null) return;
  // Whichever isn't held there, as after a team's copy is put back, is from now on.
  keepNorms(
    state.given.answers,
    tx,
    kept.norms.map((one) => pairOf(kept, one)),
  );
  keepCompared(state, tx, kept, found);
  takeAddresses(state, tx, determination);
  state.effects?.takeAddresses(tx, kept.determination);
  harm?.keep(tx);
  takeEditions(state, tx, kept);
  noteStanding(state, tx, kept);
  clearSpent(wholeEyes(state, kept.project), tx, kept.determination);
  state.effects?.clearSpent(tx, kept.determination);
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  renewBundle(state, tx, null, determination);
  if (supersededBy(state, determination) === null) state.effects?.lineMoved(tx, kept.determination);
}

// ---- what the evidence came to show ----

/** How far the feed of `slice/norm-answers` was read, and how much of it one firing reads. */
const ANSWERS = "answers heard";
const TOLD = 50;
const answersAfter = (state: State): NormAnswersPosition | null => {
  const kept = state.kept(ANSWERS);
  return kept === null ? null : (Number(kept) as NormAnswersPosition);
};
const answersWaiting = (state: State): boolean => {
  const after = answersAfter(state);
  const { next } = normAnswersChangedAfter(state.given.answers, after, 1);
  return next !== null && next !== after;
};
/** The determinations of an act in its project that name a norm, those another took the place of among them. */
function determinationsOf(state: State, of: NormAnswersChanged["of"]): readonly DeterminationKept[] {
  const name = normKey(of.norm, of.portion);
  return state
    .rows(
      sql`SELECT DISTINCT d.n, d.determination FROM ${DETERMINATION} d JOIN ${JUDGED} j ON j.determination = d.determination WHERE d.project = ${of.project} AND j.norm = ${of.norm} ORDER BY d.n`,
    )
    .flatMap((row) => determinationKept(state, String(row.determination)) ?? [])
    .filter((kept) => sameAct(state, kept, of) && kept.norms.some((one) => normKey(one.norm, one.portion) === name));
}
/** Tells each determination of an act what happened before one norm of it, once, with the note that an outcome moved; and
 *  asks once for each line whether a cure of it stands otherwise now. The document that a search reads is written anew
 *  where a cause was said, though no outcome moved: its words stand there only while a norm reads that it wasn't followed
 *  and whoever sees the project may be told so, which a paper laid since may end. */
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
// canon:rmtktn — The consequences of a change are written before the record of the change
function tellAnswers(state: State, tx: Transaction, { of, did, had, part, by, at, events }: NormAnswersChanged): void {
  const lines = new Map<string, C.DeterminationId>();
  for (const kept of determinationsOf(state, of)) {
    const { determination } = kept;
    lines.set(kept.line, lineOf(state, kept.line).at(-1)?.determination ?? determination);
    if (kept.cause !== null) renewBundle(state, tx, null, determination);
    if (supersededBy(state, determination) !== null) continue;
    const look = latestLook(state, determination);
    // What one of two events that were joined read as is no outcome that a determination of the other had.
    const isIts = events === null || events.includes(kept.event);
    if (did === "restated" && isIts && at >= look.at)
      runIn(
        tx,
        sql`INSERT INTO ${RESTATED} (determination, act, norm, had, part, by_actor, at) VALUES (${determination}, ${look.act}, ${normKey(of.norm, of.portion)}, ${had}, ${part === null ? null : canonicalJson(part)}, ${by}, ${at})`,
      );
    tell(state, tx, kept, did);
  }
  if (did === "restated") for (const newest of lines.values()) state.effects?.lineMoved(tx, newest);
}
function hearAnswers(state: State): boolean {
  const { changes, next } = normAnswersChangedAfter(state.given.answers, answersAfter(state), TOLD);
  if (next === null || next === answersAfter(state)) return false;
  state.transact(null, (tx) => {
    for (const one of changes) tellAnswers(state, tx, one);
    return accept(keep(tx, ANSWERS, next));
  });
  return true;
}

// ---- a firing ----

/** Reads on in each feed, one page of each, and keeps that a round is owed before it keeps how far it read. */
// canon:rmtktn — The consequences of a change are written before the record of the change
function hear(state: State): boolean {
  let hasRead = false;
  for (const feed of FEEDS.filter((one) => hasMore(state, one)))
    hasRead = state.transact(null, (tx) => accept(gather(state, tx, feed))).ok || hasRead;
  for (const one of hearings(state).filter((each) => toHear(state, each))) {
    const { bears: owes, next } = one.read(placeIn(state, one), PAGE);
    state.transact(null, (tx) => {
      if (owes) keep(tx, OWED, "yes");
      return accept(keep(tx, `${PLACE}${one.name}`, written(next)));
    });
    hasRead = true;
  }
  return hearAnswers(state) || hasRead;
}
/** The next determinations of a round, those another took the place of among them, since the harm of a breach may be
 *  read under one. */
const batchAfter = (state: State, after: number) =>
  state
    .rows(sql`SELECT n, determination FROM ${DETERMINATION} WHERE n > ${after} ORDER BY n LIMIT ${BATCH}`)
    .map((row) => ({ n: Number(row.n), determination: String(row.determination) }));

async function goRound(state: State, round: Round): Promise<void> {
  const batch = batchAfter(state, round.after);
  let left = COMPARED;
  for (const { n, determination } of batch) {
    const own = round.isWhole ? await compared(state, determination, round.began, left) : { found: [], isAll: true };
    left -= own.found.length;
    const harm =
      round.isWhole && own.isAll && state.effects !== null
        ? await state.effects.compared(determination as C.DeterminationId, round.began, left)
        : null;
    left -= harm?.found ?? 0;
    const isAll = own.isAll && (harm?.isAll ?? true);
    state.transact(null, (tx) => {
      lookAt(state, tx, determination, own.found, harm);
      return accept(isAll ? keep(tx, ROUND, written({ ...round, after: n })) : undefined);
    });
    if (!isAll) return;
  }
  if (batch.length === BATCH) return;
  state.transact(null, (tx) => {
    if (round.isWhole) keep(tx, ENDED, state.instant());
    takeFromComparisons(state, tx);
    return accept(forget(tx, ROUND));
  });
}

/** Whether anything is held that a round looks at: a determination, or a comparison, which names passages too. */
const hasAny = (state: State): boolean =>
  [DETERMINATION, COMPARISON_WORDS].some((table) => state.row(sql`SELECT 1 AS one FROM ${table} LIMIT 1`) !== null);
/** When there is something to do: at once while a round is under way or owed, or a feed has more; else as the next
 *  round that looks at everything is due, which costs a team that determined or compared anything one wake a day; and never
 *  where nothing was. */
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:aqe6nw — What a consumer costs a team
function wanted(state: State, now: Instant): Instant | null {
  if (!hasAny(state)) return null;
  const isWaiting =
    roundNow(state) !== null ||
    isOwed(state) ||
    answersWaiting(state) ||
    WAKING.some((feed) => hasMore(state, feed)) ||
    hearings(state).some((one) => toHear(state, one));
  return isWaiting ? now : nextWhole(state, now);
}
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const consumer = (state: State): ConsumerSpec => ({
  name: "determination-standing" satisfies C.DeterminationsConsumer,
  phase: must(parsePhase(5), "a phase"),
  wake: (now) => wanted(state, now),
  due: (now) => wanted(state, now),
  holdsItself: false,
  async run() {
    if (!hasAny(state)) return { endedRows: false };
    const hasRead = hear(state);
    const round = roundNow(state) ?? begin(state);
    if (round !== null) await goRound(state, round);
    return { endedRows: hasRead || round !== null };
  },
});
