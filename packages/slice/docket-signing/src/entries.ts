// What is published, read whole: a case's docket, and the cases.
import type { Id } from "@civicsmith/kernel-grammar";
import { docketOf, type PublishedEntry, type PublishedPosition } from "@civicsmith/slice-public-docket";
import { type PublishedCase, publishedCases } from "@civicsmith/slice-publication";
import type { State } from "./state.ts";
import { must } from "./values.ts";

/** Every entry of a case's docket, oldest first. */
export function* entriesOf(state: State, of: Id<"CASE">): Generator<PublishedEntry> {
  let after: PublishedPosition | null = null;
  do {
    const page: ReturnType<typeof docketOf> = docketOf(state.given.publicDocket, of, after, 200);
    const { items, next } = must(page, "the docket of a published case");
    yield* items;
    after = next;
  } while (after !== null);
}

/** Every published case of a project, or of all for `null`, the most recently published first. */
export function* casesOf(state: State, project: Id<string> | null): Generator<PublishedCase> {
  let after: PublishedPosition | null = null;
  do {
    const page: ReturnType<typeof publishedCases> = publishedCases(state.given.publication, project, after, 200);
    yield* page.items;
    after = page.next;
  } while (after !== null);
}

/** The entries that some of a docket take back, each with that which does: a copy put back may lack the one taken back. */
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export function takenBackIn(entries: Iterable<PublishedEntry>): ReadonlyMap<number, PublishedEntry> {
  const taken = new Map<number, PublishedEntry>();
  for (const one of entries) {
    const { body } = one.says.entry;
    if (body.kind === "take_back") taken.set(body.entry, one);
  }
  return taken;
}
