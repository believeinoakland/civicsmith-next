// The laws a member lists as governing an action.

import { type LawLevel, lawLevels } from "@civicsmith/found-jurisdictions";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { type NormId, normOf } from "@civicsmith/substrate-norms";
import type {
  ActionActId,
  LawAsked,
  LawCited,
  LawKey,
  LawShown,
  LevelUnknown,
  TextMalformed,
  TooMany,
} from "../contract.ts";
import type { Action, Ref } from "./action.ts";
import { drawn } from "./ids.ts";
import { ACTION_MAX, ACTION_TEXT_MAX } from "./limits.ts";
import { accept, type Judged, refuse, refuseOf } from "./outcome.ts";
import { stageInLaw } from "./profile.ts";
import type { Eyes, Sight } from "./sight.ts";
import { type ActionState, runIn } from "./state.ts";
import { CLOCK, LAW } from "./tables.ts";
import { textOrNull } from "./values.ts";
import { judged, keepText, type Text, wordsAt } from "./words.ts";

const refOf = (row: Row): Ref => [String(row.act) as ActionActId, String(row.part)];
export const lawRows = (state: ActionState, action: string): readonly Row[] =>
  state.rows(sql`SELECT * FROM ${LAW} WHERE action = ${action} ORDER BY n`);

function shown(sight: Sight, row: Row): LawShown {
  const { eyes } = sight;
  const norm = textOrNull<NormId>(row.norm);
  const { state, ctx } = eyes;
  return {
    law: String(row.law) as LawKey,
    level: String(row.level) as LawLevel,
    citation: sight.text(refOf(row)),
    norm: norm === null ? null : sight.seen(norm, norm, normOf(state.given.norms, ctx, norm).ok),
  };
}
export const lawsShown = (sight: Sight, action: string): readonly LawShown[] =>
  lawRows(sight.eyes.state, action).map((row) => shown(sight, row));
export function lawShown(sight: Sight, law: LawKey): LawShown | null {
  const row = sight.eyes.state.row(sql`SELECT * FROM ${LAW} WHERE law = ${law}`);
  return row === null ? null : shown(sight, row);
}
/** Whether a law the action goes under has a stage of a records request. */
export const hasStage = (state: ActionState, action: string, stage: string): boolean | "undetermined" =>
  stageInLaw(
    state,
    lawRows(state, action).map((row) => ({ level: String(row.level), citation: wordsAt(state, refOf(row)).words })),
    stage,
  );

type LawJudged = { readonly level: string; readonly citation: Text; readonly norm: NormId | null };
export function lawsJudged(
  { state, ctx }: Eyes,
  asked: readonly LawAsked[],
): Judged<readonly LawJudged[], LevelUnknown | "norm_unknown" | TextMalformed | TooMany> {
  if (asked.length > ACTION_MAX.laws) return refuseOf("too_many", ["laws"]);
  const laws: LawJudged[] = [];
  for (const { level, citation, norm } of asked) {
    if (!(lawLevels as readonly string[]).includes(level)) return refuse("level_unknown");
    const read = judged(citation, ACTION_TEXT_MAX.name, true);
    if (!read.ok) return read;
    if (norm !== null && !normOf(state.given.norms, ctx, norm as NormId).ok) return refuseOf("norm_unknown", [norm]);
    if (laws.some((one) => one.level === level && one.citation.words === read.value.words))
      return refuseOf("too_many", ["laws"]);
    laws.push({ level, citation: read.value, norm: norm as NormId | null });
  }
  return accept(laws);
}

/** Puts a list of laws in the place of the one that stood: one that says the same keeps its key and its words, and one
 *  a date cites can't go. Answers whether anything changed. */
// canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
export function writeLaws(
  { state }: Eyes,
  tx: Transaction,
  action: Action,
  act: ActionActId,
  laws: readonly LawJudged[],
): Judged<boolean, LawCited> {
  const held = lawRows(state, action.id).map((row) => ({ row, words: wordsAt(state, refOf(row)).words }));
  const same = (law: LawJudged) =>
    held.find(({ row, words }) => row.level === law.level && words === law.citation.words)?.row ?? null;
  const kept = new Set(laws.flatMap((law) => textOrNull(same(law)?.law) ?? []));
  const going = held.filter(({ row }) => !kept.has(String(row.law)));
  for (const { row } of going) {
    const cited = state.row(sql`SELECT clock FROM ${CLOCK} WHERE law = ${String(row.law)} ORDER BY n LIMIT 1`);
    if (cited !== null) return refuseOf("law_cited", [String(cited.clock)]);
  }
  for (const { row } of going) runIn(tx, sql`DELETE FROM ${LAW} WHERE law = ${String(row.law)}`);
  let changed = going.length > 0;
  laws.forEach((law, place) => {
    const row = same(law);
    if (row !== null) {
      if (row.norm === law.norm) return;
      runIn(tx, sql`UPDATE ${LAW} SET norm = ${law.norm} WHERE law = ${String(row.law)}`);
      changed = true;
      return;
    }
    changed = true;
    const [, part] = keepText(tx, action.id, act, `law${place}`, law.citation);
    const key = drawn<LawKey>(state.given.randomness, "law");
    runIn(
      tx,
      sql`INSERT INTO ${LAW} (law, action, level, act, part, norm) VALUES (${key}, ${action.id}, ${law.level}, ${act}, ${part}, ${law.norm})`,
    );
  });
  return accept(changed);
}
