// What the cases ask of standing questions, and how they read what is answered.
import assert from "node:assert/strict";
import type { StandingAsk, StandingNews, StandingPage, StandingShown } from "../../contract.ts";
import { askStanding, standingNews, standingQuestions } from "../../contract.ts";
import type { CallerName, World } from "./support.ts";

type Asked = Parameters<typeof askedFor>[0];
type Ask = Extract<StandingAsk, { readonly search: unknown }>["search"];

/** A search of the whole record by all of the words. */
export const searchFor = (query: string, more: Partial<Ask> = {}): { readonly search: Ask } => ({
  search: { query, within: { in: "whole", from: null }, only: null, lanes: null, on: null, join: "all", ...more },
});
/** "Find in this" of some documents. */
export const findIn = (documents: readonly string[], ...kinds: readonly string[]) => ({
  findInThis: { within: { in: "documents" as const, documents }, kinds, term: null },
});

/** What is asked for, where a case says nothing else: every day until the new year, over the record. */
export const askedFor = (more: {
  readonly words?: string | null;
  readonly ask?: StandingShown["ask"];
  readonly over?: StandingShown["over"];
  readonly every?: StandingShown["every"];
  readonly until?: string;
  readonly read?: boolean;
}) => ({
  words: "Did the marina fee change?",
  ask: searchFor("marina"),
  over: { kind: "record" } as const,
  every: "daily" as const,
  until: "2027-01-31",
  read: false,
  ...more,
});

export const asks = (w: World, more: Asked = {}, who: CallerName = "ann"): Promise<StandingShown> =>
  w.done(who, askStanding, askedFor(more)) as Promise<StandingShown>;

export const listed = async (w: World, who: CallerName = "ann", running = false): Promise<readonly StandingShown[]> => {
  const { items, next } = (await w.done(who, standingQuestions, {
    running,
    after: null,
    limit: 100,
  })) as StandingPage<StandingShown>;
  assert.equal(next, null);
  return items;
};
/** A question as its member reads it now. */
export const now = async (w: World, { question }: StandingShown, who: CallerName = "ann"): Promise<StandingShown> =>
  (await listed(w, who)).find((one) => one.question === question) ?? assert.fail("the question is not listed");

export const newsOf = async (
  w: World,
  question: string | null = null,
  who: CallerName = "ann",
): Promise<readonly StandingNews[]> => {
  const { items, next } = (await w.done(who, standingNews, {
    question,
    after: null,
    limit: 100,
  })) as StandingPage<StandingNews>;
  assert.equal(next, null);
  return items;
};
/** What each thing of some news is of: the thing itself, or the document of a passage. */
export const idsIn = ({ things }: StandingNews): readonly string[] =>
  [...new Set(things.map(({ thing }) => String("id" in thing ? thing.id : thing.document)))].sort();
