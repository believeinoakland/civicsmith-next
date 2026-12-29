// Whose words a document holds, as far as a quotation of it goes: whether it is a letter of the team's own, and which
// letters of the team's a reply may be giving back. What the record tells decides, however the letter got in: recorded as
// sent by a text here or by an entry of an action alone, under another id, out of what was sent, or as a copy of it.
import { bounds, type When } from "@civicsmith/found-civil-time";
import { arrivalsOf, arrivalsUntold, tiesOf } from "@civicsmith/intake-capture";
import { passageParts } from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { type ActionId, actionsNaming, type EntryShown, entriesOf } from "@civicsmith/slice-action";
import type * as C from "../contract.ts";
import { isLetter } from "./as-sent.ts";
import { sendingsHeld, textsHeld, versionsHeld, wordsFilled } from "./held.ts";
import { State } from "./state.ts";
import { OUTGOING, SENDING, SIGNATURE } from "./tables.ts";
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
/** The documents of the same bytes, the redacted copy of one, and what one is the redacted copy of. */
const alikeOf = (state: State, document: Id<string>): readonly Id<string>[] =>
  tiesOf(state.given.capturing, [document])
    .filter(({ way }) => way === "same_bytes" || way === "redacted")
    .map((tie) => (tie.document === document ? tie.source : tie.document));
/** What a document came out of, by each way it came, `null` for one that brought it by itself. */
const cameFrom = (state: State, document: Id<string>): readonly (Id<string> | null)[] => [
  ...arrivalsOf(state.given.capturing, document).map(({ from }) => from),
  ...arrivalsUntold(state.given.capturing, document),
];
/** The replies that a document is, or whose words it holds: that very one, one alike, or one that it came out of, each
 *  with the entries of the action that names it. */
const repliesIn = (state: State, document: Id<string>) =>
  state.once(null, `replies in ${document}`, () => {
    const all = new Set([document]);
    for (const one of all)
      for (const other of [...alikeOf(state, one), ...cameFrom(state, one)]) if (other !== null) all.add(other);
    return [...all].flatMap((one) =>
      entriesNaming(state, one).flatMap((entries) =>
        entries
          .filter(({ is, held }) => is === "received" && documentOf(held) === one)
          .map((reply) => ({ reply, entries })),
      ),
    );
  });
const isReply = (state: State, document: Id<string>): boolean => repliesIn(state, document).length > 0;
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
    const known = new Map<Id<string>, boolean>();
    const isOwn = (one: Id<string>): boolean => {
      const before = known.get(one);
      if (before !== undefined) return before;
      known.set(one, false);
      const cameOutOf = () => {
        const all = cameFrom(state, one);
        return all.length > 0 && all.every((other) => other !== null && isOwn(other));
      };
      const is = isLetter(state, one) || isNamedOwn(state, one) || alikeOf(state, one).some(isOwn) || cameOutOf();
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
/** What the team said in a sending: the words of its document, or those by which the member told of it; and those of the
 *  text that was sent, since a scan may not be read, or misread. */
export type Said = { readonly document: Id<string> | null; readonly words: string };
function saidIn(state: State, { action, entry, held }: EntryShown): readonly Said[] {
  const document = documentOf(held);
  const told = held !== null && "account" in held ? held.account.words : null;
  const texts = textsHeld(state, action).flatMap(({ text }) => {
    const sent = sendingsHeld(state, text).find((one) => one.entry === entry);
    return versionsHeld(state, text).filter(({ version }) => version === sent?.version);
  });
  return [document === null ? told : wordsOf(state, document), ...texts.map((one) => wordsFilled(state, one))].flatMap(
    (words) => (words === null ? [] : [{ document, words }]),
  );
}
/** Whether a sending may have come before a reply: it does unless their days tell that it came after. A reply known by its
 *  day alone may answer what was sent that day. */
function mayAnswer(reply: EntryShown, sent: EntryShown): boolean {
  if (reply.answers === sent.entry) return true;
  const [came, went] = [bounds(reply.at as When), bounds(sent.at as When)];
  if ("refused" in came || "refused" in went || came.latest === null || went.earliest === null) return true;
  return Date.parse(went.earliest) < Date.parse(came.latest);
}
/** The versions that were sent, of a text of any action, each with its action and the document of the sending. */
const versionsSent = (state: State) =>
  state.once(null, "versions sent", () =>
    state
      .rows(
        sql`SELECT DISTINCT s.outgoing, s.version, s.document, o.action FROM ${SENDING} s JOIN ${OUTGOING} o ON o.outgoing = s.outgoing`,
      )
      .flatMap((row) =>
        versionsHeld(state, String(row.outgoing))
          .filter(({ version }) => version === Number(row.version))
          .map((version) => ({ version, action: String(row.action), document: row.document as unknown as Id<string> })),
      ),
  );
/** Those of them that were written before a document first came. */
const sentBefore = (state: State, document: Id<string>) => {
  const [first] = arrivalsOf(state.given.capturing, document);
  return versionsSent(state).filter(({ version }) => first !== undefined && version.at < first.at);
};
/** What the team may have sent in an action before a document came as a reply in it, or a copy or a part of one; and what
 *  a text of another action sent, since one reply may answer both: it often has the letter it answers beneath it, or
 *  repeats words of it. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
export const lettersAnswered = (state: State, document: Id<string>): readonly Said[] =>
  state.once(null, `letters answered ${document}`, () => {
    const replies = repliesIn(state, document);
    if (replies.length === 0) return [];
    const mine = new Set<string>(replies.map(({ reply }) => reply.action));
    return [
      ...replies.flatMap(({ reply, entries }) =>
        entries.filter((one) => one.is === "sent" && mayAnswer(reply, one)).flatMap((one) => saidIn(state, one)),
      ),
      ...sentBefore(state, document).flatMap((one) => {
        const words = mine.has(one.action) ? null : wordsFilled(state, one.version);
        return words === null ? [] : [{ document: one.document, words }];
      }),
    ];
  });

/** Whether a document that is no reply is a copy, in a file of its own, of a letter: of what this action sent, `null` for
 *  none, or of a version of one of its texts, or of what a text of any action sent, written before the document came. It
 *  holds the words whole, and little else. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
export const isCopyOfLetter = (state: State, action: ActionId | null, document: Id<string>): boolean =>
  state.once(null, `copy ${action} ${document}`, () => {
    const copy = bareOf(wordsOf(state, document) ?? "");
    if (copy === "" || isReply(state, document)) return false;
    const [first] = arrivalsOf(state.given.capturing, document);
    const letters = [
      ...(action === null ? [] : entriesStanding(state, action)).flatMap((one) =>
        one.is === "sent" ? saidIn(state, one).map(({ words }) => words) : [],
      ),
      ...[
        ...sentBefore(state, document).map(({ version }) => version),
        ...(action === null ? [] : textsHeld(state, action)).flatMap(({ text }) => versionsHeld(state, text)),
      ]
        .filter(({ at }) => first !== undefined && at < first.at)
        .flatMap((version) => wordsFilled(state, version) ?? []),
    ];
    return letters.map(bareOf).some((one) => one.length * 2 >= copy.length && copy.includes(one));
  });
