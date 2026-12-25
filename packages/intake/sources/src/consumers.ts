// What hangs on the alarm for sources: clearing what is over and dropping the files nothing holds; telling of what a
// member's act changed; and the gatekeeper. Each works out what is due from its rows alone, does what has waited longest
// first, a batch at a time, and leaves nothing a second run would double.
import { type CaptureFeedPosition, holdersOf } from "@civicsmith/intake-capture";
import { documentsGone } from "@civicsmith/intake-withholding";
import { type Instant, instantAt, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerRun, type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { askHold, sql, type Transaction } from "@civicsmith/kernel-store";
import { dropLater } from "./arriving.ts";
import { dropOldDays } from "./bounds.ts";
import { hasUnjudged, runGatekeeper, stopWaiting } from "./inbox.ts";
import { must } from "./outcome.ts";
import { itemsHolding, markRemoved, writeRemoval } from "./removing.ts";
import { runIn, type SourcesState, setPlace } from "./state.ts";
import {
  CONSENT,
  CONTENT,
  COUNTED,
  DETAIL,
  ENTRY,
  FILE,
  GENUINE,
  GIVER,
  ITEM,
  KNOWING,
  PUTTING,
  REMOVED,
  SOURCE,
} from "./tables.ts";
import { givenByThoseIn, hasTelling, runTelling, tell, tellMade } from "./telling.ts";
import { HOUR, isSet, MINUTE } from "./values.ts";

/** How many of each kind of work one run takes. */
const BATCH = 50;
/** How long after a hold stopped the clearing it is tried again: a hold's release tells nobody here. */
const HOLD_AGAIN = HOUR;
/** How long after a file could not be dropped it is tried again. */
const DROP_AGAIN = 10 * MINUTE;

const gonePlace = (state: SourcesState): CaptureFeedPosition | null =>
  state.place("gone") as CaptureFeedPosition | null;

/** The first instant at which there is something to clear, in milliseconds, or `null`. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
function clearsAt(state: SourcesState, now: number): number | null {
  if (documentsGone(state.given.withholding, gonePlace(state), 1).gone.length > 0) return now;
  const first = state.row(
    sql`SELECT (SELECT min(clears_ms) FROM ${ITEM} WHERE clears_ms IS NOT NULL) AS clears, (SELECT min(ends_ms) FROM ${COUNTED}) AS counted, (SELECT min(until_ms) FROM ${PUTTING}) AS putting, (SELECT min(drop_due) FROM ${FILE}) AS dropped`,
  );
  const clears = first?.clears == null ? null : Math.max(Number(first.clears), state.place("hold") ?? 0);
  const each = [
    clears,
    ...[first?.counted, first?.putting, first?.dropped].map((at) => (at == null ? null : Number(at))),
  ];
  const due = each.filter((at) => at !== null);
  return due.length === 0 ? null : Math.min(...due);
}

/** Takes from each item whose document is gone everything its sender gave, and removes what was said to show the document
 *  genuine. The act that removed the document asked the
 *  litigation hold of it and left its tombstones; the item says the same of itself. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function followGone(state: SourcesState): boolean {
  const { gone } = documentsGone(state.given.withholding, gonePlace(state), BATCH);
  for (const { position, document, ground, by, at, remains } of gone)
    state.write(null, (tx) => {
      for (const row of runIn(tx, sql`SELECT item FROM ${ITEM} WHERE document = ${document} AND expunged IS NULL`)) {
        const item = String(row.item);
        runIn(tx, sql`DELETE FROM ${CONTENT} WHERE item = ${item}`);
        markRemoved(tx, item, { ground, by, at });
      }
      if (remains !== null && remains.waits !== null)
        writeRemoval(state, tx, {
          was: "document",
          document,
          ground,
          by,
          at,
          hold: "none",
          reason: null,
          capture: remains.waits,
        });
      // Its words may tell what the document held.
      runIn(tx, sql`DELETE FROM ${GENUINE} WHERE document = ${document}`);
      // What was public by that document is public by it no longer.
      tell(tx, [...new Set(givenByThoseIn(state, document))], false);
      // Who gave it can no longer all be told, nor so who gave what was made from it.
      tellMade(tx, document);
      setPlace(tx, "gone", position);
    });
  return gone.length > 0;
}

/** Clears what was discarded long enough ago, unless any hold stands or none can be asked about. */
// canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, except while a litigation hold is in place
// canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
async function clearDiscards(state: SourcesState): Promise<boolean> {
  const now = state.now();
  if ((state.place("hold") ?? 0) > now) return false;
  const due = () => sql`SELECT * FROM ${ITEM} WHERE clears_ms <= ${now} ORDER BY clears_ms, seq LIMIT ${BATCH}`;
  if (state.row(due()) === null) return false;
  return askHold(state.given.store, { form: "whole" }, (hold) =>
    state.write(null, (tx) => {
      if (hold.stands !== false) {
        setPlace(tx, "hold", now + HOLD_AGAIN);
        return false;
      }
      for (const row of runIn(tx, due())) {
        const item = String(row.item);
        stopWaiting(state, tx, runIn(tx, sql`SELECT * FROM ${CONTENT} WHERE item = ${item}`)[0] ?? null);
        runIn(tx, sql`DELETE FROM ${CONTENT} WHERE item = ${item}`);
        runIn(tx, sql`DELETE FROM ${ITEM} WHERE item = ${item}`);
        if (row.kind === "knock") outliveItem(tx, String(row.source));
      }
      return true;
    }),
  );
}

/** Keeps a source whose knock was cleared in the sight of every member, since each could see it; or drops one of whom
 *  nothing is left, not even a secret by which they could be met again. One of whom members only said whether they know
 *  them is kept for those members alone: to everyone else it is gone, so that nobody learns that somebody said so. */
// canon:m3nb22 — A count is a disclosure
function outliveItem(tx: Transaction, source: string): void {
  const [left] = runIn(
    tx,
    sql`SELECT (s.digest IS NOT NULL OR EXISTS (SELECT 1 FROM ${ITEM} WHERE source = s.source) OR EXISTS (SELECT 1 FROM ${ENTRY} WHERE source = s.source) OR EXISTS (SELECT 1 FROM ${CONSENT} WHERE source = s.source) OR EXISTS (SELECT 1 FROM ${GIVER} WHERE source = s.source) OR EXISTS (SELECT 1 FROM ${DETAIL} WHERE link_to = s.source)) AS held, EXISTS (SELECT 1 FROM ${KNOWING} WHERE source = s.source) AS said FROM ${SOURCE} s WHERE s.source = ${source}`,
  );
  if (isSet(left?.held)) runIn(tx, sql`UPDATE ${SOURCE} SET gave_openly = 1 WHERE source = ${source}`);
  else if (!isSet(left?.said)) runIn(tx, sql`DELETE FROM ${SOURCE} WHERE source = ${source}`);
}

/** Whether something here still holds a file, or a call is putting it. */
const isNamed = (state: SourcesState, tx: Transaction, capture: string): boolean =>
  runIn(
    tx,
    sql`SELECT 1 AS named FROM ${CONTENT} WHERE capture = ${capture} AND waits = 1 UNION ALL SELECT 1 FROM ${PUTTING} WHERE capture = ${capture} AND until_ms > ${state.now()} LIMIT 1`,
  ).length > 0;

/** Drops each file nothing holds; one that couldn't be is tried again. */
async function dropFiles(state: SourcesState): Promise<boolean> {
  const due = state.rows(
    sql`SELECT capture FROM ${FILE} WHERE drop_due <= ${state.now()} ORDER BY drop_due LIMIT ${BATCH}`,
  );
  for (const row of due) {
    const capture = String(row.capture);
    const isHeld = state.write(null, (tx) => {
      const named = isNamed(state, tx, capture);
      if (named) runIn(tx, sql`UPDATE ${FILE} SET drop_due = NULL WHERE capture = ${capture}`);
      return named;
    });
    if (isHeld) continue;
    const dropped = await state.given.waiting.drop(capture as Sha256Hex);
    state.write(null, (tx) => {
      // It may have been handed in again while it was dropped: it is then held anew, and stays named.
      if (isNamed(state, tx, capture)) runIn(tx, sql`UPDATE ${FILE} SET drop_due = NULL WHERE capture = ${capture}`);
      else if (dropped.ok) runIn(tx, sql`DELETE FROM ${FILE} WHERE capture = ${capture}`);
      else runIn(tx, sql`UPDATE ${FILE} SET drop_due = ${state.now() + DROP_AGAIN} WHERE capture = ${capture}`);
    });
  }
  return due.length > 0;
}

/** Forgets what no bound counts any more, the calls that stopped between a file and its item, and the digests of what
 *  was removed that nothing holds. */
function tidy(state: SourcesState): boolean {
  const now = state.now();
  return state.write(null, (tx) => {
    const ended = [
      ...runIn(tx, sql`DELETE FROM ${COUNTED} WHERE ends_ms <= ${now} RETURNING kind`),
      ...runIn(tx, sql`DELETE FROM ${PUTTING} WHERE until_ms <= ${now} RETURNING capture`).map((row) => {
        dropLater(state, tx, row.capture);
        return row;
      }),
    ];
    dropOldDays(state, tx);
    for (const row of runIn(tx, sql`SELECT DISTINCT capture FROM ${REMOVED} WHERE capture IS NOT NULL`)) {
      const capture = String(row.capture) as Sha256Hex;
      if (itemsHolding(state, capture).length === 0 && holdersOf(state.given.capturing, capture).length === 0)
        runIn(tx, sql`UPDATE ${REMOVED} SET capture = NULL WHERE capture = ${capture}`);
    }
    return ended.length > 0;
  });
}

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
async function clear(state: SourcesState): Promise<boolean> {
  const gone = followGone(state);
  const cleared = await clearDiscards(state);
  const tidied = tidy(state);
  const dropped = await dropFiles(state);
  return gone || cleared || tidied || dropped;
}

/** A consumer whose work is due from the instant its own rows say. */
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
const consumer = (
  name: string,
  phase: number,
  at: (now: number) => number | null,
  run: (ctx: CallContext) => boolean | Promise<boolean>,
): ConsumerSpec => {
  const wake = (now: Instant): Instant | null => {
    const due = at(Date.parse(now));
    return due === null ? null : instantAt(due, "millisecond");
  };
  return {
    name,
    phase: must(parsePhase(phase), "a consumer's phase"),
    wake,
    due: wake,
    run: async (ctx): Promise<ConsumerRun> => ({ endedRows: await run(ctx) }),
    holdsItself: false,
  };
};

export const consumersOf = (state: SourcesState): readonly ConsumerSpec[] => [
  consumer(
    "sources-gatekeeper",
    1,
    (now) => (hasUnjudged(state) ? now : null),
    () => runGatekeeper(state),
  ),
  consumer(
    "sources-clear",
    2,
    (now) => clearsAt(state, now),
    () => clear(state),
  ),
  consumer(
    "sources-tell",
    3,
    (now) => (hasTelling(state) ? now : null),
    (ctx) => runTelling(state, ctx),
  ),
];
