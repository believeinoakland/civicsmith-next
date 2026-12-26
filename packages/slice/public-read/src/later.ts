// Of which published cases something later may be missing here, since the copy was put back and no owner has settled their
// numbers. Only a published case is ever asked of: of any other id the docket's answer would tell whether it was drawn.
import type { Id } from "@civicsmith/kernel-grammar";
import { type EditionRef, type EntryRef, numbersOf } from "@civicsmith/slice-public-docket";
import type { LaterMissing } from "../contract.ts";
import type { Kernel } from "./kernel.ts";

// canon:krb8v7 — A published case is revised only as a new edition
export function laterMissing(kernel: Kernel, of: Id<"CASE">): LaterMissing | null {
  const stand = numbersOf(kernel.start.docket, of);
  return stand.numbers === "sure" ? null : stand;
}

/** The cases among some places in the published record of which something later may be missing, each once. */
export const casesLacking = (
  kernel: Kernel,
  places: readonly ({ readonly at: EditionRef } | { readonly docket: EntryRef })[],
): readonly Id<"CASE">[] =>
  [...new Set(places.map((one) => ("at" in one ? one.at : one.docket).case))].filter(
    (of) => laterMissing(kernel, of) !== null,
  );
