// The two consumers: one follows what moved to the findings it reaches, the other removes what a purge or an expunged
// document left here. Each piece is done before it is marked done, so that one stopped at any instant does the same
// again to the same end.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql, type TableDeclaration, type Transaction } from "@civicsmith/kernel-store";
import type { LegTarget } from "@civicsmith/slice-basis";
import type { Side } from "@civicsmith/slice-contradiction";
import { type DrawingPosition, drawingsMovedAfter } from "@civicsmith/slice-inquiry";
import { editionsOfFinding, movesAfter } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { basesOf } from "./bearings.ts";
import { closedOn, isClosed } from "./causes.ts";
import { forgetOne, goneAfter, goneDue, hearGone } from "./expunge.ts";
import { isFinding, QUESTIONS_FEED, questionsAfter, resting, standingOn, wait } from "./findings.ts";
import {
  conflictsAfter,
  docketAfter,
  FEED,
  importsAfter,
  keepConflict,
  keepContest,
  keepImported,
  keepLetters,
} from "./heard.ts";
import { DAY_MS } from "./limits.ts";
import { must } from "./outcome.ts";
import { idsOf } from "./reevaluating.ts";
import { workServes } from "./serving.ts";
import { Eyes } from "./sight.ts";
import { runIn, setReached, tell, type UnderstandingState } from "./state.ts";
import {
  ASKED,
  ASPIRATION,
  BEARING,
  CHANGED,
  CONCERNS,
  EMPTIED,
  HEARD,
  HYPOTHESIS,
  HYPOTHESIS_ACT,
  JUDGED,
  LOOKED,
  NAMED,
  PROPOSAL,
  PROPOSAL_DECIDED,
  PROPOSAL_WORDS,
  PURSUED,
  RESTS,
  WORDS,
} from "./tables.ts";
import { json, textOrNull } from "./values.ts";

/** After the packages whose records a finding rests on. */
const MOVES_PHASE = must(parsePhase(7), "the phase of the consumer that follows what moved");
const ORPHANS_PHASE = must(parsePhase(8), "the phase of the consumer that removes what was left");
/** The most changes read of a feed at once, and the most findings looked at in one firing. */
const READ_MOST = 100;
const LOOKS_MOST = 30;
/** Each look awaits other packages, and the store commits between two of them. */
const PIECES_MOST = 60;
const OTHER = { publication: "publication", drawings: "drawings", things: "things gone" } as const;

// ---- what moved, followed to the questions it reaches ----

/** Writes anew what a question's legs name, and what it is about. */
function takeQuestion(whole: Eyes, tx: Transaction, question: string): void {
  for (const table of [RESTS, CONCERNS]) runIn(tx, sql`DELETE FROM ${table} WHERE question = ${question}`);
  const held = whole.question(question);
  if (held === null) {
    runIn(tx, sql`DELETE FROM ${LOOKED} WHERE question = ${question}`);
    return;
  }
  for (const { legs } of basesOf(whole, question))
    for (const named of legs.flatMap(({ target }) => idsOf(target as LegTarget)))
      runIn(tx, sql`INSERT OR IGNORE INTO ${RESTS} (question, named) VALUES (${question}, ${named})`);
  for (const one of held.about)
    if ("entity" in one)
      runIn(tx, sql`INSERT OR IGNORE INTO ${CONCERNS} (question, entity) VALUES (${question}, ${one.entity})`);
}

type Feed = { readonly name: string; readonly read: (state: UnderstandingState) => Changes };
type Changes = {
  readonly next: number | string | null;
  /** Whether there is anything after the last position read. */
  readonly any: boolean;
  readonly take: (tx: Transaction) => void;
};
const wholeOf = (state: UnderstandingState): Eyes => new Eyes(state, state.given.whole());
const paged = (
  state: UnderstandingState,
  name: string,
  next: number | string | null,
  take: (tx: Transaction) => void,
): Changes => ({ next, any: next !== null && String(next) !== state.mark(name), take });

const FEEDS: readonly Feed[] = [
  {
    name: QUESTIONS_FEED,
    read: (state) => {
      const { changes, next } = questionsAfter(state, READ_MOST);
      return paged(state, QUESTIONS_FEED, next, (tx) => {
        const whole = wholeOf(state);
        for (const question of new Set(changes.map((one) => one.question))) {
          takeQuestion(whole, tx, question);
          // One hop: what rests on this question is told where it moved, and nothing that rests on that.
          // canon:byg757 — A cascade goes one hop
          wait(state, tx, [...(whole.question(question) === null ? [] : [question]), ...resting(tx, question)]);
        }
      });
    },
  },
  {
    name: OTHER.drawings,
    read: (state) => {
      const after = state.reached(OTHER.drawings) as DrawingPosition | null;
      const { changes, next } = drawingsMovedAfter(state.given.inquiries, after, READ_MOST);
      return paged(state, OTHER.drawings, next, (tx) =>
        wait(
          state,
          tx,
          changes.map((one) => one.question),
        ),
      );
    },
  },
  {
    name: OTHER.publication,
    read: (state) => {
      const after = state.mark(OTHER.publication) as Parameters<typeof movesAfter>[1];
      const { items, next } = movesAfter(state.given.publication, after, READ_MOST);
      return paged(state, OTHER.publication, next, (tx) => {
        for (const one of new Set(items.map((move) => move.case)))
          wait(state, tx, [...resting(tx, one), ...publishedIn(state, one)]);
      });
    },
  },
  {
    name: FEED.imports,
    read: (state) => {
      const { items, next } = importsAfter(state, state.reached(FEED.imports), READ_MOST);
      return paged(state, FEED.imports, next, (tx) => {
        for (const change of items) {
          keepImported(tx, change);
          wait(state, tx, resting(tx, change.edition));
        }
      });
    },
  },
  {
    name: FEED.docket,
    read: (state) => {
      const { items, next } = docketAfter(state, state.reached(FEED.docket), READ_MOST);
      return paged(state, FEED.docket, next, (tx) => {
        for (const change of items) {
          keepContest(state, tx, change);
          if (change.happened === "contests") wait(state, tx, publishedIn(state, change.case));
        }
      });
    },
  },
  {
    name: FEED.conflicts,
    read: (state) => {
      const { items, next } = conflictsAfter(state, state.reached(FEED.conflicts), READ_MOST);
      return paged(state, FEED.conflicts, next, (tx) => {
        for (const change of items) {
          keepConflict(state, tx, change);
          wait(
            state,
            tx,
            [change.a, change.b].flatMap((side) => reachedBySide(tx, side)),
          );
        }
      });
    },
  },
  {
    name: OTHER.things,
    read: (state) => {
      const { gone, next } = goneAfter(state, READ_MOST, OTHER.things);
      return paged(state, OTHER.things, next, (tx) => {
        for (const { document } of gone) wait(state, tx, resting(tx, document));
      });
    },
  },
];
/** The questions that are findings of a published case. */
function publishedIn(state: UnderstandingState, of: string): readonly string[] {
  return state
    .rows(sql`SELECT question FROM ${LOOKED}`)
    .map((row) => String(row.question))
    .filter((question) => {
      const { items } = editionsOfFinding(state.given.publication, question as Id<"INQ">, null, null, 200);
      return items.some(({ at }) => at.case === of);
    });
}
function reachedBySide(tx: Transaction, side: Side): readonly string[] {
  if ("passage" in side) return resting(tx, side.passage.document);
  if ("rule" in side) return resting(tx, side.rule.norm);
  if ("amount" in side) return [];
  const { question } = "claim" in side ? side.claim : side.conclusion;
  return [question, ...resting(tx, question)];
}

// ---- looking at a finding ----

/** Looks at one question with the whole record in sight, and keeps when each cause was first heard of. */
// canon:rmtktn — The consequences of a change are written before the record of the change
async function lookOnce(state: UnderstandingState, ctx: CallContext, question: string): Promise<void> {
  const whole = wholeOf(state);
  const held = whole.question(question);
  const isOne = held !== null && held.state !== "divided" && isFinding(whole, held);
  const began = state.now();
  // One that is no finding is told to nobody, but what was closed on it stays closed only until a letter moves.
  const isClosedOn = held !== null && held.state !== "divided" && closedOn(whole, question).size > 0;
  const read = isOne || isClosedOn ? await standingOn(whole, held.id) : null;
  const standing = isOne ? read : null;
  state.write(ctx, (tx) => {
    keepLetters(tx, read?.looked.letters ?? []);
    const found = new Map(standing?.looked.causes.map(({ cause, why }): [string, C.CauseCode] => [cause, why]));
    const causes = [...found.keys()];
    const known = new Set(
      runIn(tx, sql`SELECT cause FROM ${HEARD} WHERE question = ${question}`).map((row) => String(row.cause)),
    );
    const closed = closedOn(whole, question);
    const isNew = causes.filter((cause) => !known.has(cause));
    for (const cause of isNew)
      runIn(
        tx,
        sql`INSERT INTO ${HEARD} (question, cause, why, at) VALUES (${question}, ${cause}, ${String(found.get(cause))}, ${state.instant()})`,
      );
    runIn(
      tx,
      sql`DELETE FROM ${HEARD} WHERE question = ${question} AND cause NOT IN (SELECT value FROM json_each(${JSON.stringify(causes)}))`,
    );
    const looked = standing?.looked;
    if (looked !== undefined && isNew.some((cause) => !isClosed(looked, closed, cause)))
      tell(state, tx, { did: "finding_moved", question });
    // One that something moved under while it was looked at waits still.
    runIn(
      tx,
      sql`UPDATE ${LOOKED} SET looked = ${began}, waits = CASE WHEN waits > ${began} THEN waits ELSE NULL END WHERE question = ${question}`,
    );
  });
}
/** What waits to be looked at, in the order it is: what has waited a whole day first, then what serves a gap, then what
 *  serves an aspiration, then the rest, the longest waiting first within each. A question with legs is looked at again
 *  once a day, since the owners of a norm, an obligation or an event tell of no change. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
function waiting(state: UnderstandingState): readonly string[] {
  const rows = state.rows(
    sql`SELECT question, coalesce(waits, looked + ${DAY_MS}) AS since FROM ${LOOKED} l WHERE waits <= ${state.now()} OR (looked <= ${state.now() - DAY_MS} AND EXISTS (SELECT 1 FROM ${RESTS} r WHERE r.question = l.question)) ORDER BY since, question`,
  );
  const rank = { objective_gap: 1, aspiration: 2 } as const;
  const placed = rows.map((row) => {
    const question = String(row.question);
    if (rows.length <= LOOKS_MOST || Number(row.since) <= state.now() - DAY_MS) return { question, order: 0 };
    const serves = workServes(state as unknown as C.Understanding, question as Id<string>, null);
    return { question, order: serves === null ? 3 : rank[serves] };
  });
  return placed.sort((a, b) => a.order - b.order).map(({ question }) => question);
}

const isUnread = (state: UnderstandingState, { read }: Feed): boolean => read(state).any;
/** When there is next something to do. */
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:aqe6nw — What a consumer costs a team
function movesDue(state: UnderstandingState): Instant | null {
  if (FEEDS.some((feed) => isUnread(state, feed))) return state.instant();
  const row = state.row(
    sql`SELECT min(coalesce(waits, looked + ${DAY_MS})) AS due FROM ${LOOKED} l WHERE waits IS NOT NULL OR EXISTS (SELECT 1 FROM ${RESTS} r WHERE r.question = l.question)`,
  );
  return row?.due == null ? null : instantAt(Math.max(Number(row.due), 0), "millisecond");
}

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export const movesOf = (state: UnderstandingState): ConsumerSpec => ({
  name: "understanding-moves",
  phase: MOVES_PHASE,
  holdsItself: false,
  wake: () => movesDue(state),
  due: () => movesDue(state),
  run: async (ctx) => {
    let pieces = 0;
    for (const { name, read } of FEEDS)
      for (; pieces < PIECES_MOST; pieces++) {
        const { any, next, take } = read(state);
        if (!any || next === null) break;
        // canon:18rb1g — The marker that says a piece of work is complete is written last
        state.write(ctx, (tx) => {
          take(tx);
          setReached(tx, name, next);
        });
      }
    const due = waiting(state).slice(0, LOOKS_MOST);
    for (const question of due) await lookOnce(state, ctx, question);
    return { endedRows: pieces + due.length > 0 };
  },
});

// ---- what a purge leaves the rest of ----

/** The tables that name a project no purge of it clears, by the column that names it. */
const NAMING: readonly TableDeclaration[] = [HYPOTHESIS, PROPOSAL, PROPOSAL_DECIDED, ASKED, CHANGED];
/** The first project named here that is held no longer. */
function purged(state: UnderstandingState): string | null {
  for (const table of NAMING)
    for (const { project } of state.rows(sql`SELECT DISTINCT project FROM ${table} WHERE project IS NOT NULL`))
      if (state.given.owners(String(project) as Id<string>) === null) return String(project);
  for (const { project } of state.rows(sql`SELECT DISTINCT value AS project FROM ${JUDGED}, json_each(met)`))
    if (state.given.owners(String(project) as Id<string>) === null) return String(project);
  return null;
}
/** The first aspiration that something here is of, and that went with its project. */
const lost = (state: UnderstandingState): string | null =>
  textOrNull(
    state.row(
      sql`SELECT aspiration FROM ${PURSUED} WHERE aspiration NOT IN (SELECT aspiration FROM ${ASPIRATION}) UNION SELECT a FROM ${JUDGED} WHERE a NOT IN (SELECT aspiration FROM ${ASPIRATION}) UNION SELECT b FROM ${JUDGED} WHERE b NOT IN (SELECT aspiration FROM ${ASPIRATION}) LIMIT 1`,
    )?.aspiration,
  );
/** Removes the judgments of two aspirations that met by the order of a purged project's questions alone. */
function forgetMeeting(tx: Transaction, project: string): void {
  for (const { act, met } of runIn(
    tx,
    sql`SELECT act, met FROM ${JUDGED} WHERE ${project} IN (SELECT value FROM json_each(met))`,
  )) {
    const rest = json<readonly string[]>(met).filter((one) => one !== project);
    if (rest.length > 0) runIn(tx, sql`UPDATE ${JUDGED} SET met = ${JSON.stringify(rest)} WHERE act = ${String(act)}`);
    else for (const table of [WORDS, EMPTIED, JUDGED]) runIn(tx, sql`DELETE FROM ${table} WHERE act = ${String(act)}`);
  }
}
// canon:a19qth — Purge clears declared tables only, and names the store it clears
function tidy(state: UnderstandingState, ctx: CallContext): boolean {
  const [project, aspiration] = [purged(state), lost(state)];
  if (project === null && aspiration === null) return false;
  state.write(ctx, (tx) => {
    if (project !== null) {
      for (const { hypothesis } of runIn(tx, sql`SELECT hypothesis FROM ${HYPOTHESIS} WHERE project = ${project}`)) {
        for (const table of [WORDS, EMPTIED]) runIn(tx, sql`DELETE FROM ${table} WHERE thing = ${String(hypothesis)}`);
        for (const table of [HYPOTHESIS_ACT, BEARING])
          runIn(tx, sql`DELETE FROM ${table} WHERE hypothesis = ${String(hypothesis)}`);
        runIn(tx, sql`DELETE FROM ${NAMED} WHERE holder = ${String(hypothesis)}`);
      }
      for (const { proposal } of runIn(tx, sql`SELECT proposal FROM ${PROPOSAL} WHERE project = ${project}`)) {
        for (const table of [PROPOSAL_WORDS, PROPOSAL_DECIDED])
          runIn(tx, sql`DELETE FROM ${table} WHERE proposal = ${String(proposal)}`);
        runIn(tx, sql`DELETE FROM ${NAMED} WHERE holder = ${String(proposal)}`);
      }
      forgetMeeting(tx, project);
      for (const table of NAMING) runIn(tx, sql`DELETE FROM ${table} WHERE project = ${project}`);
    }
    if (aspiration !== null) {
      runIn(
        tx,
        sql`DELETE FROM ${WORDS} WHERE thing = ${aspiration} OR act IN (SELECT act FROM ${JUDGED} WHERE b = ${aspiration})`,
      );
      runIn(tx, sql`DELETE FROM ${EMPTIED} WHERE thing = ${aspiration}`);
      runIn(tx, sql`DELETE FROM ${PURSUED} WHERE aspiration = ${aspiration}`);
      runIn(tx, sql`DELETE FROM ${JUDGED} WHERE a = ${aspiration} OR b = ${aspiration}`);
    }
  });
  return true;
}

function orphansDue(state: UnderstandingState): Instant | null {
  const isLeft = goneAfter(state, 1).gone.length > 0 || purged(state) !== null || lost(state) !== null;
  if (isLeft) return state.instant();
  const due = goneDue(state);
  return due === null ? null : instantAt(Math.max(due, 0), "millisecond");
}
export const orphansOf = (state: UnderstandingState): ConsumerSpec => ({
  name: "understanding-orphans",
  phase: ORPHANS_PHASE,
  holdsItself: false,
  wake: () => orphansDue(state),
  due: () => orphansDue(state),
  run: async (ctx) => {
    let pieces = 0;
    for (let isMore = true; isMore && pieces < PIECES_MOST; ) {
      isMore = false;
      for (const piece of [hearGone, forgetOne, tidy]) {
        if (!(await piece(state, ctx))) continue;
        isMore = true;
        pieces += 1;
      }
    }
    return { endedRows: pieces > 0 };
  },
});
