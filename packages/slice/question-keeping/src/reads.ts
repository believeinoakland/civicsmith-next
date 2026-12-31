// What the packages above read of questions: one whole, what is asked across them, the feed and the history. Only what
// takes a context applies a sight.
import type { ExpungeGround, Row } from "@civicsmith/kernel-store";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { circleFrom } from "./checks.ts";
import { madeIn, raisedOf } from "./raised.ts";
import { State, shaped, stoodOf, unpacked, versionName, viewOf } from "./state.ts";
import { ACT, ACT_WORDS, ASKED_IN, CHANGE, LEG, LEG_NAMES, QUESTION, SUBJECT, VERSION, WAIT } from "./tables.ts";
import { hunchesOf } from "./targets.ts";
import { accept, orNull, parsed, refuse } from "./values.ts";
import { subjectKey } from "./write.ts";

// canon:yw3b6b — A hidden project answers as an id that names nothing
export const heldQuestion: typeof C.heldQuestion = (held, ctx, id) => {
  const state = State.of(held);
  const view = viewOf(state, ctx, id);
  return view === null ? refuse("question_unknown") : accept(shaped(state, ctx, view));
};

export const questionSeen: typeof C.questionSeen = (held, ctx, id) => viewOf(State.of(held), ctx, id) !== null;

// canon:crekvg — Clearing a hunch means the case still holds without it
export const hunchOwed: typeof C.hunchOwed = (question, target) => hunchesOf(question)(target);

// canon:hhkkv6 — The basis is a directed acyclic graph, enforced at every write
export const circleThrough: typeof C.circleThrough = (held, question, target) =>
  circleFrom(State.of(held), question, [target]);

/** A page of a list, read with one row more than was asked for, which says that there is another page. */
const paged = (rows: readonly Row[], limit: number) => {
  const page = rows.slice(0, limit);
  const last = page.at(-1);
  return { page, next: rows.length > limit && last !== undefined ? Number(last.n) : null };
};

// canon:75741y — Severing an edge discharges support, never connection
export const legsNaming: typeof C.legsNaming = (held, id, after, limit) => {
  const state = State.of(held);
  // A leg that names a thing and was graded through it too names it.
  const { page, next } = paged(
    state.rows(
      sql`SELECT l.*, min(m.through) AS only_through FROM ${LEG_NAMES} AS m JOIN ${LEG} AS l ON l.n = m.leg WHERE m.name = ${id} AND m.leg > ${after ?? 0} GROUP BY m.leg ORDER BY m.leg LIMIT ${limit + 1}`,
    ),
    limit,
  );
  const legs = page.map((row) => ({
    question: String(row.question) as C.QuestionId,
    version: row.v === null ? null : versionName(state, String(row.question), Number(row.v)),
    live: row.counts === 1,
    through: row.only_through === 1,
    leg: String(row.leg) as C.LegKey,
    target: JSON.parse(String(row.target)) as C.HeldLeg["target"],
    role: String(row.role) as C.HeldLeg["role"],
    stood: stoodOf(state, row),
  }));
  return { legs, next };
};

export const questionsFrom: typeof C.questionsFrom = (held, asked, after, limit) => {
  const states = asked.states === null ? null : JSON.stringify(asked.states);
  const about = asked.about === null ? null : subjectKey(asked.about);
  const { askedIn, norm, opened, awaitedBy } = asked;
  // Each inner list is found once, by its own index.
  const { page, next } = paged(
    State.of(held).rows(
      sql`SELECT q.n, q.question FROM ${QUESTION} AS q WHERE (${after} IS NULL OR q.n < ${after})
        AND (${states} IS NULL OR q.state IN (SELECT value FROM json_each(${states})))
        AND (${norm} IS NULL OR q.norm = ${norm})
        AND (${opened?.by ?? null} IS NULL OR (q.opened_by = ${opened?.by ?? null} AND q.opened_of = ${opened?.of ?? null}))
        AND (${about} IS NULL OR q.question IN (SELECT question FROM ${SUBJECT} WHERE subject = ${about}))
        AND (${askedIn} IS NULL OR q.question IN (SELECT question FROM ${ASKED_IN} WHERE project = ${askedIn}))
        AND (${awaitedBy} IS NULL OR q.question IN (SELECT question FROM ${WAIT} WHERE ended IS NULL AND due <= ${awaitedBy}))
        ORDER BY q.n DESC LIMIT ${limit + 1}`,
    ),
    limit,
  );
  return { questions: page.map(({ question }) => String(question) as C.QuestionId), next };
};

// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const heldChangesAfter: typeof C.heldChangesAfter = (held, after, limit) => {
  // The name is given as long as the row has it, so that whoever stands on a version learns that it was expunged.
  const changes = State.of(held)
    .rows(
      sql`SELECT c.*, v.name FROM ${CHANGE} AS c LEFT JOIN ${VERSION} AS v ON v.question = c.question AND v.v = c.v WHERE c.position > ${after ?? 0} ORDER BY c.position LIMIT ${limit}`,
    )
    .map(
      (row) =>
        ({
          position: Number(row.position),
          question: String(row.question),
          what: String(row.what),
          version: orNull(row.name),
          at: String(row.at),
        }) as C.QuestionChanged,
    );
  return { changes, next: changes.at(-1)?.position ?? after };
};

// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const actsHeld: typeof C.actsHeld = (held, question, after, limit) => {
  const state = State.of(held);
  const raised = raisedOf(state, question);
  return state
    .rows(
      sql`SELECT a.*, w.place AS has_words, w.reason, w.words FROM ${ACT} AS a LEFT JOIN ${ACT_WORDS} AS w ON w.place = a.place WHERE a.question = ${question} AND (${after} IS NULL OR a.place < ${after}) ORDER BY a.place DESC LIMIT ${limit}`,
    )
    .map((row): C.HeldActDone => {
      const did = String(row.did) as C.ActDone;
      const target = parsed<C.HeldLeg["target"]>(row.target);
      const version = row.v === null ? null : versionName(state, question, Number(row.v));
      // The line of an expunging never held the name of the version it took.
      const nameGone = row.v !== null && version === null && did !== "expunged";
      return {
        place: Number(row.place),
        did,
        by: orNull(row.by_actor) as C.HeldActDone["by"],
        at: String(row.at) as C.HeldActDone["at"],
        reason: orNull(row.reason),
        on:
          target === null
            ? null
            : {
                leg: String(row.leg) as C.LegKey,
                target,
                stood: row.stood === null ? null : unpacked(state, target, String(row.stood)),
              },
        version,
        words: orNull(row.words),
        wait: orNull(row.wait) as C.WaitId | null,
        suggestion:
          row.proposal === null
            ? null
            : ({
                proposal: String(row.proposal),
                over: orNull(row.over),
                limited: JSON.parse(String(row.limited)),
                stands: row.stands === 1,
                made: madeIn(row, raised),
              } as C.SuggestionActed),
        removed: nameGone || row.worded === 2 || (row.worded === 1 && row.has_words === null),
        ground: parsed<ExpungeGround>(row.ground),
        made: madeIn(row, raised),
      };
    });
};
