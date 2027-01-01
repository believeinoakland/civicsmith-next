// What was noted of a norm and an act at the last act or firing: kept to be compared with, and never answered from.
import type { ListPart } from "@civicsmith/found-rule-questions";
import { sql } from "@civicsmith/kernel-store";
import type { Pair } from "./spelling.ts";
import { spellingsOf } from "./spelling.ts";
import type { State } from "./state.ts";
import { NOTED } from "./tables.ts";
import { orNullText, readAs } from "./values.ts";

/** Of each question, and of the act's days and the rule: the digest of how it read, the documents that counted for it,
 *  and those of them that nobody had read; and while a removal holds it, `h`, those of the counted that came to it since. */
export type EachNoted = {
  readonly [key: string]: {
    readonly d: string;
    readonly c: readonly string[];
    readonly u: readonly string[];
    readonly h?: readonly string[];
  };
};
export type NotedRow = {
  /** The spelling under which it was noted, and those besides whose answers it was of (`HAD`). */
  readonly pair: string;
  readonly of: readonly string[] | null;
  readonly list: string | null;
  readonly version: number | null;
  /** The part of the norm that the outcome speaks of; none where it speaks of all of it, or there is none. */
  readonly part: ListPart | null;
  readonly outcome: string | null;
  readonly since: string;
  readonly stood: string;
  readonly moves: number;
  readonly each: EachNoted;
  readonly documents: readonly string[];
};
/** Every noting of an act and a norm, one for each spelling under which it was noted. */
export const eachNotedOf = (state: State, pair: Pair): readonly NotedRow[] =>
  spellingsOf(state, pair)
    .flatMap((one) => state.rows(sql`SELECT * FROM ${NOTED} WHERE pair = ${one}`))
    .map((row) => ({
      pair: String(row.pair),
      of: row.of === null ? null : readAs<readonly string[]>(row.of),
      list: orNullText(row.list),
      version: row.version === null ? null : Number(row.version),
      part: row.part === null ? null : readAs<ListPart>(row.part),
      outcome: orNullText(row.outcome),
      since: String(row.since),
      stood: String(row.stood),
      moves: Number(row.moves),
      each: readAs<EachNoted>(row.each),
      documents: readAs<readonly string[]>(row.documents),
    }));
/** Where an act was noted under two spellings, as two events that were merged since, the documents of both are asked
 *  after, and the digest of neither is compared with. */
export function notedOf(state: State, pair: Pair): NotedRow | null {
  const [own, ...others] = eachNotedOf(state, pair);
  if (own === undefined || others.length === 0) return own ?? null;
  const all = [own, ...others];
  const keys = [...new Set(all.flatMap(({ each }) => Object.keys(each)))];
  const joined = keys.map((key) => {
    const of = (what: "c" | "u") => [...new Set(all.flatMap(({ each }) => each[key]?.[what] ?? []))].sort();
    return [key, { d: "", c: of("c"), u: of("u") }] as const;
  });
  const moves = all.reduce((sum, one) => sum + one.moves, 1);
  return { ...own, moves, each: Object.fromEntries(joined) };
}
