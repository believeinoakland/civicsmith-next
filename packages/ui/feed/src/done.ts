// Marking a to-do done that names no act of its own, and bringing it back. Whatever names its act is done by that alone.
import type { Id } from "@civicsmith/kernel-grammar";
import type { ItemId, ReadItem } from "@civicsmith/kernel-notice";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import { doneBy } from "./marks.ts";
import { kindIn, notFound } from "./quiet.ts";
import { mayEnd, readProducers } from "./reading.ts";
import { addTo, isSession, type State } from "./state.ts";
import { DONE, DONE_OVER } from "./tables.ts";
import { accept, refuse } from "./values.ts";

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
// canon:7e02jj — Who decides a Noticed item, and who resolves a To-do; a machine credential may not resolve
export async function markDoneRun(state: State, ctx: CallContext, args: { readonly items: readonly string[] }) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const asked = [...new Set(args.items)];
  const kinds = new Set(asked.map(kindIn));
  const [only] = kinds;
  const read = await readProducers(state, ctx, kinds.size === 1 ? (only ?? null) : null);
  const held = new Map(read.items.map((item) => [String(item.id), item]));
  const judged = await Promise.all(
    asked.map(async (id) => {
      const item = held.get(id);
      if (item === undefined || !(await mayEnd(state, ctx, item))) return { id, item: notFound(state, read, id) };
      return { id, item: item.door === "general_resolve" ? accept(item) : refuse("not_marked_done") };
    }),
  );
  return state.transact(ctx, (tx) =>
    accept(
      judged.map(({ id: given, item }) => {
        const id = given as Id<string>;
        if (!item.ok) return { item: id, outcome: item };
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
  const item = read.items.find(({ id }) => id === args.item);
  if (item === undefined || !(await mayEnd(state, ctx, item))) return notFound(state, read, args.item);
  return state.transact(ctx, (tx) => {
    if (doneBy(state, item) === null) return refuse("item_unknown");
    mark(state, tx, ctx, "taken_back", item);
    return accept({ item: item.id as ItemId });
  });
}
