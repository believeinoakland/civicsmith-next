// Removing words for good: a run's, or a find's, by a member's act. Every expunging of this package's is written with
// the words it removes, tombstones in their place, and one that went on under a litigation hold is told of by a feed.
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, OpName } from "@civicsmith/kernel-ops";
import {
  type Actor,
  askHold,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  type HoldFound,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import { questionOf } from "@civicsmith/slice-inquiry";
import { thingsSeen } from "@civicsmith/slice-project-stances";
import { type ExpungingWith, forgetRunWeb, type WebForgotten } from "@civicsmith/slice-run-web";
import type * as C from "../contract.ts";
import { ASSISTANT_LIMITS, act } from "./declare.ts";
import { move } from "./moves.ts";
import { carryOn } from "./owed.ts";
import { type ExpungeAsked, parseExpunge } from "./parsing.ts";
import { inSession, type Run, runAt, runFor } from "./runs.ts";
import { runIn, State } from "./state.ts";
import { ANSWER, CAPTURE, DRAFT, EXPUNGED, FIND, FIND_WORDS, UNWATCHED, WORDS } from "./tables.ts";
import { accept, asText, lineOf, orNothing, refuse } from "./values.ts";

/** What keeps an expunging from being made, by the code it is refused by. */
export type Kept = "ground_incomplete" | "hold_in_place" | "hold_unknown";
const WHOLE = { form: "whole" } as const;
/** What a hold is asked of for a run's rows: the project it is over; a run over none belongs to none, and only a hold
 *  on anything at all can be asked of it. */
export const holdOver = ({ project }: Pick<Run, "project">): HoldFound["over"] =>
  project === null ? WHOLE : { form: "bundle", bundle: project };

/** Expunges the rows of a key, and answers whether there were any. */
export function removes(
  tx: Transaction,
  table: TableDeclaration,
  key: Row,
  { ground, by, hold }: ExpungingWith,
): Outcome<boolean, Kept> {
  const left = expunge(tx, table, key, ground, by, hold);
  if (left.ok) return accept(true);
  const { code } = left;
  if (code === "nothing_to_expunge") return accept(false);
  if (code === "ground_incomplete" || code === "hold_in_place" || code === "hold_unknown") return refuse(code);
  throw new TypeError(`assistant: an expunging was refused (${code})`);
}

/** Keeps that something was expunged, with whether a hold stood, or could not be asked. */
export function keepExpunged(
  state: State,
  tx: Transaction,
  what: string,
  project: string | null,
  { ground, by, hold }: ExpungingWith,
  reason: string | null,
) {
  const stood = hold.stands === false ? "none" : hold.stands === null ? "unknown" : "in_place";
  runIn(
    tx,
    sql`INSERT INTO ${EXPUNGED} (what, project, by_actor, at, ground, hold, reason) VALUES (${what}, ${project}, ${by}, ${state.instant()}, ${ground.ground}, ${stood}, ${reason})`,
  );
}

/** Has the web's part of a removal done: once with an answer of the hold's, and then for each thing that this left, with
 *  what the hold says of that, each in a transaction of its own; and answers by what any of it was kept. */
export async function removesWeb(
  state: State,
  { ground, by }: Pick<ExpungingWith, "ground" | "by">,
  over: HoldFound["over"],
  forgets: (tx: Transaction, expunging: ExpungingWith) => Outcome<WebForgotten, Kept>,
): Promise<Kept | null> {
  const asked = new Set<string>();
  const ask = [over];
  let kept: Kept | null = null;
  for (let next = ask.shift(); next !== undefined; next = ask.shift()) {
    const name = next.form === "whole" ? "" : next.bundle;
    // What was asked of once and is left all the same stays by that answer.
    if (asked.has(name)) continue;
    asked.add(name);
    const went = await askHold(state.given.store, next, (hold: HoldAnswer) =>
      state.transact(by, (tx) => forgets(tx, { ground, by, hold })),
    );
    if (went.ok) ask.push(...went.value.left);
    else kept = went.code;
  }
  return kept;
}

type Judged = Outcome<
  { readonly run: Run } | { readonly find: string },
  "not_a_session" | "capability_missing" | C.NothingThere
>;
/** Who may remove what: a run its member alone; a find whoever sees its question and what was found. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
function judge(state: State, ctx: CallContext, what: ExpungeAsked["what"]): Judged {
  if (!inSession(ctx)) return refuse("not_a_session");
  if (!state.given.contribute(ctx)) return refuse("capability_missing");
  if ("run" in what) {
    const seen = runFor(state, ctx, what.run);
    return seen?.as === "member" ? accept({ run: seen.run }) : refuse("nothing_there");
  }
  return findSeen(state, ctx, what.find) === null ? refuse("nothing_there") : accept({ find: what.find });
}
/** A find's row, where the call may see the question it was made for and what was found. */
export function findSeen(state: State, ctx: CallContext, find: string): Row | null {
  const [row] = state.rows(sql`SELECT * FROM ${FIND} WHERE find = ${find}`);
  if (row === undefined || !questionOf(state.given.inquiries, ctx, asText(row.question)).ok) return null;
  return thingsSeen(state.given.stances, ctx, [asText(row.found) as Id<string>])[0] === "seen" ? row : null;
}

/** Removes all the words of a run in one transaction, and ends one that had not ended: it no longer knows what it was
 *  asked. That a look was made, that a draft was and what was proposed stay, with none of their words. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
function removesRun(state: State, tx: Transaction, run: Run, expunging: ExpungingWith, reason: string) {
  const words = removes(tx, WORDS, { n: run.n }, expunging);
  if (!words.ok) return words;
  const now = state.instant();
  runIn(tx, sql`UPDATE ${ANSWER} SET forgotten = ${now} WHERE n = ${run.n} AND taken IS NULL AND forgotten IS NULL`);
  runIn(tx, sql`UPDATE ${DRAFT} SET words = NULL WHERE n = ${run.n}`);
  runIn(tx, sql`DELETE FROM ${CAPTURE} WHERE n = ${run.n}`);
  runIn(tx, sql`DELETE FROM ${UNWATCHED} WHERE n = ${run.n}`);
  if (words.value) keepExpunged(state, tx, String(run.run), run.project, expunging, reason);
  if (run.end === null) move(state, tx, run.n, { event: "ended", end: { why: "stopped" } });
  return accept(true);
}

export const expungeFromAssistant: typeof C.expungeFromAssistant = act(
  "expunge_from_assistant",
  parseExpunge,
  { rung: "terminal", neverUndone: true },
  // canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
  true,
);
export async function expunges(
  state: State,
  ctx: CallContext,
  { what, ground: named, reason: given }: ExpungeAsked,
): Promise<
  Outcome<
    { readonly expunged: true },
    "not_a_session" | "capability_missing" | C.NothingThere | "demand_kind_unlisted" | "words_malformed" | Kept,
    OffendingItems
  >
> {
  const ground = named as ExpungeGround;
  const first = judge(state, ctx, what);
  if (!first.ok) return first;
  const reason = lineOf(given, ASSISTANT_LIMITS.words);
  if (reason === null)
    return refuse("words_malformed", {
      facts: [
        { name: "field", value: "reason" },
        ...([...given].length > ASSISTANT_LIMITS.words
          ? [
              { name: "size", value: [...given].length },
              { name: "bound", value: ASSISTANT_LIMITS.words },
            ]
          : []),
      ],
    });
  if (ground.ground === "lawful_demand" && !state.given.demandKinds(ground.demandKind))
    return refuse("demand_kind_unlisted");
  const { store } = state.given;
  const by = ctx.caller as Actor;
  if (!("run" in first.value)) {
    const { find } = first.value;
    return askHold(store, WHOLE, (hold) =>
      state.transact(ctx, (tx) => {
        const now = judge(state, ctx, what);
        if (!now.ok) return now;
        const removed = removes(tx, FIND_WORDS, { find }, { ground, by, hold });
        if (!removed.ok) return removed;
        if (removed.value) keepExpunged(state, tx, find, null, { ground, by, hold }, reason);
        return accept({ expunged: true } as const);
      }),
    );
  }
  const { n, run: id } = first.value.run;
  const over = holdOver(first.value.run);
  const removed = await askHold(store, over, (hold) =>
    state.transact(ctx, (tx): Outcome<boolean, "not_a_session" | "capability_missing" | C.NothingThere | Kept> => {
      const now = judge(state, ctx, what);
      if (!now.ok) return now;
      const run = runAt(state, n);
      return run === null ? refuse("nothing_there") : removesRun(state, tx, run, { ground, by, hold }, reason);
    }),
  );
  if (!removed.ok) return removed;
  await carryOn(state, n);
  if (id === null) return accept({ expunged: true });
  // What the run had of the web goes last, so that the act, given again after a stop, finds what is left of it.
  const kept = await removesWeb(state, { ground, by }, over, (tx, expunging) =>
    forgetRunWeb(state.given.web, tx, { run: id, answer: null }, expunging),
  );
  return kept === null ? accept({ expunged: true }) : refuse(kept);
}

export const assistantExpungedUnderHold: typeof C.assistantExpungedUnderHold = (assistant, after, limit) => {
  const state = State.of(assistant);
  const rows = state.rows(
    sql`SELECT position, project, by_actor, at, ground, hold FROM ${EXPUNGED} WHERE hold != 'none' AND position > ${after === null ? 0 : Number(after)} ORDER BY position LIMIT ${limit}`,
  );
  return {
    removed: rows.map((row) => {
      const project = orNothing(row.project, asText) as Id<string> | null;
      return {
        over: project,
        project,
        ground: asText(row.ground) as ExpungeGround["ground"],
        by: asText(row.by_actor) as Actor,
        at: asText(row.at) as Instant,
        hold: asText(row.hold) as "in_place" | "unknown",
      };
    }),
    next: rows.length === 0 ? after : asText(rows.at(-1)?.position),
  };
};

export const draftMade: typeof C.draftMade = (assistant, draft) => {
  const [row] = State.of(assistant).rows(sql`SELECT at, member, op, field, words FROM ${DRAFT} WHERE draft = ${draft}`);
  if (row === undefined) return null;
  const op = orNothing(row.op, asText) as OpName | null;
  return {
    at: asText(row.at) as Instant,
    for: asText(row.member) as Actor,
    field: op === null ? null : { op, field: asText(row.field) },
    words: orNothing(row.words, asText) as NonNullable<ReturnType<typeof C.draftMade>>["words"],
  };
};
