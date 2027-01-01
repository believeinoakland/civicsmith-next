// What a case resting on a finding must disclose, as whoever publishes may be told it; and whether a document is caught
// in a conflict.
import type { ContestedReader } from "@civicsmith/intake-review";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { LegTarget } from "@civicsmith/slice-basis";
import { readVersion, versionStanding } from "@civicsmith/slice-citing";
import { type LegKey } from "@civicsmith/slice-inquiry";
import { chainOf } from "@civicsmith/slice-question-reading";
import type * as C from "../contract.ts";
import {
  type Candidate,
  candidateHeld,
  candidatesIn,
  isMembersOnly,
  removedSeen,
  type Standing,
  seesWhole,
  standingOf,
} from "./candidate.ts";
import { isGone, togetherOf } from "./given-way.ts";
import { DISCLOSED_MOST } from "./limits.ts";
import type { Met } from "./marking.ts";
import { amountsOn, lostOn, portionsOf, sidedBy } from "./marks.ts";
import { accept, refuse } from "./outcome.ts";
import { orderAfter, positionAt } from "./positions.ts";
import { differenceOf } from "./reading.ts";
import { Stated } from "./shown.ts";
import { claimSide, conclusionSide, otherName, passageSide, ruleSide } from "./sides.ts";
import { Eyes } from "./sight.ts";
import { ContradictionState, isSession, isSystem } from "./state.ts";
import { isStanding, toldOf, unseenStanding } from "./unseen.ts";
import { plain } from "./values.ts";

type HeldSide = { readonly side: C.Side; readonly leg: LegKey | null };
type HeldIn = HeldSide & Met;

/** A version as a finding pins it: its digest, and what each leg that the call may see names. */
type Pinned = {
  readonly digest: string;
  readonly legs: readonly { readonly leg: LegKey; readonly target: LegTarget }[];
};
/** Reads a version, whatever state it is in. The op admits no call of the system's own, for which alone it is read by
 *  the functions that take any context. */
async function pinnedAt(
  { given }: ContradictionState,
  ctx: CallContext,
  { question, version }: { readonly question: Id<string>; readonly version: string },
): Promise<Outcome<Pinned, "question_unknown" | "version_unknown">> {
  if (!isSystem(ctx)) {
    const read = await call(given.ops, ctx, readVersion, { question, version });
    if (!read.ok) return refuse(read.code === "version_unknown" ? "version_unknown" : "question_unknown");
    const legs = read.value.basis.legs.map(({ leg, target }) => ({ leg, target: plain<never>(target) as LegTarget }));
    return accept({ digest: read.value.digest, legs });
  }
  const standing = versionStanding(given.citing, ctx, question, version);
  if (!standing.ok) return refuse(standing.code);
  const asked = { question, version, stands: new Map(), audience: "team", credits: [] } as const;
  const chain = await chainOf(given.reading, ctx, asked);
  if (!chain.ok) return refuse(chain.code);
  const legs = (chain.value.findings.get(question)?.legs ?? []).filter(({ seen }) => seen);
  return accept({ digest: standing.value.digest, legs });
}

/** The conflicts on what a finding holds at one level: its claim, its project's conclusion on it, and what each leg
 *  names. A leg on a question names the claim that question stands on, and the project's own conclusion on it. */
// canon:g2hjvc — The disclosure reaches one level, and says so
function heldBy(
  eyes: Eyes,
  { project, question, version }: { readonly project: string; readonly question: string; readonly version: string },
  digest: string,
  legs: Pinned["legs"],
): readonly HeldIn[] {
  const own = [claimSide(question, version), conclusionSide(question, project, version, digest)];
  const held: HeldIn[] = [];
  const holds = (side: C.Side, leg: LegKey | null, met = sidedBy(eyes, side)): void => {
    held.push(...met.map((each) => ({ ...each, side, leg })));
  };
  for (const side of own) holds(side, null);
  for (const { leg, target } of legs) {
    if (target.kind === "content") {
      const passage = passageSide(target.document, target.address);
      holds(passage, leg);
      holds(passage, leg, amountsOn(eyes, passage));
    }
    // The whole of a norm is no side, so what is held is told as the portion in conflict.
    if (target.kind === "standard" && target.portion !== null) holds(ruleSide(target.norm, target.portion), leg);
    if (target.kind === "standard" && target.portion === null)
      for (const met of portionsOf(eyes, target.norm)) holds(met.one[met.name], leg, [met]);
    if (target.kind !== "inquiry") continue;
    const stands = eyes.question(target.inquiry)?.conclusion ?? null;
    if (stands !== null) holds(claimSide(target.inquiry, stands.version), leg);
    const mine = eyes.concluded(target.inquiry, project);
    if (mine !== null) holds(conclusionSide(target.inquiry, project, mine.version, mine.digest), leg);
  }
  return held;
}

const isIrreconcilable = ({ state, decided }: Standing): boolean =>
  state === "resolved" && decided?.said.turnedOut === "irreconcilable";
/** Whether a conflict is one a case must disclose: a duty not resolved, or one held irreconcilable. */
// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:jg1cyx — An irreconcilable conclusion is disclosed, stated as held irreconcilable
const isOwed = (standing: Standing): boolean =>
  isIrreconcilable(standing) || (standing.weight === "duty" && isStanding(standing));

// canon:kz6rn4 — The disclosure is stated and attributed
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
async function toDisclose(stated: Stated, { one, name, side, leg }: HeldIn): Promise<C.ToDisclose> {
  const { eyes } = stated;
  // A leg names the passage an amount was read from, itself or by the figure it rests on. Where that was found not to have
  // the amount there, the conflict is with what a member entered, which the passage's own words don't say.
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  const met = one[name];
  const read = "amount" in met ? await stated.sideDisclosed(met) : null;
  const isEntered = read?.notInText === true || read?.beneathNotInText === true;
  const held = { side: isEntered ? read : await stated.sideDisclosed(side), leg };
  if (!seesWhole(eyes, one)) return { candidate: one.id, held, standing: "unseen" };
  const standing = standingOf(eyes, one);
  const other = one[otherName(name)];
  const said = standing.decided?.said.respects === undefined ? null : standing.decided;
  return {
    candidate: one.id,
    held,
    standing: isIrreconcilable(standing)
      ? "held_irreconcilable"
      : standing.state === "explained"
        ? "explained"
        : "in_tension",
    other: await stated.sideDisclosed(other),
    otherLimited: eyes.whole.limitedTo(other) !== null,
    difference: said === null ? null : differenceOf(eyes, said, standing.shown),
    question: standing.taken?.question ?? null,
  };
}

/** What went of a conflict that the call sees whole, and of the standing of its sides, for whoever prepares the case. No
 *  item says it, since a case keeps a digest of each. */
// canon:tnxf4b — The removal of cited material is never silent
function removedFrom(eyes: Eyes, { one }: Pick<HeldIn, "one">): readonly RemovedNote[] {
  if (!seesWhole(eyes, one)) return [];
  return togetherOf([
    removedSeen(eyes, one.id),
    ...[one.a, one.b].map((side) => ("amount" in side ? (eyes.fact(side.amount)?.standingRemoved ?? []) : [])),
  ]);
}

// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
export async function conflictsToDisclose(
  contradictions: C.Contradictions,
  ctx: CallContext,
  finding: { readonly project: Id<string>; readonly question: Id<string>; readonly version: string },
  after: string | null,
): Promise<Outcome<C.Disclosures, "question_unknown" | "version_unknown" | C.PositionMalformed>> {
  const state = ContradictionState.of(contradictions);
  const { project, question, version } = finding;
  const list = ["disclosed", project, question, version];
  const from = orderAfter(state, list, after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const pinned = await pinnedAt(state, ctx, finding);
  if (!pinned.ok) return pinned;
  const eyes = new Eyes(state, ctx);

  const found = new Map<string, HeldIn>();
  for (const held of heldBy(eyes, finding, pinned.value.digest, pinned.value.legs)) {
    const { one, side } = held;
    if (found.has(one.id) || one.n >= from.value || !eyes.sees(side)) continue;
    // One only a run over a hidden project judged is nobody else's to be told of.
    if (one.hides || !seesWhole(eyes.whole, one)) continue;
    // One of a pair that is for members alone isn't there for the call, and is no conflict with something unseen.
    // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
    if (isMembersOnly(eyes, one.a, one.b)) continue;
    if (isOwed(standingOf(seesWhole(eyes, one) ? eyes : eyes.whole, one))) found.set(one.id, held);
  }
  const all = [...found.values()].sort((one, other) => other.one.n - one.one.n);
  const page = all.slice(0, DISCLOSED_MOST);
  const stated = new Stated(eyes);
  const items: C.ToDisclose[] = [];
  let whole = true;
  for (const one of page) {
    try {
      items.push(await toDisclose(stated, one));
    } catch {
      whole = false;
    }
  }
  const last = page.at(-1);
  const next = last === undefined || page.length === all.length ? null : positionAt(state, list, last.one.n);
  // Of what a leg cites and that went, a conflict that it is found by no more is told by the note alone, once.
  const met = [...found.values()];
  const lost = (after === null ? pinned.value.legs : []).flatMap(({ target }) =>
    target.kind === "content"
      ? lostOn(eyes, passageSide(target.document, target.address), met, true).filter(
          ({ one }) => !one.hides && isOwed(standingOf(eyes, one)),
        )
      : [],
  );
  const removed = togetherOf([...page, ...lost].map((one) => removedFrom(eyes, one)));
  return accept({ items, next, whole, ...(removed.length > 0 && { removed }) });
}

// canon:g4rm4t — Crucial or contested material is never released in a batch, and is shown as not eligible with the reason
export const contestedReader = (contradictions: C.Contradictions): ContestedReader => {
  const state = ContradictionState.of(contradictions);
  return (ctx, document) => {
    try {
      const eyes = new Eyes(state, ctx);
      // Of what is kept over it the call is told nothing, so it can't be told whether it is in a conflict.
      // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
      // canon:8ghvb1 — Undetermined is a first-class answer
      if (eyes.keptIn(document) !== null) return null;
      return candidatesIn(state, [document]).some((id) => {
        const one = candidateHeld(state, id);
        // Nothing in the letter is in a conflict by what stood in the file it has no more.
        const hasGone = (side: C.Side): boolean =>
          one !== null && !eyes.whole.isHeld(side) && isGone(state, document, one.at);
        const isIn = (side: C.Side): boolean =>
          !("rule" in side) && eyes.whole.documentsOf(side).includes(document) && !hasGone(side);
        return one !== null && (isIn(one.a) || isIn(one.b)) && isContested(eyes, one);
      });
    } catch {
      return null;
    }
  };
};
/** Whether a conflict that a member raised or took up stands, of which the call is told. */
function isContested(eyes: Eyes, one: Candidate): boolean {
  if (one.label === "precision" || one.label === "unrelated") return false;
  const isSeen = seesWhole(eyes, one);
  if (!isSeen && !isToldUnseen(eyes, one)) return false;
  const standing = standingOf(isSeen ? eyes : eyes.whole, one);
  return isStanding(standing) && (!one.machine || standing.taken !== null || standing.madeDuty !== null);
}
const isToldUnseen = (eyes: Eyes, one: Candidate): boolean =>
  isSession(eyes.ctx) &&
  eyes.ctx.sight.projects !== "all" &&
  eyes.ctx.sight.projects.some((project) => {
    const told = eyes.takesPart(project) ? toldOf(eyes, one, project) : null;
    return told !== null && unseenStanding(told) === "stands";
  });
