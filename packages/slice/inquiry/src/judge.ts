// Whether a leg can rest on what it names now: judged for a new citation, with all that takes waiting, before an act's
// transaction; and again within it, at once, for what may have moved since.
import { documentFacts } from "@civicsmith/intake-capture";
import { derivedRelationshipId, type RelationshipKindName } from "@civicsmith/kernel-dimension";
import { type Id, instantAt, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OutsideBound, RefusedWhy } from "@civicsmith/kernel-ops";
import { heldAndVisible, wholeRestriction } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import { type Leg, type LegTarget, readLegTarget } from "@civicsmith/slice-basis";
import { cite, contentNamed } from "@civicsmith/slice-content";
import { findingAt } from "@civicsmith/slice-publication";
import { gradeFactsOf } from "@civicsmith/substrate-analysis";
import { normOf, portionOf } from "@civicsmith/substrate-norms";
import { obligationOf, occurrenceAt } from "@civicsmith/substrate-obligations";
import type { LegUncitable, RestsAsked, TargetRefused } from "../contract.ts";
import { dayNow } from "./days.ts";
import { Reading } from "./earned.ts";
import { RETIRED } from "./ids.ts";
import { accept, refuse } from "./outcome.ts";
import { isLimited, legKey, type Question, questionOf } from "./question.ts";
import { Eyes, startedBy } from "./sight.ts";
import type { InquiryState } from "./state.ts";
import { LEG } from "./tables.ts";
import { plain } from "./values.ts";
import { restsOn } from "./write.ts";

export type Items = { readonly items?: readonly Id<string>[] } & RefusedWhy;

/** The question a leg is to be written in: its id, `null` for one not made yet, and the projects it is limited to. */
export type Into = { readonly id: Id<string> | null; readonly limitedTo: readonly Id<string>[] | null };
export const into = (state: InquiryState, question: Question): Into => ({
  id: question.id,
  limitedTo: isLimited(question) ? wholeRestriction(state.given.record, question.id) : null,
});

const isWithin = (inner: readonly string[], outer: readonly string[]): boolean =>
  inner.every((project) => outer.includes(project));

// ---- the circle ----

/** The questions between one a leg would rest on and the question that holds the leg, in order, through live legs and
 *  versions not rejected; `null` where none leads back. */
// canon:hhkkv6 — The basis is a directed acyclic graph, enforced at every write
export function circleFrom(state: InquiryState, holder: string, target: string): readonly string[] | null {
  if (holder === target) return [holder, holder];
  const from = new Map<string, string | null>([[target, null]]);
  const waiting = [target];
  for (let at = waiting.shift(); at !== undefined; at = waiting.shift()) {
    const rows = state.rows(
      sql`SELECT DISTINCT target FROM ${LEG} WHERE question = ${at} AND kind = 'inquiry' AND stands NOT IN ('withdrawn', 'rejected') ORDER BY target`,
    );
    for (const { target: next } of rows) {
      const id = String(next);
      if (id === holder) {
        const path = [holder];
        for (let one: string | null = at; one !== null; one = from.get(one) ?? null) path.unshift(one);
        return [holder, ...path];
      }
      if (from.has(id)) continue;
      from.set(id, at);
      waiting.push(id);
    }
  }
  return null;
}

// ---- at once ----

type Now = LegUncitable;

/** Why nothing newly rests on a target as things stand, `null` where something can. It waits for nothing: an
 *  occurrence is judged by its obligation, and a passage by whether it is held and stands. */
// canon:1zq178 — A retired object is not citable by any path
// canon:qcd0r4 — Nothing the team has retired may be cited
export function uncitable(
  state: InquiryState,
  ctx: CallContext,
  holder: Into,
  target: LegTarget,
): Outcome<true, Now, Items> {
  const { given } = state;
  switch (target.kind) {
    case "content": {
      const [piece = null] = contentNamed(given.contents, ctx, [target]);
      if (piece === null) return refuse("target_unknown");
      if (piece.withdrawn) return refuse("observation_withdrawn", { items: [target.document] });
      const [facts = null] = documentFacts(given.capturing, [target.document]);
      return facts?.state === "retired" ? refuse("target_retired", { items: [target.document] }) : accept(true);
    }
    case "inquiry": {
      const question = questionOf(state, ctx, target.inquiry);
      if (question === null) return refuse("target_unknown");
      if (RETIRED.includes(question.state)) return refuse("target_retired", { items: [question.id] });
      const limitedTo = isLimited(question) ? wholeRestriction(given.record, question.id) : null;
      if (limitedTo !== null && (holder.limitedTo === null || !isWithin(holder.limitedTo, limitedTo)))
        return refuse("rests_on_limited", { items: [question.id] });
      const circle = holder.id === null ? null : circleFrom(state, holder.id, question.id);
      if (circle === null) return accept(true);
      const eyes = new Eyes(state, ctx);
      return refuse("circle_found", { items: circle.filter((one) => !eyes.hides(one)) as Id<string>[] });
    }
    case "published_case": {
      const found = findingAt(given.publication, { case: target.case, edition: target.edition }, target.finding);
      if (!found.ok) return refuse("target_unknown");
      // canon:q990ap — A leg on an edition since deleted is undetermined until a member cites something else
      return found.value.standing.deletedBy === null
        ? accept(true)
        : refuse("target_retired", { items: [target.case] });
    }
    case "imported_finding":
      // canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
      return state.accepted?.(target)?.inForce === true
        ? accept(true)
        : refuse("acceptance_absent", { items: [target.imported] });
    case "standard": {
      const isHeld =
        target.portion === null
          ? normOf(given.norms, ctx, target.norm).ok
          : portionOf(given.norms, ctx, target.norm, target.portion).ok;
      return isHeld ? accept(true) : refuse("target_unknown");
    }
    case "calculation":
      return gradeFactsOf(given.analysis, ctx, target.calculation).ok ? accept(true) : refuse("target_unknown");
    case "occurrence": {
      const duty = obligationOf(given.obligations, ctx, target.obligation, dayNow(state));
      if (!duty.ok) return refuse("target_unknown");
      return duty.value.withdrawn === null ? accept(true) : refuse("target_retired", { items: [target.obligation] });
    }
    case "derived_connection":
      return new Reading(state).derives(target, ctx) === null ? refuse("connection_underived") : accept(true);
  }
}

/** Judges legs cited before as cited now, for a version written or taken up again, or a division: those the call may
 *  see are named by the code's items; for one it may not see the code is answered alone. `version` is where the
 *  question holds them, `null` for its live basis. */
export function uncitableAgain(
  state: InquiryState,
  ctx: CallContext,
  question: Question,
  version: string | null,
  legs: readonly Leg[],
): Outcome<true, Now, Items> {
  const eyes = new Eyes(state, ctx);
  const event = startedBy(state, question.id);
  const holder = into(state, question);
  for (const leg of legs) {
    const { target } = leg;
    const isSeen = eyes.seesTarget(target, event(version, legKey(leg)));
    const judged = uncitable(state, isSeen ? ctx : state.given.whole(), holder, target);
    if (!judged.ok) return isSeen ? judged : refuse(judged.code);
  }
  return accept(true);
}

// ---- before an act ----

/** What an act is told a leg rests on, read and judged. */
export type Citable = { readonly target: LegTarget; readonly limited: boolean };

// canon:yzbt2r — Content is made or found first, and the reference to it is written after, by its address
// canon:t8dwf6 — A portion means only that portion
async function read(
  state: InquiryState,
  ctx: CallContext,
  rests: RestsAsked,
): Promise<Outcome<LegTarget, TargetRefused, Items>> {
  if ("document" in rests) return placed(state, ctx, rests.document as Id<string>, rests.place);
  const target = readLegTarget(rests.target);
  if (!target.ok) return refuse(target.code);
  if (target.value.kind !== "content") return target;
  // A piece named by its address is cited as it was marked; its place is asked for first, since nothing newly rests on
  // a document held out of use, or on one still being read.
  const [piece = null] = contentNamed(state.given.contents, ctx, [target.value]);
  if (piece === null) return refuse("target_unknown");
  const again = await placed(state, ctx, piece.document, plain(piece.place));
  return again.ok ? target : again;
}

async function placed(
  state: InquiryState,
  ctx: CallContext,
  document: Id<string>,
  place: JsonValue | null,
): Promise<Outcome<LegTarget, TargetRefused, Items>> {
  const piece = await cite(state.given.contents, ctx, document, place);
  if (piece.ok) return accept({ kind: "content", document: piece.value.document, address: piece.value.address });
  if (piece.code === "document_unknown") return refuse("target_unknown");
  const { bounds } = piece;
  const outside = bounds !== undefined && "code" in bounds ? (bounds as unknown as OutsideBound) : undefined;
  const held = heldAndVisible(state.given.record, ctx, document);
  const heldFor = held.ok && held.value.held === "bundle" ? held.value.heldFor : null;
  return refuse(piece.code, {
    items: [document],
    ...(outside === undefined ? {} : { outside }),
    ...(piece.code === "document_not_in_use" && heldFor !== null ? { heldFor } : {}),
  });
}

/** Judges what a new leg is to rest on. `isKnown` says that the member cites something limited knowingly. */
export async function judgeTarget(
  state: InquiryState,
  ctx: CallContext,
  holder: Into,
  rests: RestsAsked,
  isKnown: boolean,
): Promise<Outcome<Citable, TargetRefused, Items>> {
  const asked = await read(state, ctx, rests);
  if (!asked.ok) return asked;
  const target = asked.value;
  if (target.kind === "derived_connection") {
    // canon:gy0ky6 — A hypothesis, a lead, a theme and an opinion are never legs, each refused by name
    if (target.relationship === TENSION) return refuse("leg_never");
    const { relationship, from, to, method, asOf } = target;
    const id = derivedRelationshipId(relationship as RelationshipKindName, from, to, { method, asOf });
    if (id !== (target.id as string)) return refuse("connection_underived");
  }
  const now = uncitable(state, ctx, holder, target);
  if (!now.ok) return now;
  if (target.kind === "occurrence") {
    const { obligation, occurrence } = target;
    const asOf = instantAt(state.now(), "second");
    const found = await occurrenceAt(state.given.obligations, ctx, { obligation, occurrence, asOf });
    if (!found.ok) return refuse("target_unknown");
  }
  const limited = limitedHere(state, holder, target);
  if (limited.length > 0 && !isKnown) return refuse("target_limited", { items: limited });
  return accept({ target, limited: limited.length > 0 });
}

/** A connection that says only that two things may conflict, which is a lead. */
const TENSION = "in_tension_with";

/** What a target names that is limited to projects which the question it would be cited in is not. */
// canon:wtjztg — The evidence stays shared, with named exceptions
export function limitedHere(state: InquiryState, holder: Into, target: LegTarget): readonly Id<string>[] {
  if (target.kind === "inquiry") return [];
  return restsOn(target).filter((id) => {
    const limitedTo = wholeRestriction(state.given.record, id);
    return limitedTo !== null && (holder.limitedTo === null || !isWithin(holder.limitedTo, limitedTo));
  });
}

/** The things that must be so of every leg another package opens a question with, at the moment it does. */
export function movedSince(
  state: InquiryState,
  ctx: CallContext,
  holder: Into,
  target: LegTarget,
  isKnown: boolean,
): Outcome<true, Now | "document_not_in_use" | "target_limited", Items> {
  const now = uncitable(state, ctx, holder, target);
  if (!now.ok) return now;
  if (target.kind === "content") {
    const held = heldAndVisible(state.given.record, ctx, target.document);
    if (held.ok && held.value.held === "bundle" && !held.value.inUse)
      return refuse("document_not_in_use", { items: [target.document] });
  }
  const limited = limitedHere(state, holder, target);
  return limited.length > 0 && !isKnown ? refuse("target_limited", { items: limited }) : accept(true);
}
