// Settling a look: everything its finding sets off is written with it, on the document and in the reading, and the look
// is marked settled last; and ending a reading once every address of it was asked and every look at them is settled.

import { recordSourceStatus, type SourceStatus } from "@civicsmith/intake-capture";
import { heldDocuments } from "@civicsmith/intake-review";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { FollowWrote } from "../contract.ts";
import { keyOf } from "./address.ts";
import { addSteps, noteSeen, type Ref } from "./body.ts";
import { isRemovalTold } from "./counting.ts";
import type { Judged } from "./judging.ts";
import { noteListed } from "./portal.ts";
import { addressesOf, plan, subjectOf } from "./schedule.ts";
import { followedRow, isPolicy, isTeams } from "./sight.ts";
import { type FollowingState, runIn } from "./state.ts";
import { LOOK, READING, STEP } from "./tables.ts";
import { bit, isSet, jsonOrNull, nextCheck, textOrNull, written, writtenOrNull } from "./values.ts";

/** Whether what is followed hands rows on to the packages that hold what they state. */
export function handsOn(row: Row): boolean {
  if (isPolicy(row)) return false;
  const subject = subjectOf(row);
  return subject.of === "body" || (subject.of === "register" && subject.about?.of === "proceeding");
}

/** Writes on the documents what a finding says of their source, answering what was written. A project's own ordinary
 *  confirmation is not: a fresh date there would tell others that someone follows it. */
// canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
// canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
// canon:m3nb22 — A count is a disclosure
function writeSource(
  state: FollowingState,
  tx: Transaction,
  ctx: CallContext,
  row: Row,
  look: Row,
  { found, before, isOlder }: Judged,
  isGone: boolean,
): FollowWrote | null {
  const statusOf = (document: string): SourceStatus["status"] | null =>
    heldDocuments(state.given.capturing, ctx, [document as Id<string>])[0]?.source?.status ?? null;
  const stand = (document: string | null, status: FollowWrote): void => {
    if (document !== null && statusOf(document) !== status)
      recordSourceStatus(state.given.capturing, tx, ctx, document as Id<string>, status);
  };
  const document = textOrNull(look.document);
  const text = isPolicy(row) ? textOrNull(row.text) : null;
  const hasMoved = found.found === "changed" && found.judged !== "routine" && !isOlder;
  if (hasMoved || isGone) {
    const status = isGone ? "removed" : "modified";
    for (const one of new Set([before, text])) if (one !== document) stand(one, status);
  }
  let wrote: FollowWrote | null = isGone ? "removed" : hasMoved ? "modified" : null;
  if (document === null || look.route === "archive") return wrote;
  if (!["first", "unchanged", "changed"].includes(found.found)) return wrote;
  const held = statusOf(document);
  const isOrdinary = found.found === "unchanged" && isTeams(state, row);
  if (isOrdinary || (held !== null && held !== "unchanged")) {
    recordSourceStatus(state.given.capturing, tx, ctx, document as Id<string>, "unchanged");
    wrote ??= "unchanged";
  }
  return wrote;
}

/** Settles a look: writes what its finding sets off, then marks it settled. One settled already, by an overlapping run,
 *  is left. */
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:18rb1g — The marker that says a piece of work is complete is written last
export function settle(state: FollowingState, tx: Transaction, ctx: CallContext, number: number, judged: Judged): void {
  const [look] = runIn(tx, sql`SELECT * FROM ${LOOK} WHERE look = ${number} AND settled = 0`);
  if (look === undefined) return;
  const [followed, reading, place] = [String(look.followed), Number(look.reading), Number(look.place)];
  const row = followedRow(state, followed);
  if (row === null) return;
  const { found, before, counted, leads, listing, isRead } = judged;
  if (found.found === "waiting") {
    runIn(
      tx,
      sql`UPDATE ${LOOK} SET word = 'waiting', found = ${written(found)}, before = ${before}, check_ms = ${nextCheck(state.now(), Number(look.at_ms))} WHERE look = ${number}`,
    );
    return;
  }
  const key = String(look.address_key);
  const isGone =
    found.found === "removed" && found.confirmed && !isRemovalTold(state, followed, key, Number(look.look));
  const wrote = writeSource(state, tx, ctx, row, look, judged, isGone);
  // A page taken out of the portal since it was asked lists nothing of it any longer.
  if (listing !== null && addressesOf(subjectOf(row)).some((one) => keyOf(one) === key))
    noteListed(tx, followed, look, listing);
  const [step] = runIn(tx, sql`SELECT * FROM ${STEP} WHERE reading = ${reading} AND place = ${place}`);
  const [open] = runIn(tx, sql`SELECT * FROM ${READING} WHERE reading = ${reading} AND cut = 0 AND settled IS NULL`);
  if (step !== undefined && open !== undefined) {
    const ref = jsonOrNull<Ref>(step.ref);
    let kept: object | null = ref;
    if (leads !== null && isRead) {
      addSteps(
        tx,
        followed,
        reading,
        leads.steps.map((one) => ({ ...one, key: keyOf(one.address) })),
      );
      if (step.what === "meetings") kept = { listed: leads.listed, settled: leads.settled };
      else if (leads.goesOn && ref !== null) kept = { ...ref, record: undefined, digest: undefined };
      else noteSeen(tx, followed, state.now(), ref);
    }
    runIn(
      tx,
      sql`UPDATE ${STEP} SET state = ${isRead ? "read" : "failed"}, ref = ${writtenOrNull(kept)} WHERE reading = ${reading} AND place = ${place} AND state = 'met'`,
    );
  }
  const hasChanged = found.found === "changed" && !judged.isOlder;
  runIn(
    tx,
    sql`UPDATE ${LOOK} SET word = ${found.found}, found = ${written(found)}, before = ${before}, wrote = ${wrote}, counted = ${writtenOrNull(counted)}, told = ${bit(hasChanged || isGone)}, settled = 1, check_ms = NULL WHERE look = ${number}`,
  );
  conclude(state, tx, followed);
}

/** Ends each reading that every address of was asked, with every look at them settled, in the order they began: one that
 *  has rows to hand on is left to the consumer that hands them on, and any other is settled. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
export function conclude(state: FollowingState, tx: Transaction, followed: string): void {
  const row = followedRow(state, followed);
  if (row === null) return;
  for (const reading of runIn(
    tx,
    sql`SELECT * FROM ${READING} WHERE followed = ${followed} AND settled IS NULL ORDER BY reading`,
  )) {
    const number = Number(reading.reading);
    const steps = runIn(tx, sql`SELECT state FROM ${STEP} WHERE reading = ${number}`).map(({ state: one }) =>
      String(one),
    );
    const isDone = steps.every((one) => one === "read" || one === "failed");
    if (!isDone) return;
    const isWhole = !isSet(reading.cut) && steps.every((one) => one === "read");
    if (handsOn(row)) {
      runIn(
        tx,
        sql`UPDATE ${READING} SET whole = ${bit(isWhole)}, hand_ms = COALESCE(hand_ms, ${state.now()}) WHERE reading = ${number}`,
      );
      return;
    }
    runIn(
      tx,
      sql`UPDATE ${READING} SET whole = ${bit(isWhole)}, settled = ${state.instant()} WHERE reading = ${number}`,
    );
  }
  plan(state, tx, followed);
}
