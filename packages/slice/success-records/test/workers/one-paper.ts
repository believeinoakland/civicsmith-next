// An act that one paper alone attests, and a paper out of some owners' sight that attests it too.

import { lay } from "@civicsmith/slice-norm-answers";
import { askForDate, holdEventFound } from "@civicsmith/substrate-time";
import { DUES, TIPS, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { type breach, day } from "./support.ts";

export const ON = "2024-07-03";
/** A determination of an act that one paper alone attests, which everybody sees and which is laid before the rule's questions too, so
 *  that judging it brings no other paper of the act. */
export async function onePaper(
  w: World,
  its: Its,
  words: string,
  outcome: "compliant" | "noncompliant" = "noncompliant",
) {
  const says = [words, "The total price is £72,000.", "The Supplier is a private company."];
  const { document } = await bring(w, says.join("\n\n"));
  const by = { document, extent: paragraph(0) };
  const { id: act } = await w.done("ann", holdEventFound, {
    ...{ kind: "award", status: "scheduled", passage: by, directness: "direct", where: null, concerns: [] },
    within: null,
    date: { passage: by, kind: "meeting", value: day(ON), method: "read" },
  } as never);
  const of = { project: TIPS, event: act, office: its.office, norm: its.norm, portion: null, drafted: null };
  for (const [question, para] of [["over_limit", 1] as const, ["with_public_body", 2] as const]) {
    const laid = { document, as: "signed_contract", marks: [await passage(w, document, 0)], dated: null };
    const lays = { lays: "passage", of: laid, shows: await passage(w, document, para), day: null, votes: null };
    await w.done("ann", lay, { ...of, question, lays } as never);
  }
  const determination = await its.determined(outcome, act as string);
  return { act: act as string, document: document as string, determination };
}
type Its = Awaited<ReturnType<typeof breach>>;
/** What dates an act by a paper of another project, which bo doesn't see. */
export async function hidden(w: World, words = `Of our other project: it was signed on ${ON}.`) {
  const { document } = await bring(w, words, { limitedTo: [DUES] });
  const passage = { document, extent: paragraph(0) };
  const read = { passage, kind: "meeting", value: day(ON), method: "read" };
  const { id: datedFact } = await w.done("ann", askForDate, read as never);
  return { datedFact, passage, document: document as string };
}
