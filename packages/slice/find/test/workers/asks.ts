// What the cases ask of a search, and how they read an answer.
import assert from "node:assert/strict";
import type { Lane, LaneAnswer, LaneHits, SearchAnswer, SearchAsk, Within } from "../../contract.ts";
import { search } from "../../contract.ts";
import type { CallerName, World } from "./support.ts";

export const WHOLE: Within = { in: "whole", from: null };
export const asked = (query: string, more: Partial<SearchAsk> = {}): SearchAsk => ({
  query,
  within: WHOLE,
  only: null,
  lanes: null,
  on: null,
  join: null,
  ...more,
});

export const searched = (
  w: World,
  query: string,
  more: Partial<SearchAsk> = {},
  who: CallerName = "ann",
  after: string | null = null,
  limit = 50,
): Promise<SearchAnswer> => w.done(who, search, { ask: asked(query, more), after, limit }) as Promise<SearchAnswer>;

export const laneOf = (answer: Pick<SearchAnswer, "lanes">, lane: string): LaneAnswer =>
  answer.lanes.find((one) => one.lane === lane) ?? assert.fail(`the answer has no lane ${lane}`);

type Hits<K extends LaneHits["of"]> = Extract<LaneHits, { of: K }>["hits"];
const KIND: Readonly<Record<string, LaneHits["of"]>> = {
  documents: "documents",
  passages: "passages",
  team: "team",
  content: "content",
  subjects: "subjects",
};
/** The hits of a lane that was looked in. */
export function hitsOf<L extends "documents" | "passages" | "team" | "content" | "subjects">(
  answer: Pick<SearchAnswer, "lanes">,
  lane: L,
): Hits<L>;
export function hitsOf(answer: Pick<SearchAnswer, "lanes">, lane: string): Hits<"records">;
export function hitsOf(answer: Pick<SearchAnswer, "lanes">, lane: string): Hits<LaneHits["of"]> {
  const one = laneOf(answer, lane);
  if (!one.searched) assert.fail(`the lane ${lane} was not searched (${JSON.stringify(one.not)})`);
  assert.equal(one.of, KIND[lane] ?? "records");
  return one.hits;
}

/** What each hit of a lane is of: the document, the item, the subject or the record. */
export function idsOf(answer: Pick<SearchAnswer, "lanes">, lane: string): readonly string[] {
  const one = laneOf(answer, lane);
  if (!one.searched) return [];
  switch (one.of) {
    case "documents":
    case "passages":
      return one.hits.map(({ document }) => document);
    case "team":
      return one.hits.map(({ item }) => item);
    case "content":
      return one.hits.map(({ piece }) => piece.document);
    case "subjects":
      return one.hits.map(({ subject }) => subject.id);
    case "records":
      return one.hits.map(({ found }) => String(found.record));
  }
}

/** Reads one lane to its end, page after page, answering what each hit is of. */
export async function everyPage(
  w: World,
  query: string,
  lane: Lane | string,
  more: Partial<SearchAsk> = {},
  limit = 50,
  who: CallerName = "ann",
): Promise<{ readonly ids: readonly string[]; readonly pages: number }> {
  const ids: string[] = [];
  let after: string | null = null;
  let pages = 0;
  do {
    const answer: SearchAnswer = await searched(w, query, { lanes: [lane], ...more }, who, after, limit);
    ids.push(...idsOf(answer, lane));
    const one = laneOf(answer, lane);
    after = one.searched ? one.next : null;
    pages += 1;
    assert.ok(pages < 100, "the pages never end");
  } while (after !== null);
  return { ids, pages };
}

export const sorted = (...ids: readonly string[]): readonly string[] => [...ids].sort();
