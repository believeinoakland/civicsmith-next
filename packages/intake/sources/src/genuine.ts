// What shows a document genuine, whoever gave it: as members state it, and as a grade and a case read it.
import type { CapturePage, DocumentUnknown, PositionMalformed, WordsMalformed } from "@civicsmith/intake-capture";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { Attribution, GenuineStated, ShownGenuine, Sources } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { pageAfter } from "./pages.ts";
import { runIn, SourcesState } from "./state.ts";
import { GENUINE } from "./tables.ts";
import { tell } from "./telling.ts";
import { said } from "./values.ts";
import { seesHeld } from "./view.ts";

/** The statements of a document, the latest first. */
const statedOf = (state: SourcesState, document: string): readonly Row[] =>
  state.rows(sql`SELECT * FROM ${GENUINE} WHERE document = ${document} ORDER BY seq DESC`);

const shownIn = (row: Row | undefined): ShownGenuine | null =>
  row === undefined || row.shown_by === null
    ? null
    : { by: String(row.shown_by) as ShownGenuine["by"], who: String(row.who), how: String(row.how) };

/** What shows a document genuine by the statement that governs, and whose it is, whoever asks. */
export function genuineNow(state: SourcesState, document: string): Attribution["genuine"] {
  const [row] = statedOf(state, document);
  const shown = shownIn(row);
  return row === undefined || shown === null ? null : { shown, by: String(row.by_member) as Actor };
}

// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
export function recordShownGenuine(
  state: SourcesState,
  ctx: CallContext,
  given: { readonly document: string; readonly shown: ShownGenuine | null; readonly reason: string },
): Outcome<GenuineStated, WordsMalformed> {
  const { document, shown, reason } = given;
  if (![reason, ...(shown === null ? [] : [shown.who, shown.how])].every(said)) return refuse("words_malformed");
  const at = state.instant();
  const wasNothing = genuineNow(state, document) === null;
  state.write(ctx.caller, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${GENUINE} (statement, document, shown_by, who, how, by_member, at, reason) VALUES (${state.drawn()}, ${document}, ${shown?.by ?? null}, ${shown?.who ?? null}, ${shown?.how ?? null}, ${ctx.caller}, ${at}, ${reason})`,
    );
    if (shown !== null || !wasNothing) tell(tx, [document], false);
  });
  return accept({ shown, by: ctx.caller, at, reason });
}

export function shownGenuineStated(
  state: SourcesState,
  ctx: CallContext,
  document: string,
  after: string | null,
  limit: number,
): Outcome<CapturePage<GenuineStated>, DocumentUnknown | PositionMalformed> {
  if (!seesHeld(state, ctx, document)) return refuse("document_unknown");
  const stated = statedOf(state, document).map((row) => ({
    key: String(row.statement),
    item: {
      shown: shownIn(row),
      by: String(row.by_member) as Actor,
      at: String(row.at) as Instant,
      reason: String(row.reason),
    },
  }));
  return pageAfter(stated, after, limit);
}

export function isShownGenuine(
  sources: Sources,
  ctx: CallContext,
  document: Id<string>,
): Outcome<boolean, DocumentUnknown> {
  const state = SourcesState.of(sources);
  return seesHeld(state, ctx, document) ? accept(genuineNow(state, document) !== null) : refuse("document_unknown");
}
