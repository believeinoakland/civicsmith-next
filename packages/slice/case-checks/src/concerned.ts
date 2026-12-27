// Whom a case concerns, and the ties that whoever publishes it declared to any of them.
import { canonicalJson, type Id, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { questionOf } from "@civicsmith/slice-inquiry";
import { calculationForCase } from "@civicsmith/substrate-analysis";
import type { EntityId } from "@civicsmith/substrate-entities";
import { factOf } from "@civicsmith/substrate-money";
import { officeReadAs, tiesConcerning } from "@civicsmith/substrate-organisations";
import type { Pins } from "./pins.ts";
import type { State } from "./state.ts";
import { asJson } from "./values.ts";

type Findings = readonly Pick<Pins["findings"][number], "question" | "office">[];
type Calculations = readonly { readonly calculation: string }[];
/** Everyone the case concerns, each once: whom its questions are about, the office a finding is against, and whom the
 *  money facts it counts name as payee; an office that was corrected as the one it really is. */
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
export function concernedBy(
  { given }: State,
  ctx: CallContext,
  findings: Findings,
  calculations: Calculations,
): readonly EntityId[] {
  const concerned = new Set<EntityId>();
  const readAs = (one: string) => officeReadAs(given.organisations, one as EntityId);
  for (const { question, office } of findings) {
    if (office !== null) concerned.add(readAs(office));
    const read = questionOf(given.inquiries, ctx, question);
    if (read.ok) for (const subject of read.value.about) if ("entity" in subject) concerned.add(readAs(subject.entity));
  }
  const counted = new Set<string>();
  const countOf = (calculation: Id<"CALC">): void => {
    if (counted.has(calculation)) return;
    counted.add(calculation);
    const read = calculationForCase(given.analysis, ctx, calculation);
    if (!read.ok) return;
    for (const { ref } of read.value.calculation.inputs) {
      if ("calculation" in ref) countOf(ref.calculation as Id<"CALC">);
      if (!("moneyFacts" in ref)) continue;
      for (const id of ref.moneyFacts as readonly string[]) {
        const fact = factOf(given.money, ctx, id);
        if (fact.ok && fact.value.payee.stated && fact.value.payee.entity !== null)
          concerned.add(fact.value.payee.entity);
      }
    }
  };
  for (const { calculation } of calculations) countOf(calculation as Id<"CALC">);
  return [...concerned];
}

type Resting = Pick<Pins, "findings" | "calculations">;
/** Every tie that stands of the caller's own to anybody the case concerns, whether or not they disclosed it to the
 *  project. Only their own session is told. */
// canon:1ttscf — A case concerning the tied entity discloses the tie at the attribution level the member chooses
export const declaredTies = (state: State, ctx: CallContext, { findings, calculations }: Resting) =>
  tiesConcerning(state.given.organisations, ctx, ctx.caller, concernedBy(state, ctx, findings, calculations));
/** A mark over those ties: another once one was declared, withdrawn or is to be told otherwise. */
export const declaredMark = (state: State, ctx: CallContext, of: Resting): Sha256Hex =>
  sha256(
    canonicalJson(
      asJson(
        declaredTies(state, ctx, of)
          .map(({ id, attribution, at }) => [id, attribution, at])
          .sort(),
      ),
    ),
  );
