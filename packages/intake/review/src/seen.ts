// The whole view of a document, which every answer that shows one takes from here; and what repeats one.
import { documentsSeen, type InformationId } from "@civicsmith/intake-capture";
import { wholenessOf } from "@civicsmith/intake-gathering";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { asideOf } from "./aside.ts";
import { DOCUMENTS_MAX } from "./declare.ts";
import { Repeats } from "./repeats.ts";
import { factsOf, isSeen, positionAt, positionRead, State } from "./state.ts";
import { accept, limitOf, refuse } from "./values.ts";

/** What the record holds of each document, as the call may see it, `null` for one it may not. */
export function heldSeen(
  state: State,
  ctx: CallContext,
  documents: readonly string[],
  repeats = new Repeats(state),
): readonly (C.HeldDocument | null)[] {
  const seen = documentsSeen(state.given.captureHold, ctx, documents as readonly Id<string>[]);
  const held = seen.flatMap((one) => one?.document ?? []);
  const wholeness = new Map(wholenessOf(state.given.gathering, held).map((page, at) => [held[at], page]));
  return seen.map((one) =>
    one === null
      ? null
      : {
          ...one,
          setAside: asideOf(state, one.document),
          page: wholeness.get(one.document) ?? null,
          repeats: repeats.of(ctx, one.document),
          repeatedBy: repeats.by(ctx, one.document).length,
        },
  );
}
/** One document so. */
export const heldOf = (state: State, ctx: CallContext, document: string): C.HeldDocument | null =>
  heldSeen(state, ctx, [document])[0] ?? null;

export async function heldDocumentRun(state: State, ctx: CallContext, args: { readonly document: string }) {
  const held = heldOf(state, ctx, args.document);
  return held === null ? refuse("document_unknown") : accept(held);
}

const atMost = (documents: readonly unknown[]): void => {
  if (documents.length > DOCUMENTS_MAX) throw new TypeError(`review: ${documents.length} documents in one call`);
};
export const heldDocuments: typeof C.heldDocuments = (handle, ctx, documents) => {
  atMost(documents);
  return heldSeen(State.of(handle), ctx, documents);
};

/** Everything it asks stands in this storage object, so it can always be told. */
export const stillWaiting: typeof C.stillWaiting = (handle, documents) => {
  atMost(documents);
  const state = State.of(handle);
  const repeats = new Repeats(state);
  return factsOf(state, [...new Set(documents)]).filter(
    (one) =>
      one?.state === "collected" && asideOf(state, one.document) === null && repeats.earlier(one.document) === null,
  ).length;
};

/** A page goes on from the last document it showed; one that has left the list since starts it where that one stood. */
export async function repeatsRun(
  state: State,
  ctx: CallContext,
  args: { readonly document: string; readonly after: string | null; readonly limit: number },
) {
  if (!isSeen(state, ctx, args.document)) return refuse("document_unknown");
  const list = `repeats\n${args.document}`;
  const from = positionRead(state, list, args.after);
  if (!from.ok) return from;
  const all = new Repeats(state).by(ctx, args.document);
  const entered = new Map(factsOf(state, all).map((one, at) => [all[at], one?.entered ?? ""]));
  const keyOf = (document: InformationId) => `${entered.get(document)} ${document}`;
  const rest = all.filter((document) => from.value === null || keyOf(document) < from.value);
  const items = rest.slice(0, limitOf(args.limit, DOCUMENTS_MAX));
  const last = items.at(-1);
  const next = rest.length > items.length && last !== undefined ? positionAt(state, list, keyOf(last)) : null;
  return accept({ items, next });
}
