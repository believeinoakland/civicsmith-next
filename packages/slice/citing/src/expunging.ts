// Removing from a question what may not be held.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
  askHoldOf,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import {
  armQuestions,
  type ExpungedPlace,
  expungeHeld,
  type HeldQuestion,
  type HeldVersion,
  holdsRunWords,
  legsLimit,
  type QuestionPosition,
  seenByAll,
  suggestionGone,
  textJudged,
} from "@civicsmith/slice-question-keeping";
import type * as C from "../contract.ts";
import type { ArgsOf } from "./declare.ts";
import { ofTheAi, putAgain, readsAllOf } from "./free-words.ts";
import { forgetSaidOf, forgetSaidOn, keepUnderHold } from "./said.ts";
import { actRefused, isEarlier, isLegHeld, onQuestion, runIn, State } from "./state.ts";
import { forgetOrigins, isToldAll, keptSince, lineOf, rowsOf, type Suggested } from "./suggested.ts";
import { PAIRED, SUGGESTED, TO_INTERPRET, UNDER_HOLD } from "./tables.ts";
import { accept, refuse } from "./values.ts";
import { versionNamed } from "./versions.ts";

/** The places named, sorted by who holds what stands there: the question itself, or this package, of an account that
 *  no member took up. */
function sorted(state: State, ctx: CallContext, before: HeldQuestion, places: readonly ExpungedPlace[]) {
  const held: ExpungedPlace[] = [];
  const suggested = new Map<string, Suggested>();
  for (const place of places) {
    const found = place.at === "version" ? versionNamed(state, ctx, before, place.version) : null;
    if (found !== null && "suggested" in found) suggested.set(found.suggested.proposal, found.suggested);
    else held.push(place);
  }
  return { held, suggested: [...suggested.values()] };
}

/** Lets go what this package keeps of legs and passages that the question holds nowhere any more. */
function forgetLegs(tx: Transaction, after: HeldQuestion): void {
  for (const row of runIn(tx, sql`SELECT n, leg FROM ${PAIRED} WHERE question = ${after.id}`))
    if (!isLegHeld(after, String(row.leg))) runIn(tx, sql`DELETE FROM ${PAIRED} WHERE n = ${Number(row.n)}`);
  const cited = [after.live, ...after.versions]
    .flatMap(({ legs }) => legs)
    .concat(after.withdrawn.map(({ leg }) => leg))
    .flatMap(({ target }) => (target.kind === "content" ? [`${target.document} ${target.address}`] : []));
  for (const row of runIn(tx, sql`SELECT n, document, address FROM ${TO_INTERPRET} WHERE question = ${after.id}`))
    if (!cited.includes(`${String(row.document)} ${String(row.address)}`))
      runIn(tx, sql`DELETE FROM ${TO_INTERPRET} WHERE n = ${Number(row.n)}`);
}

/** Asks the hold and writes by its answer. An AI's own words on a question may rest on anything in the team, so where there
 *  are any the whole of it is asked, which covers the question too; and where that doesn't let them go, what is
 *  confidential goes by the question's own hold without them. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
async function underHold<T extends Outcome<unknown, string, object>>(
  state: State,
  ctx: CallContext,
  { ground }: ExpungeGround,
  before: HeldQuestion,
  write: (tx: Transaction, hold: HoldAnswer, kept: "hold_in_place" | "hold_unknown" | null) => T,
): Promise<T> {
  const { store, held } = state.given;
  const isAnyRuns =
    holdsRunWords(held, before.id) ||
    state.rows(sql`SELECT 1 FROM ${SUGGESTED} WHERE question = ${before.id} AND machine = 1 LIMIT 1`).length > 0;
  let kept: "hold_in_place" | "hold_unknown" | null = null;
  if (isAnyRuns) {
    const asking = { over: { form: "whole" }, ground, about: [before.id] } as const;
    const all = await askHoldOf(store, asking, (hold) => {
      if (ground !== "confidential" || hold.stands === false) return state.transact(ctx, (tx) => write(tx, hold, null));
      kept = hold.stands === null ? "hold_unknown" : "hold_in_place";
      return null;
    });
    if (all !== null) return all;
  }
  return askHoldOf(store, { over: { form: "bundle", bundle: before.id }, ground }, (hold) =>
    state.transact(ctx, (tx) => write(tx, hold, kept)),
  );
}

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export async function expungeRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.expungeFromQuestion>) {
  const { question, seen, places } = args;
  const ground = args.ground as ExpungeGround;
  const judge = () => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const before = onQuestion(state, ctx, { question, seen, evenDivided: true });
    if (!before.ok) return before;
    if (ground.ground === "lawful_demand" && !state.given.demandKinds().includes(ground.demandKind))
      return refuse("demand_kind_unlisted");
    const reason = textJudged(args.reason, "reason");
    return reason.ok ? accept({ before: before.value, reason: reason.value }) : reason;
  };
  /** Removes the row of an account suggested, with what owners said of it. */
  const goes = (tx: Transaction, proposal: string, question: string, hold: HoldAnswer, stays = false) => {
    if (!stays) forgetSaidOf(tx, proposal);
    const gone = expunge(tx, SUGGESTED, { proposal, question }, ground, ctx.caller, hold);
    if (gone.ok) return accept(true);
    const { code } = gone;
    if (code === "ground_incomplete" || code === "hold_in_place" || code === "hold_unknown") return refuse(code);
    throw new TypeError(`citing: an account's expunging was refused (${code})`);
  };
  /** Removes of an account all but what is left of an AI's words in it, which a hold elsewhere keeps. */
  const goesBut = (tx: Transaction, left: Suggested, made: HeldVersion | undefined, hold: HoldAnswer) => {
    const [row] = runIn(tx, sql`SELECT * FROM ${SUGGESTED} WHERE proposal = ${left.proposal}`);
    const gone = goes(tx, left.proposal, left.question, hold, true);
    if (!gone.ok || row === undefined) return gone;
    const by = made?.by.by === "member" ? { by: made.by.member as Actor, at: made.at } : null;
    putAgain(tx, row, { ...left, taken: left.taken ?? by, isLeft: true });
    return gone;
  };
  /** An account without why the call set it aside itself, which is its own words and goes, whatever keeps the rest. */
  const withoutOwn = (one: Suggested): Suggested =>
    one.aside?.by === ctx.caller && one.aside.reason !== null ? { ...one, aside: { ...one.aside, reason: null } } : one;
  /** `kept` is why an AI's own words stay, `null` where they go too: a hold that stands elsewhere in the team. */
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  const write = (tx: Transaction, hold: HoldAnswer, kept: "hold_in_place" | "hold_unknown" | null) => {
    const judged = judge();
    if (!judged.ok) return judged;
    const { before, reason } = judged.value;
    const { held, suggested } = sorted(state, ctx, before, places);
    const isRaisedInRuns = holdsRunWords(state.given.held, before.id);
    let isAnyAis = suggested.some(({ machine }) => machine);
    for (const { proposal } of suggested) {
      // As it is held, and not as the call is told it, which may be without the AI's words that stand beside a member's.
      const [one] = rowsOf(tx, sql`SELECT * FROM ${SUGGESTED} WHERE proposal = ${proposal}`);
      if (kept !== null && one !== undefined && readsAllOf(state, ctx, one) && ofTheAi(before, one) !== null)
        return refuse(kept);
      const left = kept === null || one === undefined ? null : ofTheAi(before, withoutOwn(one));
      const made = before.versions.findLast(({ suggested }) => suggested?.proposal === proposal);
      const gone = left === null ? goes(tx, proposal, before.id, hold) : goesBut(tx, left, made, hold);
      if (!gone.ok) return gone;
    }
    // What was removed of an account that not everybody who sees the question may see, as none in an AI's words may, is told
    // in a line that only those who could see it are given; whatever else goes has a line of its own, which tells nothing
    // of the other.
    // canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
    // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
    const went = suggested.map((one) => ({ ...lineOf(state, one), stands: false }));
    // The history tells of one of which a hold keeps an AI's words as of one that is gone.
    for (const { proposal, limited } of went) suggestionGone(state.given.writing, tx, before.id, proposal, limited);
    const apart = went.filter(
      ({ over, limited, made }) =>
        made !== null || over !== null || !limited.every((limit) => seenByAll(before.limitedTo, limit)),
    );
    const isOfAll = held.length > 0 || apart.length < suggested.length || places.length === 0;
    let now = before;
    for (const suggestion of [...apart, ...(isOfAll ? [null] : [])]) {
      const asked = { places: suggestion === null ? held : [], ground, reason, hold, suggestion };
      const written = expungeHeld(state.given.writing, tx, ctx, now, asked);
      // The hold of the question itself lets it go, so what refuses is that an AI's own words are named.
      if (!written.ok) return kept !== null && written.code === "hold_unknown" ? refuse(kept) : written;
      now = written.value;
    }
    const versions = before.versions.filter(({ name }) => !now.versions.some((one) => one.name === name));
    if (versions.length > 0)
      forgetOrigins(
        tx,
        before.id,
        versions.map(({ name }) => name),
      );
    for (const { name } of versions) forgetSaidOn(tx, before.id, name);
    // What is still kept of one of which a version was made says again what the version said, or a note, and why it was set
    // aside may quote either.
    const notes = held.flatMap((place) => (place.at === "note" ? [String(place.leg)] : []));
    for (const one of keptSince(tx, before)) {
      const madeOf = (all: HeldQuestion["versions"]) =>
        all.findLast(({ suggested }) => suggested?.proposal === one.proposal);
      const made = madeOf(versions);
      // What was kept as its version went, or as all else of it did, goes with whatever goes of the question once no hold
      // keeps it.
      const isLeft = isOfAll && (one.isLeft === true || madeOf(before.versions) === undefined);
      const isNoted = one.legs.some(({ leg, note }) => note !== null && notes.includes(leg));
      if (made === undefined && !isLeft && !isNoted) continue;
      // What an AI wrote there of its own bars the act where the member is told it, so that nobody is told that words went
      // which they can still read; else it stays in silence, without what a member made theirs.
      const isTold = isToldAll(state, ctx, one);
      const left = kept === null ? null : ofTheAi(before, isTold ? one : withoutOwn(one), made === undefined);
      if (kept !== null && left !== null && (made !== undefined || isNoted) && isTold) return refuse(kept);
      suggestionGone(state.given.writing, tx, before.id, one.proposal, legsLimit(state.given.held, one.legs));
      if (left === one) {
        // All of it is what a hold keeps. It is put back as it was, so that its tombstone says whose act left it.
        const marked = one.isLeft === true ? null : goesBut(tx, one, undefined, hold);
        if (marked?.ok === false) return marked;
        continue;
      }
      const gone = left === null ? goes(tx, one.proposal, before.id, hold) : goesBut(tx, left, made, hold);
      if (!gone.ok) return gone;
      isAnyAis ||= one.machine;
    }
    forgetLegs(tx, now);
    // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
    const isOfRuns = (isOfAll && isRaisedInRuns) || isAnyAis;
    keepUnderHold(tx, state.instant(), before.id, { ground, by: ctx.caller, hold, isOfRuns });
    return accept({ question: now.id, seen: now.seen });
  };
  const first = judge();
  const wrote = first.ok ? await underHold(state, ctx, ground, first.value.before, write) : first;
  if (wrote.ok) await armQuestions(state.given.held);
  if (wrote.ok || wrote.code === "question_unknown") return wrote;
  return isEarlier(state, question) ? refuse("question_earlier") : wrote;
}

/** The most one page of the feed holds. */
const PAGE_MAX = 200;
export const questionsExpungedUnderHold: typeof C.questionsExpungedUnderHold = (citing, after, limit) => {
  const most = Number.isInteger(limit) && limit >= 1 ? Math.min(limit, PAGE_MAX) : 1;
  const expunged = State.of(citing)
    .rows(sql`SELECT * FROM ${UNDER_HOLD} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${most}`)
    .map((row) => ({
      position: Number(row.position) as QuestionPosition,
      question: String(row.question),
      ground: String(row.ground),
      by: String(row.by_actor),
      at: String(row.at),
      hold: String(row.hold),
      over: row.whole === 1 ? null : String(row.question),
    }));
  return { expunged, next: expunged.at(-1)?.position ?? after } as unknown as ReturnType<
    typeof C.questionsExpungedUnderHold
  >;
};
