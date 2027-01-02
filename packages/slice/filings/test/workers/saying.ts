// Preparing, reading and approving a text as a member does, by the ops alone.
import assert from "node:assert/strict";
import type { ActionId, Reason } from "@civicsmith/slice-action";
import { value, type Who, type World } from "@civicsmith/world";
import {
  approveText,
  type BeforeApproving,
  beforePreparing,
  type ListPlace,
  type ListSaid,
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
/** What a member is told before they approve the latest version of a text that isn't sent, as its page reads it. */
export const approving = async (w: World, text: string, who: Who = "ann"): Promise<BeforeApproving> =>
  (await w.done(who, readOutgoing, { text, version: null })).approving ?? assert.fail("a text that nobody approves");
/** A reason for each sentence that an approver is asked about and gave none for yet. */
export async function staying(w: World, text: string, who: Who = "ann") {
  const { stays } = await approving(w, text, who);
  const why = { words: "We know it from our own work.", drafted: null };
  return stays.flatMap(({ sentence, said }) => (said === null ? [{ sentence, why }] : []));
}
/** Each detail that an approver is asked about, left in. */
export const leaving = async (w: World, text: string, who: Who = "ann") =>
  (await approving(w, text, who)).details.map(({ words: told, document }) => ({ words: told, document, stays: true }));
type Nobody = readonly {
  readonly document: string;
  readonly says: ListSaid | { readonly publicAt: ListPlace<string, string> };
  readonly why: Reason;
}[];
export async function approve(w: World, text: string, who: Who = "ann", listsNobody: Nobody = []) {
  const stays = await staying(w, text, who);
  const details = await leaving(w, text, who);
  const { seen } = await readAs(w, text, who);
  return w.done(who, approveText, { text, seen, credit: { level: "team" }, stays, details, listsNobody });
}
/** What a member is told would refuse their approval, checked against what the act itself answers: the first of it. */
export async function refusals(w: World, text: string, who: Who = "ann", listsNobody: Nobody = []) {
  const { refusedFor } = await approving(w, text, who);
  const { seen } = await readAs(w, text, who);
  const stays = await staying(w, text, who);
  const details = await leaving(w, text, who);
  const answer = await w.ask(who, approveText, { text, seen, credit: { level: "team" }, stays, details, listsNobody });
  const [first] = refusedFor;
  assert.equal(answer.ok ? undefined : answer.code, first?.code);
  if (!answer.ok && first !== undefined) {
    const facts = ("facts" in answer ? answer.facts : []) as readonly { name: string; value: unknown }[];
    const named = (name: string) => (facts ?? []).filter((one) => one.name === name).map((one) => one.value);
    assert.deepEqual([named("sentence"), named("blank")], [first.sentences, first.blanks]);
    if (first.documents !== undefined) assert.deepEqual("items" in answer && answer.items, first.documents);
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
