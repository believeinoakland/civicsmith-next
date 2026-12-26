// Removing what may not be held. The act is `slice/action-dates`'; here are the words this family keeps of an action, which
// go by `slice/action-keeping`, and the copies that packages above keep of them, which those packages empty.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { HoldInPlace, HoldUnknown } from "@civicsmith/kernel-store";
import { type ActionWordsAsked, actionOfAct, entryOf } from "@civicsmith/slice-action-keeping";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";
import { accept, idsOf, isObject, refuse } from "./values.ts";

/** The acts that wrote the words of an entry, each told beside what it wrote, gone or not. */
function actsIn(shown: unknown): readonly C.ActionActId[] {
  if (Array.isArray(shown)) return shown.flatMap(actsIn);
  if (!isObject(shown)) return [];
  return typeof shown.act === "string" && "words" in shown
    ? [shown.act as C.ActionActId]
    : Object.values(shown).flatMap(actsIn);
}
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export async function copiesEmptied(
  state: State,
  ctx: CallContext,
  { action, acts, entries, ground, reason }: ActionWordsAsked,
): Promise<Outcome<true, C.NothingThere | HoldInPlace | HoldUnknown, OffendingItems>> {
  const wrote: C.ActionActId[] = [];
  const nothing: string[] = [];
  for (const act of acts) {
    const done = actionOfAct(state.handle, ctx, act);
    if (done?.action === action) wrote.push(done.act);
    else nothing.push(act);
  }
  for (const entry of entries) {
    const shown = entryOf(state.handle, ctx, entry);
    if (shown.ok && shown.value.action === action) wrote.push(...actsIn(shown.value));
    else nothing.push(entry);
  }
  if (nothing.length > 0) return refuse("nothing_there", { items: idsOf(...nothing) });
  const of = [...new Set(wrote)];
  for (const empty of state.copied.values()) {
    const done = await empty(ctx, of, ground, reason);
    if (!done.ok) return done;
  }
  return accept(true);
}
