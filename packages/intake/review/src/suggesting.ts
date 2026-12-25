// Suggestions that a held capture bears on a question (`state.ts`, table 2).
import { documentsBrought, type InformationId, WORDS_MAX } from "@civicsmith/intake-capture";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { addressIn, factsOf, isSeen, isSession, runIn, State } from "./state.ts";
import { ANSWERED, SUGGESTION, UNWANTED } from "./tables.ts";
import { accept, isWords, refuse } from "./values.ts";

const suggestionOf = (row: Row): C.HeldSuggestion => ({
  suggestion: String(row.suggestion) as C.SuggestionId,
  document: String(row.document) as InformationId,
  question: String(row.question) as Id<string>,
  reason: String(row.reason),
  at: String(row.at) as C.HeldSuggestion["at"],
});
const namedBy = (row: Row): readonly string[] => JSON.parse(String(row.connects)) as string[];
/** Whether a suggestion of a pair names nothing that another of that pair doesn't. */
const addsNothing = (row: Row, to: Row): boolean => {
  const named = new Set(namedBy(to));
  return namedBy(row).every((one) => named.has(one));
};
/** Whether the call may be told of a question, which `intake/capture` answers as it does of what a capture was for. */
const isQuestionSeen = (state: State, ctx: CallContext, question: string): boolean =>
  documentsBrought(state.given.captureHold, ctx, { question }, null, null, 1).ok;

type Asked = {
  readonly document: string;
  readonly question: string;
  readonly reason: string;
  readonly connects: readonly string[];
};
// canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
export async function suggestRun(state: State, ctx: CallContext, args: Asked) {
  const { document, question, reason } = args;
  return state.transact(ctx, (tx) => {
    if (!isSeen(state, ctx, document)) return refuse("document_unknown");
    if (factsOf(state, [document])[0]?.state !== "collected") return refuse("not_collected");
    if (!isQuestionSeen(state, ctx, question)) return refuse("purpose_unknown");
    const connects = [...new Set(args.connects.map((one) => one.trim()))];
    const isKept = (words: string) => isWords(words, WORDS_MAX) && addressIn(state, ctx, document, words) !== "cut";
    if (![reason, ...connects].every(isKept)) return refuse("words_malformed");
    const before = runIn(
      tx,
      sql`SELECT * FROM ${SUGGESTION} WHERE question = ${question} AND document = ${document} ORDER BY n DESC`,
    );
    const run = ctx.run?.id ?? ctx.caller;
    const own = before.find((one) => one.state === "standing" && one.run === run);
    if (own !== undefined) return accept(suggestionOf(own));
    const ended = before.filter((one) => one.state !== "standing");
    const named = new Set(ended.flatMap(namedBy));
    const [latest] = ended;
    if (latest !== undefined && connects.every((one) => named.has(one)))
      return latest.state === "taken" ? accept(suggestionOf(latest)) : refuse("suggestion_dismissed");
    const drawn = new Uint8Array(32);
    state.given.randomness.fill(drawn);
    const [made] = runIn(
      tx,
      sql`INSERT INTO ${SUGGESTION} (suggestion, document, question, reason, connects, at, state, run) VALUES (${sha256(drawn).slice(0, 32)}, ${document}, ${question}, ${reason}, ${JSON.stringify(connects)}, ${state.instant()}, 'standing', ${run}) RETURNING *`,
    );
    if (made === undefined) throw new TypeError("review: a suggestion was not kept");
    return accept(suggestionOf(made));
  });
}

export async function suggestionsRun(state: State, ctx: CallContext, args: { readonly question: string }) {
  if (!isSession(ctx)) return refuse("not_a_session");
  if (!isQuestionSeen(state, ctx, args.question)) return refuse("purpose_unknown");
  const [unwanted] = state.rows(sql`SELECT member FROM ${UNWANTED} WHERE member = ${ctx.caller}`);
  if (unwanted !== undefined) return accept([]);
  const standing = state
    .rows(sql`SELECT * FROM ${SUGGESTION} WHERE question = ${args.question} AND state = 'standing' ORDER BY n`)
    .filter((row, at, all) => !all.slice(0, at).some((one) => one.document === row.document && addsNothing(row, one)))
    .map(suggestionOf);
  // One whose document a member has released since suggests nothing that is still held.
  const facts = factsOf(
    state,
    standing.map((one) => one.document),
  );
  return accept(standing.filter((one, at) => facts[at]?.state === "collected" && isSeen(state, ctx, one.document)));
}

export async function answerRun(
  state: State,
  ctx: CallContext,
  args: { readonly suggestion: string; readonly taken: boolean },
) {
  return state.transact(ctx, (tx) => {
    if (!isSession(ctx)) return refuse("not_a_session");
    const [row] = runIn(
      tx,
      sql`SELECT * FROM ${SUGGESTION} WHERE suggestion = ${args.suggestion} AND state = 'standing'`,
    );
    if (
      row === undefined ||
      !isSeen(state, ctx, String(row.document)) ||
      !isQuestionSeen(state, ctx, String(row.question))
    )
      return refuse("suggestion_unknown");
    const how = args.taken ? "taken" : "dismissed";
    // Another run's that names nothing more was left out of the list for this one, and would come up in its place.
    const alike = runIn(
      tx,
      sql`SELECT * FROM ${SUGGESTION} WHERE question = ${row.question ?? null} AND document = ${row.document ?? null} AND state = 'standing'`,
    ).filter((one) => addsNothing(one, row));
    for (const one of alike)
      runIn(tx, sql`UPDATE ${SUGGESTION} SET state = ${how} WHERE suggestion = ${one.suggestion ?? null}`);
    runIn(
      tx,
      sql`INSERT INTO ${ANSWERED} (how, many) VALUES (${how}, 1) ON CONFLICT (how) DO UPDATE SET many = many + 1`,
    );
    return accept({ ended: true as const });
  });
}

export async function wantRun(state: State, ctx: CallContext, args: { readonly wanted: boolean }) {
  return state.transact(ctx, (tx) => {
    if (!isSession(ctx)) return refuse("not_a_session");
    if (args.wanted) runIn(tx, sql`DELETE FROM ${UNWANTED} WHERE member = ${ctx.caller}`);
    else runIn(tx, sql`INSERT INTO ${UNWANTED} (member) VALUES (${ctx.caller}) ON CONFLICT DO NOTHING`);
    return accept({ wanted: args.wanted });
  });
}

export const suggestionsAnswered: typeof C.suggestionsAnswered = (handle) => {
  const many = new Map(
    State.of(handle)
      .rows(sql`SELECT how, many FROM ${ANSWERED}`)
      .map((row) => [row.how, Number(row.many)]),
  );
  return { taken: many.get("taken") ?? 0, dismissed: many.get("dismissed") ?? 0 };
};
