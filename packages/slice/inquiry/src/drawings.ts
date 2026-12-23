// What projects make of questions, as each last told it: a copy fed by the projects, so that no question is read by
// opening them. Whether a hidden project draws on a question changes no answer.
import { canonicalJson, type Id, type Instant, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { Answer } from "./acting.ts";
import { FEED_MOST, INQUIRY_PAGE_MAX } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import { batches, orderAt, pageOf } from "./positions.ts";
import { questionOf } from "./question.ts";
import { InquiryState, mayLearnOf, nextPosition, runIn, sees } from "./state.ts";
import { DRAWING, DRAWING_MOVED, QUESTION } from "./tables.ts";
import { idOf, json, limitOf, plain } from "./values.ts";

type Told = Omit<C.Drawing, "draws">;

// canon:jhfs3f — The outbox is delivered at least once, and each projection is idempotent, keyed by the message's id
export function receiveDrawings(
  inquiries: C.Inquiries,
  ctx: CallContext,
  changes: readonly C.DrawingChanged[],
): Outcome<true, C.NotTheScheduler> {
  const state = InquiryState.of(inquiries);
  if (ctx.class !== "scheduler") return refuse("not_the_scheduler");
  state.write(ctx, (tx) => {
    for (const { project, question, order, drawing } of changes) {
      if (runIn(tx, sql`SELECT 1 AS held FROM ${QUESTION} WHERE question = ${question}`).length === 0) continue;
      const [had] = runIn(tx, sql`SELECT * FROM ${DRAWING} WHERE question = ${question} AND project = ${project}`);
      // One told again, or after a later one, has the number the row holds already or a lower.
      if (had !== undefined && Number(had.told) >= order) continue;
      const { draws, stands, concluded } = drawing;
      const written = canonicalJson(plain<never>({ stands, concluded }));
      const since = had !== undefined && Number(had.draws) === 1 ? String(had.since) : state.instant();
      runIn(
        tx,
        sql`INSERT INTO ${DRAWING} (question, project, told, draws, since, drawing) VALUES (${question}, ${project}, ${order}, ${draws ? 1 : 0}, ${since}, ${written}) ON CONFLICT (question, project) DO UPDATE SET told = excluded.told, since = excluded.since, draws = excluded.draws, drawing = excluded.drawing`,
      );
      if (had !== undefined && Number(had.draws) === (draws ? 1 : 0) && had.drawing === written) continue;
      const position = nextPosition(state, tx, "drawings");
      runIn(
        tx,
        sql`INSERT INTO ${DRAWING_MOVED} (position, question, at) VALUES (${position}, ${question}, ${state.instant()})`,
      );
    }
  });
  return accept(true);
}

const drawingRows = (state: InquiryState, question: string): readonly Row[] =>
  state.rows(sql`SELECT * FROM ${DRAWING} WHERE question = ${question} AND draws = 1 ORDER BY project`);

/** The projects drawing on a question that the call may learn of. */
export const drawingOn = (state: InquiryState, ctx: CallContext, question: string): readonly Id<string>[] =>
  drawingRows(state, question)
    .map((row) => idOf(row.project))
    .filter((project) => mayLearnOf(state, ctx, project));

// canon:37c2ek — A question can serve several projects, each with its own relationship to it
// canon:6c8cbn — A project is discoverable or hidden, and nothing else
export async function drawingsRun(
  state: InquiryState,
  ctx: CallContext,
  args: { readonly question: string; readonly after: string | null; readonly limit: number },
): Answer<C.InquiryPage<C.DrawingShown>, C.QuestionUnknown | C.PositionMalformed> {
  const question = questionOf(state, ctx, args.question);
  if (question === null) return refuse("question_unknown");
  const list = ["drawings", question.id];
  const after = orderAt(state, list, args.after);
  if (!after.ok) return after;
  const rows = batches(
    after.value ?? 0,
    (row: Row) => Number(row.n),
    (from) =>
      state.rows(
        sql`SELECT rowid AS n, * FROM ${DRAWING} WHERE question = ${question.id} AND draws = 1 AND rowid > ${from} ORDER BY rowid LIMIT 200`,
      ),
  );
  return accept(
    pageOf(state, list, rows, limitOf(args.limit, INQUIRY_PAGE_MAX), (row) => {
      const project = idOf(row.project);
      if (!mayLearnOf(state, ctx, project)) return null;
      // One the caller may only learn of is named, and its thinking is not told.
      return { order: Number(row.n), item: { project, drawing: sees(ctx, project) ? json<Told>(row.drawing) : null } };
    }),
  );
}

// canon:n6g1rj — A find goes once to each joined member of every project drawing on the question, in the queue and never by email
// canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
export const projectsDrawing = (inquiries: C.Inquiries, question: Id<string>) =>
  drawingRows(InquiryState.of(inquiries), question).map((row) => ({
    project: idOf(row.project),
    drawing: json<Told>(row.drawing),
    since: String(row.since) as Instant,
  }));

// canon:m3nb22 — A count is a disclosure
export function drawingsMovedAfter(inquiries: C.Inquiries, after: C.DrawingPosition | null, limit: number) {
  const rows = InquiryState.of(inquiries).rows(
    sql`SELECT * FROM ${DRAWING_MOVED} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, FEED_MOST)}`,
  );
  const changes = rows.map((row) => ({
    position: Number(row.position) as C.DrawingPosition,
    question: idOf(row.question) as C.QuestionId,
    at: String(row.at) as Instant,
  }));
  return { changes, next: changes.at(-1)?.position ?? after };
}
