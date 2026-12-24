// The texts members write: judged as they come in, kept under the act that wrote each, and read back from there alone,
// so that an expunging of one row removes a text wherever it shows.
import { contactFinder } from "@civicsmith/found-jurisdictions";
import { canonicalJson } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { type DraftMark, parseDraftMark } from "@civicsmith/kernel-work";
import type { ActionActId, TextMalformed, Wording, Written } from "../contract.ts";
import type { Ref } from "./action.ts";
import { accept, type Judged, refuse } from "./outcome.ts";
import { type ActionState, runIn } from "./state.ts";
import { WORDS } from "./tables.ts";
import { json, lineOf, plain, textOf } from "./values.ts";

/** A text judged and not yet kept. */
export type Text = { readonly words: string; readonly drafted: DraftMark | null };

/** A member's text judged against its bound; one that must stand on a line where `line` says so. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export function judged(given: Wording, most: number, line = false): Judged<Text, TextMalformed> {
  const words = line ? lineOf(given.words, most) : textOf(given.words, most);
  const drafted = parseDraftMark(given.drafted);
  return words === null || !drafted.ok ? refuse("text_malformed") : accept({ words, drafted: drafted.value });
}
export const judgedOrNone = (given: Wording | null, most: number): Judged<Text | null, TextMalformed> =>
  given === null ? accept(null) : judged(given, most);

/** A name or a role, by which a person may be told: one with a telephone number or a street address in it is refused. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export function nameOf(state: ActionState, given: string, most: number): string | null {
  const name = lineOf(given, most);
  if (name === null) return null;
  return contactFinder(state.given.profiles().view).in(name).length > 0 ? null : name;
}

export const own = (words: string): Text => ({ words, drafted: null });

/** Keeps a text under its act and answers how the rest names it. */
export function keepText(
  tx: Transaction,
  bundle: string | null,
  act: ActionActId,
  part: string,
  { words, drafted }: Text,
): Ref {
  const mark = drafted === null ? null : canonicalJson(plain(drafted));
  runIn(
    tx,
    sql`INSERT INTO ${WORDS} (act, part, bundle, words, drafted) VALUES (${act}, ${part}, ${bundle}, ${words}, ${mark})`,
  );
  return [act, part];
}

/** A text as it is held, its words `null` once they are expunged. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function wordsAt(state: ActionState, [act, part]: Ref): Written {
  const row = state.row(sql`SELECT words, drafted FROM ${WORDS} WHERE act = ${act} AND part = ${part}`);
  if (row === null) return { act, words: null, drafted: null };
  return { act, words: String(row.words), drafted: row.drafted === null ? null : json<DraftMark>(row.drafted) };
}
