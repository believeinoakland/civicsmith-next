// The assistant's suggestions that a held capture bears on a question.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { stateOf } from "./held.ts";
import { insert, remove, rowOf, runIn, update } from "./rows.ts";
import { ownSession, purposeRefused, seenDoc, seesProject, seesQuestion } from "./sight.ts";
import { nextNumber, type Run, type Standing, State } from "./state.ts";
import { SUGGESTION, SUGGESTION_COUNT, type SuggestionRow, UNWANTED } from "./tables.ts";
import { accept, lineOf, refuse, wordsOf } from "./values.ts";

/** What names one thing that connects a document with a question, at its longest. */
const CONNECTS_MAX = 300;

/** Whether the call may be told of a suggestion at all. Its reason is the thinking of the project whose run made it. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
const seesReason = (state: State, ctx: CallContext, { run_project }: SuggestionRow): boolean =>
  run_project === null || seesProject(state, ctx, run_project);
const told = ({ suggestion, document, question, reason, at }: SuggestionRow): C.HeldSuggestion => ({
  suggestion,
  document,
  question,
  reason,
  at,
});

// canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
// canon:1zj258 — Captures still held are listed per member and per project, each with its age, and never notified
export const suggestRun: Run<typeof C.suggestHeldCapture> = async (state, ctx, args) => {
  const seen = seenDoc(state, ctx, args.document);
  if (seen === null) return refuse("document_unknown");
  const { document } = seen;
  if (stateOf(state, document) !== "collected") return refuse("not_collected", { items: [document] });
  const unknown = purposeRefused(state, ctx, { question: args.question, project: null });
  if (unknown !== null) return refuse(unknown);
  const question = args.question as Id<string>;
  const reason = wordsOf(args.reason);
  const connects = [...new Set(args.connects.map((one) => lineOf(one, CONNECTS_MAX)))].flatMap((one) => one ?? []);
  if (reason === null || args.connects.some((one) => lineOf(one, CONNECTS_MAX) === null))
    return refuse("words_malformed");

  // A run is told nothing of what a project it doesn't see suggested, not even that it was dismissed.
  const before = state
    .rows(sql`SELECT * FROM ${SUGGESTION} WHERE document = ${document} AND question = ${question} ORDER BY n DESC`)
    .map((row) => rowOf(SUGGESTION, row))
    .filter((row) => seesReason(state, ctx, row));
  const standing = before.find((row) => row.state === "standing");
  if (standing !== undefined) return accept(told(standing));
  const known = new Set(before.flatMap((row) => row.connects));
  if (before.length > 0 && connects.every((one) => known.has(one))) {
    const taken = before.find((row) => row.state === "taken");
    return taken === undefined ? refuse("suggestion_dismissed") : accept(told(taken));
  }
  const context = ctx.run?.context;
  const made = {
    suggestion: `s-${state.word()}` as C.SuggestionId,
    document,
    question,
    reason,
    connects,
    at: state.instant(),
    run_project: context?.kind === "project" ? context.item : null,
    state: "standing",
  } as const;
  state.transact(ctx, (tx) => accept(insert(tx, SUGGESTION, { ...made, n: nextNumber(tx, "suggestion") })));
  const { connects: _connects, run_project: _project, state: _state, ...suggested } = made;
  return accept(suggested);
};

export const heldSuggestionsStanding: Standing<typeof C.heldSuggestions> = (state, ctx, question) => {
  if (!ownSession(ctx)) return [{ code: "not_a_session" }];
  return seesQuestion(state, ctx, question) ? [] : [{ code: "purpose_unknown" }];
};
// canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
export const heldSuggestionsRun: Run<typeof C.heldSuggestions> = async (state, ctx, { question }) => {
  const [refused] = heldSuggestionsStanding(state, ctx, question as Id<string>);
  if (refused !== undefined) return refuse(refused.code);
  if (state.rows(sql`SELECT 1 FROM ${UNWANTED} WHERE member = ${ctx.caller}`).length > 0) return accept([]);
  return accept(
    state
      .rows(sql`SELECT * FROM ${SUGGESTION} WHERE question = ${question} AND state = 'standing' ORDER BY n DESC`)
      .map((row) => rowOf(SUGGESTION, row))
      .filter(
        (row) =>
          seesReason(state, ctx, row) &&
          seenDoc(state, ctx, row.document) !== null &&
          stateOf(state, row.document) === "collected",
      )
      .map(told),
  );
};

// canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
export const answerSuggestionRun: Run<typeof C.answerSuggestion> = async (state, ctx, { suggestion, taken }) => {
  if (!ownSession(ctx)) return refuse("not_a_session");
  const [held] = state.rows(sql`SELECT * FROM ${SUGGESTION} WHERE suggestion = ${suggestion} AND state = 'standing'`);
  const row = held === undefined ? null : rowOf(SUGGESTION, held);
  if (
    row === null ||
    !seesReason(state, ctx, row) ||
    !seesQuestion(state, ctx, row.question) ||
    seenDoc(state, ctx, row.document) === null
  )
    return refuse("suggestion_unknown");
  const ended = taken ? "taken" : "dismissed";
  // The package writes it in its own name: who took one up or dismissed it is kept nowhere.
  state.transact(null, (tx) => {
    update(tx, SUGGESTION, { n: row.n }, { state: ended });
    runIn(
      tx,
      sql`INSERT INTO ${SUGGESTION_COUNT} (ended, count_n) VALUES (${ended}, 1)
          ON CONFLICT (ended) DO UPDATE SET count_n = count_n + 1`,
    );
    return accept(true);
  });
  return accept({ ended: true });
};

// canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
export const wantSuggestionsRun: Run<typeof C.wantSuggestions> = async (state, ctx, { wanted }) => {
  if (!ownSession(ctx)) return refuse("not_a_session");
  state.transact(ctx, (tx) => {
    remove(tx, UNWANTED, { member: ctx.caller });
    if (!wanted) insert(tx, UNWANTED, { member: ctx.caller });
    return accept(true);
  });
  return accept({ wanted });
};

// canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
export const suggestionsAnswered: typeof C.suggestionsAnswered = (capturing) => {
  const rows = State.of(capturing).rows(sql`SELECT ended, count_n FROM ${SUGGESTION_COUNT}`);
  const count = (ended: string) => Number(rows.find((row) => row.ended === ended)?.count_n ?? 0);
  return { taken: count("taken"), dismissed: count("dismissed") };
};
