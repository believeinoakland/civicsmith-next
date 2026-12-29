// A member's own accounts of the support: a version written, moved, hidden, and accepted for a package above.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { joinTransaction, type Transaction } from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import { compositionDigest } from "@civicsmith/slice-basis";
import type { NotCitableNow } from "@civicsmith/slice-content";
import {
  type HeldBasis,
  type HeldLeg,
  type HeldQuestion,
  type HeldVersion,
  heldQuestion,
  hunchOwed,
  type LegKey,
  textJudged,
  versionRole,
} from "@civicsmith/slice-question-keeping";
import { citableStill, judgeLeg, type LegJudged } from "@civicsmith/slice-question-reading";
import type * as C from "../contract.ts";
import { carry } from "./carry.ts";
import { type ArgsOf, VERSIONS_MAX } from "./declare.ts";
import { composed, isNameMalformed, isRegrouped } from "./forms.ts";
import { grouped } from "./grounds.ts";
import { revived } from "./pairings.ts";
import { actRefused, atOnce, course, named, owe, refuseLeg, regrounded, State, seenIn, writeIn } from "./state.ts";
import { accept, refuse, refuseOver } from "./values.ts";
import { listed, standingOf, unmarkedIn, versionNamed } from "./versions.ts";

// ---- what every new version is judged by ----

/** Why a question may not have a version of this name, or one more. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function versionRefused(question: HeldQuestion, name: string) {
  if (question.versions.length >= VERSIONS_MAX) return refuseOver("versions_over", "bound", VERSIONS_MAX);
  const isTaken = question.versions.some((one) => one.name === name) || question.namesGone.includes(name);
  return isTaken || isNameMalformed(question.id, name) ? refuseOver("version_name_refused", "version", name) : null;
}
/** What an account says of itself, as a document holds it. */
export function saidJudged(description: string, claim: string | null) {
  const what = textJudged(description, "description");
  if (!what.ok) return what;
  const claimed = claim === null ? accept(null) : textJudged(claim, "claim");
  return claimed.ok ? accept({ description: what.value, claim: claimed.value }) : claimed;
}
/** A version as it is first held, with the digest that pins it. */
export const versionMade = (made: Omit<HeldVersion, "digest" | "hidden">): HeldVersion => ({
  ...made,
  hidden: false,
  digest: compositionDigest(composed(made, made)),
});

/** The mark of what an account takes word for word from the version it comes from, where the machine drafted that. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export function markCarried(
  origin: Pick<HeldVersion, "description" | "claim" | "drafted">,
  { description, claim }: Pick<HeldVersion, "description" | "claim">,
): DraftMark | null {
  const { drafted } = origin;
  if (drafted === null) return null;
  if (description === origin.description && claim === origin.claim) return drafted;
  const isPartly = description === origin.description || (claim !== null && claim === origin.claim);
  return isPartly ? { ...drafted, edited: true } : null;
}

// ---- legs cited before, written or counted anew ----

/** Judges legs cited before as cited now, before the transaction, by key. */
// canon:1zq178 — A retired object is not citable by any path
export async function judgeCarried(
  state: State,
  ctx: CallContext,
  question: HeldQuestion,
  legs: readonly HeldLeg[],
  limited: boolean,
) {
  const judged = new Map<LegKey, LegJudged>();
  for (const leg of legs) {
    const one = await judgeLeg(state.given.reading, ctx, question, { as: "carried", leg }, limited);
    if (!one.ok) return one;
    judged.set(leg.leg, one.value);
  }
  return accept(judged);
}
/** What is asked of a leg cited now alone, and never of one carried on. */
const OF_NOW: Readonly<Record<NotCitableNow, true>> = {
  document_not_in_use: true,
  nothing_captured: true,
  reading_under_way: true,
  text_waiting: true,
};
const isOfNow = (code: string): code is NotCitableNow => Object.hasOwn(OF_NOW, code);
/** Judges them again in the transaction, by what was judged before it, and else at once; and answers each with how it
 *  stands now. */
export function placeCarried(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  question: HeldQuestion,
  legs: readonly HeldLeg[],
  judged: ReadonlyMap<LegKey, LegJudged>,
  limited: boolean,
) {
  const placed = [];
  for (const leg of legs) {
    const one = citableStill(state.given.reading, tx, ctx, question, judged.get(leg.leg) ?? { carried: leg, limited });
    if (!one.ok) {
      const { code } = one;
      if (isOfNow(code)) throw new TypeError(`citing: a leg carried on was refused as one cited now is (${code})`);
      return { ...one, code };
    }
    placed.push({ leg, placed: one.value });
  }
  return accept(placed);
}

/** Owes the passages of legs to be interpreted that come, into what counts, from a version that counted for nothing: in
 *  a copy put back, nobody owed them. The transaction may be another package's. */
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export function owedFrom(
  state: State,
  tx: Transaction,
  question: HeldQuestion,
  version: HeldVersion,
  legs: readonly HeldLeg[],
): void {
  if (versionRole(version).counts) return;
  const own = joinTransaction(tx, state.given.store);
  for (const { target } of legs) owe(own, question.id, target, state.instant());
}

// ---- writing a version ----

/** The version of a name, to derive another from. */
export function versionToDerive(state: State, ctx: CallContext, question: HeldQuestion, name: string) {
  const found = versionNamed(state, ctx, question, name);
  if (found === null) return refuse("version_unknown");
  if ("held" in found) return accept(found.held);
  // What a member set aside is no version, and nothing is made of it until one takes it up.
  return refuse(found.suggested.aside === null ? "version_undecided" : "version_unknown");
}

/** The basis a version is derived from: the live one, or a version's. */
const originOf = (state: State, ctx: CallContext, question: HeldQuestion, name: string | null) =>
  name === null ? accept<HeldBasis>(question.live) : versionToDerive(state, ctx, question, name);

type Writing = ArgsOf<typeof C.writeVersion>;
/** All of a version but how its legs stand: judged before the act waits, and again as it is written. */
function planned(state: State, ctx: CallContext, before: HeldQuestion, args: Writing, at: Instant) {
  const origin = originOf(state, ctx, before, args.derivedFrom);
  if (!origin.ok) return origin;
  const room = versionRefused(before, args.name);
  if (room !== null) return room;
  const said = saidJudged(args.description, args.claim);
  if (!said.ok) return said;
  for (const key of args.legs) {
    const leg = named(state, ctx, origin.value.legs, key);
    if (!leg.ok) return refuseOver("leg_unknown", "leg", key);
  }
  const taken = origin.value.legs.filter((one) => args.legs.includes(one.leg));
  if (taken.length === 0) return refuse("version_legless");
  const sets = grouped(state, ctx, before.id, { legs: taken, grounds: origin.value.grounds }, args.grounds);
  if (!sets.ok) return sets;
  const why = args.regroupedWhy === null ? accept(null) : textJudged(args.regroupedWhy, "reason");
  if (!why.ok) return why;
  const isOtherwise = isRegrouped(before.id, origin.value.legs, sets.value.legs);
  // Of a live basis on whose structure nobody has said a word, there is no word to explain a change of.
  const isFirstWord = args.derivedFrom === null && before.structure === null;
  if (isOtherwise && why.value === null && !isFirstWord) return refuse("regrouping_unexplained");
  const left = origin.value.legs.filter((one) => !taken.includes(one));
  const from = before.versions.find((one) => one.name === args.derivedFrom);
  return accept({
    ...said.value,
    drafted: args.drafted ?? (from === undefined ? null : markCarried(from, said.value)),
    legs: sets.value.legs,
    // A set that lost a leg on the way here is the word of whoever left it out.
    grounds: regrounded(
      sets.value.grounds,
      left.map((one) => one.ground),
      ctx.caller,
      at,
    ),
    regrouped: isOtherwise && why.value !== null ? { by: ctx.caller, at, why: why.value } : null,
    legLeftBehind:
      seenIn(state, ctx, left).length < left.length ||
      before.versions.some((one) => one.name === args.derivedFrom && one.legLeftBehind),
  });
}

export async function writeVersionRun(state: State, ctx: CallContext, args: Writing) {
  const { question, seen, derivedFrom, name, limited = false } = args;
  const wrote = await course(
    state,
    ctx,
    { question, seen },
    {
      judge: async (before) => {
        const plan = planned(state, ctx, before, args, state.instant());
        return plan.ok ? judgeCarried(state, ctx, before, plan.value.legs, limited) : plan;
      },
      write: (tx, before, judged) => {
        const at = state.instant();
        const plan = planned(state, ctx, before, args, at);
        if (!plan.ok) return plan;
        const { legs, ...account } = plan.value;
        const placed = placeCarried(state, tx, ctx, before, legs, judged, limited);
        if (!placed.ok) return placed;
        const version = versionMade({
          ...account,
          name,
          derivedFrom,
          by: { by: "member", member: ctx.caller },
          at,
          state: "considering",
          moved: null,
          suggested: null,
          legs: placed.value.map(({ leg, placed: now }) =>
            carry("into_version", leg, {
              by: ctx.caller,
              at,
              owed: hunchOwed(before, leg.target),
              placed: now,
              ground: leg.ground,
            }),
          ),
        });
        return accept({
          next: { versions: [...before.versions, version] },
          did: "version_written",
          said: { version: name },
          also: () => {
            const origin = before.versions.find((one) => one.name === derivedFrom);
            if (origin !== undefined) owedFrom(state, tx, before, origin, version.legs);
          },
          more: null,
        });
      },
      passes: { question_over: "versions_over", in_published_case: "in_published_case" },
    },
  );
  if (!wrote.ok) return wrote;
  const { after } = wrote.value;
  return accept({ question: after.id, seen: after.seen, version: versionNow(state, ctx, after, name) });
}
/** A version the question holds, as it is listed. */
export function versionNow(state: State, ctx: CallContext, question: HeldQuestion, name: string): C.VersionListed {
  const held = question.versions.find((one) => one.name === name);
  if (held === undefined) throw new TypeError("citing: a version was written, and the question doesn't hold it");
  return listed(state, ctx, question, { held });
}

// ---- moving one, and hiding it ----

/** The question's versions, one of them otherwise. */
const withVersion = (question: HeldQuestion, version: HeldVersion, now: Partial<HeldVersion>) =>
  question.versions.map((one) => (one === version ? { ...one, ...now } : one));

/** Why a version may not be accepted, whoever asks: it has as evidence what the question holds as a hunch. */
// canon:crekvg — Clearing a hunch means the case still holds without it
export function acceptingRefused(state: State, ctx: CallContext, question: HeldQuestion, version: HeldVersion) {
  const unmarked = unmarkedIn(question, version);
  return unmarked === undefined ? null : refuseLeg(state, ctx, "hunch_uncleared", unmarked);
}

export async function moveVersionRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.moveVersion>) {
  const { question, to, limited = false } = args;
  /** The version to be moved, why, and whether its legs are judged as cited now. */
  const judged = (before: HeldQuestion) => {
    const found = versionNamed(state, ctx, before, args.version);
    if (found === null) return refuse("version_unknown");
    if ("suggested" in found)
      return refuse(found.suggested.aside === null ? "version_undecided" : "suggestion_set_aside");
    const version = found.held;
    if (version.state === to) return refuse("version_unmoved");
    const reason = args.reason === null && to !== "rejected" ? accept(null) : textJudged(args.reason ?? "", "reason");
    if (!reason.ok) return reason;
    const refused = to === "accepted" ? acceptingRefused(state, ctx, before, version) : null;
    if (refused !== null) return refused;
    const isCitedAnew = to === "accepted" || version.state === "rejected";
    return accept({ version, reason: reason.value, legs: isCitedAnew ? version.legs : [] });
  };
  const wrote = await course(
    state,
    ctx,
    { question },
    {
      judge: async (before) => {
        const first = judged(before);
        return first.ok ? judgeCarried(state, ctx, before, first.value.legs, limited) : first;
      },
      write: (tx, before, legsJudged) => {
        const now = judged(before);
        if (!now.ok) return now;
        const { version, reason, legs } = now.value;
        const placed = placeCarried(state, tx, ctx, before, legs, legsJudged, limited);
        if (!placed.ok) return placed;
        const moved = { by: ctx.caller, at: state.instant(), reason };
        return accept({
          next: { versions: withVersion(before, version, { state: to, moved }) },
          did: "version_moved",
          said: { version: version.name, reason },
          also: () => owedFrom(state, tx, before, version, version.legs),
          more: version.name,
        });
      },
      passes: { version_concluded_on: "version_concluded_on" },
    },
  );
  if (!wrote.ok) return wrote;
  const { after, more } = wrote.value;
  return accept({ question: after.id, version: versionNow(state, ctx, after, more) });
}

export async function hideVersionRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.hideVersion>) {
  const { question, version: name, hidden } = args;
  const wrote = await course(
    state,
    ctx,
    { question },
    {
      judge: atOnce,
      write: (tx, before) => {
        const version = before.versions.find((one) => one.name === name);
        if (version === undefined) return refuse("version_unknown");
        if (version.hidden === hidden) return refuse("version_unmoved");
        return accept({
          next: { versions: withVersion(before, version, { hidden }) },
          did: "version_hidden",
          said: { version: name },
          // Nobody else tells of a version shown again, whose legs may have waited for it to be compared.
          also: () => revived(state, tx, before.id),
          more: null,
        });
      },
    },
  );
  return wrote.ok ? accept({ question: wrote.value.after.id }) : wrote;
}

// ---- for a package above ----

export const acceptOwnVersion: typeof C.acceptOwnVersion = (citing, tx, ctx, question, version, limited) => {
  const state = State.of(citing);
  const accepting = (open: Transaction) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const now = heldQuestion(state.given.held, ctx, question);
    const stands = now.ok ? now.value.versions.find((one) => one.name === version) : undefined;
    if (now.ok && now.value.state !== "divided" && stands?.state === "accepted")
      return accept(standingOf(state, ctx, now.value, { held: stands }));
    const wrote = writeIn(state, open, ctx, { question }, (before) => {
      const found = versionNamed(state, ctx, before, version);
      if (found === null) return refuse("version_unknown");
      const own = "held" in found ? found.held : null;
      if (own === null || own.by.by !== "member" || own.by.member !== ctx.caller) return refuse("version_not_accepted");
      const unmarked = acceptingRefused(state, ctx, before, own);
      if (unmarked !== null) return unmarked;
      const placed = placeCarried(state, open, ctx, before, own.legs, new Map(), limited);
      if (!placed.ok) return placed;
      const moved = { by: ctx.caller, at: state.instant(), reason: null };
      return accept({
        next: { versions: withVersion(before, own, { state: "accepted", moved }) },
        did: "version_moved",
        said: { version },
        also: () => owedFrom(state, open, before, own, own.legs),
        more: null,
      });
    });
    if (!wrote.ok) return wrote;
    const { after } = wrote.value;
    const held = after.versions.find((one) => one.name === version);
    if (held === undefined) throw new TypeError("citing: a version was accepted, and the question doesn't hold it");
    return accept(standingOf(state, ctx, after, { held }));
  };
  return tx === null ? state.transact(ctx, accepting) : accepting(tx);
};
