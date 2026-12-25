// Judgments' acts on the core: a link from a judgment's passage to what it reads or requires, and a treatment a later
// judgment gives an earlier one, each written through the core as the caller's act, in one of judgments' own sets.
import { type PortionPath, parsePortionPath } from "@civicsmith/found-passages";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type * as N from "@civicsmith/substrate-norms";
import { type NormId, normOf, type Relation, writeRelation } from "@civicsmith/substrate-norms";
import { eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { kindName, LINK_KINDS, parseLinkJudgment, parseRecordTreatment, TREATMENTS } from "./declare.ts";
import { isJudgmentKind, stayUntil, stayWithin } from "./detail.ts";
import { accept, refuse, whyOf } from "./outcome.ts";
import { calendarDate, isObject, keysAre, passage } from "./shapes.ts";
import { isMember, type JudgmentsState } from "./state.ts";
import { field, pathFault, tells } from "./told.ts";

type Answer<T, Codes extends string> = Promise<Outcome<T, Codes, OffendingItems>>;

/** An end from outside: a norm's id and a portion's path, or `null` for the whole; `undefined` where it is of no
 *  shape. */
function end(value: unknown): { readonly norm: NormId; readonly path: PortionPath | null } | undefined {
  if (!isObject(value) || !keysAre(value, ["norm", "path"]) || typeof value.norm !== "string") return undefined;
  if (value.path === null) return { norm: value.norm as NormId, path: null };
  const path = parsePortionPath(value.path);
  return path.ok ? { norm: value.norm as NormId, path: path.path } : undefined;
}

/** The kind of a norm the call may see, or `null`. */
function kindOf(state: JudgmentsState, ctx: CallContext, norm: NormId): string | null {
  const read = normOf(state.given.norms, ctx, norm);
  return read.ok ? read.value.kind : null;
}

/** The core's refusals of a relation's write that an act of judgments may answer. */
type WriteCodes =
  | N.NotAMember
  | N.NormUnknown
  | N.PortionUnknown
  | N.RelationEndsRefused
  | N.RelationSelf
  | N.RelationUncited
  | N.CitationRefused
  | N.TextMalformed
  | N.DetailRefused
  | N.DetailNotTaken;

/** Writes a relation through the core as the caller's act, answering the core's refusal as the act's own. */
async function through(
  state: JudgmentsState,
  ctx: CallContext,
  write: Parameters<typeof writeRelation>[2],
): Answer<Relation, WriteCodes> {
  const written = await writeRelation(state.layer(), ctx, write);
  if (written.ok) return accept(written.value);
  switch (written.code) {
    case "not_a_member":
    case "norm_unknown":
    case "portion_unknown":
    case "relation_ends_refused":
    case "relation_self":
    case "relation_uncited":
    case "document_not_in_use":
    case "passage_outside_document":
    case "passages_unreadable":
    case "text_malformed":
    case "detail_refused":
    case "detail_not_taken":
      return refuse(written.code, whyOf(written));
    default:
      // Judgments' kinds are registered, never temporal, and name no event the core reads, so nothing else arises.
      throw new TypeError(`judgments: the core refused a relation (${written.code})`);
  }
}

/** Records a link from a judgment (a paragraph of it, or the whole) to a portion of a norm it reads or requires. */
// canon:s4mh9y — A court's link to the law it reads is interprets, applies or holds invalid, from its passage to a held law's portion
// canon:0n8ye2 — A fourth link, requires, runs from a decree paragraph or a court's or agency's order to a portion of a held policy
// canon:s4bj31 — A judgment's link is refused when its source is not a judgment
export async function linkJudgmentRun(
  state: JudgmentsState,
  ctx: CallContext,
  given: unknown,
): Answer<Relation, N.ArgumentsMalformed | C.LinkUnknown | C.NotAJudgment | C.PortionRequired | WriteCodes> {
  const args = parseLinkJudgment(given);
  if (!args.ok) return args;
  const from = end(args.value.from);
  const to = end(args.value.to);
  const cites = passage(args.value.cites);
  if (from === undefined || to === undefined || cites === null) return refuse("arguments_malformed");
  if (!isMember(ctx)) return refuse("not_a_member");
  const link = args.value.link as C.LinkKind;
  if (!LINK_KINDS.includes(link)) return refuse("link_unknown");
  const source = kindOf(state, ctx, from.norm);
  if (source === null || kindOf(state, ctx, to.norm) === null) return refuse("norm_unknown");
  if (!isJudgmentKind(source)) return refuse("not_a_judgment", tells(field("link_source")));
  if (to.path === null) return refuse("portion_required");
  return through(state, ctx, {
    kind: kindName(link),
    from,
    to,
    cites,
    effective: null,
    detail: null,
    reason: args.value.reason,
    proposal: null,
  });
}

/** Records what a later judgment did to an earlier one, citing the later judgment's passage; a stay with its end, a
 *  modification with the portion it changed. */
// canon:xh46j3 — A treatment records what a later decision did to an earlier one, citing its passage, effective at its stated start
// canon:t24bx4 — Treatment, of a decision
export async function recordTreatmentRun(
  state: JudgmentsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  Relation,
  | N.ArgumentsMalformed
  | C.TreatmentUnknown
  | C.NotAJudgment
  | C.TreatmentPathRefused
  | N.EventUnknown
  | N.DateMalformed
  | WriteCodes
> {
  const args = parseRecordTreatment(given);
  if (!args.ok) return args;
  const decision = end(args.value.decision);
  const cites = passage(args.value.cites);
  if (decision === undefined || cites === null) return refuse("arguments_malformed");
  if (!isMember(ctx)) return refuse("not_a_member");
  const treatment = args.value.treatment as C.Treatment;
  if (!TREATMENTS.includes(treatment)) return refuse("treatment_unknown");
  const by = args.value.by as NormId;
  const earlier = kindOf(state, ctx, decision.norm);
  const later = normOf(state.given.norms, ctx, by);
  if (earlier === null || !later.ok) return refuse("norm_unknown");
  const ends = [
    ...(isJudgmentKind(earlier) ? [] : [field("earlier_decision")]),
    ...(isJudgmentKind(later.value.kind) ? [] : [field("later_decision")]),
  ];
  if (ends.length > 0) return refuse("not_a_judgment", tells(...ends));
  if ((treatment === "modified") !== (decision.path !== null))
    return refuse("treatment_path_refused", pathFault(decision.path === null ? "path_missing" : "path_given"));
  // A stay's end of no shape, and an end given with another treatment, are the core's to refuse through judgments'
  // validator (`until_malformed`); a date of no calendar, an event unknown and a passage outside the later
  // judgment's text are refused here, where the act's own codes name them; the last by `stayWithin`, the check the
  // validator makes again for a stay proposed and taken up (`passage_not_in_text`).
  const until = treatment === "stayed" ? stayUntil(args.value.until) : null;
  if (treatment === "stayed" && until === null) {
    const date = isObject(args.value.until) ? args.value.until.date : undefined;
    if (typeof date === "string" && !calendarDate(date)) return refuse("date_malformed");
  }
  if (until !== null && "event" in until && !eventOf(state.given.time, ctx, until.event).ok)
    return refuse("event_unknown");
  if (until !== null && !stayWithin(until, later.value.held.state === "text" ? later.value.held.text : null))
    return refuse("relation_uncited");
  return through(state, ctx, {
    kind: kindName(treatment),
    from: { norm: by, path: null },
    to: decision,
    cites: cites as CitedPassage,
    effective: null,
    detail: (until ?? args.value.until) as N.RelationWrite["detail"],
    reason: args.value.reason,
    proposal: null,
  });
}
