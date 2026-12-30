// Which projects draw on a question, as they last told of it. No item here applies a sight, and what one tells reaches a
// caller only through `drawnRefused`.
import type { CallContext } from "@civicsmith/kernel-ops";
import { type OwnerRebuild, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { countWork, type HeldQuestion, heldQuestion, type QuestionId } from "@civicsmith/slice-question-keeping";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { runIn, State } from "./state.ts";
import { DRAWING, KEPT, LAST, MOVED } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

export const questionBegun: typeof C.questionBegun = (inquiries, question) => {
  const state = State.of(inquiries);
  const found = heldQuestion(state.given.held, state.given.whole(), question);
  return found.ok ? found.value.at : null;
};

// ---- as the projects tell it ----

type Makes = Pick<Row, "version" | "digest" | "concluded_by" | "concluded_at" | "claim">;
const NOTHING: Makes = { version: null, digest: null, concluded_by: null, concluded_at: null, claim: null };
const makesOf = ({ draws, stands, concluded }: C.Drawing): Makes =>
  draws
    ? {
        version: stands?.version ?? null,
        digest: stands?.digest ?? null,
        concluded_by: concluded?.by ?? null,
        concluded_at: concluded?.at ?? null,
        claim: concluded?.claim ?? null,
      }
    : NOTHING;

/** Keeps one change, by the table of `state.ts`. */
// canon:jhfs3f — The outbox is delivered at least once, and each projection is idempotent, keyed by the message's id
function receive(state: State, tx: Transaction, { project, question, order, drawing }: C.DrawingChanged): void {
  const [was] = runIn(tx, sql`SELECT * FROM ${DRAWING} WHERE question = ${question} AND project = ${project}`);
  if (was !== undefined && Number(was.told) >= order) return;
  const begun = was?.begun ?? questionBegun(state as object as C.Inquiries, question as Id);
  if (begun === null) return;
  // What the project makes of it is its members' work, for which the question stays once an AI's words for it go.
  if (drawing.draws) countWork(state.given.writing, tx, question);
  const now = state.instant();
  const drew = was?.draws === 1;
  const makes = makesOf(drawing);
  const since = drew === drawing.draws ? (was?.since ?? null) : now;
  runIn(
    tx,
    sql`INSERT INTO ${DRAWING} (question, project, told, draws, since, begun, version, digest, concluded_by, concluded_at, claim) VALUES (${question}, ${project}, ${order}, ${drawing.draws ? 1 : 0}, ${since}, ${begun}, ${makes.version ?? null}, ${makes.digest ?? null}, ${makes.concluded_by ?? null}, ${makes.concluded_at ?? null}, ${makes.claim ?? null}) ON CONFLICT (question, project) DO UPDATE SET told = excluded.told, draws = excluded.draws, since = excluded.since, version = excluded.version, digest = excluded.digest, concluded_by = excluded.concluded_by, concluded_at = excluded.concluded_at, claim = excluded.claim`,
  );
  const isOtherwise = (Object.keys(NOTHING) as (keyof Makes)[]).some((name) => (was?.[name] ?? null) !== makes[name]);
  if (drew !== drawing.draws || isOtherwise) moved(tx, question, now);
}
type Id = Parameters<typeof C.questionBegun>[1];

/** Puts a question last in the feed, out of any place it had. */
function moved(tx: Transaction, question: string, now: string): void {
  const [last] = runIn(
    tx,
    sql`INSERT INTO ${LAST} (name, position) VALUES ('drawings', 1) ON CONFLICT (name) DO UPDATE SET position = position + 1 RETURNING position`,
  );
  runIn(tx, sql`DELETE FROM ${MOVED} WHERE question = ${question}`);
  runIn(tx, sql`INSERT INTO ${MOVED} (position, question, at) VALUES (${last?.position ?? null}, ${question}, ${now})`);
}

export const receiveDrawings: typeof C.receiveDrawings = (inquiries, ctx, changes) => {
  if (ctx.class !== "scheduler") return refuse("not_the_scheduler");
  const state = State.of(inquiries);
  const done = state.transact(ctx, (tx) => {
    for (const change of changes) receive(state, tx, change);
    return accept(true as const);
  });
  return accept(must(done, "what projects told"));
};

// ---- told anew in a copy put back ----

export const isUntold = (state: State): boolean =>
  state.drawingsTold && state.rows(sql`SELECT 1 FROM ${KEPT} WHERE name = 'untold'`).length > 0;

export const drawingsWillBeTold: typeof C.drawingsWillBeTold = (inquiries) => {
  State.of(inquiries).drawingsTold = true;
};

export const drawingsAllTold: typeof C.drawingsAllTold = (inquiries, ctx) => {
  if (ctx.class !== "scheduler") return refuse("not_the_scheduler");
  const done = State.of(inquiries).transact(ctx, (tx) => {
    runIn(tx, sql`DELETE FROM ${KEPT} WHERE name = 'untold'`);
    return accept(true as const);
  });
  return accept(must(done, "that all is told"));
};

/** The feed goes on by itself from the last position it gave, which leaves with a copy. Nothing is marked where no
 *  package tells drawings, since nobody would ever say that all are told. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const inquiryRebuild: typeof C.inquiryRebuild = (inquiries): OwnerRebuild => {
  const state = State.of(inquiries);
  return Object.freeze({
    owner: PACKAGE_NAME,
    tables: Object.freeze([]),
    rebuild: () => {
      const work = (tx: Transaction) => {
        if (state.drawingsTold)
          runIn(tx, sql`INSERT INTO ${KEPT} (name, value) VALUES ('untold', '1') ON CONFLICT (name) DO NOTHING`);
        return accept(true);
      };
      must(state.transact(null, work), "the rebuild");
      return null;
    },
  });
};

// ---- read ----

export const projectsDrawing: typeof C.projectsDrawing = (inquiries, question) =>
  State.of(inquiries)
    .rows(sql`SELECT * FROM ${DRAWING} WHERE question = ${question} AND draws = 1 ORDER BY project`)
    .map(
      (row) =>
        ({
          project: row.project,
          drawing: {
            stands: row.version === null ? null : { version: row.version, digest: row.digest },
            concluded:
              row.concluded_at === null ? null : { claim: row.claim, by: row.concluded_by, at: row.concluded_at },
          },
          since: row.since,
        }) as unknown as ReturnType<typeof C.projectsDrawing>[number],
    );

/** A row that is gone, as after a purge, says no place any more: whoever reads on after it begins anew. */
export const questionsDrawnOn: typeof C.questionsDrawnOn = (inquiries, project, after, limit) => {
  const found = State.of(inquiries).rows(
    sql`SELECT d.n, d.question FROM ${DRAWING} AS d LEFT JOIN ${DRAWING} AS a ON a.n = ${after} WHERE d.project = ${project} AND d.draws = 1 AND (a.n IS NULL OR (d.begun, d.n) < (a.begun, a.n)) ORDER BY d.begun DESC, d.n DESC LIMIT ${limit + 1}`,
  );
  const page = found.slice(0, limit);
  return {
    questions: page.map(({ question }) => String(question) as QuestionId),
    next: found.length > limit ? Number(page.at(-1)?.n) : null,
  };
};

export const drawingsMovedAfter: typeof C.drawingsMovedAfter = (inquiries, after, limit) => {
  const changes = State.of(inquiries)
    .rows(sql`SELECT * FROM ${MOVED} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limit}`)
    .map(
      ({ position, question, at }) =>
        ({ position, question, at }) as unknown as ReturnType<typeof C.drawingsMovedAfter>["changes"][number],
    );
  return { changes, next: changes.at(-1)?.position ?? after };
};

/** Whether a project draws on a question that everybody who sees the question may learn of, and when such a project last
 *  began or stopped to: what one of them alone may read of is told to nobody by what becomes of the question. */
// canon:m3nb22 — A count is a disclosure
export function drawnBeforeAll(state: State, { id, limitedTo }: HeldQuestion) {
  const theirs = state
    .rows(sql`SELECT project, draws, since FROM ${DRAWING} WHERE question = ${id}`)
    .map(({ project, draws, since }) => ({ project: project as Id, draws, since }))
    .filter(({ project }) => limitedTo?.includes(project) || state.given.hidden(project)?.hidden === false);
  return {
    now: theirs.some(({ draws }) => draws === 1),
    last: Math.max(0, ...theirs.map(({ since }) => (since === null ? 0 : Date.parse(String(since))))),
  };
}

/** Why a question is not to be set aside for the team, for the projects that draw on it. */
// canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
// canon:74htc9 — Starting a run over a question never depends on a project the member cannot see
export function drawnRefused(state: State, ctx: CallContext, question: QuestionId) {
  if (isUntold(state)) return refuse("drawings_untold");
  const items = projectsDrawing(state as object as C.Inquiries, question)
    .map(({ project }) => project)
    .filter((project) => state.given.fence(ctx, project) === "open");
  return items.length === 0 ? null : refuse("drawn_on", { items });
}
