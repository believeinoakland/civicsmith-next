// The act of a breach that the office itself undid, as a case may state it (rule: an act undone in a case): the words of
// the office's own document that show it and those that give its day, first as the record holds them, and then as the case
// carries them. That the document is the office's own, and later than the act, is `slice/breach-effects`' alone to say; what
// is asked here is what a case can show of it.
import { daysIn, LIST_MAX, type WordsRead } from "@civicsmith/found-rule-questions";
import type { Id } from "@civicsmith/kernel-grammar";
import { undoingOf } from "@civicsmith/slice-breach-effects";
import type { CarriedInCase } from "@civicsmith/slice-case-checks";
import type { DeterminationActId, Statement } from "@civicsmith/slice-determinations";
import { wordsHeld } from "@civicsmith/slice-norm-answers";
import { pieceHeld } from "./once.ts";
import type { State } from "./state.ts";

type Read = WordsRead<Id<string>>;
/** `on`, the day that the document gives itself. */
export type Undoing = {
  readonly document: Id<string>;
  readonly shows: Read;
  readonly dated: Read;
  readonly on: string;
};
const spaced = (text: string): string => text.replace(/\s+/g, " ").trim();
const DAY = /^\d{4}-\d{2}-\d{2}$/;
/** Whether words can stand in a case: neither a machine's that nobody checked, nor more than a case gives of any. */
const mayStand = (one: Read | null): one is Read =>
  one !== null && one.text !== "machine" && one.words.length <= LIST_MAX.text;

/** What the record holds of it, whoever may see it, by the cure; `null` for a later act, and where the document's day is
 *  told by a month or a year alone or can't be told, a place in it isn't given, or its words can't be read there now or
 *  don't hold what the member who linked it had shown. */
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
// canon:8ghvb1 — Undetermined is a first-class answer
export function undoingHeld(state: State, cure: string): Undoing | null {
  const its = undoingOf(state.given.effects, cure as DeterminationActId);
  const held = its === null ? null : pieceHeld(state, its.shows);
  if (its === null || held === null || held.withdrawn || !DAY.test(its.on)) return null;
  const linked = spaced(held.text.words ?? "");
  if (linked === "" || held.place.kind === "document" || held.document !== its.dated.document) return null;
  const at = (passage: Read["passage"]) => wordsHeld(state.given.answers, passage, state.within ?? undefined);
  const [shows, dated] = [at({ document: held.document, extent: held.place }), at(its.dated as Read["passage"])];
  if (!mayStand(shows) || !mayStand(dated) || !spaced(shows.words).includes(linked)) return null;
  return { document: held.document, shows, dated, on: its.on };
}

/** Whether words give a day and no other, by which a document is of one day. */
const givesAlone = ({ words }: Read, day: string, place: Statement["from"]["by"]["place"]): boolean => {
  const days = daysIn(words, place);
  return days.length > 0 && days.every((one) => one.day === day);
};
/** The same as a case carries it, beside the statement of its breach; `waits` while a copy of the document is still to come;
 *  `null` where the case can't show it: its day isn't after the last on which the act may have been by that rule, the
 *  document may not go or has no capture letter, or of what travels no word shows it or its day isn't given. */
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
export function undoingIn(
  held: Undoing | null,
  can: Pick<CarriedInCase, "mayGo" | "asCarried" | "listed">,
  statement: Statement | null,
): { readonly its: Undoing; readonly waits: boolean } | null {
  if (held === null || statement === null) return null;
  const { act, place } = statement.from.by;
  if (act === null || held.on <= act.last || !givesAlone(held.dated, held.on, place)) return null;
  // It is asked of for no rule: a letter that can't go silences the undoing, and never the breach.
  if (!can.mayGo(held.document, null) || can.listed(held.document)?.copy === null) return null;
  const [shows, dated] = [can.asCarried(held.shows), can.asCarried(held.dated)];
  if (shows === null || dated === null) return null;
  if (shows === "waits" || dated === "waits") return { its: held, waits: true };
  if (!/[\p{L}\p{N}]/u.test(shows.words) || !givesAlone(dated, held.on, place)) return null;
  return { its: { ...held, shows, dated }, waits: false };
}
