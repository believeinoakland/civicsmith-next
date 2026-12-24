// Which documents a draft's case would carry: those its findings come to rest on, as the call may see them, and the
// files of an archive that one was cut from.
import { archiveEntries, heldDocuments } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import type { DraftWhole } from "@civicsmith/slice-case-drafts";
import { type Gathered, Gathering } from "./gather.ts";
import { ASKED_AT_ONCE } from "./limits.ts";
import type { Shelf } from "./state.ts";

export const gather = (shelf: Shelf, ctx: CallContext, draft: DraftWhole): Promise<Gathered> =>
  new Gathering(shelf.state, ctx, shelf.project).gather(draft);

/** Works through a list so many at a time. */
export const inBatches = <T, R>(all: readonly T[], ask: (some: readonly T[]) => readonly R[]): readonly R[] => {
  const answers: R[] = [];
  for (let at = 0; at < all.length; at += ASKED_AT_ONCE) answers.push(...ask(all.slice(at, at + ASKED_AT_ONCE)));
  return answers;
};

export const isObservation = (id: string): boolean => id.startsWith("OBS-");

/** The documents, observations left out, with those an archive that one was cut from holds. */
export async function carriedBy(shelf: Shelf, ctx: CallContext, draft: DraftWhole): Promise<ReadonlySet<Id<string>>> {
  const { documents } = await gather(shelf, ctx, draft);
  const named = [...documents.keys()].filter((id) => !isObservation(id));
  return new Set([...named, ...(await besideInArchives(shelf, ctx, named))]);
}

/** The files held beside a document in the archive it was cut from. */
export async function besideInArchives(
  shelf: Shelf,
  ctx: CallContext,
  documents: readonly Id<string>[],
): Promise<readonly Id<string>[]> {
  const { capturing, ops } = shelf.state.given;
  const held = inBatches(documents, (some) => heldDocuments(capturing, ctx, some));
  const archives = [...new Set(held.flatMap((one) => (one?.cutFrom == null ? [] : [one.cutFrom])))];
  const files = new Set<Id<string>>();
  for (const archive of archives)
    for (let after: string | null = null; ; ) {
      const page: Awaited<ReturnType<typeof entriesOf>> = await entriesOf(ops, ctx, archive, after);
      if (!page.ok) break;
      for (const { state } of page.value.entries.items)
        if ("document" in state && state.document !== null) files.add(state.document);
      after = page.value.entries.next;
      if (after === null) break;
    }
  return [...files];
}
const entriesOf = (ops: Shelf["state"]["given"]["ops"], ctx: CallContext, document: Id<string>, after: string | null) =>
  call(ops, ctx, archiveEntries, { document, state: null, after, limit: ASKED_AT_ONCE });
