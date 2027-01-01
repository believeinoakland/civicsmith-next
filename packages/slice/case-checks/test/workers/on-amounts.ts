// A finding that rests on a calculation from amounts entered by hand, for a case to state it.
import { moveVersion, writeVersion } from "@civicsmith/slice-citing";
import { conclude, drawOn } from "@civicsmith/slice-project-stances";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { recordFact } from "@civicsmith/substrate-money";
import { TIPS, type World } from "@civicsmith/world";
import { cited, opened } from "@civicsmith/world/slice-inquiry";
import { first } from "./rules-by.ts";
import { pause, period } from "./support.ts";

/** A payment to a vendor, entered by hand, final by the paper that tells it; its amount from that paper, or from another
 *  money fact. */
export async function paid(w: World, document: string, figure: string, from?: string): Promise<string> {
  const source = from === undefined ? { passage: first(document) } : { fact: from };
  const { fact } = await w.done("ann", recordFact, {
    ...{ figure, kind: "payment", phase: "actual", stage: "paid", adjusts: null, basis: "cash" },
    standing: { standing: "final", words: "is final", passage: first(document) },
    period: { period, fiscal: null },
    ...{ debtPart: null, payer: { stated: false }, payee: { stated: true, asWritten: "Acme" }, balanceClass: null },
    ...{ buys: null, concerns: [], source, method: "typed", inquiry: null },
  } as never);
  return String(fact);
}

/** A finding on a calculation from amounts, cited knowingly as limited: this world can't tell to whom an amount is. */
export async function onCalculation(w: World, calculation: string): Promise<string> {
  const limited = true;
  const question = await opened(w, "How much more was paid at first?");
  const leg = await cited(w, question, { target: { kind: "calculation", calculation } } as never, { limited });
  const { seen } = await w.done("ann", readQuestion, { question });
  const version = { name: "first", description: "the account", claim: "More was paid at first" };
  await w.done("ann", writeVersion, {
    ...{ question, seen, derivedFrom: null, ...version },
    ...{ legs: [leg], grounds: [], regroupedWhy: null, drafted: null, limited },
  } as never);
  const moving = { question, version: "first", to: "accepted", reason: "It is how it stands.", limited };
  await w.done("ann", moveVersion, moving as never);
  await w.settle();
  await pause();
  const { stance } = await w.done("ann", drawOn, { project: TIPS, question } as never);
  await w.done("ann", conclude, {
    ...{ project: TIPS, question, version: "first", falsifier: { none: true }, falsifierDrafted: null },
    ...{ againstOffice: { against: false }, comment: null, limited, seen: null, was: stance.act },
  } as never);
  await w.settle();
  return question;
}
