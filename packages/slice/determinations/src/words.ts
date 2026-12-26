// What members write: how a text is taken, where it is kept, and how it is read. Whether a text is gone, and why, is
// answered here alone.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { OffendingItems } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { type DraftMark, parseDraftMark } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { DETERMINATIONS_TEXT_MAX } from "./declare.ts";
import type { EffectOf } from "./effects.ts";
import type { Eyes } from "./eyes.ts";
import { runIn, type State } from "./state.ts";
import { ACT, WORDS } from "./tables.ts";
import { accept, atField, overBound, readAs, refuse, written } from "./values.ts";

// ---- as it is given ----

/** A text a member wrote, as it is kept: the space around it dropped, and otherwise as it was sent. */
export type Text = { readonly words: string; readonly drafted: DraftMark | null };

const shows = (words: string): boolean => /[^\s\p{Cc}\p{Cf}]/u.test(words);
/** Lines and tabs are a document's own; every other control character is not one it can carry. */
const carried = (words: string): boolean => !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]|\p{Cs}/u.test(words);

/** Takes a text as an op was given it, the field it stands in and which of the two bounds holds, and answers it as it
 *  is kept, or why not: whose field is blank or can't be carried, or by how much it is too long. */
export function textOf(
  given: C.Wording,
  field: string,
  bound: keyof typeof DETERMINATIONS_TEXT_MAX,
): Outcome<Text, C.TextMalformed | "arguments_malformed", OffendingItems> {
  const drafted = parseDraftMark(given.drafted);
  if (!drafted.ok) return refuse("arguments_malformed");
  const words = given.words.trim();
  if (!shows(words) || !carried(words)) return refuse("text_malformed", atField(field));
  const size = [...words].length;
  const most = DETERMINATIONS_TEXT_MAX[bound];
  return size > most
    ? refuse("text_malformed", overBound(field, size, most))
    : accept({ words, drafted: drafted.value });
}
/** The same for a reason that nothing could ever cut: one that begins with a web address is refused, since such an
 *  address may itself be what has to go. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function lastingReason(
  reason: string,
  field: string,
): Outcome<Text, C.TextMalformed | "arguments_malformed", OffendingItems> {
  const taken = textOf({ words: reason, drafted: null }, field, "statement");
  return taken.ok && beginsWithAddress(taken.value.words) ? refuse("text_malformed", atField(field)) : taken;
}

// ---- as it is kept ----

/** Which text of its act a text is. A row's note says which row of which norm, both by place. */
export type Slot = "cause" | "reason" | "affected" | "each" | "how" | "undetermined" | `note:${number}:${number}`;
export const noteSlot = (norm: number, row: number): Slot => `note:${norm}:${row}`;
export type Texts = ReadonlyMap<Slot, Text>;

/** One act, with which texts it wrote. */
export type ActKept = {
  readonly n: number;
  readonly act: C.DeterminationActId;
  readonly did: EffectOf;
  readonly on: string | null;
  readonly project: string;
  readonly by: Actor;
  readonly at: Instant;
  readonly slots: Readonly<Partial<Record<Slot, DraftMark | null>>>;
};
const actIn = (row: Row): ActKept => ({
  n: Number(row.n),
  act: String(row.act) as C.DeterminationActId,
  did: String(row.did) as EffectOf,
  on: row.on_bundle === null ? null : String(row.on_bundle),
  project: String(row.project),
  by: String(row.by_actor) as Actor,
  at: String(row.at) as Instant,
  slots: readAs(row.slots),
});
export function actKept(state: State, act: string): ActKept | null {
  const row = state.row(sql`SELECT * FROM ${ACT} WHERE act = ${act}`);
  return row === null ? null : actIn(row);
}
/** Every act on a bundle, the oldest first. */
export const actsOn = (state: State, bundle: string): readonly ActKept[] =>
  state.rows(sql`SELECT * FROM ${ACT} WHERE on_bundle = ${bundle} ORDER BY n`).map(actIn);

/** Keeps the texts of an act, once the bundle it is on is known. */
export function keepTexts(tx: Transaction, act: C.DeterminationActId, on: string, texts: Texts): void {
  for (const [slot, { words }] of texts)
    runIn(tx, sql`INSERT INTO ${WORDS} (act, slot, on_bundle, words) VALUES (${act}, ${slot}, ${on}, ${words})`);
}
export const slotsOf = (texts: Texts): string =>
  written(Object.fromEntries([...texts].map(([slot, { drafted }]) => [slot, drafted])));

// ---- as it is read ----

/** What an act wrote in a slot, as one call reads it, or `null` where it wrote nothing there. What was expunged says
 *  so, whoever asks; what would tell of a source is kept from a call that a published case alone let in. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function writtenIn(eyes: Eyes, act: string, slot: Slot): C.Written | null {
  const kept = actKept(eyes.state, act);
  const drafted = kept?.slots[slot];
  if (kept === null || drafted === undefined) return null;
  const row = eyes.state.row(sql`SELECT words FROM ${WORDS} WHERE act = ${act} AND slot = ${slot}`);
  const gone = row === null ? "expunged" : eyes.tellsOfSource(act) ? "source" : null;
  return { act: kept.act, words: gone === null ? String(row?.words) : null, gone, drafted };
}
/** The same of a text the act is known to have written. */
export const writtenThere = (eyes: Eyes, act: string, slot: Slot): C.Written => {
  const text = writtenIn(eyes, act, slot);
  if (text === null) throw new TypeError(`determinations: act wrote no ${slot}`);
  return text;
};
/** An act with its reason: by whom, when and why. */
export function reasonedBy(
  eyes: Eyes,
  act: string,
): { readonly by: Actor; readonly at: Instant; readonly why: C.Written } {
  const kept = actKept(eyes.state, act);
  if (kept === null) throw new TypeError("determinations: no such act");
  return { by: kept.by, at: kept.at, why: writtenThere(eyes, act, "reason") };
}
