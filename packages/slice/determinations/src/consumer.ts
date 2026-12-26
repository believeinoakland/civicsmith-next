// The consumer, by which a determination that came to read undetermined is told of. It goes round: once something moved
// that a determination may rest on, and once a day whatever the feeds told, it works out of each one, a batch at a
// firing, how it stands, and writes what is new. A signal lost thus costs a day at most, and no read waits for it.
//
// A round goes through the determinations in the order they were made and begins again only once it is through, so none
// waits behind another that moves often. Where it goes on is kept (`KEPT`), and moved in the transaction that wrote
// what was found there; so it may be stopped at any instant, and run twice.
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { importChangesAfter } from "@civicsmith/slice-import";
import { movesAfter } from "@civicsmith/slice-publication";
import { normsChangedAfter } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { renewBundle } from "./bundles.ts";
import { type Compared, compared, keepCompared } from "./copies.ts";
import { tellCures } from "./cures.ts";
import { tell } from "./feed.ts";
import { pinPublished } from "./findings.ts";
import { type DeterminationKept, determinationKept, latestLook, supersededBy } from "./kept.ts";
import { FEEDS, type Feed, gather, hasMore, lastKept, WAKING } from "./moves.ts";
import { mayBeKept } from "./norms.ts";
import { noteFallen, standingOf } from "./standing.ts";
import { idOf, keep, runIn, type State } from "./state.ts";
import { DETERMINATION, KEPT, NOTED, RESTS } from "./tables.ts";
import { accept, must, readAs, written } from "./values.ts";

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
 *  which a text comes to be kept inside the team, or is so no more. */
type Hearing = { readonly name: string; readonly read: (after: Place | null, limit: number) => Page };
const STANDS_STILL: ReadonlySet<string> = new Set([
  ...["published", "linked", "case_file"],
  ...["flagged", "flag_cleared", "publisher_said"],
]);
const bears = ({ happened }: { readonly happened: string }): boolean => !STANDS_STILL.has(happened);
function hearings(state: State): readonly Hearing[] {
  const { publication, importing, held, norms } = state.given;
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
  void runIn(tx, sql`DELETE FROM ${KEPT} WHERE name LIKE ${`${PLACE}%`} OR name IN (${OWED}, ${TAKEN})`);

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

/** Has each held finding whose case was published rest from then on on the edition, at every look, and tells it of a
 *  determination whose last look rests on it, one that another took the place of too. */
// canon:t1ys5v — A determination resting on held findings moves to the edition when the case is published
function takeEditions(state: State, tx: Transaction, kept: DeterminationKept): void {
  const look = latestLook(state, kept.determination).act;
  let isTold = false;
  for (const row of state.rows(
    sql`SELECT act, place, pin FROM ${RESTS} WHERE determination = ${kept.determination} AND arm = 'held' ORDER BY act, place`,
  )) {
    const [act, place] = [String(row.act), Number(row.place)];
    const now = pinPublished(state, String(row.pin) as C.FindingPin);
    if (now === null) continue;
    const { arm, work, finding } = now.named;
    runIn(
      tx,
      sql`UPDATE ${RESTS} SET arm = ${arm}, work = ${work}, finding = ${finding}, pin = ${now.pin} WHERE act = ${act} AND place = ${place}`,
    );
    if (isTold || act !== look) continue;
    tell(state, tx, kept, "republished");
    isTold = true;
  }
}

type Noted = "none" | "noted";
/** The note of a fall, by how the determination stands: a fall is told once, with the note that a To-do is read from;
 *  a further cause is added and told to nobody; and one that reads live again by itself is told as settled. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
// canon:89dx9s — The machine's own writes are three mechanical marks that decide nothing
const NOTES: Readonly<Record<Noted, Readonly<Record<"live" | "undetermined", "nothing" | "note" | "add" | "end">>>> =
  Object.freeze({
    none: { live: "nothing", undetermined: "note" },
    noted: { live: "end", undetermined: "add" },
  });
function noteStanding(state: State, tx: Transaction, kept: DeterminationKept): void {
  const standing = standingOf(state, kept);
  if (standing.is === "superseded") return;
  const { determination } = kept;
  const row = state.row(sql`SELECT causes FROM ${NOTED} WHERE determination = ${determination}`);
  const known = row === null ? [] : readAs<readonly C.Unsettled[]>(row.causes);
  const causes = standing.is === "live" ? [] : standing.causes.map(({ because }) => because);
  const all = written([...new Set([...known, ...causes])]);
  if (standing.is === "undetermined") noteFallen(state, tx, kept);
  switch (NOTES[row === null ? "none" : "noted"][standing.is]) {
    case "note":
      runIn(
        tx,
        sql`INSERT INTO ${NOTED} (determination, act, causes, at) VALUES (${determination}, ${latestLook(state, determination).act}, ${all}, ${state.instant()})`,
      );
      return tell(state, tx, kept, "unsettled");
    case "add":
      return void runIn(tx, sql`UPDATE ${NOTED} SET causes = ${all} WHERE determination = ${determination}`);
    case "end":
      runIn(tx, sql`DELETE FROM ${NOTED} WHERE determination = ${determination}`);
      return tell(state, tx, kept, "settled");
    case "nothing":
  }
}
/** Works out how one stands within the transaction, so that whatever a member recorded meanwhile wins. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
function lookAt(state: State, tx: Transaction, determination: string, found: readonly Compared[]): void {
  const kept = determinationKept(state, determination);
  if (kept === null) return;
  keepCompared(state, tx, kept, found);
  takeEditions(state, tx, kept);
  noteStanding(state, tx, kept);
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  renewBundle(state, tx, null, determination);
  if (supersededBy(state, determination) === null) tellCures(state, tx, kept.line);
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
  return hasRead;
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
    const { found, isAll } = round.isWhole
      ? await compared(state, determination, round.began, left)
      : { found: [], isAll: true };
    left -= found.length;
    state.transact(null, (tx) => {
      lookAt(state, tx, determination, found);
      return accept(isAll ? keep(tx, ROUND, written({ ...round, after: n })) : undefined);
    });
    if (!isAll) return;
  }
  if (batch.length === BATCH) return;
  state.transact(null, (tx) => {
    if (round.isWhole) keep(tx, ENDED, state.instant());
    return accept(forget(tx, ROUND));
  });
}

const hasAny = (state: State): boolean => state.row(sql`SELECT 1 AS one FROM ${DETERMINATION} LIMIT 1`) !== null;
/** When there is something to do: at once while a round is under way or owed, or a feed has more; else as the next
 *  round that looks at everything is due, which costs a team that determined anything one wake a day; and never where
 *  nothing was determined. */
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:aqe6nw — What a consumer costs a team
function wanted(state: State, now: Instant): Instant | null {
  if (!hasAny(state)) return null;
  const isWaiting =
    roundNow(state) !== null ||
    isOwed(state) ||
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
