// Work on a document's text: taken up under a claim, tried again after a failure that may pass, and what is told of it.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type Row, type Statement, sql, type Transaction } from "@civicsmith/kernel-store";
import type { Progress, ReadingAsked, Serves, Stalled } from "../contract.ts";
import type { WorkFor } from "./rows.ts";
import { type AcquisitionState, runIn } from "./state.ts";
import { WORK } from "./tables.ts";
import { at, CLAIM_MS, DAY, json, jsonOrNull, numberOrNull, retryAfter, WAITED_LONG_MS, written } from "./values.ts";

/** What a member asked to have read again: as they asked it, with the pictures each by its key; or pages transcribed. */
export type AskedFor =
  | { readonly what: "whole" }
  | { readonly what: "pages"; readonly pages: readonly number[] }
  | {
      readonly what: "pictures";
      readonly pictures: readonly string[];
      readonly done: number;
      readonly engine: { readonly name: string; readonly version: string } | null;
    }
  | {
      readonly what: "transcription";
      readonly pages: readonly number[];
      readonly project: Id<string> | null;
      readonly account: string;
    };

/** A piece of work taken up for one run. */
export interface Claimed {
  readonly document: Id<string>;
  readonly kind: WorkFor;
  readonly mark: string;
  readonly since: number;
  readonly began: number;
  readonly tries: number;
  /** The run before it was ended by the platform. */
  readonly cut: boolean;
  readonly gaveUp: readonly string[];
  readonly reading: string | null;
  readonly what: AskedFor | null;
  readonly asked: ReadingAsked | null;
}

/** The order a consumer takes what is due in: what has waited longer than a day, then what serves an objective's open
 *  gap, then an aspiration in force, then what has waited longest. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
export function inOrder<T extends { readonly document: Id<string>; readonly since: number }>(
  state: AcquisitionState,
  due: readonly T[],
): readonly T[] {
  const { order } = state.slots;
  const now = state.now();
  const rank = (one: T): number => {
    if (now - one.since > WAITED_LONG_MS) return 0;
    const serves: Serves = order?.(one.document) ?? null;
    return serves === "objective_gap" ? 1 : serves === "aspiration" ? 2 : 3;
  };
  return due
    .map((one) => ({ one, rank: rank(one) }))
    .sort((a, b) => a.rank - b.rank || a.one.since - b.one.since)
    .map(({ one }) => one);
}

/** The most of what is due that is weighed at once: the longest waiting. */
const WEIGHED = 200;

/** Claims the next piece of work due of a kind, but for documents this run has turned to already. A claim found
 *  standing past its end was held by a run the platform ended, which counts as a try. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:amzw46 — A claim carries its time and expires by itself
export function claimNext(state: AcquisitionState, kind: WorkFor, turned: ReadonlySet<string>): Claimed | null {
  const now = state.now();
  const due = state
    .rows(sql`SELECT * FROM ${WORK} WHERE kind = ${kind} AND due <= ${now} ORDER BY since LIMIT ${WEIGHED}`)
    .map((row) => ({ document: String(row.document) as Id<string>, since: Number(row.since), row }))
    .filter(({ document }) => !turned.has(document));
  const next = inOrder(state, due)[0];
  if (next === undefined) return null;
  const { row, document } = next;
  const mark = state.drawn("claim");
  const cut = row.claim !== null;
  const tries = Number(row.tries) + (cut ? 1 : 0);
  const began = numberOrNull(row.began) ?? now;
  state.write(null, (tx) =>
    runIn(
      tx,
      sql`UPDATE ${WORK} SET due = ${now + CLAIM_MS}, claim = ${mark}, tries = ${tries}, began = ${began} WHERE document = ${document} AND kind = ${kind}`,
    ),
  );
  return {
    document,
    kind,
    mark,
    since: next.since,
    began,
    tries,
    cut,
    gaveUp: json<readonly string[]>(row.gave_up),
    reading: row.reading === null ? null : String(row.reading),
    what: jsonOrNull<AskedFor>(row.what),
    asked: askedIn(row),
  };
}

const askedIn = (row: Row): ReadingAsked | null =>
  row.asked_by === null
    ? null
    : ({ by: row.asked_by, at: row.asked_at, reason: row.asked_reason } as unknown as ReadingAsked);

/** Whether a claim still stands, so that a run whose work was taken up by another writes nothing. */
export const stillClaimed = (state: AcquisitionState, { document, kind, mark }: Claimed): boolean =>
  state.row(sql`SELECT 1 AS held FROM ${WORK} WHERE document = ${document} AND kind = ${kind} AND claim = ${mark}`) !==
  null;

/** Lets a claim go, the work due again at once, or never while its document is out of use. What a member asked for has
 *  then had its turn. */
export const letGo = (state: AcquisitionState, work: Claimed, due: number | null): void =>
  void state.write(null, (tx) => {
    const { document, kind, mark } = work;
    if (due !== null && kind === "asked" && stillClaimed(state, work)) runIn(tx, hadItsTurn(state, document));
    runIn(
      tx,
      sql`UPDATE ${WORK} SET due = ${due}, claim = NULL WHERE document = ${document} AND kind = ${kind} AND claim = ${mark}`,
    );
  });

/** Puts what a member asked for behind all else that members ask for, once a page or a picture of it was read: it waits
 *  from now, so that a long request holds up no other. */
export const hadItsTurn = (state: AcquisitionState, document: string): Statement =>
  sql`UPDATE ${WORK} SET since = MAX(${state.now()}, (SELECT MAX(since) + 1 FROM ${WORK} WHERE kind = 'asked')) WHERE document = ${document} AND kind = 'asked'`;

/** Puts work off after a failure that may pass, saying which step failed and when it is tried next. */
export function putOff(state: AcquisitionState, { document, kind, mark }: Claimed, tries: number, code: string): void {
  const next = state.now() + retryAfter(tries);
  const stalled = written({ code, next: at(next) });
  state.write(null, (tx) =>
    runIn(
      tx,
      sql`UPDATE ${WORK} SET due = ${next}, claim = NULL, tries = ${tries}, stalled = ${stalled} WHERE document = ${document} AND kind = ${kind} AND claim = ${mark}`,
    ),
  );
}

/** Has work whose end was given up, and still cannot be written, tried once a day and no oftener, and says so. The claim
 *  stands, so a program that ends once more leaves it at that. */
export function putFarOff(state: AcquisitionState, { document, kind, mark }: Claimed, code: string): void {
  const next = state.now() + DAY;
  const stalled = written({ code, next: at(next) });
  state.write(null, (tx) =>
    runIn(
      tx,
      sql`UPDATE ${WORK} SET due = ${next}, stalled = ${stalled} WHERE document = ${document} AND kind = ${kind} AND claim = ${mark}`,
    ),
  );
}

/** Notes that a step came through: nothing stalls, and the next begins with no failure behind it. */
export const cameThrough = (tx: Transaction, { document, kind }: Pick<Claimed, "document" | "kind">): void =>
  void runIn(tx, sql`UPDATE ${WORK} SET tries = 0, stalled = NULL WHERE document = ${document} AND kind = ${kind}`);

/** The work is done: nothing of it is kept but what it wrote. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
export const finishWork = (tx: Transaction, { document, kind }: Pick<Claimed, "document" | "kind">): void =>
  void runIn(tx, sql`DELETE FROM ${WORK} WHERE document = ${document} AND kind = ${kind}`);

// ---- what is told of it ----

const NONE: Progress = { of: null, read: 0, total: null, about: null };

/** How far work has come, and about when it ends: as fast as it has gone, once a tenth of it is done. */
// canon:gfggbf — A reading promises no finishing time: it shows its progress, an estimate marked "about", and a notice when it finishes or stops
export function progressOf(state: AcquisitionState, work: Row): Progress {
  const known = jsonOrNull<Omit<Progress, "about">>(work.progress);
  if (known === null) return NONE;
  const began = numberOrNull(work.began);
  const { read, total } = known;
  if (began === null || total === null || total === 0 || read === 0 || read * 10 < total)
    return { ...known, about: null };
  const now = state.now();
  const left = ((now - began) * (total - read)) / read;
  return { ...known, about: at(now + left) };
}

/** Why work stands still, or `null` where nothing but its turn holds it up. */
export function stalledOf(state: AcquisitionState, work: Row): Stalled | null {
  const nothing = state.nothingReads();
  if (nothing !== null) return { code: nothing, next: null };
  return jsonOrNull<{ readonly code: Stalled["code"]; readonly next: Instant }>(work.stalled) as Stalled | null;
}
