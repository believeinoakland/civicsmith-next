// One determination in the form a case states it. It is made at once from what the record holds then, but for another
// team's work, which has to be waited for and is given.
import { canonicalJson, type Id, type JsonValue, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { RecordEvidence, StatedInCase } from "@civicsmith/slice-case-checks";
import type { CaseDetermination, DeterminedOn, NormJudged, SaidAndShown } from "@civicsmith/slice-case-document";
import {
  type DeterminationHeld,
  determinationOf,
  type NormShown,
  type RestsOnHeld,
} from "@civicsmith/slice-determinations";
import { acceptedFindings, acceptedWork, type ImportedFindingRef } from "@civicsmith/slice-import";
import { type QuestionId, questionOf } from "@civicsmith/slice-inquiry";
import { findingAt } from "@civicsmith/slice-publication";
import { entityOf } from "@civicsmith/substrate-entities";
import { normOf } from "@civicsmith/substrate-norms";
import { dateGiven, eventOf } from "@civicsmith/substrate-time";
import { ACT, ASKED, bindsBecause, COMPUTED, DONE, inForceBecause, isPiece } from "./said.ts";
import type { State } from "./state.ts";

type Accepted = Extract<DeterminedOn, { readonly from: "accepted" }>;
/** Another team's finding as the case states it, `null` where it can't be told. */
export type Work = Accepted | null;
export const workKey = ({ imported, edition, finding }: ImportedFindingRef): string =>
  JSON.stringify([imported, edition, finding]);

/** Waits for all a case says of another team's finding. */
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
export async function workOf(
  state: State,
  ctx: CallContext,
  stated: StatedInCase,
  ref: ImportedFindingRef,
): Promise<Work> {
  const { importing } = state.given;
  const accepted = await stated.accepted(ref);
  const facts = await acceptedWork(importing, ctx, ref);
  const finding = acceptedFindings(importing)(ref);
  if (accepted === null || !facts.ok || finding === null || !finding.inForce) return null;
  const said = facts.value.says?.matterStake ?? null;
  const stake =
    said === "stake_none"
      ? "none_declared"
      : said === null || said === "stake_untold" || "expungedBy" in said
        ? "not_read"
        : { says: said.says };
  // Nothing that comes with an edition says when it was published.
  return { from: "accepted", finding: ref.finding, claim: finding.claim, accepted, stake, publishedOn: null };
}

/** Why a determination is not given in the case's form: the call may not see all of it; or something of it can't be
 *  told now. */
export type NotStated = "unseen" | "unread";
type OfCase = { readonly case: Id<"CASE"> | null };

/** Whether the case states a question's finding in the text of that digest. */
export type IsStated = (question: QuestionId, sha256: Sha256Hex) => boolean;
/** The team's own findings that a determination rests on as this case states them, or as an earlier edition of the case
 *  did; it is of the case at all where there is one. One that rests on another version, which another case published,
 *  is that case's to state. */
export function restsHere(state: State, isStated: IsStated, of: OfCase, rests: readonly RestsOnHeld[]) {
  return rests.flatMap((on): QuestionId[] => {
    if (on.from !== "published") return [];
    const found = findingAt(state.given.publication, on.at, on.finding);
    const isHere = on.at.case === of.case || !found.ok || isStated(on.finding as QuestionId, found.value.sha256);
    return isHere ? [on.finding as QuestionId] : [];
  });
}

/** A finding a determination rests on; a held one has no form in a case. */
function restStated(
  state: State,
  stated: StatedInCase,
  works: ReadonlyMap<string, Work>,
  on: RestsOnHeld,
): DeterminedOn | null {
  if (on.from === "held") return null;
  if (on.from === "accepted") return works.get(workKey(on.finding)) ?? null;
  const found = findingAt(state.given.publication, on.at, on.finding);
  if (!found.ok) return null;
  const { sha256, claim, manifest, strength } = found.value;
  const here = stated.finding(on.finding, sha256);
  if (here !== null) return { from: "this_case", finding: here };
  const address = state.given.editionAddress(on.at);
  if (claim === null || address === null) return null;
  return {
    from: "published",
    case: on.at.case,
    edition: on.at.edition,
    finding: on.finding,
    claim,
    published: { manifest, address, strength },
  };
}

/** What the rows of a norm say on one side: what kind of thing shows it, and whether the case carries that. Pieces and
 *  calculations are asked of the case apart, since it says of each only where it stands. */
function sideStated(stated: StatedInCase, norm: NormShown, side: "asked" | "done"): SaidAndShown | null {
  const did = side === "asked" ? [] : norm.rows.flatMap((row) => (row.did === null ? [] : [row.did]));
  const pieces =
    side === "asked" ? norm.rows.map(({ requires }) => requires) : did.filter(isPiece).map(({ piece }) => piece);
  const computed = did.flatMap((one) => (isPiece(one) ? [] : [one.calculation]));
  const says: string[] = [];
  const asShown = (
    evidence: readonly RecordEvidence[],
    words: { readonly shown: string; readonly notCarried: string },
  ) => {
    const shownBy = once(stated.shownBy(evidence));
    if (shownBy.some((one) => !("notCarried" in one))) says.push(words.shown);
    if (shownBy.some((one) => "notCarried" in one)) says.push(words.notCarried);
    return shownBy;
  };
  const shownBy = once([
    ...asShown(
      pieces.map((piece) => ({ piece })),
      side === "asked" ? ASKED : DONE,
    ),
    ...asShown(
      computed.map((calculation) => ({ calculation })),
      COMPUTED,
    ),
  ]);
  return shownBy.length === 0 ? null : { says: says.join(" "), shownBy };
}
const once = <T>(all: readonly T[]): readonly T[] => [
  ...new Map(all.map((one) => [JSON.stringify(one), one])).values(),
];

function normStated(
  state: State,
  ctx: CallContext,
  stated: StatedInCase,
  office: string,
  norm: NormShown,
): NormJudged | NotStated {
  const { norms, inquiries } = state.given;
  const held = normOf(norms, ctx, norm.norm);
  const { inForce, binds, outcome } = norm;
  if (!held.ok || inForce === null || binds === null) return "unseen";
  const asked = sideStated(stated, norm, "asked");
  // One that doesn't read as it did is told by no case until a member has looked.
  if (outcome === "undetermined" || asked === null) return "unread";
  if (inForce.answer !== "in_force" && inForce.answer !== "undetermined") return "unread";
  const questions = outcome === "unclear" ? norm.questions.map((one) => questionOf(inquiries, ctx, one)) : [];
  if (questions.some(({ ok }) => !ok)) return "unseen";
  const { citation } = held.value;
  return {
    norm: norm.norm,
    title: citation,
    citedAs: citation,
    portion: norm.portion,
    inForce: { answer: inForce.answer, because: inForceBecause(inForce) },
    binding: { answer: binds.answer, body: office, because: bindsBecause(binds) },
    outcome,
    asked,
    done: sideStated(stated, norm, "done"),
    questions: questions.flatMap((one) => (one.ok ? [one.value.words] : [])),
  };
}

/** All that a case would say of a determination, as the call reads it, whether or not it stands; `null` where something
 *  of it is kept from the call. */
function readBy(state: State, ctx: CallContext, id: string): string | null {
  const { determinations, entities, inquiries, norms, time } = state.given;
  const read = determinationOf(determinations, ctx, id);
  if (!read.ok || read.value.withheld || read.value.act.event === null) return null;
  const { act, rests, norms: judged, cause } = read.value;
  const event = eventOf(time, ctx, act.event);
  const bodies = [act.office, ...act.actors.map(({ entity }) => entity)].map((one) => entityOf(entities, ctx, one));
  if (!event.ok || bodies.some(({ ok }) => !ok)) return null;
  const each = judged.map(({ norm, portion, outcome, determined, inForce, binds, rows, questions }) => {
    const held = normOf(norms, ctx, norm);
    const open = questions.map((one) => questionOf(inquiries, ctx, one));
    if (!held.ok || inForce === null || binds === null || open.some(({ ok }) => !ok)) return null;
    return [
      ...[norm, held.value.citation, portion, outcome, determined],
      ...[inForce.answer, inForceBecause(inForce), binds.answer, bindsBecause(binds)],
      rows.map(({ requires, did }) => [requires, did]),
      questions,
      open.map((one) => (one.ok ? [one.value.words] : [])),
    ];
  });
  if (each.includes(null)) return null;
  const labels = bodies.map((one) => (one.ok ? one.value.label : null));
  const said = [
    event.value.kind,
    dateGiven(event.value),
    labels,
    rests,
    each,
    cause?.says.words ?? null,
    cause?.shownBy,
  ];
  return canonicalJson(JSON.parse(JSON.stringify(said)) as JsonValue);
}
/** Whether the call reads of a determination what the whole record holds of it. Where it doesn't, as where a document
 *  kept from it says which day governs, or when a norm was in force, something is withheld from it. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function isReadWhole(state: State, ctx: CallContext, id: string): boolean {
  const read = readBy(state, ctx, id);
  return read !== null && read === readBy(state, state.given.whole(), id);
}

/** States a determination that stands; or says why the case can't. */
// canon:16nmcn — Determination
// canon:nh6ewp — The published form of an obligation-against-act finding
// canon:7qve85 — The determination judges the office's duty, and the people who acted are recorded as its actors
export function determinationStated(
  state: State,
  ctx: CallContext,
  stated: StatedInCase,
  held: DeterminationHeld,
  works: ReadonlyMap<string, Work>,
): CaseDetermination | NotStated {
  const { entities, time } = state.given;
  if (held.withheld || held.act.event === null) return "unseen";
  const event = eventOf(time, ctx, held.act.event);
  const office = entityOf(entities, ctx, held.act.office);
  const actors = held.act.actors.map(({ entity }) => entityOf(entities, ctx, entity));
  if (!event.ok || !office.ok || actors.some(({ ok }) => !ok)) return "unseen";
  const rests = held.rests.map((on) => restStated(state, stated, works, on));
  const norms = held.norms.map((norm) => normStated(state, ctx, stated, office.value.label, norm));
  if (norms.includes("unseen")) return "unseen";
  if (rests.includes(null) || norms.includes("unread")) return "unread";
  return {
    determination: held.determination,
    act: {
      what: ACT[event.value.kind],
      office: office.value.label,
      when: dateGiven(event.value),
      actedBy: [...new Set(actors.flatMap((one) => (one.ok ? [one.value.label] : [])))],
    },
    rests: once(rests as readonly DeterminedOn[]),
    norms: norms as readonly NormJudged[],
    cause: causeStated(stated, held) ?? "not_established",
    by: stated.credit(held.by),
    at: stated.moment(held.at),
  };
}
/** The cause where the case can show one: the act fell short, the member's words are held, and something that the case
 *  carries shows it. */
export function causeStated(stated: StatedInCase, { cause, norms }: DeterminationHeld): SaidAndShown | null {
  if (cause === null || cause.says.words === null) return null;
  if (!norms.some(({ outcome }) => outcome === "noncompliant")) return null;
  const shownBy = once(stated.shownBy(cause.shownBy));
  return shownBy.some((one) => !("notCarried" in one)) ? { says: cause.says.words, shownBy } : null;
}
