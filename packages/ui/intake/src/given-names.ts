// What each thing that a source handed in is called, wherever it is listed: by the inbox's own reading of it, or by the
// document it became, as far as the member may see either.

import type { InboxItem } from "@civicsmith/intake-inbox";
import type { HeldDocument } from "@civicsmith/intake-review";
import type { givenBy } from "@civicsmith/intake-sources";
import {
  type Ask,
  called,
  look,
  type OpRef,
  type Reading,
  type RefOf,
  said,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { nameOf } from "./parts.ts";

/** A page of what a source gave. */
export type Given = RefOf<typeof givenBy> extends OpRef<infer _A, infer T, infer _C, infer _N> ? T : never;
type Came = InboxItem | HeldDocument;
/** The same, with what each of it is, in its order. */
export type GivenNamed = { readonly given: Given; readonly each: readonly Reading<Came>[] };

/** What an item is, by the name its sender gave a file, or by what it is in place of one. Words sent alone come as a file
 *  of plain text with no name; where no type was stated either, nothing tells them from a file. */
export function itemName({ kind, file, status }: InboxItem): View {
  if (file?.name) return called(file.name);
  if (status === "expunged") return said("screen.inbox.was-removed");
  if (kind === "answer") return said("screen.inbox.an-answer");
  if (file === null) return said("screen.inbox.another-kind");
  if (file.mediaType === null) return said("screen.inbox.unnamed");
  return said(file.mediaType.startsWith("text/plain") ? "screen.inbox.words-alone" : "screen.inbox.a-file");
}

/** What asks what each of a page is. Each has an item, a document, or both. */
export const askNames = ({ items }: Given): readonly Ask<Came>[] =>
  items.map(({ item, document }) =>
    item !== null ? look(OPS.inboxItem, { item }) : look(OPS.heldDocument, { document: document ?? "" }),
  );

/** What one of them is called, with the words that came with it, by its item and its document; `null` while that is on
 *  its way. */
// canon:tgj7tp — The doorbell's inbox, as members see it
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function givenName(
  named: Reading<GivenNamed> | undefined,
  { item, document }: Pick<Given["items"][number], "item" | "document">,
): View | null {
  if (named?.is !== "read") return null;
  const { given, each } = named.value;
  const one = each[given.items.findIndex((other) => other.item === item && other.document === document)];
  if (one === undefined || one.is === "waiting") return null;
  if (one.is !== "read") return said("screen.apart.given-unread");
  if (!("received" in one.value)) return nameOf(one.value);
  return together(itemName(one.value), one.value.words === null ? null : [called(" · "), written(one.value.words)]);
}
