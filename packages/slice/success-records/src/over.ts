// Which outcomes that a published edition states the team stands by no longer, and why. Nothing of it is kept: it is worked
// out as it is asked, by what the whole record holds, and told only of an outcome that the call sees.
import { compareInstants, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { consequenceOf, cureOf } from "@civicsmith/slice-breach-effects";
import type { DeterminationsForCases, OutcomeOver } from "@civicsmith/slice-case-checks";
import type { CureShown, DeterminationHeld } from "@civicsmith/slice-determinations";
import { publishedEdition } from "@civicsmith/slice-publication";
import { readsProject, Showing } from "./eyes.ts";
import { heldWhole } from "./once.ts";
import { type Carried, evidenceOf, outcomeSeen, outcomesGathered, publishedAs, type Subject } from "./outcomes.ts";
import type { Gathered } from "./own-acts.ts";
import type { State } from "./state.ts";
import { ownActRefused, replacedBy, successHeld } from "./successes.ts";

/** What ended an outcome, and since when, `null` where the record keeps no instant of it. */
type Ended = Pick<OutcomeOver, "why"> & { readonly since: Instant | null };
type Norm = { readonly norm: string | null; readonly portion: string | null };

const isOf = (one: Norm, { norm, portion }: Norm): boolean => one.norm === norm && one.portion === portion;
/** Since when a norm of a determination reads as it does: when the last outcome it had went, or else since it was made. */
function readsSince(held: DeterminationHeld | null, of: Norm): Instant | null {
  if (held === null) return null;
  const had = held.norms.find((one) => isOf(one, of))?.had ?? [];
  return had.reduce((last, { until }) => (compareInstants(until, last) > 0 ? until : last), held.at);
}
const isUnsettled = (held: DeterminationHeld | null): boolean => held === null || held.standing.is === "undetermined";

/** Of a cure. One that was linked anew stands for the one that the edition states: of an act undone any other such word of
 *  the office, and of a later act that same one. */
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
function cureEnded(state: State, id: string): Ended | null {
  const read = cureOf(state.given.effects, state.given.whole(), id);
  if (!read.ok || read.value.stands) return null;
  const { breach, by, ended, because } = read.value;
  const held = heldWhole(state, breach);
  const isAlike = (one: CureShown): boolean =>
    "undone" in by ? "undone" in one.by : "followed" in one.by && one.by.followed === by.followed;
  if (held?.curedBy.some((one) => one.stands && isOf(one, read.value) && isAlike(one))) return null;
  if (ended !== null) return { why: "link_ended", since: ended.at };
  // While a determination reads undetermined nothing is known to be over, and an item of its own tells of it.
  // canon:8ghvb1 — Undetermined is a first-class answer
  if (isUnsettled(held)) return null;
  if (because === "breach_reads_otherwise") return { why: "no_breach", since: readsSince(held, read.value) };
  if (because === "act_reads_otherwise") {
    const later = "followed" in by ? heldWhole(state, by.followed) : null;
    return isUnsettled(later) ? null : { why: "later_act_otherwise", since: readsSince(later, read.value) };
  }
  if (because === "not_the_office" || because === "order_untold") return { why: because, since: null };
  // Its paper is held no more, which says nothing of whether the act was undone.
  return null;
}
/** Of a harm that was put right. The same said anew, in other words or by other papers, still holds. */
// canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
function harmEnded(state: State, id: string): Ended | null {
  const { effects, whole } = state.given;
  const read = consequenceOf(effects, whole(), id);
  if (!read.ok) return null;
  const { replacedBy: by, addressed, determination, breachReads } = read.value;
  if (by !== null) {
    const later = consequenceOf(effects, whole(), by);
    return { why: "replaced", since: later.ok ? later.value.at : null };
  }
  const [latest] = addressed;
  if (latest?.addressed === false) return { why: "said_otherwise", since: latest.at };
  const held = heldWhole(state, determination);
  if (isUnsettled(held) || breachReads === "not_followed") return null;
  return { why: "no_breach", since: readsSince(held, read.value) };
}
/** Of a success; `unread` where whose acts show it can't be told. */
// canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
function successEnded(
  state: State,
  ctx: CallContext,
  project: Id<string>,
  id: string,
  gathered: Gathered | undefined,
): Ended | "unread" | null {
  const later = replacedBy(state, id);
  if (later !== null) return { why: "replaced", since: successHeld(state, later)?.at ?? null };
  const refused = ownActRefused(state, ctx, gathered ?? { project, rests: new Map() }, evidenceOf(state, id));
  if (refused?.code === "own_acts_unreadable") return "unread";
  return refused?.code === "cause_own_act_only" ? { why: "own_acts_alone", since: null } : null;
}

/** Which kind an outcome is, as the edition states it, and the determination where it is read. */
function kindOf(state: State, { kind, id }: Subject): Pick<OutcomeOver, "is" | "determination"> {
  const { effects, whole } = state.given;
  if (kind === "success") return { is: kind, determination: null };
  if (kind === "addressed") {
    const part = consequenceOf(effects, whole(), id);
    return { is: kind, determination: part.ok ? part.value.determination : null };
  }
  const cure = cureOf(effects, whole(), id);
  if (!cure.ok) return { is: kind, determination: null };
  return { is: "undone" in cure.value.by ? "undone" : kind, determination: cure.value.breach };
}

// canon:ar00xf — A tension found after publication leaves the signed edition as it is
// canon:8ghvb1 — Undetermined is a first-class answer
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
    const reads = readsProject(state, ctx, project);
    if (reads === null) return null;
    const over: OutcomeOver[] = [];
    for (const one of stated) {
      const showing = new Showing(state, ctx, project, reads);
      // Whether one that the call doesn't see is over or isn't, it is answered alike.
      // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
      if (outcomeSeen(state, showing, one) === null) return null;
      const ended = endedOf(state, ctx, project, one, gathered);
      if (ended === "unread") return null;
      if (ended === null) continue;
      const { is, determination } = kindOf(state, one.of);
      over.push({
        carried: one.carried,
        is,
        determination,
        // Where something of it is withheld, why it ended may be what that tells.
        why: showing.withheld ? "not_told" : ended.why,
        since: ended.since ?? edition.value.publishedAt,
      });
    }
    return over;
  };
function endedOf(
  state: State,
  ctx: CallContext,
  project: Id<string>,
  { of: { kind, id } }: Carried,
  gathered: ReadonlyMap<string, Gathered>,
): Ended | "unread" | null {
  if (kind === "success") return successEnded(state, ctx, project, id, gathered.get(id));
  return kind === "cure" ? cureEnded(state, id) : harmEnded(state, id);
}
