// The rows of work: one is taken by a run under a claim, moved on in the commit that lands what the run read, and goes
// with the commit that ends it.
import type { ReadingState } from "@civicsmith/found-reading";
import type { ReadingAsked, ReadingId } from "@civicsmith/intake-text";
import type { Id, Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { type Beside, dropSaved } from "./saved.ts";
import { runIn, type State } from "./state.ts";
import { WORK } from "./tables.ts";
import { CLAIM, DAY, ENDED, isGivenUp } from "./trying.ts";
import { after, refuse } from "./values.ts";

export type What = "first" | "whole" | "pages" | "pictures" | "transcription";
export type Work = {
  readonly document: Id<string>;
  readonly what: What;
  readonly wants: JsonValue;
  readonly since: Instant;
  readonly asked: ReadingAsked | null;
  readonly reading: ReadingId | null;
  readonly began: Instant | null;
  readonly tries: number;
  readonly stalled: string | null;
  readonly judged: Instant | null;
  readonly claim: string | null;
};
const orNull = (value: unknown): string | null => (value === null || value === undefined ? null : String(value));
const workOf = (row: Row): Work =>
  ({
    document: String(row.document),
    what: String(row.what),
    wants: row.wants === null ? null : JSON.parse(String(row.wants)),
    since: String(row.since),
    asked:
      row.asked_by === null
        ? null
        : { by: String(row.asked_by), at: String(row.asked_at), reason: String(row.asked_why) },
    reading: orNull(row.reading),
    began: orNull(row.began),
    tries: Number(row.tries),
    stalled: orNull(row.stalled),
    judged: orNull(row.judged_since),
    claim: orNull(row.claim),
  }) as unknown as Work;

export function workOn(state: State, document: Id<string>): Work | null {
  const [row] = state.rows(sql`SELECT * FROM ${WORK} WHERE document = ${document}`);
  return row === undefined ? null : workOf(row);
}

/** A run's hold on one document's work: the row as it was taken, the claim, and what it moves on as it goes. */
export type Run = {
  readonly document: Id<string>;
  readonly work: Work;
  readonly claim: string;
  /** The tries begun of the step in hand, this one among them. */
  tries: number;
  reading: ReadingId | null;
  /** When a worker said that the file's bytes are others, until that is judged; `null` for no such word. */
  judged: Instant | null;
  /** Where the ladder stands, and what is kept beside it; `null` while the reading has not begun. */
  at: { readonly ladder: ReadingState; readonly beside: Beside } | null;
};

/** Takes up a document's work, where no other run has it; a try of its next step is begun with that. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export function take(state: State, ctx: CallContext, document: Id<string>): Run | null {
  const claim = state.drawn();
  const now = state.now();
  const taken = state.transact(ctx, (tx) => {
    const [row] = runIn(
      tx,
      sql`SELECT * FROM ${WORK} WHERE document = ${document} AND out = 0 AND next_at <= ${now} AND (claim IS NULL OR claimed_until <= ${now})`,
    );
    if (row === undefined) return refuse("work_lost");
    const work = workOf(row);
    const tries = work.tries + 1;
    // A claim still there is of a run that the platform ended.
    const stalled = work.claim === null ? work.stalled : ENDED;
    // Past its last try a step is given up, and what follows of that is tried once a day should it end the run too.
    const next = isGivenUp(tries) ? after(now, DAY) : now;
    runIn(
      tx,
      sql`UPDATE ${WORK} SET claim = ${claim}, claimed_until = ${after(now, CLAIM)}, tries = ${tries}, stalled = ${stalled}, next_at = ${next} WHERE document = ${document}`,
    );
    return { ok: true, value: { ...work, tries, stalled } };
  });
  if (!taken.ok) return null;
  const { value: work } = taken;
  return { document, work, claim, tries: work.tries, reading: work.reading, judged: work.judged, at: null };
}

/** Why a run goes no further with a document: its time is over or the work stands still (`stops`), the work ended
 *  (`ended`), its bytes were found to be others than those captured (`altered`), or what is beneath says that nothing of
 *  it may land. */
export type Came =
  "stops" | "ended" | "altered" | WorkLost | "document_not_in_use" | "document_unknown" | "landing_over";

/** The run holds the document's work no more: its claim ran out, or the work ended or was begun anew meanwhile. */
export type WorkLost = "work_lost";

/** Commits what a run did, where the work is still its own: a run that came too late writes nothing. */
export const inWork = <T, K extends string = never>(
  state: State,
  ctx: CallContext,
  run: Run,
  write: (tx: Transaction) => Outcome<T, K>,
): Outcome<T, K | WorkLost> =>
  state.transact<T, K | WorkLost>(ctx, (tx) => {
    const [row] = runIn(tx, sql`SELECT claim FROM ${WORK} WHERE document = ${run.document}`);
    return row?.claim === run.claim ? write(tx) : refuse("work_lost");
  });

/** Moves the row on after a step gave: a try of the next one is begun with it, or, where the run stops here, its claim
 *  goes. */
export function goOn(state: State, tx: Transaction, run: Run, goes: boolean): void {
  const now = state.now();
  const [claim, until, tries] = goes ? [run.claim, after(now, CLAIM), 1] : [null, null, 0];
  runIn(
    tx,
    sql`UPDATE ${WORK} SET tries = ${tries}, stalled = NULL, judged_since = NULL, next_at = ${now}, claim = ${claim}, claimed_until = ${until} WHERE document = ${run.document}`,
  );
}
/** Has the work stand still until an instant, for a failure by its code. */
export const standStill = (tx: Transaction, run: Run, tries: number, stalled: string, next: Instant): void =>
  void runIn(
    tx,
    sql`UPDATE ${WORK} SET tries = ${tries}, stalled = ${stalled}, next_at = ${next}, judged_since = ${run.judged}, claim = NULL, claimed_until = NULL WHERE document = ${run.document}`,
  );
/** Has a document's work wait until it is told that the document is back in use; no try is counted for that. */
export const waitOut = (tx: Transaction, document: Id<string>): void =>
  void runIn(
    tx,
    sql`UPDATE ${WORK} SET out = 1, tries = 0, stalled = NULL, judged_since = NULL, claim = NULL, claimed_until = NULL WHERE document = ${document}`,
  );
/** Has it go on, its pace measured from here, since it stood while the document was out of use. */
export const comeBack = (state: State, tx: Transaction, document: Id<string>): void =>
  void runIn(
    tx,
    sql`UPDATE ${WORK} SET out = 0, next_at = ${state.now()}, paced_at = CASE WHEN paced_at IS NULL THEN NULL ELSE ${state.now()} END, paced_read = progress_read WHERE document = ${document} AND out = 1`,
  );
/** Has it begin from its start, as what it is now asked for. */
export function beginAnew(state: State, tx: Transaction, document: Id<string>, what: What): void {
  dropSaved(tx, document);
  runIn(
    tx,
    sql`UPDATE ${WORK} SET what = ${what}, wants = CASE WHEN ${what} = what THEN wants ELSE NULL END, reading = NULL, began = NULL, paced_at = NULL, paced_read = NULL, moved = NULL, progress_of = NULL, progress_read = 0, progress_total = NULL, tries = 0, stalled = NULL, judged_since = NULL, next_at = ${state.now()}, claim = NULL, claimed_until = NULL WHERE document = ${document}`,
  );
}
export function dropWork(tx: Transaction, document: Id<string>): void {
  dropSaved(tx, document);
  runIn(tx, sql`DELETE FROM ${WORK} WHERE document = ${document}`);
}
/** A first reading that waits, for a document that came into use. */
export const waitFirst = (state: State, tx: Transaction, document: Id<string>, since: Instant): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${WORK} (document, what, since, next_at) VALUES (${document}, 'first', ${since}, ${state.now()}) ON CONFLICT (document) DO NOTHING`,
  );
