// Suggestions that a held capture bears on a question (`state.ts`, table 2).
import { documentsBrought, type InformationId, WORDS_MAX } from "@civicsmith/intake-capture";
import { type Id, type Instant, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { despiteHoldWithWords, forgetsWords } from "@civicsmith/kernel-passages";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { proposalsTold, type SetAside, type Uptake, type WordsForgetter } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { PACKAGE_NAME, PRODUCED_BY, SUGGESTION_FREE_WORDS } from "./declare.ts";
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
/** A suggestion as whoever makes it is answered: with whether a member took it up already. */
const madeOf = (row: Row) => ({ ...suggestionOf(row), takenUp: row.state === "taken" });
/** That a member took one up, whose reason stays the machine's: it isn't kept what of it they were told. */
const TAKEN_UP: Uptake<JsonValue> = { uptake: "own_words", content: null };
/** Whether the project that a suggestion's run was over, if any, is one that the call sees. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
const isOfSeen = ({ sight }: CallContext, { project }: Row): boolean =>
  project === null || sight.projects === "all" || (sight.projects as readonly string[]).includes(String(project));

type Told = { readonly row: Row; readonly isWhole: boolean };
/** What tells each suggestion of one answer to a call: `null` where there is none to it, whole, or without its reason.
 *  The project that its run was over is judged here, since its reason may tell of that; and what that run had read by
 *  `proposalsTold`. One of before its run was kept rests on what isn't known. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
function toldTo(state: State, ctx: CallContext): (row: Row) => Told | null {
  const told = proposalsTold(state.given.work, ctx, SUGGESTION_FREE_WORDS);
  return (row) => {
    if (!isOfSeen(ctx, row)) return null;
    const dismissed = row.state === "dismissed" ? actOf(row.dismissed_by, row.dismissed_at) : null;
    const held = {
      proposal: { reason: String(row.reason), connects: namedBy(row) },
      aside: dismissed === null ? null : ({ ...dismissed, reason: null } satisfies SetAside),
    };
    const made = { by: String(row.run ?? ""), machine: true, at: String(row.at) as Instant };
    const one = told(made, held, row.state === "taken" ? TAKEN_UP : null);
    return one === null
      ? null
      : one === held
        ? { row, isWhole: true }
        : { row: { ...row, reason: "" }, isWhole: false };
  };
}
const namedBy = (row: Row): readonly string[] => JSON.parse(String(row.connects)) as string[];
/** Whether what is named is all named by some suggestions of the same pair. */
const isNamed = (names: readonly string[], by: readonly Row[]): boolean => {
  const named = new Set(by.flatMap(namedBy));
  return names.every((one) => named.has(one));
};
/** The suggestions of a pair that count, as they are held, the latest that ended first among those that did. */
const ofPair = (tx: Transaction, counts: (row: Row) => boolean, question: string, document: string): readonly Row[] =>
  runIn(
    tx,
    sql`SELECT * FROM ${SUGGESTION} WHERE question = ${question} AND document = ${document} ORDER BY coalesce(ended, 0) DESC, n DESC`,
  ).filter(counts);
/** How many of the acts that dismissed some suggestions of a pair leave none of what they ended dismissed. */
function actsUndone(tx: Transaction, dismissed: readonly Row[]): number {
  const acts = new Map(dismissed.map((row) => [JSON.stringify([row.dismissed_by, row.dismissed_at]), row]));
  return [...acts.values()].filter((row) => {
    const still = runIn(
      tx,
      sql`SELECT 1 AS still FROM ${SUGGESTION} WHERE question = ${row.question ?? null} AND document = ${row.document ?? null} AND dismissed_by IS ${row.dismissed_by ?? null} AND dismissed_at IS ${row.dismissed_at ?? null} AND state = 'dismissed' LIMIT 1`,
    );
    return still.length === 0;
  }).length;
}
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
    if (![...(reason === "" ? [] : [reason]), ...connects].every(isKept)) return refuse("words_malformed");
    const told = toldTo(state, ctx);
    // What a member dismissed isn't suggested again for that this run isn't told of it: it learns that alone.
    const isDismissed = (row: Row) => row.state === "dismissed" && isOfSeen(ctx, row);
    const before = ofPair(tx, (row) => told(row) !== null || isDismissed(row), question, document);
    const run = ctx.run?.id ?? ctx.caller;
    const project = ctx.run?.context.kind === "project" ? ctx.run.context.item : null;
    const own = before.find((one) => one.state === "standing" && one.run === run);
    if (own !== undefined) return accept(madeOf(told(own)?.row ?? own));
    const ended = before.filter((one) => one.state !== "standing");
    const [latest] = ended;
    if (latest !== undefined && isNamed(connects, ended))
      return latest.state === "taken" ? accept(madeOf(told(latest)?.row ?? latest)) : refuse("suggestion_dismissed");
    const drawn = new Uint8Array(32);
    state.given.randomness.fill(drawn);
    const [made] = runIn(
      tx,
      sql`INSERT INTO ${SUGGESTION} (suggestion, document, question, reason, connects, at, state, run, project) VALUES (${sha256(drawn).slice(0, 32)}, ${document}, ${question}, ${reason}, ${JSON.stringify(connects)}, ${state.instant()}, 'standing', ${run}, ${project}) RETURNING *`,
    );
    if (made === undefined) throw new TypeError("review: a suggestion was not kept");
    return accept(madeOf(made));
  });
}

export async function suggestionsRun(state: State, ctx: CallContext, args: { readonly question: string }) {
  if (!isSession(ctx)) return refuse("not_a_session");
  if (!isQuestionSeen(state, ctx, args.question)) return refuse("purpose_unknown");
  const [unwanted] = state.rows(sql`SELECT member FROM ${UNWANTED} WHERE member = ${ctx.caller}`);
  if (unwanted !== undefined) return accept([]);
  const standing = state
    .rows(sql`SELECT * FROM ${SUGGESTION} WHERE question = ${args.question} AND state = 'standing' ORDER BY n`)
    .map(toldTo(state, ctx))
    .filter((one) => one !== null)
    // One whose words the call isn't told says nothing that another could be left out for.
    .filter(
      ({ row }, at, all) =>
        !all
          .slice(0, at)
          .some((one) => one.isWhole && one.row.document === row.document && isNamed(namedBy(row), [one.row])),
    )
    .map(({ row }) => suggestionOf(row));
  // One whose document a member has released since suggests nothing that is still held.
  const facts = factsOf(
    state,
    standing.map((one) => one.document),
  );
  return accept(standing.filter((one, at) => facts[at]?.state === "collected" && isSeen(state, ctx, one.document)));
}

/** What members dismissed for some questions, one taken up since too, told as those standing are. */
// canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export async function dismissedRun(state: State, ctx: CallContext, args: { readonly questions: readonly string[] }) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const [unwanted] = state.rows(sql`SELECT member FROM ${UNWANTED} WHERE member = ${ctx.caller}`);
  if (unwanted !== undefined) return accept([]);
  const questions = [...new Set(args.questions)].filter((one) => isQuestionSeen(state, ctx, one));
  // One taken up as it stood, or dismissed before who did it was kept and taken up since, was in no such list.
  const rows = state
    .rows(
      sql`SELECT * FROM ${SUGGESTION} WHERE question IN (SELECT value FROM json_each(${JSON.stringify(questions)})) AND (state = 'dismissed' OR (state = 'taken' AND taken_at IS NOT NULL)) ORDER BY n`,
    )
    .map(toldTo(state, ctx))
    .filter((one) => one !== null);
  const ended = rows.flatMap(({ row }, at) =>
    rows
      .slice(0, at)
      .some(
        ({ row: one, isWhole }) =>
          isWhole &&
          one.document === row.document &&
          one.question === row.question &&
          one.state === row.state &&
          isNamed(namedBy(row), [one]),
      )
      ? []
      : [row],
  );
  const facts = factsOf(
    state,
    ended.map((row) => String(row.document)),
  );
  return accept(
    ended.flatMap((row, at): C.DismissedSuggestion[] => {
      if (facts[at]?.state !== "collected" || !isSeen(state, ctx, String(row.document))) return [];
      const dismissed = actOf(row.dismissed_by, row.dismissed_at);
      const taken = actOf(row.taken_by, row.taken_at);
      return [{ ...suggestionOf(row), dismissed, ...(taken === null ? {} : { taken }) }];
    }),
  );
}
const actOf = (by: Row[string] | undefined, at: Row[string] | undefined): C.DismissedSuggestion["dismissed"] =>
  by == null || at == null
    ? null
    : ({ by: String(by), at: String(at) } as unknown as NonNullable<C.DismissedSuggestion["dismissed"]>);

export async function answerRun(
  state: State,
  ctx: CallContext,
  args: { readonly suggestion: string; readonly taken: boolean },
) {
  return state.transact(ctx, (tx) => {
    if (!isSession(ctx)) return refuse("not_a_session");
    const [row] = runIn(
      tx,
      sql`SELECT * FROM ${SUGGESTION} WHERE suggestion = ${args.suggestion} AND (state = 'standing' OR (state = 'dismissed' AND ${args.taken ? 1 : 0}))`,
    );
    const told = toldTo(state, ctx);
    if (
      row === undefined ||
      told(row) === null ||
      !isSeen(state, ctx, String(row.document)) ||
      !isQuestionSeen(state, ctx, String(row.question)) ||
      // One dismissed is told, and so taken up later, only while its document is held.
      (row.state === "dismissed" && factsOf(state, [String(row.document)])[0]?.state !== "collected")
    )
      return refuse("suggestion_unknown");
    const isLater = row.state === "dismissed";
    const how = args.taken ? "taken" : "dismissed";
    // Another run's that names nothing beyond what members have answered is nothing new to them, and ends with this
    // one: before it, so that this is the latest that ended.
    const pair = ofPair(tx, (one) => told(one) !== null, String(row.question), String(row.document));
    const others = pair.filter(
      (one) =>
        (one.state === "standing" || (isLater && one.state === "dismissed")) && one.suggestion !== row.suggestion,
    );
    // Taking up one dismissed takes up with it those that name nothing beyond it, and not all that were ever dismissed.
    const answered = isLater ? [row] : [row, ...pair.filter((one) => one.state !== "standing")];
    // Its place is after every one of the pair that ended, those the call isn't told of among them.
    const [last] = runIn(
      tx,
      sql`SELECT max(ended) AS ended FROM ${SUGGESTION} WHERE question = ${row.question ?? null} AND document = ${row.document ?? null}`,
    );
    let ended = Number(last?.ended ?? 0);
    const at = state.instant();
    const ending = [...others.filter((other) => isNamed(namedBy(other), answered)), row];
    for (const one of ending) {
      ended += 1;
      runIn(
        tx,
        args.taken
          ? one.state === "dismissed"
            ? sql`UPDATE ${SUGGESTION} SET state = 'taken', ended = ${ended}, taken_by = ${ctx.caller}, taken_at = ${at} WHERE suggestion = ${one.suggestion ?? null}`
            : sql`UPDATE ${SUGGESTION} SET state = 'taken', ended = ${ended} WHERE suggestion = ${one.suggestion ?? null}`
          : sql`UPDATE ${SUGGESTION} SET state = 'dismissed', ended = ${ended}, dismissed_by = ${ctx.caller}, dismissed_at = ${at} WHERE suggestion = ${one.suggestion ?? null}`,
      );
    }
    runIn(
      tx,
      sql`INSERT INTO ${ANSWERED} (how, many) VALUES (${how}, 1) ON CONFLICT (how) DO UPDATE SET many = many + 1`,
    );
    // Each act that dismissed was counted once, and is counted no more once all that it ended is taken up.
    const back = actsUndone(
      tx,
      ending.filter((one) => one.state === "dismissed"),
    );
    runIn(tx, sql`UPDATE ${ANSWERED} SET many = max(many - ${back}, 0) WHERE how = 'dismissed'`);
    return accept({ ended: true as const });
  });
}

/** Removes why a run suggested something, and what it named, once something it had read is expunged; the suggestion
 *  stands, and what members did with it. With nothing named, one that names it anew may be made. */
// canon:2fvj3r — Expunging
export const forgetSuggestedWords = (state: State): WordsForgetter =>
  forgetsWords({
    store: state.given.store,
    producedBy: PRODUCED_BY,
    forget: (tx, { by, from }, rows) => {
      for (const row of runIn(
        tx,
        sql`SELECT * FROM ${SUGGESTION} WHERE run = ${by} AND at >= ${from} AND (reason <> '' OR connects <> '[]')`,
      ))
        rows.put(SUGGESTION, { suggestion: String(row.suggestion) }, row, { reason: "", connects: "[]" });
    },
  });
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const suggestedWordsExpungedUnderHold: typeof C.suggestedWordsExpungedUnderHold = (handle, after, limit) =>
  despiteHoldWithWords(State.of(handle).given.store, PACKAGE_NAME, [], [SUGGESTION], after, limit);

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
