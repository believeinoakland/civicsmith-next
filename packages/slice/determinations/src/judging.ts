// What a determination states, judged in the order it states it: the act and its office, the findings it rests on, each
// norm with its rows and the questions an unclear outcome leaves open, the cause, and the comparison drawn on.

import { type PortionPath, parsePortionPath } from "@civicsmith/found-passages";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type { PieceAsked, PieceNamed } from "@civicsmith/slice-content";
import type { ImportedFindingRef } from "@civicsmith/slice-import";
import { openFor, type QuestionId } from "@civicsmith/slice-inquiry";
import { type EditionRef, findingAt, publishedEdition } from "@civicsmith/slice-publication";
import type { CalculationId } from "@civicsmith/substrate-analysis";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import { isMeasure, type NormId, normOf, portionOf } from "@civicsmith/substrate-norms";
import { type Event, eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { comparisonDrawn } from "./comparing.ts";
import { type Asked, askedOf, calculationsIn, doesShow, judgeEvidence, judgePiece, piecesIn } from "./evidence.ts";
import { type HeldNorm, type HeldRest, type HeldRow, normKey, type SaysDetermination } from "./held.ts";
import { DETERMINATIONS_MAX, DETERMINATIONS_TEXT_MAX } from "./limits.ts";
import { accept, each, type Items, type Judged, refuse, refuseOf } from "./outcome.ts";
import type { Penned } from "./penned.ts";
import type { Eyes } from "./sight.ts";
import { isAccepted, normAnswers, type Placed } from "./standing.ts";
import type { DeterminationsState } from "./state.ts";
import { lineOf } from "./values.ts";

const { statement: STATEMENT, note: NOTE } = DETERMINATIONS_TEXT_MAX;
const tooMany = (over: C.TooManyOf) => refuseOf("too_many", [over]);

// ---- the act ----

export type ActJudged = { readonly event: Event; readonly office: EntityId };

// canon:ca7gvc — The act a determination judges is an event
// canon:7qve85 — The determination judges the office's duty, and the people who acted are recorded as its actors
export function judgeAct(
  { state, ctx }: Eyes,
  asked: { readonly event: string; readonly office: string },
): Judged<ActJudged, "event_unknown" | "entity_unknown" | C.NotAnOffice> {
  const event = eventOf(state.given.time, ctx, asked.event);
  if (!event.ok) return refuseOf("event_unknown", [asked.event]);
  const office = entityOf(state.given.entities, ctx, asked.office);
  if (!office.ok) return refuseOf("entity_unknown", [asked.office]);
  if (office.value.kind !== "office") return refuseOf("not_an_office", [asked.office]);
  return accept({ event: event.value, office: office.value.id });
}

// ---- what it rests on ----

// canon:zx7qjw — A determination rests on published, held or accepted findings
function judgeFinding(eyes: Eyes, project: string, asked: C.FindingAsked): Judged<HeldRest, C.FindingRefused> {
  const { publication, held } = eyes.state.given;
  if (asked.from === "published") {
    const at = { case: asked.case, edition: asked.edition } as EditionRef;
    const edition = publishedEdition(publication, at);
    if (!edition.ok) return refuseOf("edition_unknown", [asked.case]);
    const { newest, withdrawn, deletedBy } = edition.value.standing;
    const stands =
      deletedBy !== null
        ? "deleted"
        : withdrawn
          ? "withdrawn"
          : newest !== null && newest > asked.edition
            ? "superseded"
            : null;
    if (stands !== null) return refuseOf("edition_not_standing", [at.case, stands]);
    const finding = findingAt(publication, at, asked.finding as QuestionId);
    if (!finding.ok) return refuseOf("finding_unknown", [asked.finding]);
    return accept({ from: "published", at, finding: finding.value.finding });
  }
  if (asked.from === "held") {
    const found = held.findings(eyes.ctx, project, asked.finding);
    const one = found.held.find(({ preparation }) => preparation === asked.preparation);
    if (one !== undefined) return accept({ from: "held", ...one });
    return refuseOf(found.untold ? "held_untold" : "not_held", [asked.finding]);
  }
  const ref = {
    kind: "imported_finding",
    imported: asked.imported,
    edition: asked.edition,
    finding: asked.finding,
  } as ImportedFindingRef;
  return eyes.thing(ref.imported) && isAccepted(eyes.state, ref)
    ? accept({ from: "accepted", finding: ref })
    : refuseOf("not_accepted", [asked.imported]);
}
export function judgeFindings(
  eyes: Eyes,
  project: string,
  asked: readonly C.FindingAsked[],
): Judged<readonly HeldRest[], C.FindingsMissing | C.FindingRefused | C.TooMany> {
  if (asked.length === 0) return refuse("findings_missing");
  if (asked.length > DETERMINATIONS_MAX.findings) return tooMany("findings");
  const read = each(asked, (one) => judgeFinding(eyes, project, one));
  if (!read.ok) return read;
  return accept([...new Map(read.value.map((rest) => [JSON.stringify(rest), rest])).values()]);
}

// ---- each norm ----

/** A norm named with a portion of it, as the record holds them. */
export function judgeNorm(
  { state, ctx }: Eyes,
  asked: { readonly norm: string; readonly portion: string | null },
): Judged<{ readonly norm: NormId; readonly portion: PortionPath | null }, "norm_unknown" | "portion_unknown"> {
  const { norms } = state.given;
  const norm = normOf(norms, ctx, asked.norm as NormId);
  if (!norm.ok) return refuseOf("norm_unknown", [asked.norm]);
  const { id } = norm.value;
  if (asked.portion === null) return accept({ norm: id, portion: null });
  const path = parsePortionPath(asked.portion);
  const portion = path.ok ? portionOf(norms, ctx, id, path.path) : null;
  if (portion === null || !portion.ok) return refuseOf("portion_unknown", [asked.norm]);
  return accept({ norm: id, portion: portion.value.path });
}

/** Whether a norm may be found so of the act: the member may read its text, it was in force then, and it binds the
 *  office where the outcome is that it was not kept. */
// canon:rp75ea — A norm is a measure only when its text is held and the viewer may read it, and whatever judges an act asks that first
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
// canon:fn3v54 — A determination of noncompliance is refused against a benchmark, and against a norm whose binding is undetermined
export function judgeForce(
  eyes: Eyes,
  { event, office }: { readonly event: Placed; readonly office: EntityId },
  asked: Pick<HeldNorm, "norm" | "portion" | "outcome">,
): Judged<true, "norm_unknown" | C.NormNotAMeasure | C.NormNotInForce | C.NormNotBinding | C.NormBindingUndetermined> {
  const measure = isMeasure(eyes.state.given.norms, eyes.ctx, asked.norm);
  if (!measure.ok) return refuseOf("norm_unknown", [asked.norm]);
  if (!measure.value.measure) return refuseOf("norm_not_a_measure", [asked.norm]);
  const read = normAnswers(eyes, asked, event, office);
  if (read === null) return refuseOf("norm_unknown", [asked.norm]);
  const { answer } = read.inForce;
  if (answer === "not_in_force" || answer === "overridden") return refuseOf("norm_not_in_force", [asked.norm]);
  if (asked.outcome !== "noncompliant" || read.binds.answer === "binds") return accept(true);
  return refuseOf(read.binds.answer === "benchmark" ? "norm_not_binding" : "norm_binding_undetermined", [asked.norm]);
}

type RowRefused = C.EvidenceRefused | "calculation_unknown" | C.DenominatorMissing | C.TextMalformed;
/** The rows of a comparison with one norm. */
// canon:rq3rct — Measuring conduct against a norm
export function judgeRows(
  eyes: Eyes,
  asked: Asked,
  rows: readonly C.RowAsked[],
  penned: Penned,
  under: number,
): Judged<readonly HeldRow[], RowRefused> {
  return each(rows, (row, place): Judged<HeldRow, RowRefused> => {
    const requires = judgePiece(eyes, asked, row.requires);
    if (!requires.ok) return requires;
    const did = judgeDid(eyes, asked, row.did);
    if (!did.ok) return did;
    const note = penned.takeOrNull(`note ${under} ${place}`, row.note, NOTE);
    if (!note.ok) return note;
    return accept({ requires: requires.value, did: did.value, reading: row.reading, note: note.value });
  });
}
function judgeDid(
  eyes: Eyes,
  asked: Asked,
  did: C.DidAsked | null,
): Judged<HeldRow["did"], C.EvidenceRefused | "calculation_unknown" | C.DenominatorMissing> {
  if (did === null) return accept(null);
  if ("piece" in did) {
    const piece = judgePiece(eyes, asked, did.piece);
    return piece.ok ? accept({ piece: piece.value as PieceNamed }) : piece;
  }
  const results = asked.results.get(did.calculation) ?? null;
  if (results === null) return refuseOf("calculation_unknown", [did.calculation]);
  if (results.denominator === null) return refuseOf("denominator_missing", [did.calculation]);
  return accept({ calculation: did.calculation as CalculationId });
}

type OpenRefused = C.QuestionsMissing | C.QuestionNotOpen | "question_unknown" | "person_unacknowledged";
/** The questions an unclear outcome leaves open, those asked anew opened with the act. */
// canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
function judgeQuestions(
  eyes: Eyes,
  tx: Transaction,
  project: string,
  { office }: ActJudged,
  { outcome, questions }: C.NormAsked,
  named: (place: number) => string,
): Judged<readonly QuestionId[], OpenRefused | C.TextMalformed | C.TooMany | "arguments_malformed"> {
  if (outcome !== "unclear") return questions.length === 0 ? accept([]) : refuse("arguments_malformed");
  if (questions.length === 0) return refuse("questions_missing");
  if (questions.length > DETERMINATIONS_MAX.questions) return tooMany("questions");
  const read = each(questions, (one, place): Judged<QuestionId, OpenRefused | C.TextMalformed> => {
    if ("question" in one) {
      const question = eyes.question(one.question);
      if (question === null) return refuseOf("question_unknown", [one.question]);
      return question.state === "open" ? accept(question.id) : refuseOf("question_not_open", [question.id]);
    }
    const words = lineOf(one.ask.words, NOTE);
    if (words === null) return refuse("text_malformed");
    const opened = openFor(eyes.state.given.opener, tx, eyes.ctx, {
      words,
      drafted: one.ask.drafted,
      project: project as Parameters<typeof openFor>[3]["project"],
      about: [{ entity: office }],
      acknowledged: one.acknowledged,
      of: named(place),
      surfaced: null,
      legs: null,
      concludesItself: false,
    });
    if (opened.ok) return accept(opened.value.question);
    if (opened.code === "person_unacknowledged" || opened.code === "text_malformed")
      return refuse(opened.code, { items: opened.items ?? [] });
    throw new TypeError(`determinations: a question was not opened (${opened.code})`);
  });
  return read.ok ? accept([...new Set(read.value)]) : read;
}

// ---- the whole ----

/** Everything a determination names that is asked of other packages before the act's transaction. */
export async function askedByDetermination(
  state: DeterminationsState,
  ctx: CallContext,
  { act, norms, cause }: Pick<C.DeterminationAsked, "act" | "norms" | "cause">,
): Promise<Asked> {
  const rows = norms.flatMap((one) => one.rows).slice(0, DETERMINATIONS_MAX.rows);
  const did = rows.flatMap((row) => (row.did === null ? [] : [row.did]));
  const pieces: readonly PieceAsked[] = [
    ...act.shownBy.slice(0, DETERMINATIONS_MAX.evidence),
    ...rows.map(({ requires }) => requires),
    ...did.flatMap((one) => ("piece" in one ? [one.piece] : [])),
    ...piecesIn((cause?.shownBy ?? []).slice(0, DETERMINATIONS_MAX.evidence)),
  ];
  const figures = calculationsIn(did.filter((one): one is { calculation: string } => "calculation" in one));
  return askedOf(state, ctx, { pieces, calculations: figures });
}

type Refused = C.DeterminationRefused | C.TextMalformed | "arguments_malformed" | C.ActDiffers;
export type Draft = ActJudged & { readonly says: SaysDetermination };

// canon:c4nwjv — A determination names one act and one or more norms, with an outcome for each norm
// canon:rkdgqw — A determination is made only against a norm held in the team's own record
export function judgeDetermination(
  eyes: Eyes,
  tx: Transaction,
  project: string,
  stated: Omit<C.DeterminationAsked, "project">,
  asked: Asked,
  penned: Penned,
  /** The act that the determination it takes the place of judges. */
  before: { readonly event: string; readonly office: string } | null,
): Outcome<Draft, Refused, Items> {
  const act = judgeAct(eyes, stated.act);
  if (!act.ok) return act;
  if (before !== null && (act.value.event.id !== before.event || act.value.office !== before.office))
    return refuse("act_differs");
  if (stated.act.shownBy.length === 0) return refuse("act_unshown");
  if (stated.act.shownBy.length > DETERMINATIONS_MAX.evidence) return tooMany("evidence");
  const shownBy = each(stated.act.shownBy, (piece) => judgePiece(eyes, asked, piece));
  if (!shownBy.ok) return shownBy;
  const rests = judgeFindings(eyes, project, stated.findings);
  if (!rests.ok) return rests;

  const { norms } = stated;
  if (norms.length === 0) return refuse("norms_malformed");
  if (norms.length > DETERMINATIONS_MAX.norms) return tooMany("norms");
  if (norms.reduce((sum, { rows }) => sum + rows.length, 0) > DETERMINATIONS_MAX.rows) return tooMany("rows");
  const met = new Set<string>();
  const judged = each(norms, (one, place): Judged<HeldNorm, Refused> => {
    const named = judgeNorm(eyes, one);
    if (!named.ok) return named;
    const key = normKey(named.value.norm, named.value.portion);
    if (met.has(key)) return refuseOf("norms_malformed", [named.value.norm]);
    met.add(key);
    const force = judgeForce(eyes, act.value, { ...named.value, outcome: one.outcome });
    if (!force.ok) return force;
    const rows = judgeRows(eyes, asked, one.rows, penned, place);
    if (!rows.ok) return rows;
    const questions = judgeQuestions(eyes, tx, project, act.value, one, (at) => `${penned.act} ${place} ${at}`);
    if (!questions.ok) return questions;
    return accept({ ...named.value, outcome: one.outcome, rows: rows.value, questions: questions.value });
  });
  if (!judged.ok) return judged;

  const cause = judgeCause(eyes, project, stated.cause, judged.value, asked, penned);
  if (!cause.ok) return cause;
  const comparison = stated.comparison === null ? null : comparisonDrawn(eyes, project, stated.comparison, act.value);
  if (stated.comparison !== null && comparison === null) return refuse("comparison_unknown");
  return accept({
    ...act.value,
    says: {
      shownBy: shownBy.value,
      rests: rests.value,
      norms: judged.value,
      cause: cause.value,
      comparison,
      why: null,
    },
  });
}

// canon:nh6ewp — The published form of an obligation-against-act finding
function judgeCause(
  eyes: Eyes,
  project: string,
  cause: C.CauseAsked | null,
  norms: readonly HeldNorm[],
  asked: Asked,
  penned: Penned,
): Judged<SaysDetermination["cause"], Refused> {
  if (cause === null) return accept(null);
  if (!norms.some(({ outcome }) => outcome === "noncompliant")) return refuse("cause_of_no_breach");
  const says = penned.take("cause", cause.says, STATEMENT);
  if (!says.ok) return says;
  const shownBy = judgeEvidence(eyes, asked, cause.shownBy);
  if (!shownBy.ok) return shownBy;
  if (!doesShow(eyes, project, shownBy.value)) return refuse("cause_unshown");
  return accept({ says: says.value, shownBy: shownBy.value });
}
