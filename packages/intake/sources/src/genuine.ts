// What shows a document genuine, whoever gave it: as members state it, and as a grade and a case read it.
import type {
  CaptureFeedPosition,
  CapturePage,
  DocumentUnknown,
  PositionMalformed,
  WordsMalformed,
} from "@civicsmith/intake-capture";
import { documentsGone } from "@civicsmith/intake-withholding";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { Attribution, GenuineKept, GenuineStated, ShownGenuine, Sources } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { pageAfter } from "./pages.ts";
import { runIn, SourcesState, setPlace } from "./state.ts";
import { GENUINE, GENUINE_WORDS } from "./tables.ts";
import { tell } from "./telling.ts";
import { said, textOrNull } from "./values.ts";
import { seesHeld } from "./view.ts";

/** The statements of a document, the latest first. */
const statedOf = (state: SourcesState, document: string): readonly Row[] =>
  state.rows(
    sql`SELECT g.*, w.who, w.how, w.reason FROM ${GENUINE} g LEFT JOIN ${GENUINE_WORDS} w ON w.statement = g.statement WHERE g.document = ${document} ORDER BY g.seq DESC`,
  );

/** What a statement says shows the document genuine, by its kind alone where the words aren't here. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
function shownIn(row: Row | undefined): GenuineKept | null {
  if (row === undefined || row.shown_by === null) return null;
  const by = String(row.shown_by) as ShownGenuine["by"];
  const [who, how] = [textOrNull(row.who), textOrNull(row.how)];
  return who === null || how === null ? { by, who: null, how: null } : { by, who, how };
}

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
    const statement = state.drawn();
    runIn(
      tx,
      sql`INSERT INTO ${GENUINE} (statement, document, shown_by, by_member, at) VALUES (${statement}, ${document}, ${shown?.by ?? null}, ${ctx.caller}, ${at})`,
    );
    runIn(
      tx,
      sql`INSERT INTO ${GENUINE_WORDS} (statement, who, how, reason) VALUES (${statement}, ${shown?.who ?? null}, ${shown?.how ?? null}, ${reason})`,
    );
    if (shown !== null || !wasNothing) tell(tx, [document], false);
  });
  return accept({ shown, by: ctx.caller, at, reason });
}

/** Where it is kept how many statements were removed so far, which leave no tombstone. */
const FORGOTTEN = "genuine_forgotten";

/** Removes all that was said to show a document genuine, once it is gone: the words may tell what it held. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function forgetGenuine(state: SourcesState, tx: Transaction, document: string): void {
  runIn(
    tx,
    sql`DELETE FROM ${GENUINE_WORDS} WHERE statement IN (SELECT statement FROM ${GENUINE} WHERE document = ${document})`,
  );
  const gone = runIn(tx, sql`DELETE FROM ${GENUINE} WHERE document = ${document} RETURNING statement`).length;
  if (gone > 0) setPlace(tx, FORGOTTEN, (state.place(FORGOTTEN) ?? 0) + gone);
}

/** How many documents that are gone are read at a time. */
const GONE_PAGE = 200;

/** How many statements were removed with their documents, or are to be at the consumer's next run: a statement counts
 *  from the moment its document is gone, and as the run removes it the number stays. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function genuineGone(state: SourcesState): number {
  let count = state.place(FORGOTTEN) ?? 0;
  let after = state.place("gone") as CaptureFeedPosition | null;
  for (;;) {
    const { gone, next } = documentsGone(state.given.withholding, after, GONE_PAGE);
    if (gone.length === 0) return count;
    const documents = JSON.stringify(gone.map(({ document }) => document));
    const held = state.row(
      sql`SELECT count(*) AS n FROM ${GENUINE} WHERE document IN (SELECT value FROM json_each(${documents}))`,
    );
    count += Number(held?.n);
    after = next;
  }
}

/** The words of every statement of the documents that the call may see. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export const genuineWordsSeen = (state: SourcesState, ctx: CallContext): readonly Row[] =>
  state
    .rows(sql`SELECT DISTINCT document FROM ${GENUINE} ORDER BY document`)
    .filter(({ document }) => seesHeld(state, ctx, String(document)))
    .flatMap(({ document }) =>
      state.rows(
        sql`SELECT g.statement, g.document, w.who, w.how, w.reason FROM ${GENUINE} g JOIN ${GENUINE_WORDS} w ON w.statement = g.statement WHERE g.document = ${document ?? null} ORDER BY g.seq`,
      ),
    );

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
      reason: textOrNull(row.reason),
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
