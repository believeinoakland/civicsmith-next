// What was left out before the questions of a norm, as a statement tells it: once for each document, and none that was laid
// again since. The count that is printed and the list that a letter or a case gives are both taken from here.
import type { RuleQuestion } from "@civicsmith/found-rule-questions";
import { canonicalJson } from "@civicsmith/kernel-grammar";
import { countsHere, isGone } from "./counts.ts";
import type { WorkedOut } from "./outcome.ts";
import { documentsLaid, type LaidRow, type LeftOutRow, laidStill } from "./standing.ts";
import type { State } from "./state.ts";

/** One thing left out, with the documents of it and the kind it was laid as. */
export type Out = { readonly one: LeftOutRow; readonly documents: readonly string[]; readonly as: string | null };
const WHOLE = "whole";
/** How much of its documents a thing laid says: a document of one act alone the `whole`; a passage of one of many acts
 *  itself, and a look what it was searched for. Each is left out by itself, since what else is laid of the document says
 *  nothing of it. */
function partOf({ lays, slots: [slot] }: LaidRow, { settledBy }: RuleQuestion): string {
  if (lays === "look" || slot === undefined) return "look";
  if (settledBy.some((kind) => kind.ofOneAct && kind.document === slot.as)) return WHOLE;
  return `at ${slot.pieces.get("shows")?.address ?? ""}`;
}
/** What was left out of each question and not laid again since: of one left out more than once, the last alone. One that
 *  is gone, and that the copy itself had found to be beside the point, is none any more. */
export function outsOf(state: State, { rows, list, pair }: WorkedOut): readonly Out[] {
  const counts = (document: string) => countsHere(state, null, pair.project, document);
  return list.list.questions.flatMap((question) => {
    // Of a document that nobody laid, `null`, whatever is laid of it since is all that there is to say.
    const key = (document: string, part: string | null) => canonicalJson([document, part]);
    const still = laidStill(rows, question.question);
    const laidNow = new Set([
      ...documentsLaid(still).map((document) => key(document, null)),
      ...still.flatMap((row) => documentsLaid([row]).map((document) => key(document, partOf(row, question)))),
    ]);
    const isLaid = (document: string, part: string | null) =>
      laidNow.has(key(document, part)) || laidNow.has(key(document, WHOLE));
    const last = new Map<string, Out>();
    for (const one of rows.leftOut.filter((each) => each.question === question.question)) {
      const laid = rows.laid.find((row) => row.laid === one.laid);
      const documents = one.document === null ? documentsLaid(laid === undefined ? [] : [laid]) : [one.document];
      const as = laid?.slots[0]?.as ?? null;
      const part = laid === undefined ? null : partOf(laid, question);
      for (const document of documents) {
        const its = key(document, part);
        last.delete(its);
        if (!isLaid(document, part)) last.set(its, { one, documents: [document], as });
      }
    }
    return [...last.values()].filter(({ one, documents }) => !one.checked || documents.every(counts));
  });
}
/** Each document once of a question, as it is told: by what a member alone says of one of its passages, before what the
 *  copy found of another. */
function onceEach(outs: readonly Out[]): readonly Out[] {
  const each = new Map<string, Out>();
  for (const out of outs) {
    const its = canonicalJson([out.one.question, ...out.documents]);
    if (each.get(its)?.one.checked !== false || !out.one.checked) each.set(its, out);
  }
  return [...each.values()];
}
/** Those that a statement tells of, each once: what counts still, and within the team one that is gone for good too, by its
 *  id, since the member's word is all that is left of it. */
export const outsStated = (state: State, pair: WorkedOut["pair"], outs: readonly Out[]): readonly Out[] =>
  onceEach(outs).filter(({ documents }) =>
    documents.every((id) => countsHere(state, null, pair.project, id) || (state.mayGo === null && isGone(state, id))),
  );
