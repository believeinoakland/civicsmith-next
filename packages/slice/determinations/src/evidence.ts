// What a statement is shown by: pieces and questions, judged as an act names them, and figures taken from calculations
// and money facts. What takes waiting is asked before the act's transaction, and all else is judged within it.

import type { Grade } from "@civicsmith/kernel-dimension";
import type { CallContext } from "@civicsmith/kernel-ops";
import { call } from "@civicsmith/kernel-ops";
import { cite, contentNamed, type NotCitableNow, type PieceAsked, type PieceNamed } from "@civicsmith/slice-content";
import { projectsDrawing, type Question } from "@civicsmith/slice-inquiry";
import {
  type CalculationId,
  calculationForCase,
  type Results,
  readCalculation,
  type Value,
} from "@civicsmith/substrate-analysis";
import { factOf } from "@civicsmith/substrate-money";
import type * as C from "../contract.ts";
import { pieceKey } from "./held.ts";
import { DETERMINATIONS_MAX } from "./limits.ts";
import { accept, each, type Judged, refuseOf } from "./outcome.ts";
import type { Eyes, View } from "./sight.ts";
import type { DeterminationsState } from "./state.ts";

type PieceRefused = "content_unknown" | NotCitableNow;

/** What was asked of other packages before the act's transaction, which can wait for nothing: whether each piece named
 *  may be cited now, and the stored results of each calculation. */
export type Asked = {
  readonly pieces: ReadonlyMap<string, PieceRefused | null>;
  readonly results: ReadonlyMap<string, Results | null>;
};

const NOT_CITABLE: readonly string[] = [
  "document_not_in_use",
  "reading_under_way",
  "nothing_captured",
  "text_waiting",
] satisfies readonly NotCitableNow[];

/** Why a piece can't be cited now, `null` where it can. Whoever writes a reference to a piece it knows by address asks
 *  `cite` for its place first. */
async function pieceRefused(
  state: DeterminationsState,
  ctx: CallContext,
  piece: PieceAsked,
): Promise<PieceRefused | null> {
  const [held = null] = contentNamed(state.given.contents, ctx, [piece as PieceNamed]);
  if (held === null || held.withdrawn) return "content_unknown";
  const cited = await cite(state.given.contents, ctx, held.document, held.place as never);
  if (cited.ok) return null;
  return NOT_CITABLE.includes(cited.code) ? (cited.code as NotCitableNow) : "content_unknown";
}

export async function askedOf(
  state: DeterminationsState,
  ctx: CallContext,
  named: { readonly pieces: readonly PieceAsked[]; readonly calculations?: readonly string[] },
): Promise<Asked> {
  const pieces = new Map<string, PieceRefused | null>();
  for (const piece of named.pieces)
    if (!pieces.has(pieceKey(piece))) pieces.set(pieceKey(piece), await pieceRefused(state, ctx, piece));
  const results = new Map<string, Results | null>();
  for (const calculation of named.calculations ?? []) {
    if (results.has(calculation)) continue;
    const read = await call(state.given.ops, ctx, readCalculation, { calculation });
    results.set(calculation, read.ok ? read.value.results : null);
  }
  return { pieces, results };
}

export const piecesIn = (evidence: readonly C.EvidenceAsked[]): readonly PieceAsked[] =>
  evidence.flatMap((one) => ("piece" in one ? [one.piece] : []));

/** A piece as the act that names it may keep it. One that came to be unseen since it was asked about is unknown. */
export function judgePiece(eyes: Eyes, asked: Asked, piece: PieceAsked): Judged<PieceNamed, PieceRefused> {
  const code = asked.pieces.get(pieceKey(piece));
  const held = code === null ? eyes.piece(piece as PieceNamed) : null;
  if (held !== null && !held.withdrawn) return accept({ document: held.document, address: held.address });
  return refuseOf(code ?? "content_unknown", [piece.document]);
}

export function judgeEvidence(
  eyes: Eyes,
  asked: Asked,
  evidence: readonly C.EvidenceAsked[],
): Judged<readonly C.Evidence[], C.EvidenceRefused | C.TooMany> {
  if (evidence.length > DETERMINATIONS_MAX.evidence) return refuseOf("too_many", ["evidence"]);
  return each(evidence, (one): Judged<C.Evidence, C.EvidenceRefused> => {
    if ("piece" in one) {
      const piece = judgePiece(eyes, asked, one.piece);
      return piece.ok ? accept({ piece: piece.value }) : piece;
    }
    const question = eyes.question(one.question);
    return question === null ? refuseOf("question_unknown", [one.question]) : accept({ question: question.id });
  });
}

// ---- questions ----

/** Whether a question has an answer standing, for a record of the project: its own conclusion, or that project's. */
// canon:gaggfp — That the harm follows from the act is a finding of its own, never inferred from sequence
export const isAnswered = (state: DeterminationsState, question: Question, project: string): boolean =>
  answersOf(state, question, project).length > 0;

/** The answers that stand on a question: when each was made, and the version it stands on. */
export function answersOf(
  state: DeterminationsState,
  question: Question,
  project: string,
): readonly { readonly at: string; readonly version: string | null }[] {
  const own = question.conclusion;
  const drawn = projectsDrawing(state.given.inquiries, question.id).find((one) => one.project === project)?.drawing;
  return [
    ...(own === null ? [] : [{ at: own.at as string, version: own.version }]),
    ...(drawn?.concluded == null ? [] : [{ at: drawn.concluded.at as string, version: drawn.stands?.version ?? null }]),
  ];
}

/** Whether any of the evidence shows something: a piece does, and a question only by an answer that stands. */
// canon:nh6ewp — The published form of an obligation-against-act finding
export const doesShow = (eyes: Eyes, project: string, evidence: readonly C.Evidence[]): boolean =>
  evidence.some((one) => {
    if ("piece" in one) return true;
    const question = eyes.question(one.question);
    return question !== null && isAnswered(eyes.state, question, project);
  });

// ---- figures ----

/** What a calculation answers as things stand, `null` for one the call may not see, or whose stored results can't be
 *  given without waiting. */
export function resultsOf(eyes: Eyes, calculation: CalculationId): (Results & { readonly grade: Grade }) | null {
  const read = calculationForCase(eyes.state.given.analysis, eyes.ctx, calculation);
  return read.ok ? { ...read.value.calculation.results, grade: read.value.calculation.grade.grade } : null;
}

/** A figure as a call reads it now, from its owner. */
// canon:5f7ksw — A consequence is computed from the record where it holds the figures, and otherwise assessed by a member
export function figureRead(view: View, from: C.FigureRead["from"]): C.FigureRead {
  const { eyes } = view;
  if ("calculation" in from) {
    const results = view.thing(from.calculation) === null ? null : resultsOf(eyes, from.calculation);
    return { from, value: results?.value ?? null, grade: results?.grade ?? null };
  }
  const seen = view.thing(from.fact) !== null;
  const fact = seen ? factOf(eyes.state.given.money, eyes.ctx, from.fact) : null;
  if (fact === null || !fact.ok || fact.value.withdrawn !== null) return { from, value: null, grade: null };
  return { from, value: { figure: fact.value.figure }, grade: fact.value.grade.reading };
}

/** Reads what a figure is to be computed from, and what it states now. */
export function judgeFigure(
  eyes: Eyes,
  asked: Asked,
  from: C.FigureFrom,
): Judged<{ readonly from: C.FigureRead["from"]; readonly value: Value }, "calculation_unknown" | "fact_unknown"> {
  if ("calculation" in from) {
    const results = asked.results.get(from.calculation) ?? null;
    if (results === null) return refuseOf("calculation_unknown", [from.calculation]);
    return accept({ from: { calculation: from.calculation as CalculationId }, value: results.value });
  }
  const fact = factOf(eyes.state.given.money, eyes.ctx, from.fact);
  if (!fact.ok || fact.value.withdrawn !== null) return refuseOf("fact_unknown", [from.fact]);
  return accept({ from: { fact: fact.value.id }, value: { figure: fact.value.figure } });
}

export const calculationsIn = (from: readonly C.FigureFrom[]): readonly string[] =>
  from.flatMap((one) => ("calculation" in one ? [one.calculation] : []));
