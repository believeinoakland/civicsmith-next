// What a published edition states of a rule: that the evidence showed it followed, or not, or asking nothing. An edition
// goes on saying so, and here it is told where the team's record says it no longer, by this one table, the first that fits.
//
// | How it is now | Told |
// |---|---|
// | the act's event was withdrawn, and the call could see what was (`actFor`) | nothing here: `over.ts` tells it of the act |
// | every paper by which the call knew the act's event when the determination was made was removed for good, and it sees the event no more (`actFor`) | `undetermined`, whether or not a paper that it may not see attests the event still, or did until that was withdrawn |
// | the call doesn't see the determination, or the one in its place, or something of how the rule reads there is withheld from it, or not every cause is told to it by which the determination reads undetermined | that it can't be told, over or not |
// | the newest determination of its line is undetermined by a finding that fell, and not only by one that can't be read | `undetermined` |
// | the rule reads as it is stated, on that part or on more that holds of it | that it `stands`; nothing while a finding can't be read |
// | it reads otherwise, and that speaks of the part stated | `no_breach`, `breach_shown` or `reads_otherwise` |
// | nothing is known of it now, by a paper that was removed for good | `document_removed`: whoever gets so far could see that paper, since by one that they couldn't the rule is withheld from them |
// | nothing else is known of it now, or another part is asked about | `undetermined`, by what moved or a list that was corrected; nothing where only a paper can't be read, or is limited or out of use, or until the change is noted (`outcomeFell`) |
import { coversPart, type ListPart, type OutcomeKind, samePart } from "@civicsmith/found-rule-questions";
import { compareInstants, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { OutcomeOver, OutcomeStands } from "@civicsmith/slice-case-checks";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { DeterminationHeld, DeterminationId, Unsettled } from "@civicsmith/slice-determinations";
import { outcomeFell } from "@civicsmith/slice-norm-answers";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import { editionAsSigned } from "@civicsmith/slice-publication";
import type { NormId } from "@civicsmith/substrate-norms";
import { heldSeen, heldWhole } from "./once.ts";
import type { State } from "./state.ts";
import { actFor, inLine } from "./withdrawn.ts";

export type Norm = { readonly norm: string | null; readonly portion: string | null };
export const isOf = (one: Norm, { norm, portion }: Norm): boolean => one.norm === norm && one.portion === portion;
/** Since when a norm of a determination reads as it does: when the last outcome it had went, or else since it was made. */
export function readsSince(held: DeterminationHeld | null, of: Norm): Instant | null {
  if (held === null) return null;
  const had = held.norms.find((one) => isOf(one, of))?.had ?? [];
  return had.reduce((last, { until }) => (compareInstants(until, last) > 0 ? until : last), held.at);
}

/** An outcome by which an edition says how an act stood to a rule. */
export type Settled = Extract<OutcomeKind, "followed" | "not_followed" | "asked_nothing">;
const IS = { not_followed: "breach", followed: "followed", asked_nothing: "asked_nothing" } as const;
const isSettled = (reads: OutcomeKind | null): reads is Settled => reads !== null && reads in IS;
export type RuleSettled = {
  readonly determination: DeterminationId;
  readonly norm: NormId;
  readonly portion: string | null;
  readonly part: ListPart | null;
  readonly reads: Settled;
  /** The whole of what the edition says of it. */
  readonly says: string;
};
/** Each rule of which an edition states such an outcome, in its order. */
export const rulesSettled = ({ determinations }: Pick<CaseDocument, "determinations">): readonly RuleSettled[] =>
  (determinations ?? []).flatMap(({ determination, rules = [] }) =>
    rules.flatMap((rule): readonly RuleSettled[] => {
      if ("none" in rule) return [];
      const { part, portion, says, worked } = rule;
      const reads: OutcomeKind = worked.states.is;
      const norm = rule.norm as Id<string> as NormId;
      return isSettled(reads) ? [{ determination, norm, portion, part, reads, says }] : [];
    }),
  );

/** An outcome that the record bears out now, by what the call is told. */
export const STANDS = "stands";
/** Why an outcome that is stated is over, and since when, `null` where the record keeps no instant of it. */
export type Ended = { readonly why: OutcomeOver["why"]; readonly since: Instant | null };
type Reads = { readonly reads: OutcomeKind | null; readonly part: ListPart | null };
/** Whether an outcome that reads the same now bears out the one stated: on the same part; that a part of the rule was broken,
 *  of the whole; and any other of the whole, of each part. */
const isBorneOut = (stated: RuleSettled, { reads, part }: Reads): boolean =>
  reads === stated.reads &&
  (samePart(part, stated.part) || (reads === "not_followed" ? stated.part === null : part === null));
/** Why an outcome that reads otherwise now says of the part stated that it isn't so; `null` where it speaks of another. */
function saidOtherwise(stated: RuleSettled, now: Reads): OutcomeOver["why"] | null {
  if (!isSettled(now.reads) || now.reads === stated.reads) return null;
  // That a part of a rule was broken says of the whole that it wasn't followed; that the whole wasn't, of no one part.
  const isOfIt =
    now.reads === "not_followed"
      ? stated.part === null || samePart(now.part, stated.part)
      : coversPart(now.part, stated.part);
  if (!isOfIt) return null;
  if (stated.reads === "not_followed") return "no_breach";
  return now.reads === "not_followed" ? "breach_shown" : "reads_otherwise";
}
/** The newest determination of a line, as `read` has each; `null` where one on the way can't be read. */
function newestBy(read: (determination: string) => DeterminationHeld | null, from: string): DeterminationHeld | null {
  let held = read(from);
  while (held?.standing.is === "superseded") held = read(held.standing.by);
  return held;
}
/** Only that it can't be told whether a finding stands, which tells nobody anything. */
const UNREAD: ReadonlySet<Unsettled> = new Set<Unsettled>(["check_unread", "acceptance_unread"]);
/** Since when a determination reads undetermined by a finding that fell, and not only by one that can't be read. */
function unsettled({ standing, fell }: DeterminationHeld): Ended | null {
  if (standing.is !== "undetermined" || standing.because.every((one) => UNREAD.has(one))) return null;
  const last = fell.at(-1);
  return { why: "undetermined", since: last?.until === null ? last.from : null };
}
/** That nothing attests an act any more: it is told as undetermined alone, to whoever knew the act. */
export const EVENT_GONE: Ended = { why: "undetermined", since: null };
type Stated = Norm & { readonly reads: Settled; readonly part: ListPart | null };
/** Why the evidence leaves open what was stated of a norm of a determination's act in a project; `null` where that is only
 *  for what may come back by itself, which tells nobody, or isn't noted yet. */
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
function leftOpen(state: State, project: Id<string>, determination: string, stated: Stated): Ended | null {
  const act = inLine(state, determination);
  const { norm, portion, reads, part } = stated;
  if (act === undefined || norm === null) return null;
  const of = { project, event: act.event, office: act.office, norm: norm as NormId, portion };
  const fell = outcomeFell(state.given.answers, of, { outcome: reads, part }, state.within);
  if (fell === null || fell.by === "paper") return null;
  return { why: fell.by === "gone" ? "document_removed" : "undetermined", since: fell.since };
}
/** Why the record leaves open that a later act followed a rule, where nothing shows that it didn't; by the part that it
 *  was last shown followed on. */
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
export function laterOpen(state: State, later: DeterminationHeld, { norm, portion }: Norm): Ended | null {
  const fell = unsettled(later);
  if (fell !== null) return fell;
  const now = inLine(state, later.determination)?.norms.find((one) => isOf(one, { norm, portion }));
  const had = later.norms.find((one) => isOf(one, { norm, portion }))?.had.find((one) => one.outcome === "followed");
  if (now === undefined || isSettled(now.reads) || had === undefined) return null;
  return leftOpen(state, later.project, later.determination, { norm, portion, reads: "followed", part: had.part });
}
/** What became of what an edition states of a rule; `untold` where the call can't be told. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:8ghvb1 — Undetermined is a first-class answer
function ruleEnded(
  state: State,
  ctx: CallContext,
  project: Id<string>,
  stated: RuleSettled,
): Ended | typeof STANDS | "untold" | null {
  const { determination } = stated;
  const [whole, seen] = [(one: string) => heldWhole(state, one), (one: string) => heldSeen(state, ctx, one)];
  const held = whole(determination);
  const now = held?.norms.find((one) => isOf(one, stated));
  const told = seen(determination)?.norms.find((one) => isOf(one, stated));
  const [newest, its] = [newestBy(whole, determination), newestBy(seen, determination)];
  if (now === undefined || newest === null || its === null) return "untold";
  if (told === undefined || told.withheld || told.reads !== now.reads) {
    // How a rule stood to an act is withheld from everybody once nobody sees the act. Who knew it is told all the same, and
    // no otherwise, and no later, where a paper that they may not see attests it still, or did; who never knew it reads as
    // before. Such a paper counts for nothing in a project of theirs, so the rule doesn't read as stated by it there.
    return actFor(state, ctx, project, determination) === "gone" ? EVENT_GONE : "untold";
  }
  if (newest.standing.is === "undetermined") {
    const { because } = newest.standing;
    const causes: readonly Unsettled[] = its.standing.is === "undetermined" ? its.standing.because : [];
    if (!because.every((one) => causes.includes(one))) return "untold";
    const fell = unsettled(newest);
    if (fell !== null) return fell;
  }
  // As the evidence has it, whatever a finding leaves undetermined of the determination.
  const reads = inLine(state, determination)?.norms.find((one) => isOf(one, stated));
  if (reads === undefined) return "untold";
  // While a finding can't be read the determination states nothing, so it isn't known.
  if (isBorneOut(stated, reads)) return newest.standing.is === "live" ? STANDS : null;
  const why = saidOtherwise(stated, reads);
  return why === null ? leftOpen(state, project, determination, stated) : { why, since: readsSince(held, stated) };
}

/** Each outcome of a rule that an edition states and that the team's record doesn't have now, whichever way it read;
 *  `null` in the place of one of which the call can't be told, and alone where the edition can't be read. What it is carried
 *  as names the edition, so that one which states the same anew owes it anew. */
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
export function rulesOver(
  state: State,
  ctx: CallContext,
  project: Id<string>,
  as: EditionRef,
): readonly ((Omit<OutcomeOver, "since"> & { readonly since: Instant | null }) | OutcomeStands | null)[] | null {
  const signed = editionAsSigned(state.given.publication, as);
  if (!signed.ok) return null;
  return rulesSettled(signed.value.document).flatMap((one) => {
    const { determination, norm, portion, part, reads, says } = one;
    if (typeof actFor(state, ctx, project, determination) === "object") return [];
    const ended = ruleEnded(state, ctx, project, one);
    if (ended === "untold") return [null];
    if (ended === null) return [];
    const carried = [determination, norm, portion ?? "-", part?.key ?? "-", reads, as.edition].join(" ");
    const its = { carried, is: IS[reads], says, determination };
    return [ended === STANDS ? { ...its, stands: true } : { ...its, ...ended }];
  });
}
