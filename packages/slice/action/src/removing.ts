// Removing what may not be held. The act is `slice/action-dates`'; here are the words this family keeps of an action, which
// go by `slice/action-keeping`, and the copies that packages above keep of them, which those packages empty.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { HoldInPlace, HoldUnknown } from "@civicsmith/kernel-store";
import {
  ACTION_PAGE_MAX,
  type ActionWordsAsked,
  actionOfAct,
  deedsOf,
  entryOf,
} from "@civicsmith/slice-action-keeping";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";
import { accept, idsOf, must, refuse } from "./values.ts";

/** What wrote no word of an entry it was done on: the link to what arose, and an expunging, whose reason is its own. */
const WORDLESS: ReadonlySet<C.ActionDeed["did"]> = new Set(["linked", "expunged"]);
/** The acts that wrote words of the entries named, gone or not, those since replaced too: each act done on one, by the
 *  action's history. */
function actsOn(state: State, ctx: CallContext, action: string, entries: ReadonlySet<string>): C.ActionActId[] {
  const wrote: C.ActionActId[] = [];
  let before: { readonly at: C.ActionDeed["at"]; readonly act: string } | null = null;
  for (;;) {
    const deeds: readonly C.ActionDeed[] = must(
      deedsOf(state.handle, ctx, action, before, ACTION_PAGE_MAX),
      "the history of an action that a member sees",
    );
    wrote.push(...deeds.flatMap((one) => (entries.has(one.entry ?? "") && !WORDLESS.has(one.did) ? [one.act] : [])));
    const last = deeds.at(-1);
    if (last === undefined || deeds.length < ACTION_PAGE_MAX) return wrote;
    before = { at: last.at, act: last.act };
  }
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
    if (!shown.ok || shown.value.action !== action) nothing.push(entry);
  }
  if (nothing.length > 0) return refuse("nothing_there", { items: idsOf(...nothing) });
  if (entries.length > 0) wrote.push(...actsOn(state, ctx, action, new Set(entries)));
  const of = [...new Set(wrote)];
  for (const empty of state.copied.values()) {
    const done = await empty(ctx, of, ground, reason);
    if (!done.ok) return done;
  }
  return accept(true);
}
