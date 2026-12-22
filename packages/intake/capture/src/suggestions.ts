// Suggestions that a held capture bears on a question: machine work, told only where the question is worked, and gone
// for everyone once one member answers.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type {
  Capturing,
  DocumentUnknown,
  HeldSuggestion,
  NotCollected,
  PurposeUnknown,
  SuggestionDismissed,
  SuggestionId,
  SuggestionUnknown,
} from "../contract.ts";
import { stateOf } from "./acts.ts";
import { accept, refuse } from "./outcome.ts";
import { sees, seesQuestion } from "./sight.ts";
import { CaptureState, idOf, runIn } from "./state.ts";
import { SUGGESTION, SUGGESTION_COUNT, UNSUGGESTED } from "./tables.ts";
import { json, written } from "./values.ts";

const told = (row: Row): HeldSuggestion => ({
  suggestion: String(row.suggestion) as SuggestionId,
  document: idOf<"INFO">(row.document),
  question: idOf(row.question),
  reason: String(row.reason),
  at: String(row.at) as Instant,
});

// canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
export function suggest(
  state: CaptureState,
  ctx: CallContext,
  given: {
    readonly document: string;
    readonly question: string;
    readonly reason: string;
    readonly connects: readonly string[];
  },
): Outcome<HeldSuggestion, DocumentUnknown | NotCollected | PurposeUnknown | SuggestionDismissed> {
  const { document, question, reason } = given;
  if (!sees(state, ctx, document)) return refuse("document_unknown");
  if (stateOf(state, ctx, document) !== "collected") return refuse("not_collected");
  if (!seesQuestion(state, ctx, question)) return refuse("purpose_unknown");
  const connects = [...new Set(given.connects)].sort();
  const before = state.rows(sql`SELECT * FROM ${SUGGESTION} WHERE document = ${document} AND question = ${question}`);
  const standing = before.find((row) => row.answered === null);
  if (standing !== undefined) return accept(told(standing));
  /** Whether the suggestions answered so were for everything that connects the two now. */
  const isKnown = (rows: readonly Row[]): boolean => {
    const known = new Set(rows.flatMap((row) => json<string[]>(row.connects)));
    return rows.length > 0 && connects.every((one) => known.has(one));
  };
  if (isKnown(before.filter((row) => row.answered === "dismissed"))) return refuse("suggestion_dismissed");
  // One a member took up is not put to them again.
  const taken = before.findLast((row) => row.answered === "taken");
  if (taken !== undefined && isKnown(before)) return accept(told(taken));
  const suggestion = `suggestion-${state.drawn()}`;
  state.write(ctx.caller, (tx) =>
    runIn(
      tx,
      sql`INSERT INTO ${SUGGESTION} (suggestion, document, question, reason, connects, at) VALUES (${suggestion}, ${document}, ${question}, ${reason}, ${written(connects)}, ${state.instant()})`,
    ),
  );
  return accept(told(state.row(sql`SELECT * FROM ${SUGGESTION} WHERE suggestion = ${suggestion}`) as Row));
}

export function suggestionsFor(
  state: CaptureState,
  ctx: CallContext,
  question: string,
): Outcome<readonly HeldSuggestion[], PurposeUnknown> {
  if (!seesQuestion(state, ctx, question)) return refuse("purpose_unknown");
  if (state.row(sql`SELECT member FROM ${UNSUGGESTED} WHERE member = ${ctx.caller}`) !== null) return accept([]);
  return accept(
    state
      .rows(sql`SELECT * FROM ${SUGGESTION} WHERE question = ${question} AND answered IS NULL ORDER BY at, suggestion`)
      .filter(
        (row) => sees(state, ctx, String(row.document)) && stateOf(state, ctx, String(row.document)) === "collected",
      )
      .map(told),
  );
}

export function answer(
  state: CaptureState,
  ctx: CallContext,
  suggestion: string,
  taken: boolean,
): Outcome<{ readonly ended: true }, SuggestionUnknown> {
  const row = state.row(sql`SELECT * FROM ${SUGGESTION} WHERE suggestion = ${suggestion} AND answered IS NULL`);
  if (row === null || !sees(state, ctx, String(row.document)) || !seesQuestion(state, ctx, String(row.question)))
    return refuse("suggestion_unknown");
  const answered = taken ? "taken" : "dismissed";
  state.write(ctx.caller, (tx) => {
    runIn(tx, sql`UPDATE ${SUGGESTION} SET answered = ${answered} WHERE suggestion = ${suggestion}`);
    runIn(
      tx,
      sql`INSERT INTO ${SUGGESTION_COUNT} (answered, counted) VALUES (${answered}, 1) ON CONFLICT (answered) DO UPDATE SET counted = counted + 1`,
    );
  });
  return accept({ ended: true });
}

export function want(state: CaptureState, ctx: CallContext, wanted: boolean): { readonly wanted: boolean } {
  state.write(ctx.caller, (tx) =>
    runIn(
      tx,
      wanted
        ? sql`DELETE FROM ${UNSUGGESTED} WHERE member = ${ctx.caller}`
        : sql`INSERT INTO ${UNSUGGESTED} (member) VALUES (${ctx.caller}) ON CONFLICT DO NOTHING`,
    ),
  );
  return { wanted };
}

export function suggestionsAnswered(capturing: Capturing): { readonly taken: number; readonly dismissed: number } {
  const rows = CaptureState.of(capturing).rows(sql`SELECT * FROM ${SUGGESTION_COUNT}`);
  const of = (answered: string) => Number(rows.find((row) => row.answered === answered)?.counted ?? 0);
  return { taken: of("taken"), dismissed: of("dismissed") };
}
