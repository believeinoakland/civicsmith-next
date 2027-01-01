// Where the words of a run are: one table, by the answer they led to, which this file alone writes and reads (rule: what
// is held of a run's words). Whatever removes them does so here.
// canon:7z23py — Transcripts are internal notes, never in the record
import type { StepName } from "@civicsmith/fleet-agent";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { ReadInRun, RunResult } from "@civicsmith/slice-answer-check";
import type { LookGiven } from "@civicsmith/slice-looks";
import type { AskedFor } from "@civicsmith/slice-run-kinds";
import type { Exchange } from "./exchange.ts";
import type { Run } from "./runs.ts";
import { runIn, type State } from "./state.ts";
import { WORDS } from "./tables.ts";
import { asText, type Json, readBack, written } from "./values.ts";

/** How long the words of an answer are held after it was over, if no device takes them first. */
// canon:7z23py — Transcripts are internal notes, never in the record
export const KEPT_FOR = 24 * 60 * 60_000;

/** What the words of each kind are. `asked` is the whole of what was asked, a request's own among it; `used` what a use
 *  of a tool was asked and answered, by its id; `answered` a step's answer as its AI gave it, by the step's id; `sent` a
 *  proposal as it goes out, by its id; `sent_back` what the check of a step found wrong; `look` a look the log has not
 *  taken yet, by its use; `exchange` what a run asked as a job has come to: the papers handed over, by which its message is
 *  made, and where the exchange stands; `address` where a sign-in is asked for. A standing question's own words are
 *  `asked`, under answer 0. */
export type Words = {
  readonly asked: { readonly asked: AskedFor | null; readonly given: Json };
  readonly understood: string;
  readonly used: { readonly takes: Json; readonly answer: Json } & Pick<ReadInRun, "own" | "looked">;
  readonly answered: { readonly step: StepName; readonly says: Json };
  readonly sent: { readonly tool: string; readonly takes: Json };
  readonly sent_back: { readonly failed: Json; readonly held: number };
  readonly look: LookGiven;
  readonly address: string;
  readonly result: RunResult;
  readonly exchange: Exchange;
};
export type WordsKind = keyof Words;

/** What the member asked or typed themselves, in the words of what they ask for. */
export function typedIn(asked: AskedFor | null): readonly string[] {
  if (asked === null) return [];
  const said = "before" in asked ? asked.before.filter(({ by }) => by === "member").map(({ words }) => words) : [];
  const typed = asked.is === "draft" ? [asked.typed, asked.wants] : "words" in asked ? [asked.words] : [];
  return [...said, ...typed].filter((words) => words !== null);
}

/** Keeps words, in place of any of that kind and id. */
export function putWords<K extends WordsKind>(
  tx: Transaction,
  run: Pick<Run, "n" | "project">,
  answer: number,
  kind: K,
  value: Words[K],
  id = "",
) {
  runIn(
    tx,
    sql`INSERT INTO ${WORDS} (n, answer, kind, id, project, value) VALUES (${run.n}, ${answer}, ${kind}, ${id}, ${run.project}, ${written(value)}) ON CONFLICT (n, answer, kind, id) DO UPDATE SET value = excluded.value`,
  );
}
/** Words of one kind and id, or `null` once they are gone, or were never there. */
export function wordsOf<K extends WordsKind>(
  state: State,
  run: Pick<Run, "n">,
  answer: number,
  kind: K,
  id = "",
): Words[K] | null {
  const [row] = state.rows(
    sql`SELECT value FROM ${WORDS} WHERE n = ${run.n} AND answer = ${answer} AND kind = ${kind} AND id = ${id}`,
  );
  return row === undefined ? null : readBack<Words[K]>(row.value);
}
/** What an answer was asked for: a standing question's words serve each of its readings. */
export const askedOf = (state: State, run: Pick<Run, "n" | "openedBy">, answer: number): Words["asked"] | null =>
  wordsOf(state, run, run.openedBy === "standing" ? 0 : answer, "asked");
/** All the words of one kind of an answer, each with its id. */
export const allWordsOf = <K extends WordsKind>(
  state: State,
  run: Pick<Run, "n">,
  answer: number,
  kind: K,
): readonly { readonly id: string; readonly value: Words[K] }[] =>
  state
    .rows(
      sql`SELECT id, value FROM ${WORDS} WHERE n = ${run.n} AND answer = ${answer} AND kind = ${kind} ORDER BY rowid`,
    )
    .map((row) => ({ id: asText(row.id), value: readBack<Words[K]>(row.value) }));
/** The uses that an AI asked for from the first that `went` names on, or all where that is every one, but for those it
 *  names: what each of them was asked may quote what its AI had been given, so it goes with that, and what it answered
 *  stays. */
export function askedSince(
  state: State,
  run: Pick<Run, "n">,
  answer: number,
  went: ((id: string) => boolean) | "all",
): readonly { readonly id: string; readonly left: Words["used"] }[] {
  const uses = allWordsOf(state, run, answer, "used");
  const first = went === "all" ? 0 : uses.findIndex(({ id }) => went(id));
  return (first < 0 ? [] : uses.slice(first)).flatMap(({ id, value }) =>
    value.takes === null || (went !== "all" && went(id)) ? [] : [{ id, left: { ...value, takes: null } }],
  );
}
/** Removes words that a run no longer needs, or of one kind alone. */
export const dropWords = (
  tx: Transaction,
  run: Pick<Run, "n">,
  answer: number,
  kind: WordsKind | null = null,
  id: string | null = null,
): void =>
  void runIn(
    tx,
    sql`DELETE FROM ${WORDS} WHERE n = ${run.n} AND answer = ${answer} AND (${kind} IS NULL OR kind = ${kind}) AND (${id} IS NULL OR id = ${id})`,
  );
