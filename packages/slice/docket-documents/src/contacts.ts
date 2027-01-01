// What a machine finds of a person's home in the text of a document that would be carried in public, by the same look as a
// case's. The file is read for it, so it is waited for first (`printsOf`), and judged by what is said of each find.
import type { CallContext } from "@civicsmith/kernel-ops";
import { printedDetails, wasPublic } from "@civicsmith/slice-renditions";
import type * as C from "../contract.ts";
import { Known, type Prints, type State } from "./state.ts";

/** Looks through each document asked of that wasn't yet, and returns all that is known: the same as it was given where
 *  there was none. A reaction's text is never carried, and a document that was public by the record goes as it is. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export async function printsOf(
  state: State,
  ctx: CallContext,
  all: readonly C.DocumentAsked[],
  before: Prints,
): Promise<Prints> {
  const { renditions } = state.given;
  const fresh = new Set(
    all.flatMap(({ as, document }) =>
      as === "reaction" || before.has(document) || wasPublic(renditions, document) ? [] : [document],
    ),
  );
  if (fresh.size === 0) return before;
  const read = await Promise.all(
    [...fresh].map(async (document) => {
      const told = await printedDetails(renditions, ctx, document);
      if (told.ok) return [document, told.value] as const;
      // Of any other refusal it isn't known that no machine can read it: it was out of use, say, as it was asked for.
      const isUnreadable = told.code === "not_looked_through" || told.code === "nothing_captured";
      return [document, isUnreadable ? null : "not_now"] as const;
    }),
  );
  return new Map([...before, ...read]);
}

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
// canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
export const contactsIn: typeof C.contactsIn = ({ document }, said, given) => {
  const { copies, prints } = Known.of(given);
  const carried = copies.get(document) ?? null;
  const isPhoto = carried?.as === "photo_copy" || (carried !== null && "is" in carried && carried.is === "photo");
  const told = prints.get(document);
  if (told === undefined || isPhoto) return null;
  if (told === "not_now") return { found: [], unread: "not_now", readsStreets: false };
  if (told === null) return { found: [], unread: "all", readsStreets: false };
  const why = new Map((said?.looked ?? []).map((one) => [one.key, one.why]));
  return {
    found: told.details.map(({ key, what, words }) => ({ key, what, words, why: why.get(key) ?? null })),
    unread: told.unheaded.length > 0 || told.unread.some(({ machineRead }) => !machineRead) ? "part" : null,
    readsStreets: told.readsStreets,
  };
};
