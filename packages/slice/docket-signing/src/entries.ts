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
