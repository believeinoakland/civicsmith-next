// What was marked as pressure: a reply, or something recorded outside any action. Each mark takes the place of the one
// before, which stays.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { PressureKind } from "@civicsmith/slice-docket";
import type { ActionActId, PressureAsked, PressureShown, TextMalformed } from "../contract.ts";
import { ACTION_TEXT_MAX } from "./limits.ts";
import type { Judged } from "./outcome.ts";
import type { Sight } from "./sight.ts";
import { type ActionState, runIn } from "./state.ts";
import { MARK } from "./tables.ts";
import { textOrNull } from "./values.ts";
import { judged, keepText, type Text } from "./words.ts";

export type Mark = {
  readonly act: ActionActId;
  readonly kind: PressureKind | null;
  readonly by: Actor;
  readonly at: Instant;
};
const markRead = (row: Row): Mark => ({
  act: String(row.act) as ActionActId,
  kind: textOrNull<PressureKind>(row.kind),
  by: String(row.by_actor) as Actor,
  at: String(row.at) as Instant,
});
/** Every mark of a thing, the last first. */
export const marksOf = (state: ActionState, came: string): readonly Mark[] =>
  state.rows(sql`SELECT * FROM ${MARK} WHERE came = ${came} ORDER BY n DESC`).map(markRead);

export const asShown = (sight: Sight, { act, kind, by, at }: Mark): PressureShown | null =>
  kind === null ? null : { kind, note: sight.text([act, "pressure"]), by, at };
/** The mark that stands on a thing, `null` where none says that it is pressure. */
// canon:2ch1t7 — Pressure is evidence
export function markShown(sight: Sight, came: string): PressureShown | null {
  const [last] = marksOf(sight.eyes.state, came);
  return last === undefined ? null : asShown(sight, last);
}

export const pressureJudged = ({ note }: PressureAsked): Judged<Text, TextMalformed> =>
  judged(note, ACTION_TEXT_MAX.note);
export function keepMark(
  tx: Transaction,
  {
    came,
    bundle,
    act,
    by,
    at,
  }: {
    readonly came: string;
    readonly bundle: string | null;
    readonly act: ActionActId;
    readonly by: Actor;
    readonly at: Instant;
  },
  pressure: { readonly kind: PressureKind; readonly note: Text } | null,
): void {
  runIn(
    tx,
    sql`INSERT INTO ${MARK} (came, bundle, act, kind, by_actor, at) VALUES (${came}, ${bundle}, ${act}, ${pressure?.kind ?? null}, ${by}, ${at})`,
  );
  if (pressure !== null) keepText(tx, bundle, act, "pressure", pressure.note);
}
