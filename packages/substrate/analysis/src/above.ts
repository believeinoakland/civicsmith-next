// What the package of the proposals, above this one, asks: a recipe judged without being made, the name a workbook's
// sheet is held under, what a member takes up done with that package's mark in the same transaction, and what stands
// behind the names it keeps.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type { Analysis, AnalysisTaking, CalculationId, RecipeFor, RecipeJudged, StandsBehind } from "../contract.ts";
import { focusAllowed, hypothesisFence } from "./acts.ts";
import { Beneath, readAmong } from "./behind.ts";
import { judgeCalculation } from "./calculations.ts";
import { askedOf } from "./compute.ts";
import { behindOf } from "./documents.ts";
import { calculationRow, inputsOf, refSeen } from "./inputs.ts";
import { accept, refuse } from "./outcome.ts";
import { isObject, keysAre } from "./shapes.ts";
import { AnalysisState, isMember } from "./state.ts";
import { judgeLintNote, sheetOfWorkbook } from "./workbooks.ts";

const PARTS: readonly (keyof RecipeFor)[] = ["question", "kind", "terms", "period", "inputs", "recipe"];

export function judgeRecipe(
  analysis: Analysis,
  ctx: CallContext,
  given: unknown,
): Outcome<RecipeJudged, "arguments_malformed"> {
  const state = AnalysisState.of(analysis).serve();
  if (!isObject(given) || !keysAre(given, PARTS)) return refuse("arguments_malformed");
  const { question, kind, terms, period, inputs: listed, recipe } = given;
  if (typeof question !== "string" || typeof kind !== "string" || !Array.isArray(listed) || !isObject(recipe))
    return refuse("arguments_malformed");
  const inputs = inputsOf(listed);
  if (inputs === null) return refuse("arguments_malformed");
  const asked = askedOf({ question, kind, terms, period, inputs, recipe, threshold: null });
  return accept({
    inputs,
    unseen: inputs.filter(({ ref }) => !refSeen(state, ctx, ref)).map(({ name }) => name),
    terms: "ok" in asked ? null : asked.terms,
    behind: () => behindOf(state, ctx, { refs: inputs.map(({ ref }) => ref) }),
  });
}

export async function sheetHeldAs(
  analysis: Analysis,
  ctx: CallContext,
  at: { readonly calculation: string; readonly sheet: string },
): Promise<Outcome<string | null, "workbook_unknown">> {
  const state = AnalysisState.of(analysis).serve();
  const row = calculationRow(state, ctx, at.calculation);
  if (row === null || row.workbook === null) return refuse("workbook_unknown");
  return accept(await sheetOfWorkbook(state, ctx, at));
}

/** What makes what is taken up, once it is judged: the calculation, or the note, which makes nothing. */
type Act = (tx: Transaction) => CalculationId | null;

/** Judges what is taken up, and returns what writes it. */
async function judged(state: AnalysisState, ctx: CallContext, makes: AnalysisTaking<never>["makes"]) {
  if ("recipe" in makes) {
    const { question, kind, terms, period, inputs, recipe } = makes.recipe;
    if (typeof question !== "string" || typeof kind !== "string" || !Array.isArray(inputs))
      return refuse("arguments_malformed");
    const fence = hypothesisFence(state, [inputs]);
    if (fence !== null) return fence;
    const made = { question, kind, terms, period, inputs, recipe, methodNote: makes.methodNote };
    // Whoever takes no part in the project that it was proposed in makes it in none.
    // canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
    const focus = focusAllowed(state, ctx, makes.project) ? makes.project : null;
    return judgeCalculation(state, ctx, { ...made, threshold: null, evidenceOf: [], focus });
  }
  const noted = judgeLintNote(state, ctx, makes.noted);
  if (!noted.ok) return noted;
  return accept<Act>((tx) => {
    noted.value.write(tx);
    return null;
  });
}

// canon:fxd85v — Another package's handle may join a transaction open in the same scope
export async function takeUpInAnalysis<C extends string>(
  analysis: Analysis,
  ctx: CallContext,
  { makes, open, mark }: AnalysisTaking<C>,
) {
  const state = AnalysisState.of(analysis).serve();
  if (!isMember(ctx)) return refuse("not_a_member");
  const act = await judged(state, ctx, makes);
  if (!act.ok) return act;
  const closed = open();
  if (closed !== null) return refuse(closed);
  return state.transact(ctx, (tx): Outcome<{ readonly made: CalculationId | null }, C> => {
    const made = act.value(tx);
    const marked = mark(tx, made);
    return marked.ok ? accept({ made }) : marked;
  });
}

// canon:2fvj3r — Expunging
export function standsBehind(
  analysis: Analysis,
  ctx: CallContext,
  noted: (id: string) => readonly string[],
): (names: readonly string[], documents: readonly Id<string>[]) => StandsBehind {
  const state = AnalysisState.of(analysis).serve();
  const beneath = new Beneath(state, noted);
  return (names, documents) => {
    const behind = beneath.behind(names);
    return {
      documents: documents.filter((document) => behind.has(document)),
      lost: (documents.length === 0 ? [] : beneath.gone(ctx, behind))
        .filter((id) => !beneath.isNoted(id))
        .map((id) => ({ id: id as Id<string>, readIn: readAmong(state, ctx, id, documents) })),
    };
  };
}
