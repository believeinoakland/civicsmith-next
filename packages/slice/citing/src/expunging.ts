// Removing from a question what may not be held.
import type { CallContext } from "@civicsmith/kernel-ops";
import { askHold, type ExpungeGround, expunge, type HoldAnswer, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  armQuestions,
  type ExpungedPlace,
  expungeHeld,
  type HeldQuestion,
  legsLimit,
  type QuestionPosition,
  seenByAll,
  suggestionGone,
  textJudged,
} from "@civicsmith/slice-question-keeping";
import type * as C from "../contract.ts";
import type { ArgsOf } from "./declare.ts";
import { forgetSaidOf, forgetSaidOn } from "./said.ts";
import { actRefused, isEarlier, isLegHeld, onQuestion, runIn, State } from "./state.ts";
import { forgetOrigins, keptSince, lineOf, type Suggested } from "./suggested.ts";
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
  const goes = (tx: Transaction, proposal: string, question: string, hold: HoldAnswer) => {
    forgetSaidOf(tx, proposal);
    const gone = expunge(tx, SUGGESTED, { proposal, question }, ground, ctx.caller, hold);
    if (gone.ok) return accept(true);
    const { code } = gone;
    if (code === "ground_incomplete" || code === "hold_in_place" || code === "hold_unknown") return refuse(code);
    throw new TypeError(`citing: an account's expunging was refused (${code})`);
  };
  const write = (tx: Transaction, hold: HoldAnswer) => {
    const judged = judge();
    if (!judged.ok) return judged;
    const { before, reason } = judged.value;
    const { held, suggested } = sorted(state, ctx, before, places);
    const [by, at] = [ctx.caller, state.instant()];
    for (const { proposal } of suggested) {
      const gone = goes(tx, proposal, before.id, hold);
      if (!gone.ok) return gone;
    }
    // What was removed of an account that not everybody who sees the question may see, as none in an AI's words may, is told
    // in a line that only those who could see it are given; whatever else goes has a line of its own, which tells nothing
    // of the other.
    // canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
    // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
    const went = suggested.map((one) => ({ ...lineOf(state, one), stands: false }));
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
      if (!written.ok) return written;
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
      const isOfVersion = versions.some(({ suggested }) => suggested?.proposal === one.proposal);
      if (!isOfVersion && !one.legs.some(({ leg, note }) => note !== null && notes.includes(leg))) continue;
      const kept = goes(tx, one.proposal, before.id, hold);
      if (!kept.ok) return kept;
      suggestionGone(state.given.writing, tx, before.id, one.proposal, legsLimit(state.given.held, one.legs));
    }
    forgetLegs(tx, now);
    // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
    if (hold.stands !== false)
      runIn(
        tx,
        sql`INSERT INTO ${UNDER_HOLD} (question, ground, by_actor, at, hold) VALUES (${before.id}, ${ground.ground}, ${by}, ${at}, ${hold.stands === null ? "unknown" : "in_place"})`,
      );
    return accept({ question: now.id, seen: now.seen });
  };
  const first = judge();
  const wrote = first.ok
    ? await askHold(state.given.store, { form: "bundle", bundle: first.value.before.id }, (hold) =>
        state.transact(ctx, (tx) => write(tx, hold)),
      )
    : first;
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
    }));
  return { expunged, next: expunged.at(-1)?.position ?? after } as unknown as ReturnType<
    typeof C.questionsExpungedUnderHold
  >;
};
