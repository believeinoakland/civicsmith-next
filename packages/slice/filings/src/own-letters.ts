// Whose words a document holds, as far as a quotation of it goes: whether it is a letter of the team's own, and which
// letters of the team's a reply may be giving back. What the record tells decides, however the letter got in: recorded as
// sent by a text here or by an entry of an action alone, under another id, out of what was sent, or as a copy of it.
import { arrivalsOf, tiesOf } from "@civicsmith/intake-capture";
import { passageParts } from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { type ActionId, actionsNaming, type EntryShown, entriesOf } from "@civicsmith/slice-action";
import type * as C from "../contract.ts";
import { isLetter } from "./as-sent.ts";
import { textsHeld, versionsHeld, wordsFilled } from "./held.ts";
import { State } from "./state.ts";
import { SIGNATURE } from "./tables.ts";
import { bareOf } from "./values.ts";

const entriesStanding = (state: State, action: ActionId): readonly EntryShown[] => {
  const read = entriesOf(state.given.actions, state.given.whole(), action);
  return read.ok ? read.value.filter((one) => one.stands) : [];
};
const documentOf = (held: EntryShown["held"]): Id<string> | null =>
  held !== null && "document" in held ? held.document : null;
/** The entries that stand of each action that names a document, by the action. */
const entriesNaming = (state: State, document: Id<string>): readonly (readonly EntryShown[])[] =>
  state.once(null, `entries naming ${document}`, () =>
    actionsNaming(state.given.actions, document).map(({ action }) => entriesStanding(state, action)),
  );
const isReply = (state: State, document: Id<string>): boolean =>
  entriesNaming(state, document)
    .flat()
    .some((one) => one.is === "received" && documentOf(one.held) === document);
/** Whether an entry says that the team sent it, or shows by it that what was sent came, as a stamped copy does, unless it
 *  is somebody's reply as well; or a partner's signature to a text is held by it. */
function isNamedOwn(state: State, document: Id<string>): boolean {
  const entries = entriesNaming(state, document).flat();
  if (entries.some((one) => one.is === "sent" && documentOf(one.held) === document)) return true;
  if (state.rows(sql`SELECT 1 FROM ${SIGNATURE} WHERE document = ${document} LIMIT 1`).length > 0) return true;
  return entries.some(({ receipt }) => documentOf(receipt?.held ?? null) === document) && !isReply(state, document);
}
/** Whether a document is a letter of the team's: that very one; one of the same bytes; the redacted copy of one, or what
 *  one is the redacted copy of; or one that came in no other way than out of one, as what was attached to it. What came
 *  by itself too, as evidence that a letter had with it, is nobody's for that. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
export const isOwnLetter = (state: State, document: Id<string>): boolean =>
  state.once(null, `own letter ${document}`, () => {
    const { capturing } = state.given;
    const known = new Map<Id<string>, boolean>();
    const isOwn = (one: Id<string>): boolean => {
      const before = known.get(one);
      if (before !== undefined) return before;
      known.set(one, false);
      const alike = () =>
        tiesOf(capturing, [one])
          .filter(({ way }) => way === "same_bytes" || way === "redacted")
          .map((tie) => (tie.document === one ? tie.source : tie.document));
      const from = () => arrivalsOf(capturing, one).map((arrival) => arrival.from);
      const cameOutOf = () => {
        const all = from();
        return all.length > 0 && all.every((other) => other !== null && isOwn(other));
      };
      const is = isLetter(state, one) || isNamedOwn(state, one) || alike().some(isOwn) || cameOutOf();
      known.set(one, is);
      return is;
    };
    return isOwn(document);
  });
export const sentLetters: typeof C.sentLetters = (handle) => (document) => isOwnLetter(State.of(handle), document);

/** The words of a document whole, hidden or not, for the whole record; `null` where none can be read. */
const wordsOf = (state: State, document: Id<string>): string | null =>
  state.once(null, `words of ${document}`, () => {
    const whole = { kind: "document", ref: "document" } as const;
    const read = passageParts(state.given.texts, state.given.whole(), document, whole);
    return read.ok ? [...read.value].map(({ text }) => text).join("\n\n") : null;
  });
/** What the team said in a sending: the words of its document, or those by which the member told of it. */
export type Said = { readonly document: Id<string> | null; readonly words: string };
function saidIn(state: State, { held }: EntryShown): readonly Said[] {
  if (held === null) return [];
  const document = documentOf(held);
  const words = "account" in held ? held.account.words : document === null ? null : wordsOf(state, document);
  return words === null ? [] : [{ document, words }];
}
/** What the team had sent in an action before a document came as a reply in it: a reply often has the letter it answers
 *  beneath it, or repeats words of it. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
export const lettersAnswered = (state: State, document: Id<string>): readonly Said[] =>
  state.once(null, `letters answered ${document}`, () =>
    entriesNaming(state, document).flatMap((entries) => {
      const last = entries.findLastIndex((one) => one.is === "received" && documentOf(one.held) === document);
      return entries.slice(0, Math.max(last, 0)).flatMap((one) => (one.is === "sent" ? saidIn(state, one) : []));
    }),
  );

/** Whether a document that is no reply is a copy, in a file of its own, of a letter that an action sent, or of a version of
 *  one of its texts written before the document came: it holds the words whole, and little else. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
export const isCopyOfLetter = (state: State, action: ActionId, document: Id<string>): boolean =>
  state.once(null, `copy ${action} ${document}`, () => {
    const copy = bareOf(wordsOf(state, document) ?? "");
    if (copy === "" || isReply(state, document)) return false;
    const [first] = arrivalsOf(state.given.capturing, document);
    const letters = [
      ...entriesStanding(state, action).flatMap((one) =>
        one.is === "sent" ? saidIn(state, one).map(({ words }) => words) : [],
      ),
      ...textsHeld(state, action)
        .flatMap(({ text }) => versionsHeld(state, text))
        .filter(({ at }) => first !== undefined && at < first.at)
        .flatMap((version) => wordsFilled(state, version) ?? []),
    ];
    return letters.map(bareOf).some((one) => one.length * 2 >= copy.length && copy.includes(one));
  });
