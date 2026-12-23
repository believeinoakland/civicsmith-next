// The acts on a scan hold: a member's word for its release, taking a word or a release back, and the list of those that
// stand.
import type { CapabilityMissing } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type {
  HoldRelease,
  HoldReleased,
  HoldUnknown,
  NotYourWord,
  PositionMalformed,
  SafetyPage,
  SameMember,
  ScanHold,
} from "../contract.ts";
import { rowOf, sees } from "./files.ts";
import { type Hold, holdOf, liveWord, shown } from "./hold-rows.ts";
import { changing } from "./judge.ts";
import { accept, refuse } from "./outcome.ts";
import { count, runIn, type SafetyState } from "./state.ts";
import { HOLD } from "./tables.ts";
import { json, pageOf, rowsAfter, written } from "./values.ts";

/** A hold on a file the call may see, or `null`. */
export function seenHold(state: SafetyState, ctx: CallContext, id: string): Hold | null {
  const row = state.row(sql`SELECT * FROM ${HOLD} WHERE hold = ${id}`);
  return row !== null && sees(state, ctx, String(row.document)) ? holdOf(row) : null;
}

export function standingHolds(
  state: SafetyState,
  ctx: CallContext,
  after: string | null,
  limit: number,
): Outcome<SafetyPage<ScanHold>, PositionMalformed> {
  const holds = state.rows(sql`SELECT * FROM ${HOLD} WHERE state = 'stands' ORDER BY placed, hold_no`).map(holdOf);
  const place = ({ hold }: Hold): string => hold;
  // One released since its page was read is still a place to read on from, where the caller may see it.
  const isHere = after === null || holds.some(({ hold }) => hold === after);
  const from = isHere || after === null ? null : seenHold(state, ctx, after);
  if (!isHere && from === null) return refuse("position_malformed");
  const rest =
    from === null
      ? (rowsAfter(holds, after, place) ?? [])
      : holds.filter(({ placed, no }) => placed > from.placed || (placed === from.placed && no > from.no));
  return accept(pageOf(rest, limit, (hold) => (sees(state, ctx, hold.document) ? shown(state, hold) : null), place));
}

const nowShown = (state: SafetyState, id: string): ScanHold => {
  const row = state.row(sql`SELECT * FROM ${HOLD} WHERE hold = ${id}`);
  if (row === null) throw new TypeError("file safety: a hold acted on is not held");
  return shown(state, holdOf(row));
};

/** Does work on a hold, in the transaction that judges its file anew. */
function acting(state: SafetyState, ctx: CallContext, hold: Hold, work: Parameters<SafetyState["write"]>[1]): ScanHold {
  const row = rowOf(state, hold.document, hold.file);
  state.write(ctx.caller, (tx) => (row === null ? work(tx) : changing(state, tx, ctx, row, () => work(tx))));
  return nowShown(state, hold.hold);
}

// canon:a7gg5j — A hold is released by two different members, each with a reason
export function releaseHold(
  state: SafetyState,
  ctx: CallContext,
  id: string,
  reason: string,
): Outcome<ScanHold, HoldUnknown | HoldReleased | SameMember | CapabilityMissing> {
  const hold = seenHold(state, ctx, id);
  if (hold === null) return refuse("hold_unknown");
  if (hold.state !== "stands") return refuse("hold_released");
  const first = liveWord(state, hold);
  const at = state.instant();
  if (first === null)
    return accept(
      acting(state, ctx, hold, (tx) =>
        runIn(
          tx,
          sql`UPDATE ${HOLD} SET word_by = ${ctx.caller}, word_at = ${at}, word_reason = ${reason}, words = words + 1 WHERE hold = ${id}`,
        ),
      ),
    );
  if (first.by === ctx.caller) return refuse("same_member");
  const release: HoldRelease = {
    hold: hold.hold,
    at,
    findings: hold.findings.map(({ family: _, ...finding }) => finding),
    how: "members",
    words: [first, { by: ctx.caller, at, reason }],
  };
  return accept(
    acting(state, ctx, hold, (tx) => {
      runIn(
        tx,
        sql`UPDATE ${HOLD} SET state = 'released', released = ${written(release)}, word_by = NULL, word_at = NULL, word_reason = NULL WHERE hold = ${id}`,
      );
      count(state, tx, "holds_released");
    }),
  );
}

// canon:a7gg5j — A hold is released by two different members, each with a reason
export function takeBack(
  state: SafetyState,
  ctx: CallContext,
  id: string,
  reason: string,
): Outcome<ScanHold, HoldUnknown | NotYourWord> {
  const hold = seenHold(state, ctx, id);
  if (hold === null) return refuse("hold_unknown");
  const back = { by: ctx.caller, at: state.instant(), reason };
  const { released, word } = hold;
  if (hold.state === "stands" && word?.by === ctx.caller)
    return accept(
      acting(state, ctx, hold, (tx) => {
        const [row] = runIn(tx, sql`SELECT words_taken FROM ${HOLD} WHERE hold = ${id}`);
        const taken = [...json<readonly unknown[]>(row?.words_taken), { ...back, word }];
        runIn(
          tx,
          sql`UPDATE ${HOLD} SET word_by = NULL, word_at = NULL, word_reason = NULL, words_taken = ${written(taken)} WHERE hold = ${id}`,
        );
      }),
    );
  if (released?.how !== "members" || !released.words.some(({ by }) => by === ctx.caller))
    return refuse("not_your_word");
  return accept(
    acting(state, ctx, hold, (tx) =>
      runIn(
        tx,
        sql`UPDATE ${HOLD} SET state = 'stands', since = ${state.now()}, released = NULL, taken_back = ${written([...hold.takenBack, { ...back, release: released }])} WHERE hold = ${id}`,
      ),
    ),
  );
}
