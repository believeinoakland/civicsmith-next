// Which outcomes that a published edition states the team stands by no longer, and why: what came of an act, here; how an
// act stood to a rule (`rules-over.ts`, by which a later act that kept the rule is asked after too); and which acts that it
// states had their event withdrawn since, as recorded by mistake, which goes by what the whole project sees
// (`withdrawn.ts`). Nothing of it is kept: it is worked out as it is asked, by what the whole record holds but for what
// would tell the call of something withheld from it, and told only of an outcome that the call sees: for any other, and for
// one of which it can't be told now, `null` stands.
//
// What is told where the papers under an outcome are away, by the kinds of `OutcomeOver`:
//
// | The outcome | What left it open | An owner who sees all of it | One from whom something of it is withheld | One who may not see it |
// |---|---|---|---|---|
// | `breach`, `followed`, `asked_nothing`, of a rule | a paper that it waits for was removed for good | `document_removed` | `null`, over or not | `null`, over or not |
// | `cure`, by a later act | the same of that act | `document_removed` | `undetermined` | `null` |
// | the same | every paper by which the owner knew that act was removed for good (`actFor`) | `undetermined` | `undetermined` | `undetermined` |
// | `undone`, by the office's own document | that document was removed for good | `document_removed` | `undetermined` | `null` |
// | the same | the document isn't told any more to be the office's own | `not_the_office` | `undetermined` | `null` |
// | the same | the days don't tell any more that the document came after the act | `order_untold` | `undetermined` | `null` |
// | `cure`, `undone` | nothing: the days say that it came before the act, or a later act proved to be the very one | `not_after` | `not_told` | `null` |
// | `addressed`, `success` | all that showed it was removed for good | `document_removed` | `undetermined` | `null` |
// | any of these | a paper that can't be read, or is limited or out of use | nothing | nothing, or `null` as above | `null` |
// | of a rule, or a later act's | something else that counts no more or reads otherwise, a corrected list, or a finding that fell | `undetermined` | as above | `null` |
//
// One that the record bears out is told as that (`OutcomeStands`), by the same that the call reads and only where it is known
// and nothing of it is withheld, so that what was told of it before is known to be so no more; and only where it stands by
// what all of the project see too. Else an owner who sees more would be asked to take back what another, who rightly reads
// it as undetermined, said on the docket, and that one to say it again, without end.
//
// Neither the document nor the ground is told with it: one that is gone has no page, and is told by its id alone to whoever
// could see it, where it was cited. An owner who couldn't see it reads only that the outcome can't be told any more.
import { compareInstants, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { expungedAt } from "@civicsmith/kernel-record";
import { consequenceOf, cureOf, isUndoingBefore } from "@civicsmith/slice-breach-effects";
import type { DeterminationsForCases, OutcomeOver, OutcomeStands } from "@civicsmith/slice-case-checks";
import {
  type CureShown,
  type DeterminationActId,
  type DeterminationHeld,
  determinationSight,
  type Evidence,
} from "@civicsmith/slice-determinations";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import { editionAsSigned, publishedEdition } from "@civicsmith/slice-publication";
import { readsProject, Showing, thingOf } from "./eyes.ts";
import { stillHeld } from "./held.ts";
import { heldSeen, heldWhole } from "./once.ts";
import {
  type Carried,
  evidenceOf,
  isShownNoMore,
  outcomeSeen,
  outcomesGathered,
  publishedAs,
  type Subject,
} from "./outcomes.ts";
import { type Gathered, ownSight } from "./own-acts.ts";
import { type Ended, EVENT_GONE, isOf, laterOpen, type Norm, readsSince, rulesOver, STANDS } from "./rules-over.ts";
import type { State } from "./state.ts";
import { ownActRefused, replacedBy, successHeld } from "./successes.ts";
import {
  actFor,
  actIs,
  cureGone,
  isActLost,
  isLaterGone,
  mayTellGone,
  outcomeGone,
  outcomeLost,
  withdrawnSince,
} from "./withdrawn.ts";
import { writtenIn } from "./words.ts";

/** What is told of a harm whose act the call has no event of any more. */
const OF_NO_ACT: ReadonlySet<string> = new Set(["event_withdrawn", "act_gone"]);
/** What leaves an outcome open, by which nothing is known of it any more, and shows nothing otherwise. */
const OPEN: ReadonlySet<OutcomeOver["why"]> = new Set([
  "undetermined",
  "document_removed",
  "not_the_office",
  "order_untold",
] as const);
/** That all which showed an outcome was removed for good: since the last of it went, as far as the record tells when. */
// canon:tnxf4b — The removal of cited material is never silent
function removedFor({ given: { record } }: State, shownBy: readonly Evidence[]): Ended {
  const since = shownBy.reduce<Instant | null>((last, one) => {
    const at = expungedAt(record, thingOf(one));
    return at === null || (last !== null && compareInstants(last, at) > 0) ? last : at;
  }, null);
  return { why: "document_removed", since };
}

const isUnsettled = (held: DeterminationHeld | null): boolean => held === null || held.standing.is === "undetermined";
/** Whether how a norm of a determination reads is known now. While it isn't known of a breach, no cure and no harm of it is
 *  known to be over, and that the breach is undetermined is told of that (`rulesOver`); of the later act that cured one,
 *  the cure is what is left open (`laterOpen`). */
// canon:8ghvb1 — Undetermined is a first-class answer
function isKnown(held: DeterminationHeld | null, of: Norm): boolean {
  const reads = held?.norms.find((one) => isOf(one, of))?.reads ?? "undetermined";
  return !isUnsettled(held) && reads !== "undetermined" && reads !== "no_measure";
}
/** Whether the event of an act stands to the call and to the whole project. */
const isActKnown = (state: State, ctx: CallContext, project: Id<string>, determination: string): boolean =>
  determinationSight(state.given.determinations, ctx, determination)?.act === "seen" &&
  actIs(state, project, determination) === "counts" &&
  !isActLost(state, project, determination);
/** Whether an outcome carried goes by no act that the project has no event of any more, nor by one whose event was withdrawn:
 *  how it stands would then be told by a paper that not every owner sees. */
const isOfKnown = (state: State, project: Id<string>, of: Subject): boolean =>
  outcomeGone(state, project, of) === null && outcomeLost(state, project, of) === null;
/** Each determination that an edition states and whose act's event was withdrawn since. A call that couldn't see what was
 *  withdrawn is told of its rules as if nothing had been (`rulesOver`), since anything else would tell that something was.
 *  Whether a paper that not every owner sees still holds the event is told to nobody. */
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
function actsOver(
  state: State,
  ctx: CallContext,
  project: Id<string>,
  as: EditionRef,
): readonly ((Omit<OutcomeOver, "since"> & { readonly since: Instant | null }) | OutcomeStands)[] | null {
  const signed = editionAsSigned(state.given.publication, as);
  if (!signed.ok) return null;
  return (signed.value.document.determinations ?? []).flatMap(
    ({ determination }): NonNullable<ReturnType<typeof actsOver>> => {
      const act = actFor(state, ctx, project, determination);
      const its = { carried: determination, is: "act", says: null, determination } as const;
      if (typeof act === "string")
        return isActKnown(state, ctx, project, determination) ? [{ ...its, stands: true }] : [];
      return [{ ...its, why: "event_withdrawn", since: act.withdrawn } as const];
    },
  );
}
/** Of a cure, as the call reads it: one may stand for the whole record by what is withheld from the call, and that it
 *  does would tell of this. One that was linked anew, and that the call sees, stands for the one that the edition states: of
 *  an act undone any other such word of the office, and of a later act that same one. */
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function cureEnded(
  state: State,
  ctx: CallContext,
  project: Id<string>,
  of: Subject,
): Ended | typeof STANDS | "unread" | null {
  const { id } = of;
  const { effects, whole } = state.given;
  const [read, seen] = [cureOf(effects, whole(), id), cureOf(effects, ctx, id)];
  if (!read.ok || !seen.ok) return null;
  // By what the whole project sees, so alike for each owner, though the cure stands for one by a paper that others don't see.
  // That the event of the breach's act or of a later one was withdrawn is told of that act, which the edition states too.
  const own = cureGone(state, project, id);
  const gone = own?.by.document == null ? null : own;
  if (gone === null && seen.value.stands) return STANDS;
  const { breach, by } = read.value;
  const { ended, because } = seen.value;
  // That the breach's event was withdrawn is told of the act. What became of the document that shows the act undone would be told
  // only while a paper that the call can't see lets the rule still read as broken.
  const held = heldWhole(state, breach);
  const standing = (heldSeen(state, ctx, breach)?.curedBy ?? []).flatMap(({ cure, stands }) =>
    stands && cure !== id ? [cure] : [],
  );
  const isAlike = (one: CureShown): boolean =>
    "undone" in by ? "undone" in one.by : "followed" in one.by && one.by.followed === by.followed;
  if (held?.curedBy.some((one) => standing.includes(one.cure) && isOf(one, read.value) && isAlike(one))) return STANDS;
  if (gone !== null) {
    if (!mayTellGone(state, ctx, gone)) return "unread";
    return { why: "event_withdrawn", since: withdrawnSince(state, ctx, project, gone.event) };
  }
  if (ended !== null) return { why: "link_ended", since: ended.at };
  // Once its papers went by which the call knew an act, nothing is told of it by what the whole record reads, which a paper out of
  // its sight may bear out: of the later one, that it is undetermined; of the breach's, that is told of the breach.
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  if (isLaterGone(state, ctx, project, id)) return EVENT_GONE;
  if (because === "act_gone") return null;
  if ("undone" in by && because !== "event_withdrawn" && isShownNoMore(state, of))
    return removedFor(state, [{ piece: by.undone }]);
  if (isUnsettled(held)) return null;
  if (because === "not_the_office") return { why: because, since: null };
  // A later act is over by this only where the days say that it was none. Of a document, days that don't tell it any more
  // leave it open whether the act was undone; that it is the older is told only where what the whole project sees and all
  // that is held both say so, and so alike to all.
  // canon:25jh66 — Comparison is three-valued: before, after or undetermined
  if (because === "order_untold") {
    const isBefore = "followed" in by || isUndoingBefore(effects, ownSight(state, project), id as DeterminationActId);
    return { why: isBefore ? "not_after" : because, since: null };
  }
  if (because === "breach_reads_otherwise")
    return isKnown(held, read.value) ? { why: "no_breach", since: readsSince(held, read.value) } : null;
  if (because === "act_reads_otherwise") {
    const later = "followed" in by ? heldWhole(state, by.followed) : null;
    if (isKnown(later, read.value)) return { why: "later_act_otherwise", since: readsSince(later, read.value) };
    return later === null ? null : laterOpen(state, later, read.value);
  }
  // Its paper can't be read for now, or the act's event was withdrawn for the call: neither says whether the act was put
  // right.
  return null;
}
/** Of a harm that was put right, as the call reads it too. The same said anew, in other words or by other papers, still
 *  holds. */
// canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
function harmEnded(state: State, ctx: CallContext, of: Subject): Ended | typeof STANDS | null {
  const { id } = of;
  const { effects, whole } = state.given;
  const [read, seen] = [consequenceOf(effects, whole(), id), consequenceOf(effects, ctx, id)];
  if (!read.ok || !seen.ok) return null;
  const { replacedBy: by, addressed, breachReads, stirred } = seen.value;
  if (by !== null) {
    const later = consequenceOf(effects, ctx, by);
    return { why: "replaced", since: later.ok ? later.value.at : null };
  }
  const [latest] = addressed;
  if (latest?.addressed === false) return { why: "said_otherwise", since: latest.at };
  // By what was given for the words published, and for the last that say the same.
  const shownBy = read.value.addressed.flatMap((one) =>
    one.why.act === of.statement || one.why.act === latest?.why.act ? one.shownBy : [],
  );
  // Once the event was withdrawn or gone for the call, whether the rule still reads as broken would tell of a paper that it
  // can't see.
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  const isBroken = read.value.breachReads === "not_followed" && !stirred.some((one) => OF_NO_ACT.has(one));
  if (isBroken && shownBy.length > 0 && stillHeld(state, shownBy).length === 0) return removedFor(state, shownBy);
  const held = heldWhole(state, read.value.determination);
  if (isBroken && breachReads === "not_followed" && latest?.addressed === true && !isUnsettled(held)) return STANDS;
  const isShownOtherwise = breachReads === "followed" || breachReads === "asked_nothing";
  if (!isShownOtherwise || !isKnown(held, read.value)) return null;
  return { why: "no_breach", since: readsSince(held, read.value) };
}
/** Of a success; `unread` where whose acts show it can't be told. */
// canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
function successEnded(
  state: State,
  ctx: CallContext,
  project: Id<string>,
  of: Subject,
  gathered: Gathered | undefined,
): Ended | typeof STANDS | "unread" {
  const { id } = of;
  const later = replacedBy(state, id);
  if (later !== null) return { why: "replaced", since: successHeld(state, later)?.at ?? null };
  if (isShownNoMore(state, of)) return removedFor(state, evidenceOf(state, id));
  const refused = ownActRefused(state, ctx, gathered ?? { project, rests: new Map() }, evidenceOf(state, id));
  if (refused?.code === "own_acts_unreadable") return "unread";
  return refused?.code === "cause_own_act_only" ? { why: "own_acts_alone", since: null } : STANDS;
}

/** Which kind an outcome is, as the edition states it, and the determination where it is read. */
function kindOf(state: State, ctx: CallContext, { kind, id }: Subject): Pick<OutcomeOver, "is" | "determination"> {
  const { effects } = state.given;
  if (kind === "success") return { is: kind, determination: null };
  if (kind === "addressed") {
    const part = consequenceOf(effects, ctx, id);
    return { is: kind, determination: part.ok ? part.value.determination : null };
  }
  const cure = cureOf(effects, ctx, id);
  if (!cure.ok) return { is: kind, determination: null };
  return { is: "undone" in cure.value.by ? "undone" : kind, determination: cure.value.breach };
}

// canon:ar00xf — A tension found after publication leaves the signed edition as it is
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const outcomesOver =
  (given: State): DeterminationsForCases["over"] =>
  async (ctx, project, as) => {
    const state = given.during(ctx);
    const edition = publishedEdition(state.given.publication, as);
    if (!edition.ok || edition.value.project !== project) return null;
    const stated = publishedAs(state, project, as);
    const gathered = await outcomesGathered(
      state,
      project,
      stated.map(({ of }) => of),
    );
    const of = { project, as, stated, gathered, publishedAt: edition.value.publishedAt };
    const told = toldBy(state, ctx, of);
    if (told === null || !told.some(isStanding)) return told;
    const ofAll = new Set((toldBy(state, ownSight(state, project), of) ?? []).filter(isStanding).map(nameOf));
    return told.filter((one) => !isStanding(one) || ofAll.has(nameOf(one)));
  };
type Told = OutcomeOver | OutcomeStands | null;
const isStanding = (one: Told): one is OutcomeStands => one !== null && "stands" in one;
const nameOf = ({ is, carried }: OutcomeStands): string => `${is} ${carried}`;
/** What one sight is told of each thing that an edition states, the project's own among them. */
function toldBy(
  state: State,
  ctx: CallContext,
  of: {
    readonly project: Id<string>;
    readonly as: EditionRef;
    readonly stated: readonly Carried[];
    readonly gathered: ReadonlyMap<string, Gathered>;
    readonly publishedAt: Instant;
  },
): readonly Told[] | null {
  const { project, as, stated, gathered, publishedAt } = of;
  const reads = readsProject(state, ctx, project);
  if (reads === null) return null;
  const acts = actsOver(state, ctx, project, as);
  const rules = rulesOver(state, ctx, project, as);
  if (acts === null || rules === null) return null;
  const overs = [...acts, ...rules].map((one) =>
    one === null || "stands" in one ? one : { ...one, since: one.since ?? publishedAt },
  );
  const outcomes = stated.flatMap((one): readonly Told[] => {
    const showing = new Showing(state, ctx, project, reads);
    // Whether one that the call doesn't see is over or isn't, it is answered alike, and of the others no less is told.
    // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
    const isSeen = outcomeSeen(state, showing, one) !== null;
    // A cure is withheld from everybody once nobody sees its later act. Who knew that act is told of it as of a rule of it.
    if (!isSeen && !(one.of.kind === "cure" && isLaterGone(state, ctx, project, one.of.id))) return [null];
    const ended = isSeen ? endedOf(state, ctx, project, one, gathered) : EVENT_GONE;
    if (ended === "unread") return [null];
    if (ended === null) return [];
    const { is, determination } = kindOf(state, ctx, one.of);
    const its = { carried: one.carried, is, determination };
    // Public as the edition states them, so that nothing of them is kept from an owner.
    const says = writtenIn(state, one.carried)("says")?.words ?? null;
    // Where something of it is withheld, that it stands may be what that tells.
    if (ended === STANDS)
      return showing.withheld || !isOfKnown(state, project, one.of) ? [] : [{ ...its, says, stands: true }];
    // That an event was withdrawn was asked already of this call (`mayTellGone`).
    const isKept = showing.withheld && ended.why !== "event_withdrawn";
    return [
      {
        ...its,
        says,
        // Where something of it is withheld, why it ended may be what that tells, and so may when; that nothing is known of
        // it any more is told alone, and by it nobody reads that a document was removed who couldn't see that one.
        why: !isKept ? ended.why : OPEN.has(ended.why) ? "undetermined" : "not_told",
        since: (isKept ? null : ended.since) ?? publishedAt,
      },
    ];
  });
  return [...overs, ...outcomes];
}
function endedOf(
  state: State,
  ctx: CallContext,
  project: Id<string>,
  { of }: Carried,
  gathered: ReadonlyMap<string, Gathered>,
): Ended | typeof STANDS | "unread" | null {
  if (of.kind === "success") return successEnded(state, ctx, project, of, gathered.get(of.id));
  return of.kind === "cure" ? cureEnded(state, ctx, project, of) : harmEnded(state, ctx, of);
}
