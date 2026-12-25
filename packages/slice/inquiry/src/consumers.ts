// Inquiry's work on the scheduler's alarm. Each consumer keeps where it stands, does a batch before it marks it done,
// so that one stopped at any instant does the same again to the same end, and wants no wake with nothing to do.

import { type CaptureFeedPosition, documentFacts, documentsAt, factsChanged } from "@civicsmith/intake-capture";
import { interpretCited } from "@civicsmith/intake-interpretation";
import { newerDocuments } from "@civicsmith/intake-review";
import { type AcquisitionFeedPosition, type ReadingId, readingsAfter } from "@civicsmith/intake-text";
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type CascadePosition,
  cascade,
  cascadesSetOff,
  changeState,
  readBundle,
  replayCascade,
  type StateName,
} from "@civicsmith/kernel-record";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { AXES } from "@civicsmith/slice-basis";
import { affectedBy, contentNamed, type StalePosition, staleAfter } from "@civicsmith/slice-content";
import { type Move, movesAfter, readPosition } from "@civicsmith/slice-publication";
import type { FlagEvent, QuestionId } from "../contract.ts";
import { resolveChain, strengthIn } from "./chain.ts";
import { endWaits } from "./life.ts";
import { DAY_MS, SURFACED_WAITS_DAYS } from "./limits.ts";
import { standsIn } from "./narrowing.ts";
import { must } from "./outcome.ts";
import { basisOf, legOf, questionOf } from "./question.ts";
import { type InquiryState, runIn, setReached } from "./state.ts";
import { CITED_OWED, EDITION_MOVED, LEG, LETTER, PAIRING, QUESTION } from "./tables.ts";
import { idOf } from "./values.ts";
import { keepAct, staleLetters, tell } from "./write.ts";

/** After the packages whose documents, readings and passages they follow. */
const PHASE = must(parsePhase(5), "the phase of inquiry's consumers");
const HOUR = 3_600_000;
/** How long one run works before it leaves the rest to the next, and how many it takes up at once. */
const RUN_MS = 15_000;
const BATCH = 50;

const at = (ms: number): Instant => instantAt(ms, "millisecond");

/** Works through what is waiting, a piece at a time, until there is none or its time is up. */
async function until(state: InquiryState, step: () => Promise<boolean>): Promise<boolean> {
  const end = state.now() + RUN_MS;
  let did = false;
  for (let i = 0; i < 500 && state.now() <= end; i++) {
    if (!(await step())) return did;
    did = true;
  }
  return did;
}

const consumer = (
  name: string,
  dueAt: () => Instant | null,
  run: (ctx: CallContext) => Promise<boolean>,
): ConsumerSpec => ({
  name,
  phase: PHASE,
  holdsItself: false,
  wake: dueAt,
  due: dueAt,
  run: async (ctx) => ({ endedRows: await run(ctx) }),
});

/** Orders what waits: what has waited longer than a whole cadence first, then by what each question serves, and of
 *  those alike the longest waiting. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
function inOrder<T extends { readonly question: string; readonly since: number }>(
  state: InquiryState,
  waiting: readonly T[],
): readonly T[] {
  const late = state.now() - HOUR;
  const rank = ({ question, since }: T): number => {
    if (since < late) return 0;
    const serves = state.order?.(question as QuestionId) ?? null;
    return serves === "objective_gap" ? 1 : serves === "aspiration" ? 2 : 3;
  };
  return waiting
    .map((one) => ({ one, rank: rank(one) }))
    .sort((a, b) => a.rank - b.rank || a.one.since - b.one.since)
    .map(({ one }) => one);
}

// ---- a surfaced question nobody acts on ----

/** What the history and the question say of one deferred for want of a member's act: a code, since no member said it. */
export const NOBODY_ACTED = "nobody_acted";

// canon:hn6nna — A machine-surfaced question nobody acts on is deferred with its reason, and never vanishes
function ageing(state: InquiryState): ConsumerSpec {
  const waits = SURFACED_WAITS_DAYS * DAY_MS;
  const dueAt = (): Instant | null => {
    const row = state.row(sql`SELECT min(waits_since) AS since FROM ${QUESTION} WHERE state = 'surfaced'`);
    return row === null || row.since === null ? null : at(Number(row.since) + waits);
  };
  return consumer("inquiry-ageing", dueAt, (ctx) =>
    until(state, async () => {
      const row = state.row(
        sql`SELECT question FROM ${QUESTION} WHERE state = 'surfaced' AND waits_since <= ${state.now() - waits} ORDER BY waits_since LIMIT 1`,
      );
      if (row === null) return false;
      const id = idOf(row.question);
      state.write(ctx, (tx) => defer(state, tx, ctx, id));
      return true;
    }),
  );
}

function defer(state: InquiryState, tx: Transaction, ctx: CallContext, id: Id<string>): void {
  const { record } = state.given;
  const read = readBundle(record, ctx, id);
  if (read.ok && read.value.state === "surfaced") {
    const change = { bundle: id, base: read.value.version, to: "deferred" as StateName, reason: NOBODY_ACTED };
    const made = changeState(record, tx, ctx, change);
    if (!made.ok) throw new TypeError(`inquiry: a question could not be deferred (${made.code})`);
    endWaits(tx, id);
    keepAct(state, tx, ctx, id, { did: "set_aside", by: null, reason: NOBODY_ACTED });
    tell(state, tx, id, "state");
  }
  runIn(tx, sql`UPDATE ${QUESTION} SET state = 'deferred', waits_since = NULL WHERE question = ${id}`);
}

// ---- parts newly cited ----

// canon:ekk9ac — What is interpreted in a document is what a member opens, cites or asks for, never everything up to a size
function citations(state: InquiryState): ConsumerSpec {
  const dueAt = (): Instant | null => {
    const row = state.row(sql`SELECT min(due) AS due FROM ${CITED_OWED}`);
    return row === null || row.due === null ? null : at(Number(row.due));
  };
  return consumer("inquiry-citations", dueAt, (ctx) =>
    until(state, async () => {
      const rows = state.rows(
        sql`SELECT * FROM ${CITED_OWED} WHERE due <= ${state.now()} ORDER BY since LIMIT ${10 * BATCH}`,
      );
      const [next] = inOrder(
        state,
        rows.map((row) => ({ row, question: String(row.question), since: Number(row.since) })),
      );
      if (next === undefined) return false;
      const { row, question } = next;
      const n = Number(row.n);
      const tries = Number(row.tries) + 1;
      // The next try is set before this one is made, so that one that fails keeps nothing behind it from its turn.
      const again = state.now() + Math.min(2 ** tries * 60_000, DAY_MS);
      state.write(ctx, (tx) =>
        runIn(tx, sql`UPDATE ${CITED_OWED} SET tries = ${tries}, due = ${again} WHERE n = ${n}`),
      );
      const document = idOf(row.document);
      const [piece = null] = contentNamed(state.given.contents, ctx, [
        { document, address: String(row.address) as never },
      ]);
      if (piece !== null)
        await interpretCited(state.given.interpreting, ctx, {
          document,
          part: piece.place,
          finding: question as Id<string>,
        });
      state.write(ctx, (tx) => {
        runIn(tx, sql`DELETE FROM ${CITED_OWED} WHERE n = ${n}`);
        // What was newer already when the passage was cited is held against it too.
        for (const newer of newerDocuments(state.given.reviewing)(document) ?? [])
          pair(state, tx, document, newer, "", null);
      });
      return true;
    }),
  );
}

// ---- newer copies ----

/** Has every leg on a document, or on one piece of it, set against another document or a new reading: one in a version
 *  hidden or rejected too, whose holder is told if it is shown or taken back. A pairing a member answered before is
 *  answered for good, whichever version comes to hold the leg after. */
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
function pair(
  state: InquiryState,
  tx: Transaction,
  cited: string,
  document: string,
  reading: string,
  address: string | null,
): void {
  const rows = runIn(
    tx,
    sql`SELECT * FROM ${LEG} WHERE kind = 'content' AND target = ${cited} AND (${address} IS NULL OR address = ${address}) AND stands <> 'withdrawn'`,
  );
  for (const { question = null, version = null, leg = null } of rows)
    runIn(
      tx,
      sql`INSERT OR IGNORE INTO ${PAIRING} (question, version, leg, document, reading, told, at, closed) VALUES (${question}, ${version}, ${leg}, ${document}, ${reading}, ${WAITING}, ${state.instant()}, (SELECT closed FROM ${PAIRING} WHERE question = ${question} AND leg = ${leg} AND document = ${document} AND reading = ${reading} AND closed IS NOT NULL LIMIT 1))`,
    );
}
/** A pairing still to be compared; one the passage stands in, told to nobody; one its holder is told of. */
const [WAITING, UNTOLD, TOLD] = [-1, 0, 1];

const [READINGS, FACTS, STALE] = ["readings", "facts", "stale"] as const;
const positionIn = (state: InquiryState, feed: string): number | null => {
  const reached = state.reached(feed);
  return reached === null ? null : Number(reached);
};

/** What the feeds say is new since: documents read or served again, and pieces whose reading was replaced. */
function feeds(state: InquiryState, limit: number) {
  const { text, capturing, contents } = state.given;
  const read = readingsAfter(text, positionIn(state, READINGS) as AcquisitionFeedPosition | null, limit);
  const facts = factsChanged(capturing, positionIn(state, FACTS) as CaptureFeedPosition | null, limit);
  const stale = staleAfter(contents, positionIn(state, STALE) as StalePosition | null, limit);
  return { read, facts, stale };
}

function takeFeeds(state: InquiryState, ctx: CallContext): boolean {
  const { read, facts, stale } = feeds(state, 200);
  if (read.readings.length + facts.changed.length + stale.stale.length === 0) return false;
  const { capturing, reviewing } = state.given;
  const documents = [...new Set([...read.readings, ...facts.changed].map((one) => one.document as Id<string>))];
  state.write(ctx, (tx) => {
    for (const document of documents) {
      const address = documentFacts(capturing, [document])[0]?.address ?? null;
      for (const older of address === null ? [] : documentsAt(capturing, address)) {
        if (older === document || !isCited(tx, older)) continue;
        if ((newerDocuments(reviewing)(older) ?? []).includes(document)) pair(state, tx, older, document, "", null);
      }
    }
    for (const { document, address, position } of stale.stale)
      pair(state, tx, document, document, String(position), address);
    pairReadAnew(state, tx, ctx, read.readings);
    if (read.next !== null) setReached(tx, READINGS, String(read.next));
    if (facts.next !== null) setReached(tx, FACTS, String(facts.next));
    if (stale.next !== null) setReached(tx, STALE, String(stale.next));
  });
  return true;
}
/** Has each piece cited of a document set against a reading that had none before it, as the first after the text was
 *  cleared, where the piece is not of its chain. The piece was stale since the clearing, so content tells of it no more,
 *  and what its holder was told then is not what the new reading says. */
export function pairReadAnew(
  state: InquiryState,
  tx: Transaction,
  ctx: CallContext,
  readings: readonly {
    readonly document: Id<string>;
    readonly reading: ReadingId | null;
    readonly before: ReadingId | null;
  }[],
): void {
  for (const { document, reading, before } of readings) {
    if (reading === null || before !== null) continue;
    const cited = runIn(
      tx,
      sql`SELECT DISTINCT address FROM ${LEG} WHERE kind = 'content' AND target = ${document} AND stands <> 'withdrawn'`,
    );
    for (const row of cited) {
      const address = String(row.address);
      const [piece = null] = contentNamed(state.given.contents, ctx, [{ document, address: address as never }]);
      if (piece?.stale && !piece.current) pair(state, tx, document, document, reading, address);
    }
  }
}
const isCited = (tx: Transaction, document: string): boolean =>
  runIn(tx, sql`SELECT 1 AS held FROM ${LEG} WHERE kind = 'content' AND target = ${document} LIMIT 1`).length > 0;

// canon:0tm14p — A and B are unaffected and raise no notice; C and not found are affected; undetermined is notified as undetermined
function newer(state: InquiryState): ConsumerSpec {
  const dueAt = (): Instant | null => {
    const waiting = state.row(sql`SELECT 1 AS held FROM ${PAIRING} WHERE told = ${WAITING} LIMIT 1`);
    if (waiting !== null) return state.instant();
    const { read, facts, stale } = feeds(state, 1);
    return read.readings.length + facts.changed.length + stale.stale.length > 0 ? state.instant() : null;
  };
  return consumer("inquiry-newer", dueAt, (ctx) =>
    until(state, async () => {
      const took = takeFeeds(state, ctx);
      const rows = state.rows(sql`SELECT * FROM ${PAIRING} WHERE told = ${WAITING} ORDER BY n LIMIT ${10 * BATCH}`);
      const [next] = inOrder(
        state,
        rows.map((row) => ({ row, question: String(row.question), since: Date.parse(String(row.at)) })),
      );
      if (next === undefined) return took;
      const isTold = await isAffected(state, ctx, next.row);
      const n = Number(next.row.n);
      state.write(ctx, (tx) =>
        isTold === null
          ? runIn(tx, sql`DELETE FROM ${PAIRING} WHERE n = ${n}`)
          : runIn(
              tx,
              sql`UPDATE ${PAIRING} SET told = ${isTold ? TOLD : UNTOLD}, at = ${state.instant()} WHERE n = ${n}`,
            ),
      );
      return true;
    }),
  );
}

/** Whether a passage fails to stand where it is set against, or cannot be told to; `null` where the question holds the
 *  leg no longer, so that one put back is paired anew. */
async function isAffected(state: InquiryState, ctx: CallContext, row: Row): Promise<boolean | null> {
  const version = row.version === "" ? null : String(row.version);
  const question = questionOf(state, ctx, row.question);
  const basis = question === null ? null : basisOf(question, version);
  const leg = basis === null ? null : legOf(basis, String(row.leg));
  if (leg?.target.kind !== "content") return null;
  const survives = await standsIn(state, ctx, leg.target, idOf(row.document));
  return survives === null || affectedBy(survives) !== "unaffected";
}

// ---- cascades ----

const [CORPUS, MOVES] = ["corpus cascades", "edition moves"] as const;

const cascadesAfter = (state: InquiryState, ctx: CallContext, limit: number) => {
  const after = positionIn(state, CORPUS) as CascadePosition | null;
  const read = cascadesSetOff(state.given.record, ctx, "corpus", after, limit);
  if (!read.ok) throw new TypeError(`inquiry: the corpus' cascades cannot be read (${read.code})`);
  return read.value;
};
const movesFrom = (state: InquiryState, limit: number) => {
  const reached = state.reached(MOVES);
  const after = reached === null ? null : must(readPosition({ of: "movesAfter" }, reached), "a place in what moved");
  return movesAfter(state.given.publication, after, limit);
};

/** What a move did to an edition, or `null` where it did nothing a leg on it hears of. */
// canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
function movedEdition(move: Move): (Pick<NonNullable<FlagEvent["edition"]>, "became"> & { edition: number }) | null {
  switch (move.happened) {
    case "published":
      return move.supersedes === null ? null : { edition: move.supersedes, became: "superseded" };
    case "withdrawn":
    case "deleted":
      return { edition: move.edition, became: move.happened };
    case "ordered":
      return { edition: move.edition, became: "withheld" };
    default:
      return null;
  }
}

// canon:cqpe2q — A cascade flags every direct dependent
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:18rb1g — The marker that says a piece of work is complete is written last
function cascades(state: InquiryState): ConsumerSpec {
  // One with no row at all, as in a copy put back, has waited longest.
  const stale = (limit: number): readonly Row[] =>
    state.rows(
      sql`SELECT q.question, coalesce(l.since, 0) AS since FROM ${QUESTION} q LEFT JOIN ${LETTER} l ON l.question = q.question WHERE l.question IS NULL OR l.stale > 0 ORDER BY since, q.seq LIMIT ${limit}`,
    );
  const { record } = state.given;
  const dueAt = (): Instant | null => {
    const isDue =
      stale(1).length > 0 ||
      movesFrom(state, 1).items.length > 0 ||
      cascadesAfter(state, state.given.whole(), 1).cascades.length > 0;
    return isDue ? state.instant() : null;
  };
  return consumer("inquiry-cascades", dueAt, (ctx) =>
    until(state, async () => {
      const corpus = cascadesAfter(state, ctx, BATCH);
      for (const one of corpus.cascades)
        state.write(ctx, (tx) => {
          const replayed = replayCascade(record, tx, ctx, one);
          if (!replayed.ok) throw new TypeError(`inquiry: a cascade was not replayed (${replayed.code})`);
          for (const id of replayed.value.flagged) staleLetters(state, tx, id);
          setReached(tx, CORPUS, String(one.position));
        });
      let moved = 0;
      for (let page = movesFrom(state, 1); page.items.length > 0; page = movesFrom(state, 1)) {
        const [move] = page.items as [Move];
        state.write(ctx, (tx) => {
          const became = movedEdition(move);
          if (became !== null) {
            const { case: source } = move;
            runIn(
              tx,
              sql`INSERT INTO ${EDITION_MOVED} (case_id, edition, became, at) VALUES (${source}, ${became.edition}, ${became.became}, ${state.instant()})`,
            );
            const set = cascade(record, tx, ctx, { cause: "upstream_retraction", source });
            if (!set.ok) throw new TypeError(`inquiry: an edition's move was not cascaded (${set.code})`);
            for (const id of set.value.flagged) staleLetters(state, tx, id);
          }
          if (page.next !== null) setReached(tx, MOVES, page.next);
        });
        if (++moved >= BATCH) return true;
      }
      const waiting = stale(10 * BATCH).map((row) => ({ question: String(row.question), since: Number(row.since) }));
      const [next] = inOrder(state, waiting);
      if (next !== undefined) await workOut(state, next.question);
      return next !== undefined || corpus.cascades.length > 0 || moved > 0;
    }),
  );
}

/** Works out the letters a search reads of a question, as they stand now. */
// canon:xndp3h — Strength is derived, never stated
async function workOut(state: InquiryState, id: string): Promise<void> {
  // Whatever goes stale while the reading waits stays so, and is worked out again.
  const before = Number(state.row(sql`SELECT stale FROM ${LETTER} WHERE question = ${id}`)?.stale ?? 0);
  const question = questionOf(state, state.given.whole(), id);
  let letters: Readonly<Record<string, string>> = {};
  if (question !== null) {
    const { axes } = strengthIn(await resolveChain(state, question, null), question.id);
    letters = Object.fromEntries(AXES.map((axis) => [axis, axes[axis].letter ?? axes[axis].state]));
  }
  const now = state.now();
  const { capture = "undetermined", connection = "undetermined" } = letters;
  state.write(null, (tx) =>
    runIn(
      tx,
      sql`INSERT INTO ${LETTER} (question, capture, connection, stale, at) VALUES (${id}, ${capture}, ${connection}, 0, ${state.instant()}) ON CONFLICT (question) DO UPDATE SET capture = excluded.capture, connection = excluded.connection, stale = stale - ${before}, since = CASE WHEN stale > ${before} THEN ${now} END, at = excluded.at`,
    ),
  );
}

// canon:m7q03v — What hangs on the alarm
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export const consumersOf = (state: InquiryState): readonly ConsumerSpec[] => [
  ageing(state),
  citations(state),
  newer(state),
  cascades(state),
];
