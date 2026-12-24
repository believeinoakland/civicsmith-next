// The texts members write: read as an act gives them, kept by the act that wrote them, and answered.
import { canonicalJson } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import { personsNamedIn, type SubjectAsked } from "@civicsmith/slice-inquiry";
import type { ActId, Wording, WordsKept, Written } from "../contract.ts";
import { accept, type Judged, refuseOf } from "./outcome.ts";
import type { Eyes } from "./sight.ts";
import { runIn, type UnderstandingState } from "./state.ts";
import { EMPTIED, WORDS } from "./tables.ts";
import { json, plain, textOf } from "./values.ts";

/** What kind of act a text is of, and which of its texts it is. */
export type Of = {
  readonly act: string;
  readonly field: WordsKept["text"];
  readonly kind: WordsKept["on"] | "decision";
  readonly thing: string | null;
  /** The question or the project it goes with when that is purged. */
  readonly bundle: string | null;
};

/** A text as it is kept, or `null` for one that is malformed. */
export function wordingOf({ words, drafted }: Wording, most: number): Wording | null {
  const text = textOf(words, most);
  return text === null ? null : { words: text, drafted };
}
/** As `wordingOf`, for a text that may be left out: `undefined` for one that is given and malformed. */
export const wordingOrLeft = (given: Wording | null, most: number): Wording | null | undefined =>
  given === null ? null : (wordingOf(given, most) ?? undefined);

// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export function keepWords(tx: Transaction, { act, field, kind, thing, bundle }: Of, { words, drafted }: Wording): void {
  const mark = drafted === null ? null : canonicalJson(plain(drafted));
  runIn(
    tx,
    sql`INSERT INTO ${WORDS} (act, field, kind, thing, bundle, words, drafted) VALUES (${act}, ${field}, ${kind}, ${thing}, ${bundle}, ${words}, ${mark})`,
  );
}

/** A text by the act that wrote it, without its words once they are expunged. */
export function written(state: UnderstandingState, act: unknown, field: Of["field"]): Written {
  const row = state.row(sql`SELECT words, drafted FROM ${WORDS} WHERE act = ${String(act)} AND field = ${field}`);
  const drafted = row?.drafted == null ? null : json<DraftMark>(row.drafted);
  return { act: String(act) as ActId, words: row === null ? null : String(row.words), drafted };
}
/** A text an act may have been given none of, `null` where it was not. */
export function writtenOrNone(state: UnderstandingState, act: unknown, field: Of["field"]): Written | null {
  const one = written(state, act, field);
  if (one.words !== null) return one;
  const row = state.row(sql`SELECT 1 AS gone FROM ${EMPTIED} WHERE act = ${String(act)} AND field = ${field}`);
  return row === null ? null : one;
}

/** How many words `slice/inquiry` looks through in one text, and how many of them the next text begins with again, so
 *  that a name that lies across two is found. */
const LOOKED = 120;
const AGAIN = 8;
/** Whether a member said of every person in no public role whom their words or subjects may name that they mean to. */
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export async function personsMeant(
  eyes: Eyes,
  text: string,
  subjects: readonly SubjectAsked[],
  acknowledged: readonly string[],
): Promise<Judged<true, "person_unacknowledged">> {
  const words = text.split(/\s+/u);
  const named = new Set<string>();
  for (let from = 0; from === 0 || from + AGAIN < words.length; from += LOOKED - AGAIN) {
    const part = words.slice(from, from + LOOKED).join(" ");
    const found = await personsNamedIn(eyes.state.given.inquiries, eyes.ctx, part, from === 0 ? subjects : []);
    for (const { person } of found.persons) named.add(person);
  }
  const unsaid = [...named].filter((person) => !acknowledged.includes(person)).sort();
  return unsaid.length === 0 ? accept(true) : refuseOf("person_unacknowledged", unsaid);
}
