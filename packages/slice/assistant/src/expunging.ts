// Removing words for good: a run's, or a find's, by a member's act. Every expunging of this package's is written with
// the words it removes, tombstones in their place, and one that went on under a litigation hold is told of by a feed.
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, OpName } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import {
  type Actor,
  askHold,
  askHoldOf,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  type HoldAsking,
  type HoldFound,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import { searchedLeft } from "@civicsmith/slice-answer-check";
import { questionOf } from "@civicsmith/slice-inquiry";
import { thingsSeen } from "@civicsmith/slice-project-stances";
import type { SaidBefore } from "@civicsmith/slice-run-kinds";
import { type ExpungingWith, forgetRunWeb, type WebForgotten } from "@civicsmith/slice-run-web";
import type * as C from "../contract.ts";
import { ASSISTANT_LIMITS, act } from "./declare.ts";
import { move } from "./moves.ts";
import { carryOn } from "./owed.ts";
import { type ExpungeAsked, parseExpunge } from "./parsing.ts";
import { restsFor } from "./read.ts";
import { inSession, isShared, type Run, runAt, runFor } from "./runs.ts";
import { requestOf, runIn, State } from "./state.ts";
import { ANSWER, CAPTURE, DRAFT, EXPUNGED, FIND, FIND_WORDS, RUN, UNWATCHED, WORDS } from "./tables.ts";
import { accept, asText, lineOf, orNothing, refuse } from "./values.ts";
import { allWordsOf, askedOf, askedSince, dropWords, putWords, wordsOf } from "./words.ts";

/** What keeps an expunging from being made, by the code it is refused by. */
export type Kept = "ground_incomplete" | "hold_in_place" | "hold_unknown";
const WHOLE = { form: "whole" } as const;
/** What a hold is asked of for a run's rows: the project it is over; a run over none belongs to none, and only a hold
 *  on anything at all can be asked of it. */
export const holdOver = ({ project }: Pick<Run, "project">): HoldFound["over"] =>
  project === null ? WHOLE : { form: "bundle", bundle: project };
/** What is asked of a run's rows as its member removes what they named: the words of one over no project are theirs
 *  alone, unless it is shared. Of one over a project that they see no more the whole team is asked, so that no hold on that is told them. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
const askingOf = (
  run: Run,
  { ground, by }: Act,
  { sight: { projects } }: Pick<CallContext, "sight">,
  named: string,
): HoldAsking => ({
  over: run.project === null || projects === "all" || projects.includes(run.project) ? holdOver(run) : WHOLE,
  ground: ground.ground,
  ...(run.project === null && run.member === by && !isShared(run) ? { own: { member: by, thing: named } } : {}),
});
type Act = Pick<ExpungingWith, "ground" | "by">;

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

/** Has the web's part of a removal done: once as it is asked, and then for each thing that this left, which is no longer
 *  anybody's own, with what the hold says of that, each in a transaction of its own; and answers by what any of it was
 *  kept. Whose act it is may see one of these no more, and no hold on it is told them then. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export async function removesWeb(
  state: State,
  { ground, by }: Act,
  { own, ...asking }: HoldAsking,
  forgets: (tx: Transaction, expunging: ExpungingWith) => Outcome<WebForgotten, Kept>,
  ctx: CallContext | null = null,
): Promise<Kept | null> {
  const asked = new Set<string>();
  const ask = [asking.over];
  let kept: Kept | null = null;
  for (let next = ask.shift(); next !== undefined; next = ask.shift()) {
    const name = next.form === "whole" ? "" : next.bundle;
    // What was asked of once and is left all the same stays by that answer.
    if (asked.has(name)) continue;
    asked.add(name);
    const unseen =
      ctx !== null &&
      next !== asking.over &&
      next.form === "bundle" &&
      !heldAndVisible(state.given.record, ctx, next.bundle).ok;
    const whose = own !== undefined && next === asking.over ? { own } : {};
    const went = await askHoldOf(state.given.store, { ...asking, over: next, unseen, ...whose }, (hold: HoldAnswer) =>
      state.transact(by, (tx) => forgets(tx, { ground, by, hold })),
    );
    if (went.ok) ask.push(...went.value.left);
    else kept = went.code;
  }
  return kept;
}

type Judged = Outcome<
  { readonly run: Run } | { readonly find: string; readonly as: "told" | "aside" },
  "not_a_session" | "capability_missing" | C.NothingThere
>;
/** Who may remove what: a run its member alone; a find whoever sees its question and what was found, and is told its words
 *  (`told`); or their own reason alone, whoever set it aside with one that still stands (`aside`). To anybody else there is
 *  nothing, whether any stood or not. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
function judge(state: State, ctx: CallContext, what: ExpungeAsked["what"]): Judged {
  if (!inSession(ctx)) return refuse("not_a_session");
  if (!state.given.contribute(ctx)) return refuse("capability_missing");
  if ("run" in what) {
    const seen = runFor(state, ctx, what.run);
    return seen?.as === "member" ? accept({ run: seen.run }) : refuse("nothing_there");
  }
  const row = findSeen(state, ctx, what.find);
  if (row === null) return refuse("nothing_there");
  if (restsFor(state, ctx, what.find)?.seen === true) return accept({ find: what.find, as: "told" });
  return ownReason(state, ctx, row) === null ? refuse("nothing_there") : accept({ find: what.find, as: "aside" });
}
/** Why the caller themselves set a find aside, while that is held; `null` for anybody else. */
export function ownReason(state: State, ctx: CallContext, row: Row): string | null {
  if (row.aside_by !== ctx.caller) return null;
  const [words] = state.rows(sql`SELECT why FROM ${FIND_WORDS} WHERE find = ${asText(row.find)}`);
  return orNothing(words?.why, asText);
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
  if (words.value) keepExpunged(state, tx, String(run.run ?? run.n), run.project, expunging, reason);
  if (run.end === null) move(state, tx, run.n, { event: "ended", end: { why: "stopped" } });
  return accept(true);
}

/** Removes from what a run was asked the turns that `goes` names, with every note its AI made and all it asked of a tool
 *  since, which may tell of them; and has one at work begin its step again without them. It answers whether there were any. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function removesTurns(
  state: State,
  tx: Transaction,
  run: Run,
  goes: (turn: SaidBefore) => boolean,
  expunging: ExpungingWith,
): Outcome<boolean, Kept> {
  const answer = run.openedBy === "standing" ? 0 : 1;
  const words = wordsOf(state, run, answer, "asked");
  const asked = words?.asked ?? null;
  if (words === null || asked === null || !("before" in asked) || !asked.before.some(goes)) return accept(false);
  const removed = removes(tx, WORDS, { n: run.n, answer, kind: "asked", id: "" }, expunging);
  if (!removed.ok) return removed;
  putWords(tx, run, answer, "asked", {
    ...words,
    asked: { ...asked, before: asked.before.filter((one) => !goes(one)) },
  });
  const { work } = run;
  const toward = work?.answer ?? 1;
  // What a job searched by, and the words that it says it searched, are of the turn too. Its papers' own sentences aren't.
  const result = wordsOf(state, run, toward, "result");
  if (result?.is === "answer" && result.searched !== undefined) {
    const went = removes(tx, WORDS, { n: run.n, answer: toward, kind: "result", id: "" }, expunging);
    if (!went.ok) return went;
    // All its sentences stand, and so does how each stands to the others.
    const { searched } = searchedLeft(result.searched, result.sentences.length, () => true);
    putWords(tx, run, toward, "result", { ...result, searched });
  }
  for (const kind of ["answered", "sent_back", "exchange"] as const)
    for (const { id } of allWordsOf(state, run, toward, kind)) {
      const went = removes(tx, WORDS, { n: run.n, answer: toward, kind, id }, expunging);
      if (!went.ok) return went;
    }
  for (const { id, left } of askedSince(state, run, toward, "all")) {
    const went = removes(tx, WORDS, { n: run.n, answer: toward, kind: "used", id }, expunging);
    if (!went.ok) return went;
    putWords(tx, run, toward, "used", left, id);
  }
  if (work?.state === "working") move(state, tx, run.n, { event: "begun_again" });
  if (work?.state === "waiting" && work.wait?.for === "login") {
    // The address it waits at may be one that a turn told: the step asks for it again where it still may.
    dropWords(tx, run, toward, "address");
    move(state, tx, run.n, { event: "resumed" });
  }
  return accept(true);
}
/** Removes what a run said from every later run it was given back in, whether that goes on or its answer still waits; each
 *  by what a hold says of that one's project. It answers by what any of it was kept. */
async function removesGivenBack(
  state: State,
  ctx: CallContext,
  { ground, by }: Act,
  id: string,
  named: string,
  reason: string,
): Promise<Kept | null> {
  let kept: Kept | null = null;
  const said = ({ run }: SaidBefore) => run === id;
  for (const { n } of state.rows(sql`SELECT DISTINCT n FROM ${WORDS} WHERE kind = 'asked' ORDER BY n`)) {
    const run = runAt(state, Number(n));
    const asked = run === null ? null : (askedOf(state, run, 1)?.asked ?? null);
    if (run === null || asked === null || !("before" in asked) || !asked.before.some(said)) continue;
    const went = await askHoldOf(state.given.store, askingOf(run, { ground, by }, ctx, named), (hold) =>
      state.transact(by, (tx): Outcome<boolean, Kept> => {
        const now = runAt(state, run.n);
        const removed = now === null ? accept(false) : removesTurns(state, tx, now, said, { ground, by, hold });
        if (removed.ok && removed.value)
          keepExpunged(state, tx, String(run.run ?? run.n), run.project, { ground, by, hold }, reason);
        return removed;
      }),
    );
    if (!went.ok) kept = went.code;
    else await carryOn(state, run.n);
  }
  return kept;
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
  { what, ground: named, reason: stated }: ExpungeAsked,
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
  const reason = lineOf(stated, ASSISTANT_LIMITS.words);
  if (reason === null)
    return refuse("words_malformed", {
      facts: [
        { name: "field", value: "reason" },
        ...([...stated].length > ASSISTANT_LIMITS.words
          ? [
              { name: "size", value: [...stated].length },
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
        const isOwnAlone = "as" in now.value && now.value.as === "aside";
        const [words] = isOwnAlone ? runIn(tx, sql`SELECT * FROM ${FIND_WORDS} WHERE find = ${find}`) : [];
        const { question = null, how = null } = words ?? {};
        const removed = removes(tx, FIND_WORDS, { find }, { ground, by, hold });
        if (!removed.ok) return removed;
        // The AI's words stay where the caller isn't told them, and nothing says that any do.
        if (how !== null)
          runIn(tx, sql`INSERT INTO ${FIND_WORDS} (find, question, how) VALUES (${find}, ${question}, ${how})`);
        if (removed.value) keepExpunged(state, tx, find, null, { ground, by, hold }, reason);
        return accept({ expunged: true } as const);
      }),
    );
  }
  const { n, request, member } = first.value.run;
  const opening = () => state.starting.get(requestOf(ctx.caller, String(request)));
  const own = await removesAll(state, ctx, what, first.value.run, { ground, by }, reason);
  // Where a hold keeps the run they named, the act does nothing.
  if (!own.ok) return own;
  let left = own.value;
  // What a request asked was given to each run it had. One being opened for it now is waited for, and goes too.
  if (request !== null)
    for (let under = opening(); under !== undefined; under = opening()) await under.catch(() => undefined);
  for (const row of state.rows(
    sql`SELECT n FROM ${RUN} WHERE request = ${request} AND member = ${member} AND n != ${n} ORDER BY n`,
  )) {
    const other = runAt(state, Number(row.n));
    const went = other === null ? accept(null) : await removesAll(state, ctx, what, other, { ground, by }, reason);
    left ??= went.ok ? went.value : went.code;
  }
  return left === null ? accept({ expunged: true }) : refuse(left);
}
type NotRemoved = "not_a_session" | "capability_missing" | C.NothingThere | Kept;
/** Removes all of one run: refused, with nothing of it gone, where its own words are kept; else it answers by what any of
 *  the rest was. The caller is judged again by `what` they named. */
async function removesAll(
  state: State,
  ctx: CallContext,
  what: ExpungeAsked["what"],
  of: Run,
  { ground, by }: Act,
  reason: string,
): Promise<Outcome<NotRemoved | null, NotRemoved>> {
  const { store } = state.given;
  const { n, run: id } = of;
  const named = "run" in what ? what.run : what.find;
  const asking = askingOf(of, { ground, by }, ctx, named);
  const removed = await askHoldOf(store, asking, (hold) =>
    state.transact(ctx, (tx): Outcome<boolean, NotRemoved> => {
      const now = judge(state, ctx, what);
      if (!now.ok) return now;
      const run = runAt(state, n);
      return run === null ? refuse("nothing_there") : removesRun(state, tx, run, { ground, by, hold }, reason);
    }),
  );
  if (!removed.ok) return removed;
  await carryOn(state, n);
  if (id === null) return accept(null);
  // What of it was given back elsewhere, and what it had of the web, go last, so that the act, given again after a stop,
  // finds what is left of them.
  const given = await removesGivenBack(state, ctx, { ground, by }, id, named, reason);
  const forgets = (tx: Transaction, expunging: ExpungingWith) =>
    forgetRunWeb(state.given.web, tx, { run: id, answer: null }, expunging);
  const kept = await removesWeb(state, { ground, by }, asking, forgets, ctx);
  return accept(given ?? kept);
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
