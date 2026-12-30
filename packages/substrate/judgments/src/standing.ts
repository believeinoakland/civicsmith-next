// Whether a decision still stands on a date: read from the treatments later judgments gave it that the call may see,
// each taking effect at the later judgment's stated start, read now and never stored. Writes nothing.
import { type PortionPath, parsePortionPath, portionRelation } from "@civicsmith/found-passages";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type * as N from "@civicsmith/substrate-norms";
import {
  type Norm,
  type NormId,
  normOf,
  type PortionUnknown,
  portionOf,
  type Relation,
  relationsAt,
} from "@civicsmith/substrate-norms";
import { dateGiven, eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { ENDING_TREATMENTS, parseStillStanding, TREATMENT_SET } from "./declare.ts";
import { isJudgmentKind, stayUntil } from "./detail.ts";
import { accept, refuse } from "./outcome.ts";
import { calendarDate, dayOf } from "./shapes.ts";
import { JudgmentsState } from "./state.ts";
import { field, tells } from "./told.ts";

type Answer<T, Codes extends string> = Promise<Outcome<T, Codes, OffendingItems>>;

/** The treatment a relation of the set records. */
export const treatmentOf = (relation: Relation): C.Treatment => relation.kind.slice("court_".length) as C.Treatment;

/** The day an event happened, as the call may read it, or `null` where it has no single day, where the call may not see
 *  it, and where time says that the event gives none, being put off or canceled. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
function eventDay(state: JudgmentsState, ctx: CallContext, event: string): string | null {
  const read = eventOf(state.given.time, ctx, event);
  return read.ok ? dayOf(dateGiven(read.value)) : null;
}

/** The day a judgment's stated start falls on, or `null` where its start is not stated, rests on an event with no
 *  single day, or names no single day. */
// canon:xh46j3 — A treatment records what a later decision did to an earlier one, citing its passage, effective at its stated start
function startOf(state: JudgmentsState, ctx: CallContext, norm: Norm): string | null {
  const start = norm.period.start;
  if (!start.stated) return null;
  return "event" in start ? eventDay(state, ctx, start.event) : dayOf(start.date);
}

/** Where a stay ends: a day, or `null` where its end is not stated or rests on an event with no day the call reads. */
function stayEnd(state: JudgmentsState, ctx: CallContext, relation: Relation): string | null {
  const until = stayUntil(relation.detail);
  if (until === null || "stated" in until) return null;
  return "date" in until ? until.date : eventDay(state, ctx, until.event);
}

/** How a modification at `changed` reaches the portion asked: `all` of it, where it changed that or what holds it; `unsettled`,
 *  where it changed a part of it, or the paths don't say; `null`, not at all. A judgment isn't numbered as a law is. */
// canon:8ghvb1 — Undetermined is a first-class answer
function reachOf(changed: PortionPath | null, path: PortionPath): "all" | "unsettled" | null {
  const relation = changed === null ? "same" : portionRelation(changed, path, false);
  if (relation === "apart") return null;
  return relation === "same" || relation === "within" ? "all" : "unsettled";
}

/** Answers whether the decision (or one of its portions) stands on the date, from the treatments as read. */
// canon:b8a7g7 — Whether a decision still stands on a date is answered standing, not standing or undetermined, never by default
// canon:8ghvb1 — Undetermined is a first-class answer
function answer(
  state: JudgmentsState,
  ctx: CallContext,
  read: readonly C.TreatmentRead[],
  path: PortionPath | null,
  date: string,
): { readonly answer: C.StandingReason; readonly changed: readonly PortionPath[] } {
  const on = (one: C.TreatmentRead) => one.effective !== null && one.effective <= date;
  const kind = (one: C.TreatmentRead) => treatmentOf(one.treatment);
  const reach = (one: C.TreatmentRead) => (path === null ? null : reachOf(one.treatment.to.path, path));
  const modifications = read.filter((one) => kind(one) === "modified" && on(one));
  const changed =
    path === null ? [...new Set(modifications.map((one) => one.treatment.to.path as PortionPath))].sort() : [];
  const by = (list: readonly C.TreatmentRead[]) => list.map((one) => one.treatment);
  const done = (reason: C.StandingReason) => ({ answer: reason, changed });

  const ended = read.filter((one) => ENDING_TREATMENTS.includes(kind(one)) && on(one));
  if (ended.length > 0) return done({ state: "not_standing", why: "ended", by: by(ended) });
  const stays = read.filter((one) => kind(one) === "stayed" && on(one));
  const ends = new Map(stays.map((one) => [one, stayEnd(state, ctx, one.treatment)]));
  const inEffect = stays.filter((one) => {
    const until = ends.get(one);
    return until !== null && until !== undefined && date < until;
  });
  if (inEffect.length > 0) return done({ state: "not_standing", why: "stayed", by: by(inEffect) });
  const modified = modifications.filter((one) => reach(one) === "all");
  if (modified.length > 0) return done({ state: "not_standing", why: "modified", by: by(modified) });
  const partly = modifications.filter((one) => reach(one) !== null);
  if (partly.length > 0) return done({ state: "undetermined", why: "modified_in_part", by: by(partly) });
  // A treatment that would decide, whose effective date the call cannot read.
  const deciding = (one: C.TreatmentRead) =>
    ENDING_TREATMENTS.includes(kind(one)) ||
    ["stayed", "affirmed", "rehearing_granted"].includes(kind(one)) ||
    (kind(one) === "modified" && reach(one) !== null);
  const unstated = read.filter((one) => one.effective === null && deciding(one));
  if (unstated.length > 0) return done({ state: "undetermined", why: "start_unstated", by: by(unstated) });
  const openEnded = stays.filter((one) => ends.get(one) === null);
  if (openEnded.length > 0) return done({ state: "undetermined", why: "stay_end_unstated", by: by(openEnded) });
  // A rehearing granted is pending until its outcome, an affirmance or an ending treatment, takes effect on or after
  // it and on or before the date; a stay, a modification or another rehearing granted is no outcome of it.
  const outcome = (one: C.TreatmentRead) => kind(one) === "affirmed" || ENDING_TREATMENTS.includes(kind(one));
  const pending = read.filter(
    (one) =>
      kind(one) === "rehearing_granted" &&
      on(one) &&
      !read.some((other) => outcome(other) && on(other) && (other.effective as string) >= (one.effective as string)),
  );
  if (pending.length > 0) return done({ state: "undetermined", why: "rehearing_pending", by: by(pending) });
  const affirmed = read.filter((one) => kind(one) === "affirmed" && on(one));
  if (affirmed.length > 0) return done({ state: "standing", why: "affirmed", by: by(affirmed) });
  return done({ state: "undetermined", why: "history_unread", by: [] });
}

/** The decision's treatments the call may see, each with the day it took effect. */
function treatmentsRead(state: JudgmentsState, ctx: CallContext, decision: NormId): readonly C.TreatmentRead[] {
  const held = relationsAt(state.given.norms, ctx, decision, TREATMENT_SET);
  if (!held.ok) throw new TypeError(`judgments: the core refused a decision's treatments (${held.code})`);
  return held.value
    .filter((one) => one.to.norm === decision)
    .map((treatment) => {
      const later = normOf(state.given.norms, ctx, treatment.from.norm);
      return { treatment, effective: later.ok ? startOf(state, ctx, later.value) : null };
    });
}

export function standing(
  judgments: C.Judgments,
  ctx: CallContext,
  decision: NormId,
  path: PortionPath | null,
  date: string,
): Outcome<C.StandingAnswer, N.NormUnknown | C.NotAJudgment | PortionUnknown | N.DateMalformed> {
  return standingOf(JudgmentsState.of(judgments), ctx, decision, path, date);
}

function standingOf(
  state: JudgmentsState,
  ctx: CallContext,
  decision: NormId,
  path: PortionPath | null,
  date: string,
): Outcome<C.StandingAnswer, N.NormUnknown | C.NotAJudgment | PortionUnknown | N.DateMalformed> {
  const norm = normOf(state.given.norms, ctx, decision);
  if (!norm.ok) return norm;
  if (!isJudgmentKind(norm.value.kind)) return refuse("not_a_judgment", tells(field("decision")));
  if (path !== null) {
    const portion = portionOf(state.given.norms, ctx, decision, path);
    if (!portion.ok) return refuse("portion_unknown");
  }
  if (!calendarDate(date)) return refuse("date_malformed");
  const treatments = treatmentsRead(state, ctx, decision);
  const read = answer(state, ctx, treatments, path, date);
  // A treatment that went with a letter's old file was told of both judgments, so of this one too.
  // canon:tnxf4b — The removal of cited material is never silent
  const { removed } = norm.value;
  return accept({ decision, path, date, answer: read.answer, treatments, changed: read.changed, removed });
}

export async function stillStandingRun(
  state: JudgmentsState,
  ctx: CallContext,
  given: unknown,
): Answer<C.StandingAnswer, N.ArgumentsMalformed | N.NormUnknown | C.NotAJudgment | PortionUnknown | N.DateMalformed> {
  const args = parseStillStanding(given);
  if (!args.ok) return args;
  let path: PortionPath | null = null;
  if (args.value.path !== null) {
    const parsed = parsePortionPath(args.value.path);
    if (!parsed.ok) return refuse("arguments_malformed");
    path = parsed.path;
  }
  return standingOf(state, ctx, args.value.decision as NormId, path, args.value.date);
}
