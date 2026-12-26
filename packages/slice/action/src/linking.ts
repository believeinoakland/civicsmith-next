// What arose from a reply.
import type { CapabilityMissing, NotASession, PositionCode } from "@civicsmith/kernel-authority";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import { entryOf } from "@civicsmith/slice-action-keeping";
import type * as C from "../contract.ts";
import { acting, actRefused, type State, writes } from "./state.ts";
import { accept, idsOf, refuse, spelled } from "./values.ts";

/** An entry from outside that a member's act concerns, with its action, judged whole as `acting` judges that. Asked in
 *  the transaction that writes. */
export function actingOnEntry(
  state: State,
  ctx: CallContext,
  entry: string,
): Outcome<
  { readonly held: C.ActionHeld; readonly entry: C.EntryShown },
  NotASession | CapabilityMissing | C.ActionUnknown | PositionCode | C.EntryUnknown,
  OffendingItems
> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refused;
  const one = entryOf(state.handle, ctx, entry);
  if (!one.ok) return refuse("entry_unknown", { items: idsOf(entry) });
  const held = acting(state, ctx, one.value.action);
  return held.ok ? accept({ held: held.value, entry: one.value }) : held;
}

type Arisen = C.EntryShown["arisen"][number];
/** Links what arose from a reply, once however often it is given. */
// canon:j4zh0b — A response that may itself be an infraction becomes a new suspected matter, linked both ways
export function link(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  at: { readonly held: C.ActionHeld; readonly entry: C.EntryShown },
  arisen: Arisen,
): Outcome<true, C.EntryUnknown, OffendingItems> {
  const { entry, held } = at;
  if (entry.stands && entry.arisen.some((one) => spelled(one) === spelled(arisen))) return accept(true);
  const done = writes(state, tx, ctx, held.action, { write: "arisen", entry: entry.entry, arisen }, ["entry_unknown"]);
  return done.ok ? accept(true) : done;
}
export function linkMatter(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  entry: Id<string>,
  matter: Id<string>,
): ReturnType<typeof C.linkMatter> {
  const at = actingOnEntry(state, ctx, entry);
  return at.ok ? link(state, tx, ctx, at.value, { matter }) : at;
}
