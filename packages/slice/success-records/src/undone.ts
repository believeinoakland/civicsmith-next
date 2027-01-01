// The act of a breach that the office itself undid, as a case may state it (rule: an act undone in a case): the words of
// the office's own document that show it and those that give its day, first as the record holds them, and then as the case
// carries them. That the document is the office's own, and later than the act, is `slice/breach-effects`' alone to say; what
// is asked here is what a case can show of it.
import { daysIn, LIST_MAX, type WordsRead } from "@civicsmith/found-rule-questions";
import type { Id } from "@civicsmith/kernel-grammar";
import { cureOf, undoingOf } from "@civicsmith/slice-breach-effects";
import type { OutcomeOut } from "@civicsmith/slice-case-check-forms";
import type { CarriedInCase, StatedInCase } from "@civicsmith/slice-case-checks";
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
/** A cause for which a case leaves an outcome out, and the document it is about. */
export const outFor = (why: OutcomeOut["why"], paper: Id<string> | null = null): OutcomeOut => ({
  ...{ why, paper, cannotGo: null },
});
/** Why words can't stand in a case: nobody checked what a machine read, or they are more than a case gives of any. */
function standsNot(one: Read, tooLong: OutcomeOut["why"]): OutcomeOut | null {
  const { document } = one.passage;
  if (one.text === "machine") return outFor("words_unchecked", document);
  return one.words.length > LIST_MAX.text ? outFor(tooLong, document) : null;
}

/** What the record holds of it, whoever may see it, by a cure by which the act was undone; or why no case could show it: a
 *  place in the document isn't given, its words can't be read there now or don't hold what the member who linked it had
 *  shown, or its day is told by a month or a year alone or can't be told. */
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
// canon:8ghvb1 — Undetermined is a first-class answer
export function undoingRead(state: State, id: string): Undoing | OutcomeOut {
  const { answers, effects, whole } = state.given;
  const its = undoingOf(effects, id as DeterminationActId);
  if (its === null) {
    const cure = cureOf(effects, whole(), id);
    return outFor("day_untold", cure.ok && "undone" in cure.value.by ? cure.value.by.undone.document : null);
  }
  const { document } = its.shows;
  const held = pieceHeld(state, its.shows);
  const linked = spaced(held?.text.words ?? "");
  if (held === null || held.withdrawn || linked === "") return outFor("passage_gone", document);
  if (held.place.kind === "document") return outFor("marked_whole", document);
  const at = (passage: Read["passage"]) => wordsHeld(answers, passage, state.within ?? undefined);
  const shows = at({ document, extent: held.place });
  if (shows === null || !spaced(shows.words).includes(linked)) return outFor("passage_gone", document);
  const out = standsNot(shows, "words_too_long");
  if (out !== null) return out;
  const dated = document === its.dated.document ? at(its.dated as Read["passage"]) : null;
  if (dated === null) return outFor("day_untold", document);
  const undated = standsNot(dated, "day_line_long");
  if (undated !== null) return undated;
  return DAY.test(its.on) ? { document, shows, dated, on: its.on } : outFor("day_not_whole", document);
}
/** The same, `null` for a later act and where no case could show it. */
export function undoingHeld(state: State, cure: string): Undoing | null {
  const read = undoingRead(state, cure);
  return "on" in read ? read : null;
}

/** Whether words give a day and no other, by which a document is of one day. */
const givesAlone = ({ words }: Read, day: string, place: Statement["from"]["by"]["place"]): boolean => {
  const days = daysIn(words, place);
  return days.length > 0 && days.every((one) => one.day === day);
};
/** Why the days don't show it: the act's can't be told, its document's isn't after the last on which the act may have been
 *  by that rule, or the words that its day was read from don't give that day alone; `null` where they do. */
export function daysOut({ document, dated, on }: Undoing, { from: { by } }: Statement): OutcomeOut | null {
  if (by.act === null) return outFor("act_day_untold");
  if (on <= by.act.last) return outFor("not_later", document);
  return givesAlone(dated, on, by.place) ? null : outFor("day_not_in_line", document);
}
/** What of a case is asked about the document: as `settles` is given it, or for the owner's notices, with why it isn't
 *  carried. */
export type UndoingCan = Pick<CarriedInCase, "mayGo" | "asCarried" | "listed"> &
  Partial<Pick<StatedInCase, "whyUncarried">>;
/** Why a case doesn't carry the document; `null` where nothing tells it, or the call may not be told. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function uncarriedOut({ whyUncarried }: Pick<UndoingCan, "whyUncarried">, paper: Id<string>): OutcomeOut | null {
  const why = whyUncarried?.(paper) ?? "not_told";
  if (why === "not_told") return null;
  return why === "no_grade" ? outFor(why, paper) : { why: "cannot_go", paper, cannotGo: why };
}
/** The same as a case carries it, beside the statement of its breach; `waits` while a copy of the document is still to come;
 *  or why the case can't show it: for its days, the document may not go or has no capture letter, or of what travels no
 *  word shows it or its day isn't given. */
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
export function undoingIn(
  held: Undoing | OutcomeOut,
  can: UndoingCan,
  statement: Statement | null,
): { readonly its: Undoing; readonly waits: boolean } | OutcomeOut {
  if (!("on" in held)) return held;
  if (statement === null) return outFor("breach_not_stated");
  const days = daysOut(held, statement);
  if (days !== null) return days;
  const { document, on } = held;
  // It is asked of for no rule: a letter that can't go silences the undoing, and never the breach.
  if (!can.mayGo(document, null) || can.listed(document)?.copy === null)
    return uncarriedOut(can, document) ?? outFor("breach_not_stated");
  const [shows, dated] = [can.asCarried(held.shows), can.asCarried(held.dated)];
  if (shows === null) return uncarriedOut(can, document) ?? outFor("words_not_in_copy", document);
  if (dated === null) return uncarriedOut(can, document) ?? outFor("day_not_in_copy", document);
  if (shows === "waits" || dated === "waits") return { its: held, waits: true };
  if (!/[\p{L}\p{N}]/u.test(shows.words)) return outFor("words_not_in_copy", document);
  if (!givesAlone(dated, on, statement.from.by.place)) return outFor("day_not_in_copy", document);
  return { its: { ...held, shows, dated }, waits: false };
}
