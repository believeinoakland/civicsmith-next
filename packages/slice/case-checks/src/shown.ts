// What an owner is shown of a case beside its faults: each document with what confirms it, each finding against the
// project's bar, and whom the case concerns.

import type { Id } from "@civicsmith/kernel-grammar";
import { againstBar } from "@civicsmith/slice-basis";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import { questionOf } from "@civicsmith/slice-inquiry";
import { calculationForCase } from "@civicsmith/substrate-analysis";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import { factOf } from "@civicsmith/substrate-money";
import { tiesConcerning } from "@civicsmith/substrate-organisations";
import type * as C from "../contract.ts";
import type { Composition } from "./compose.ts";
import { acknowledgedAct } from "./standing.ts";

/** Each document of the case, with who confirms its capture and which owner relies on it all the same. */
// canon:cg6zej — Publication ceremony
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
export function documentsShown({ making, pins }: Composition): readonly C.DocumentShown[] {
  const { state, project } = making;
  const acts = pins.acknowledged.flatMap((act) => acknowledgedAct(state, project, act) ?? []);
  return making.reach.materials.flatMap(({ material }) => {
    const one = making.stated(material);
    if (one === null) return [];
    const { lacking, accounts } = one.confirmed;
    const act = acts.find(({ kind, thing }) => kind === "self_attested" && thing === material);
    return [
      {
        document: material,
        grade: one.grade,
        coAttested: lacking.length === 0,
        lacking,
        acknowledged: act === undefined ? null : { by: act.by, at: act.at, reason: act.reason ?? "" },
        accounts: accounts.map(({ words, at, inTheCase }) => ({ words, at, inTheCase })),
      },
    ];
  });
}

/** Each finding the case puts forward against the project's bar; one whose strength can't be told is left out, since
 *  it is wanted. */
// canon:k1dpv8 — Every load-bearing finding of a case meets the project's bar
// canon:5ph26k — A case has no strength of its own
export function findingsWeighed(
  { chain, pins }: Composition,
  { bar }: Pick<CaseDocument, "bar">,
): readonly C.FindingWeighed[] {
  return pins.findings.flatMap(({ question, key, role }) => {
    const strength = chain.strengths.get(question);
    if (role === null || strength === undefined) return [];
    const against = againstBar(bar, strength);
    const below = role === "relied_on" && against.stands === "short" ? against.on : [];
    return [{ finding: question as C.FindingWeighed["finding"], key, role, strength, below }];
  });
}

/** Everyone the case concerns, each once: whom its questions are about, and whom the money facts it counts name as
 *  payee; and whether whoever prepares it declared a tie to them. */
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
export function concernsShown({ making, pins }: Composition): readonly C.ConcernsShown[] {
  const { ctx, state } = making;
  const { given } = state;
  const concerned = new Set<EntityId>();
  for (const { question } of pins.findings) {
    const read = questionOf(given.inquiries, ctx, question);
    if (read.ok)
      for (const subject of read.value.about) if ("entity" in subject) concerned.add(subject.entity as EntityId);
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
  for (const { calculation } of making.reach.calculations) countOf(calculation);
  const all = [...concerned];
  const tied = new Set(tiesConcerning(given.organisations, ctx, ctx.caller, all).map(({ to }) => to.entity));
  return all.flatMap((id) => {
    const entity = entityOf(given.entities, ctx, id);
    return entity.ok ? [{ entity: id, name: entity.value.label, declared: tied.has(id) }] : [];
  });
}
