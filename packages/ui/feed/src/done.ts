// Marking a to-do done that names no act of its own, and bringing it back. Whatever names its act is done by that alone.
import type { Id } from "@civicsmith/kernel-grammar";
import type { ItemId, ReadItem } from "@civicsmith/kernel-notice";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Actor, Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { heldOf, isStillWith, withAnother } from "./asked-whose.ts";
import { doneBy } from "./marks.ts";
import { kindIn, notFound } from "./quiet.ts";
import { mayEnd, type Read, readProducers } from "./reading.ts";
import { addTo, isSession, type State } from "./state.ts";
import { DONE, DONE_OVER } from "./tables.ts";
import { accept, refuse } from "./values.ts";

/** Whom a to-do is with, as a refusal tells it: a member by name, and those a role or a field of knowledge names by that. */
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
const withWhom = ({ addressed }: ReadItem) =>
  typeof addressed === "string"
    ? []
    : [...new Map(addressed.map((one) => [JSON.stringify(factOf(one)), factOf(one)])).values()];
const factOf = (one: Exclude<ReadItem["addressed"], string>[number]) => {
  switch (one.to) {
    case "member":
      return { name: "with", value: String(one.member) };
    case "expertise":
      return { name: "with", value: one.label };
    default:
      return { name: "with", code: one.to satisfies C.ItemWith };
  }
};

/** An item among those read, where it is the caller's to end or to bring back. */
// canon:7e02jj — Who decides a Noticed item, and who resolves a To-do; a machine credential may not resolve
async function theirs(state: State, ctx: CallContext, read: Read, id: string) {
  const item = read.items.find((one) => one.id === id);
  if (item === undefined) {
    const facts = await withAnother(state, ctx, id);
    return facts === null ? notFound(state, read, id) : refuse("item_anothers", { facts });
  }
  return (await mayEnd(state, ctx, item)) ? accept(item) : refuse("item_anothers", { facts: withWhom(item) });
}

/** Whether the request that an item is of went out of the caller's hands since it was read, by whom it was with then. */
const isGone = (state: State, ctx: CallContext, id: string, before: Actor | null): boolean => {
  const now = heldOf(state, id);
  return now !== null && !isStillWith(now, before, ctx.caller);
};

function mark(state: State, tx: Transaction, ctx: CallContext, did: "done" | "taken_back", item: ReadItem): string {
  const made = state.drawn();
  const { kind, id } = item.subject;
  addTo(tx, DONE, {
    ...{ mark: made, item: item.id, kind: item.kind.name, subject_kind: kind, subject: id },
    ...{ did, by_actor: ctx.caller, at: state.instant() },
  });
  return made;
}

// canon:cdr31y — When one act is applied to a selection, each item succeeds or stays in the list with its reason
export async function markDoneRun(state: State, ctx: CallContext, args: { readonly items: readonly string[] }) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const asked = [...new Set(args.items)];
  const kinds = new Set(asked.map(kindIn));
  const [only] = kinds;
  const were = new Map(asked.map((id) => [id, heldOf(state, id)?.last?.to ?? null]));
  const read = await readProducers(state, ctx, kinds.size === 1 ? (only ?? null) : null);
  const judged = await Promise.all(
    asked.map(async (id) => {
      const item = await theirs(state, ctx, read, id);
      return { id, item: item.ok && item.value.door !== "general_resolve" ? refuse("not_marked_done") : item };
    }),
  );
  return state.transact(ctx, (tx) =>
    accept(
      judged.map(({ id: given, item }) => {
        const id = given as Id<string>;
        if (!item.ok) return { item: id, outcome: item };
        if (isGone(state, ctx, given, were.get(given) ?? null)) return { item: id, outcome: refuse("item_anothers") };
        // Another may have marked it while the items were read.
        if (doneBy(state, item.value) !== null) return { item: id, outcome: refuse("item_done") };
        const made = mark(state, tx, ctx, "done", item.value);
        const over = new Map(item.value.instances.map(({ kind, id }) => [`${kind} ${id}`, { mark: made, kind, id }]));
        for (const one of over.values()) addTo(tx, DONE_OVER, one);
        return { item: id, outcome: accept({ at: state.instant() }) };
      }),
    ),
  );
}

export async function takeBackDoneRun(state: State, ctx: CallContext, args: { readonly item: string }) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const read = await readProducers(state, ctx, kindIn(args.item));
  const found = await theirs(state, ctx, read, args.item);
  if (!found.ok) return found;
  const item = found.value;
  return state.transact(ctx, (tx) => {
    if (doneBy(state, item) === null) return refuse("item_unknown");
    mark(state, tx, ctx, "taken_back", item);
    return accept({ item: item.id as ItemId });
  });
}
