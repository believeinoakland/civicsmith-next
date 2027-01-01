// An act of an office that a case sets beside a rule, for the cases that ask what the case says where a paper of another
// project tells the act, the rule or another law otherwise: the event that a public page dates, the determination of it, and
// what the slot of determinations answers of both.
import type { Id } from "@civicsmith/kernel-grammar";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import { drawCaseId } from "@civicsmith/slice-publication";
import type { EntityId } from "@civicsmith/substrate-entities";
import { askForDate, attest, setStatus } from "@civicsmith/substrate-time";
import { DUES, SECOND, TIPS, value, type Who, type World } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { publicationOf } from "@civicsmith/world/slice-publication";
import * as C from "../../contract.ts";
import { determinedOn, ruledBy } from "./ruled.ts";
import { conflicts, eventOn, first } from "./rules-by.ts";
import { choosing, composed, drafted, finding, kept, pause, type Rests, worded } from "./support.ts";
import { checksOf, NOTHING_DETERMINED, slotsOf } from "./world.ts";

/** A finding, and the determination of an act of the office on a day by a rule, which rests on it. `rests` is what the
 *  finding rests on beside a page of its own, and `looked` the documents of that. */
export async function judgedAct(
  w: World,
  rule: { readonly norm: string; readonly citedAs: string; readonly office: string },
  on: string,
  { rests = [], looked = [] }: { readonly rests?: readonly Rests[]; readonly looked?: readonly string[] } = {},
) {
  const { document: page } = await capture(w, "https://port.example.gov/pier", "The pier went unseen.");
  const { document: minutes } = await capture(w, "https://port.example.gov/minutes", `Signed on ${on}, by the Board.`);
  const event = await eventOn(w, minutes, on);
  const about = { about: [{ entity: rule.office }] as never };
  const question = await finding(w, [{ document: page, place: paragraph(0) }, ...rests], about);
  const determined = determinedOn(question, ruledBy(rule.norm, rule.citedAs));
  const determination = determined.determination as Id<string>;
  const acted = { first: on, last: on, shownBy: [minutes] };
  const slots = slotsOf(w);
  slots.offices = () => [{ determination, office: rule.office as EntityId, findings: [question as QuestionId], acted }];
  slots.determined = {
    ...NOTHING_DETERMINED,
    determinations: [determined],
    acts: [{ determination, event: event as Id<string>, from: [minutes], numbered: [], zone: null, fits: null }],
  };
  const draft = await drafted(w, [question], [page, ...looked]);
  const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
  const words = choosing([{ determination, norm: rule.norm as Id<string>, portion: null }], worded(question));
  const compose = async (who: Who = "ann") => {
    await pause();
    await w.pass(SECOND);
    return composed(w, draft, { as }, who, words);
  };
  /** Has an owner acknowledge every conflict that the case states. */
  const acknowledge = async () => {
    for (const { conflict, shown } of conflicts(await compose())) {
      const of = { conflict: String(conflict), finding: question };
      await w.done("ann", C.acknowledgeForCase, { project: TIPS, draft, shown: String(shown), of });
      await w.settle();
    }
  };
  return { question, determination, event, what: determined.act.what, draft, compose, acknowledge };
}
/** What a look at a prepared case finds: its causes, and whether something can't be told. */
export function lookedAt(w: World, prepared: ReturnType<typeof kept>) {
  const { causes, untold } = C.whatMoved(checksOf(w), prepared, null);
  return [causes, untold];
}
/** Has a paper of the other project give an event another day, or call it off. */
export async function saysOtherwise(
  w: World,
  event: string,
  when: { readonly value: string; readonly precision: string; readonly zone: string },
  status: "canceled" | null = null,
): Promise<string> {
  const text = status === null ? `It was on ${when.value}.` : `It is off, on ${when.value}.`;
  const { document } = await bring(w, text, { limitedTo: [DUES] });
  const passage = first(document);
  const { id: datedFact } = await w.done("ann", askForDate, {
    ...{ passage, kind: "meeting", value: when, method: "read" },
  } as never);
  const attestation = { datedFact, passage };
  await w.done("ann", attest, { event, attestation } as never);
  if (status !== null) await w.done("ann", setStatus, { event, status, attestation } as never);
  await w.settle();
  return document;
}
