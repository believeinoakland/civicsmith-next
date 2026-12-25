// What a check's parameter and a detector's cite, judged before it is held.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { CitationRefused } from "@civicsmith/substrate-money";
import type { CheckParameter } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { isObject, keysAre, memberText, passage as passageOf } from "./shapes.ts";

/** What a parameter cites, from outside: a passage, judged as `citePassage` does, or the member's own word. */
// canon:g5cxf1 — A check's threshold or share is a cited parameter of its definition, never a default
export async function readCites(
  record: RecordHold,
  ctx: CallContext,
  value: unknown,
): Promise<Outcome<CheckParameter["cites"], "arguments_malformed" | CitationRefused, OffendingItems>> {
  if (isObject(value) && keysAre(value, ["passage"])) {
    const given = passageOf(value.passage);
    if (given === null) return refuse("arguments_malformed");
    const held = await citePassage(record, ctx, given);
    return held.ok ? accept({ passage: held.value }) : held;
  }
  const word = isObject(value) && keysAre(value, ["memberWord"]) ? memberText(value.memberWord) : null;
  return word === null ? refuse("arguments_malformed") : accept({ memberWord: word });
}
