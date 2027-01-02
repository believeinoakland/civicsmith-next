// The consumer, by which what moved beneath is noted and told. It goes round: once something moved by which a norm may read
// otherwise, and once a day whatever the feeds told, it works out each act and norm that is held, a batch at a firing, and
// notes how it stands. A signal lost thus costs a day at most, and no read waits for it.
//
// A round goes through them in the order they were first held and begins again only once it is through, so none waits behind
// another that moves often. Where it goes on is kept (`KEPT`) in the transaction that wrote what was found there; so it may
// be stopped at any instant, and run twice.

import { ruleListsOf } from "@civicsmith/found-jurisdictions";
import { factsChanged } from "@civicsmith/intake-capture";
import { readingsAfter } from "@civicsmith/intake-text";
import { type Instant, instantAt, sha256 } from "@civicsmith/kernel-grammar";
import { cascadesSetOff } from "@civicsmith/kernel-record";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { observationsChangedAfter } from "@civicsmith/slice-content";
import { bindingsChangedAfter } from "@civicsmith/substrate-norm-binding";
import { type NormId, normDocuments, normsChangedAfter } from "@civicsmith/substrate-norms";
import { eventRelationsChangedAfter } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { clearGone } from "./clearing.ts";
import { keepGone } from "./gone.ts";
import { eventDocuments, eventRemoved } from "./list.ts";
import { note } from "./noted.ts";
import type { EachNoted } from "./noted-row.ts";
import { pairNamed, pairNow } from "./spelling.ts";
import { keep, runIn, type State } from "./state.ts";
import { KEPT, LAID_DOCUMENT, NOTED, PAIR } from "./tables.ts";
import { accept, must, readAs, written } from "./values.ts";

/** How many acts with norms one firing works out, and how much of each feed it reads. */
const BATCH = 20;
const PAGE = 200;
/** How long after a round that nothing asked for the next one is due. */
const EVERY = 24 * 60 * 60 * 1000;

// ---- what tells that something moved ----

/** The documents by which something held here is read: those laid, noted, by which an act is dated or a norm's words are
 *  held. What another one says moves nothing here. */
function documentsHere(state: State): ReadonlySet<string> {
  const { norms, whole } = state.given;
  const column = (name: "event" | "norm") =>
    state
      .rows(
        name === "event"
          ? sql`SELECT DISTINCT event AS one FROM ${PAIR}`
          : sql`SELECT DISTINCT norm AS one FROM ${PAIR}`,
      )
      .map((row) => String(row.one));
  const ofNorm = (norm: string): readonly string[] => {
    const read = normDocuments(norms, whole(), norm as NormId);
    return read.ok ? read.value : [];
  };
  return new Set([
    ...state.rows(sql`SELECT DISTINCT document FROM ${LAID_DOCUMENT}`).map((row) => String(row.document)),
    ...state
      .rows(sql`SELECT each FROM ${NOTED}`)
      .flatMap((row) => Object.values(readAs<EachNoted>(row.each)).flatMap(({ c, u }) => [...c, ...u])),
    // One that went is among them, since its removal is what moves something.
    ...column("event").flatMap((event) => [...eventDocuments(state, event), ...eventRemoved(state, event)]),
    ...column("norm").flatMap(ofNorm),
  ]);
}

/** A place in a feed, as its owner gives it. */
type Place = string | number;
/** A page of one: whether anything in it may move how a norm reads; the documents it tells may be gone, with when; and
 *  where it ends. */
type Page = {
  readonly bears: boolean;
  readonly went?: readonly { readonly document: string; readonly at: string }[];
  readonly next: Place | null;
};
type Hearing = { readonly name: string; readonly read: (after: Place | null, limit: number) => Page };
/** The feeds beneath. None tells of a line between bodies, of an attestation added on the same day, of an office
 *  corrected, of a text that a member checked or of a correction of the calendar: the daily round finds these. */
function hearings(state: State): readonly Hearing[] {
  const { capturing, text, record, contents, norms, bindings, time, whole } = state.given;
  let here: ReadonlySet<string> | null = null;
  const isHere = ({ document }: { readonly document: string }): boolean => {
    here ??= documentsHere(state);
    return here.has(document);
  };
  const cascades = (scope: "corpus" | "meaning", after: Place | null, limit: number) =>
    must(cascadesSetOff(record, whole(), scope, after as never, limit), "the cascades");
  return [
    {
      name: "norms",
      read: (after, limit) => {
        const { changes, next } = normsChangedAfter(norms, after as never, limit);
        return { bears: changes.length > 0, next };
      },
    },
    {
      name: "bindings",
      read: (after, limit) => {
        const { changes, next } = bindingsChangedAfter(bindings, after as never, limit);
        return { bears: changes.length > 0, next };
      },
    },
    {
      name: "reversals",
      read: (after, limit) => {
        const { changes, next } = eventRelationsChangedAfter(time, after as never, limit);
        return { bears: changes.some(({ kind }) => kind === "reverses" || kind === "amends"), next };
      },
    },
    {
      name: "events",
      read: (after, limit) => {
        const { cascades: all, next } = cascades("meaning", after, limit);
        return { bears: all.length > 0, next };
      },
    },
    {
      name: "removals",
      read: (after, limit) => {
        const { cascades: all, next } = cascades("corpus", after, limit);
        const told = all.map(({ event, at }) => ({ document: String(event.source), at: String(at) }));
        return { bears: told.some(isHere), went: told, next };
      },
    },
    {
      name: "facts",
      read: (after, limit) => {
        const { changed, next } = factsChanged(capturing, after as never, limit);
        return { bears: changed.some(isHere), next };
      },
    },
    {
      name: "readings",
      read: (after, limit) => {
        const { readings, next } = readingsAfter(text, after as never, limit);
        return { bears: readings.some(isHere), next };
      },
    },
    {
      name: "observations",
      read: (after, limit) => {
        const { changes, next } = observationsChangedAfter(contents, after as never, limit);
        return { bears: changes.length > 0, next };
      },
    },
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
/** Reads on in each feed, one page of each, and keeps that a round is owed before it keeps how far it read. */
// canon:rmtktn — The consequences of a change are written before the record of the change
function hear(state: State): boolean {
  const waiting = hearings(state).filter((one) => toHear(state, one));
  for (const one of waiting) {
    const { bears, went = [], next } = one.read(placeIn(state, one), PAGE);
    state.transact(null, (tx) => {
      for (const { document, at } of went) keepGone(state, tx, document, at);
      if (bears) keep(tx, OWED, "yes");
      return accept(keep(tx, `${PLACE}${one.name}`, written(next)));
    });
  }
  return waiting.length > 0;
}

// ---- where a round stands ----

/** A round under way: after which one it goes on, and when it began. */
type Round = { readonly after: number; readonly began: Instant };
const ROUND = "round";
const ENDED = "round ended";
const OWED = "round owed";
const LISTS = "lists";
/** The lists that the active profiles hold, by their versions, as one digest: a release that ships or corrects one makes
 *  another. */
// canon:rk77wf — Before a norm's list is published, every sentence of the norm is accounted for, and a second person reads it
const listsNow = (state: State): string =>
  sha256(written(ruleListsOf(state.given.view()).map(({ list, version }) => [list, version])));
const roundNow = (state: State): Round | null => {
  const kept = state.kept(ROUND);
  return kept === null ? null : readAs<Round>(kept);
};
const forget = (tx: Transaction, name: string): void => void runIn(tx, sql`DELETE FROM ${KEPT} WHERE name = ${name}`);
const isOwed = (state: State): boolean => state.kept(OWED) !== null || state.kept(LISTS) !== listsNow(state);
/** When the next round is due though nothing asks for it; the present, where there was none. */
const nextDaily = (state: State, now: Instant): Instant => {
  const ended = state.kept(ENDED);
  return ended === null ? now : instantAt(Date.parse(ended) + EVERY, "millisecond");
};
/** What of this file's a copy put back starts anew. */
export const startAnew = (tx: Transaction): void =>
  void runIn(
    tx,
    sql`DELETE FROM ${KEPT} WHERE name LIKE ${`${PLACE}%`} OR name IN (${ROUND}, ${ENDED}, ${OWED}, ${LISTS})`,
  );
function begin(state: State): Round | null {
  const began = state.instant();
  if (!isOwed(state) && nextDaily(state, began) > began) return null;
  const round = { after: 0, began };
  state.transact(null, (tx) => {
    forget(tx, OWED);
    keep(tx, LISTS, listsNow(state));
    return accept(keep(tx, ROUND, written(round)));
  });
  return round;
}
/** Works out the next ones, each within the transaction that notes it, so that whatever a member did meanwhile wins. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:89dx9s — The machine's own writes are three mechanical marks that decide nothing
async function goRound(state: State, round: Round): Promise<void> {
  const batch = state.rows(sql`SELECT n, pair FROM ${PAIR} WHERE n > ${round.after} ORDER BY n LIMIT ${BATCH}`);
  for (const { n, pair } of batch) {
    const named = pairNamed(state, String(pair));
    if (named !== null) await clearGone(state, pairNow(state, named));
    state.transact(null, (tx) => {
      const held = pairNamed(state, String(pair));
      if (held !== null) note(state, tx, pairNow(state, held), { by: null, did: false });
      return accept(keep(tx, ROUND, written({ ...round, after: Number(n) })));
    });
  }
  if (batch.length === BATCH) return;
  state.transact(null, (tx) => {
    keep(tx, ENDED, state.instant());
    return accept(forget(tx, ROUND));
  });
}

// ---- a firing ----

const hasAny = (state: State): boolean => state.row(sql`SELECT 1 AS one FROM ${PAIR} LIMIT 1`) !== null;
/** When there is something to do: at once while a round is under way or owed, or a feed has more; else as the daily round
 *  is due; and never where nothing is held. */
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:d9hd76 — A consumer's work: its order, its cost and what it shows
function wanted(state: State, now: Instant): Instant | null {
  if (!hasAny(state)) return null;
  const isWaiting = roundNow(state) !== null || isOwed(state) || hearings(state).some((one) => toHear(state, one));
  return isWaiting ? now : nextDaily(state, now);
}
// canon:5mwm51 — Recovery from interruption, and overlapping runs
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const consumer = (state: State): ConsumerSpec => ({
  name: "norm-answers" satisfies C.NormAnswersConsumer,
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
