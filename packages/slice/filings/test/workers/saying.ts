// Preparing, reading and approving a text as a member does, by the ops alone.
import assert from "node:assert/strict";
import type { ActionId } from "@civicsmith/slice-action";
import { value, type Who, type World } from "@civicsmith/world";
import {
  approveText,
  beforeApproving,
  beforePreparing,
  type OutgoingShown,
  prepareText,
  readOutgoing,
  recordTextSent,
  reviseText,
  type TextAsked,
  type TextPurpose,
} from "../../contract.ts";
import { words } from "./world.ts";

export const OWN: TextPurpose = { for: "action" };
export const says = (text: string, more: Partial<TextAsked> = {}): TextAsked => ({
  ...{ words: words(text), fills: {}, marks: [], language: "en", namesBallot: false, answerBy: null },
  given: null,
  ...more,
});
/** Ends what the platform counts as one storage operation, which it stops at 30 seconds, as requests are apart. */
const pause = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));
/** How the passages that the record gives read to a member, which goes with what they state in place of one. */
export const givenTo = async (w: World, action: ActionId, purpose: TextPurpose = OWN, who: Who = "ann") =>
  (await w.done(who, beforePreparing, { action, purpose })).seen;
type Given = Partial<TextAsked> & { readonly purpose?: TextPurpose; readonly who?: Who };
/** Has a member prepare a text for an action, in their own words unless a test gives a template's. */
export async function prepare(
  w: World,
  action: ActionId,
  text: string,
  { purpose = OWN, who = "ann", ...more }: Given = {},
) {
  await pause();
  const given = more.fills?.act === undefined ? null : await givenTo(w, action, purpose, who);
  return (await w.done(who, prepareText, { action, purpose, states: says(text, { given, ...more }) })).text;
}
export const readAs = async (
  w: World,
  text: string,
  who: Who = "ann",
  version: number | null = null,
): Promise<OutgoingShown> => (await w.done(who, readOutgoing, { text, version })).text;
export async function revise(w: World, text: string, now: string, { who = "ann", ...more }: Given = {}) {
  const { seen, action, purpose } = await readAs(w, text, who);
  const given = more.fills?.act === undefined ? null : await givenTo(w, action, purpose, who);
  return (await w.done(who, reviseText, { text, seen, states: says(now, { given, ...more }) })).text;
}
export async function approve(w: World, text: string, who: Who = "ann") {
  await pause();
  const { seen } = await readAs(w, text, who);
  return w.done(who, approveText, { text, seen, credit: { level: "team" } });
}
/** What a member is told would refuse their approval, checked against what the act itself answers: the first of it. */
export async function refusals(w: World, text: string, who: Who = "ann") {
  await pause();
  const { refusedFor } = await w.done(who, beforeApproving, { text });
  await pause();
  const { seen } = await readAs(w, text, who);
  const answer = await w.ask(who, approveText, { text, seen, credit: { level: "team" } });
  const [first] = refusedFor;
  assert.equal(answer.ok ? undefined : answer.code, first?.code);
  if (!answer.ok && first !== undefined) {
    const facts = ("facts" in answer ? answer.facts : []) as readonly { name: string; value: unknown }[];
    const named = (name: string) => (facts ?? []).filter((one) => one.name === name).map((one) => one.value);
    assert.deepEqual([named("sentence"), named("blank")], [first.sentences, first.blanks]);
  }
  return refusedFor;
}
/** What a member asks as they record that a version was sent, on a day, as a document holds it. */
export const sending = (text: string, version: number, document: string, on = "2026-05-20") => ({
  ...{ text, version, document },
  sent: {
    ...{ at: { value: on, precision: "day", zone: "America/Halifax" } as const, by: "email", stage: null },
    ...{ spokenBy: null, answers: null, receipt: null, next: null },
  },
});
export const send = async (w: World, text: string, version: number, document: string, who: Who = "ann") =>
  value(await w.ask(who, recordTextSent, sending(text, version, document))).text;
