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

/** What tells whom a case concerns: its findings and those beneath, its calculations, and the offices whose acts it sets
 *  beside a rule. */
export type Resting = {
  readonly findings: readonly Pick<Pins["findings"][number], "question">[];
  readonly calculations: readonly { readonly calculation: string }[];
  readonly concerned: Pins["concerned"];
};
/** Everyone the case concerns, each once: whom its questions are about, each office whose act a determination of it is
 *  of, and whom the money facts it counts name as payee; an office that was corrected as the one it really is. `null`
 *  where those offices couldn't be told: a tie that nobody looked for would else read as none. */
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
export function concernedBy(
  { given }: State,
  ctx: CallContext,
  { findings, calculations, concerned: offices }: Resting,
): readonly EntityId[] | null {
  if (offices === null) return null;
  const readAs = (one: string) => officeReadAs(given.organisations, one as EntityId);
  const concerned = new Set<EntityId>(offices.map(readAs));
  for (const { question } of findings) {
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
          concerned.add(readAs(fact.value.payee.entity));
      }
    }
  };
  for (const { calculation } of calculations) countOf(calculation as Id<"CALC">);
  return [...concerned];
}

/** Every tie that stands of the caller's own to anybody the case concerns, whether or not they disclosed it to the
 *  project; `null` where whom it concerns can't be told. Only their own session is told. */
// canon:1ttscf — A case concerning the tied entity discloses the tie at the attribution level the member chooses
export function declaredTies(state: State, ctx: CallContext, of: Resting) {
  const all = concernedBy(state, ctx, of);
  return all === null ? null : tiesConcerning(state.given.organisations, ctx, ctx.caller, all);
}
/** A mark over those ties: another once one was declared, withdrawn or is to be told otherwise. */
export function declaredMark(state: State, ctx: CallContext, of: Resting): Sha256Hex | null {
  const ties = declaredTies(state, ctx, of);
  if (ties === null) return null;
  const told = ties.map(({ id, attribution, at }) => [id, attribution, at]).sort();
  return sha256(canonicalJson(asJson(told)));
}
