// Whose words a document holds, as far as a quotation of it goes: whether it is a letter of the team's own, and which
// letters of the team's a reply may be giving back. What the record tells decides, however the letter got in: recorded as
// sent by a text here or by an entry of an action alone, under another id, out of what was sent, or as a copy of it. It
// decides for one call, by the actions and documents that the call sees: a letter it may not see is as none, since a
// refusal by it would tell that it is there, and what it says to whoever tries words.

import { bounds, type When } from "@civicsmith/found-civil-time";
import { arrivalsOf, arrivalsUntold, tiesOf } from "@civicsmith/intake-capture";
import { passageParts } from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import {
  type ActionId,
  type ActionPosition,
  actionsChangedAfter,
  actionsNaming,
  type EntryId,
  type EntryShown,
  entriesOf,
  entryOf,
} from "@civicsmith/slice-action";
import { actionSeen } from "@civicsmith/slice-filing-facts";
import { wasCut } from "./as-sent.ts";
import { Eyes, textSeen } from "./eyes.ts";
import { sendingsHeld, sentBy, stillHeld, textsHeld, type VersionHeld, versionsHeld, wordsFilled } from "./held.ts";
import type { State } from "./state.ts";
import { OUTGOING, SENDING, SIGNATURE } from "./tables.ts";
import { bareOf } from "./values.ts";

/** Whether a call sees a document, or saw it until it was held no more. */
const isSeen = (state: State, ctx: CallContext, document: Id<string>): boolean =>
  state.once(ctx, `document seen ${document}`, () => {
    const eyes = Eyes.onNone(state, ctx);
    return eyes.sees(document) || eyes.went(document) === "gone";
  });
// canon:ba1qzw — To an uninvited member, a hidden project is not visible at all
const entriesStanding = (state: State, ctx: CallContext, action: ActionId): readonly EntryShown[] => {
  const read = entriesOf(state.given.actions, ctx, action);
  return read.ok ? read.value.filter((one) => one.stands) : [];
};
const documentOf = (held: EntryShown["held"]): Id<string> | null =>
  held !== null && "document" in held ? held.document : null;
/** The entries that stand of each action that names a document, by the action. */
const entriesNaming = (state: State, ctx: CallContext, document: Id<string>): readonly (readonly EntryShown[])[] =>
  state.once(ctx, `entries naming ${document}`, () =>
    actionsNaming(state.given.actions, document).map(({ action }) => entriesStanding(state, ctx, action)),
  );
/** The documents of the same bytes, the redacted copy of one, and what one is the redacted copy of. */
const alikeOf = (state: State, document: Id<string>): readonly Id<string>[] =>
  tiesOf(state.given.capturing, [document])
    .filter(({ way }) => way === "same_bytes" || way === "redacted")
    .map((tie) => (tie.document === document ? tie.source : tie.document));
/** What a document came out of, by each way it came that the call may know of, `null` for one that brought it by itself. */
// canon:ba1qzw — To an uninvited member, a hidden project is not visible at all
const cameFrom = (state: State, ctx: CallContext, document: Id<string>): readonly (Id<string> | null)[] => [
  ...arrivalsOf(state.given.capturing, document).map(({ from }) => from),
  ...arrivalsUntold(state.given.capturing, document).filter((from) => isSeen(state, ctx, from)),
];
/** The replies that a document is, or whose words it holds: that very one, one alike, or one that it came out of, each
 *  with the document that is the reply and the entries of the action that names it. */
const repliesIn = (state: State, ctx: CallContext, document: Id<string>) =>
  state.once(ctx, `replies in ${document}`, () => {
    const all = new Set([document]);
    for (const one of all)
      for (const other of [...alikeOf(state, one), ...cameFrom(state, ctx, one)])
        if (other !== null && isSeen(state, ctx, other)) all.add(other);
    return [...all].flatMap((one) =>
      entriesNaming(state, ctx, one).flatMap((entries) =>
        entries
          .filter(({ is, held }) => is === "received" && documentOf(held) === one)
          .map((reply) => ({ reply, document: one, entries })),
      ),
    );
  });
const isReply = (state: State, ctx: CallContext, document: Id<string>): boolean =>
  repliesIn(state, ctx, document).length > 0;
/** Whether an entry says that the team sent it, or shows by it that what was sent came, as a stamped copy does, unless it
 *  is somebody's reply as well; or a partner's signature to a text is held by it; or it stays a letter for good, since a
 *  passage was taken out of it. */
function isNamedOwn(state: State, ctx: CallContext, document: Id<string>): boolean {
  const entries = entriesNaming(state, ctx, document).flat();
  if (entries.some((one) => one.is === "sent" && documentOf(one.held) === document)) return true;
  /** Whether the call may be told that the document stands with a text. */
  const isTold = (text: unknown) => textSeen(state, ctx, text)?.eyes.tells(document) === false;
  const signed = state.rows(sql`SELECT outgoing FROM ${SIGNATURE} WHERE document = ${document}`);
  if (signed.some(({ outgoing }) => isTold(outgoing))) return true;
  if (wasCut(state, document) && sentBy(state, document).some(({ version }) => isTold(version.text))) return true;
  return (
    entries.some(({ receipt }) => documentOf(receipt?.held ?? null) === document) && !isReply(state, ctx, document)
  );
}
/** Whether a document is a letter of the team's, as far as a call sees: that very one; one of the same bytes; the redacted
 *  copy of one, or what one is the redacted copy of; or one that came in no other way than out of one, as what was
 *  attached to it. What came by itself too, as evidence that a letter had with it, is nobody's for that. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
// canon:ba1qzw — To an uninvited member, a hidden project is not visible at all
export const isOwnLetter = (state: State, ctx: CallContext, document: Id<string>): boolean =>
  state.once(ctx, `own letter ${document}`, () => {
    const known = new Map<Id<string>, boolean>();
    const isOwn = (one: Id<string>): boolean => {
      const before = known.get(one);
      if (before !== undefined) return before;
      known.set(one, false);
      if (!isSeen(state, ctx, one)) return false;
      const cameOutOf = () => {
        const all = cameFrom(state, ctx, one);
        return all.length > 0 && all.every((other) => other !== null && isOwn(other));
      };
      const is = isNamedOwn(state, ctx, one) || alikeOf(state, one).some(isOwn) || cameOutOf();
      known.set(one, is);
      return is;
    };
    return isOwn(document);
  });

/** The words of a document whole, hidden or not, for the whole record; `null` where none can be read. */
const wordsOf = (state: State, document: Id<string>): string | null =>
  state.once(null, `words of ${document}`, () => {
    const whole = { kind: "document", ref: "document" } as const;
    const read = passageParts(state.given.texts, state.given.whole(), document, whole);
    return read.ok ? [...read.value].map(({ text }) => text).join("\n\n") : null;
  });
/** The words of a version of a text of an action that a call sees; `null` where they are gone, or kept from the call, which
 *  could try by a refusal what they are. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
const wordsTold = (state: State, ctx: CallContext, action: string, version: VersionHeld): string | null =>
  state.once(ctx, `words told ${version.act}`, () =>
    (Eyes.on(state, ctx, action)?.writtenIn(version).words ?? null) === null ? null : wordsFilled(state, version),
  );
/** The words of the document that holds something, or those by which a member told of it. */
function wordsHeld(state: State, held: EntryShown["held"]): string | null {
  const document = documentOf(held);
  if (document !== null) return wordsOf(state, document);
  return held !== null && "account" in held ? held.account.words : null;
}
/** What the team said in a sending: the words of its document, or those by which the member told of it; and those of the
 *  text that was sent, since a scan may not be read, or misread. */
function saidIn(state: State, ctx: CallContext, { action, entry, held }: EntryShown): readonly string[] {
  const texts = textsHeld(state, action).flatMap(({ text }) => {
    const sent = sendingsHeld(state, text).find((one) => one.entry === entry);
    return versionsHeld(state, text).filter(({ version }) => version === sent?.version);
  });
  return [wordsHeld(state, held), ...texts.map((one) => wordsTold(state, ctx, action, one))].filter(
    (words) => words !== null,
  );
}
/** Whether the document that holds what was sent is kept from the call that the entry was read by, and is held. */
function isKept(state: State, { entry, held }: EntryShown): boolean {
  if (held === null || !("document" in held) || held.document !== null) return false;
  const whole = entryOf(state.given.actions, state.given.whole(), entry);
  const document = whole.ok ? documentOf(whole.value.held) : null;
  return document !== null && stillHeld(state, document);
}
/** Whether a sending may have come before a reply: it does unless their days tell that it came after. A reply known by its
 *  day alone may answer what was sent that day. */
function mayAnswer(reply: EntryShown, sent: EntryShown): boolean {
  if (reply.answers === sent.entry) return true;
  const [came, went] = [bounds(reply.at as When), bounds(sent.at as When)];
  if ("refused" in came || "refused" in went || came.latest === null || went.earliest === null) return true;
  return Date.parse(went.earliest) < Date.parse(came.latest);
}
/** Whether a sending is known to have come after an instant. */
function isSentAfter(sent: EntryShown, at: string | undefined): boolean {
  const went = bounds(sent.at as When);
  if (at === undefined || "refused" in went || went.earliest === null) return false;
  return Date.parse(went.earliest) > Date.parse(at);
}
/** The versions that were sent, of a text of any action that a call sees, each with its action and the entry of its
 *  sending. */
// canon:ba1qzw — To an uninvited member, a hidden project is not visible at all
const versionsSent = (state: State, ctx: CallContext) =>
  state.once(ctx, "versions sent", () =>
    state
      .rows(
        sql`SELECT s.outgoing, s.version, s.entry, o.action FROM ${SENDING} s JOIN ${OUTGOING} o ON o.outgoing = s.outgoing`,
      )
      .filter(({ action }) => actionSeen(state.facts, ctx, action) !== null)
      .flatMap((row) =>
        versionsHeld(state, String(row.outgoing))
          .filter(({ version }) => version === Number(row.version))
          .map((version) => ({ version, action: String(row.action), entry: row.entry as unknown as EntryId })),
      ),
  );
/** The words of what holds the sending of a text, where its entry stands: what was sent may differ from the text. */
function heldIn(state: State, ctx: CallContext, entry: EntryId): string | null {
  const read = entryOf(state.given.actions, ctx, entry);
  return read.ok && read.value.stands ? wordsHeld(state, read.value.held) : null;
}
const PAGE = 200;
/** What was sent without a text, as an entry that stands of any action that a call sees says. What a text sent is told by
 *  its version (`versionsSent`). */
// canon:ba1qzw — To an uninvited member, a hidden project is not visible at all
const sentWithoutText = (state: State, ctx: CallContext): readonly EntryShown[] =>
  state.once(ctx, "sent without a text", () => {
    const recorded = new Set<ActionId>();
    for (let after: ActionPosition | null = null; ; ) {
      const { changes, next } = actionsChangedAfter(state.given.actions, after, PAGE);
      for (const { did, action } of changes) if (did === "recorded") recorded.add(action);
      if (changes.length < PAGE) break;
      after = next;
    }
    const byText = new Set(state.rows(sql`SELECT entry FROM ${SENDING}`).map(({ entry }) => String(entry)));
    return [...recorded].flatMap((action) =>
      entriesStanding(state, ctx, action).filter(({ is, entry }) => is === "sent" && !byText.has(entry)),
    );
  });
/** Those of some versions that were written before each of these documents first came: what one of them holds, or was made
 *  from, holds none that was written later. */
const writtenBefore =
  (state: State, documents: readonly Id<string>[]) =>
  <V extends { readonly version: VersionHeld }>(versions: readonly V[]): readonly V[] => {
    const first = documents.map((one) => arrivalsOf(state.given.capturing, one)[0]?.at);
    return versions.filter(({ version }) => first.every((at) => at !== undefined && version.at < at));
  };
/** The words that the team may have sent in an action before a document came as a reply in it, or a copy or a part of
 *  one; and those that another action sent, since one reply may answer both: it often has the letter it answers beneath
 *  it, or repeats words of it. `kept`: whether the document of one of the first is kept from the call, with no
 *  words of it told, so that nobody can tell the call whose words the reply has. */
export type Answered = { readonly words: readonly string[]; readonly kept: boolean };
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
export const lettersAnswered = (state: State, ctx: CallContext, document: Id<string>): Answered =>
  state.once(ctx, `letters answered ${document}`, () => {
    const replies = repliesIn(state, ctx, document);
    if (replies.length === 0) return { words: [], kept: false };
    const mine = new Set<string>(replies.map(({ reply }) => reply.action));
    const sent = replies.flatMap(({ reply, entries }) =>
      entries.filter((one) => one.is === "sent" && mayAnswer(reply, one)),
    );
    const said = sent.map((one) => ({ one, words: saidIn(state, ctx, one) }));
    const others = versionsSent(state, ctx).filter(({ action }) => !mine.has(action));
    const held = [document, ...replies.map((one) => one.document)];
    const before = writtenBefore(state, held)(others);
    const elsewhere = sentWithoutText(state, ctx).filter(
      (one) =>
        !mine.has(one.action) &&
        replies.every(({ reply }) => mayAnswer(reply, one)) &&
        held.every((each) => !isSentAfter(one, arrivalsOf(state.given.capturing, each)[0]?.at)),
    );
    return {
      words: [
        ...said.flatMap(({ words }) => words),
        ...elsewhere.flatMap((one) => saidIn(state, ctx, one)),
        ...before.flatMap(({ version, action, entry }) =>
          [wordsTold(state, ctx, action, version), heldIn(state, ctx, entry)].filter((words) => words !== null),
        ),
      ],
      kept: said.some(({ one, words }) => words.length === 0 && isKept(state, one)),
    };
  });

/** Whether a document that is no reply is a copy, in a file of its own, of a letter: of a version of a text of this
 *  action, `null` for none; or of what any action sent, by a text written before the document came, or without one, when
 *  nobody can say since when its words are the team's. It holds the words whole, and little else. Of what the call may not
 *  see nothing is said. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
export const isCopyOfLetter = (
  state: State,
  ctx: CallContext,
  action: ActionId | null,
  document: Id<string>,
): boolean =>
  state.once(ctx, `copy ${action} ${document}`, () => {
    const copy = bareOf(wordsOf(state, document) ?? "");
    if (copy === "" || isReply(state, ctx, document)) return false;
    const mine = action === null || actionSeen(state.facts, ctx, action) === null ? null : action;
    const own = (mine === null ? [] : entriesStanding(state, ctx, mine)).filter(({ is }) => is === "sent");
    // Each letter is read once, however many documents are compared with it.
    const said = [...own, ...sentWithoutText(state, ctx).filter((one) => one.action !== mine)].flatMap((one) =>
      state.once(ctx, `bare ${one.entry}`, () => saidIn(state, ctx, one).map(bareOf)),
    );
    const texts = (mine === null ? [] : textsHeld(state, mine)).flatMap(({ text }) =>
      versionsHeld(state, text).map((version) => ({ version, action: String(mine), entry: null })),
    );
    const before = writtenBefore(state, [document])([...versionsSent(state, ctx), ...texts]);
    const written = before.flatMap(({ version, action: of, entry }) => {
      const words = wordsTold(state, ctx, of, version);
      const held =
        entry === null ? null : state.once(ctx, `bare held ${entry}`, () => bareOf(heldIn(state, ctx, entry) ?? ""));
      return [
        ...(words === null ? [] : [state.once(null, `bare ${version.act}`, () => bareOf(words))]),
        ...(held === null || held === "" ? [] : [held]),
      ];
    });
    return [...said, ...written].some((one) => one.length * 2 >= copy.length && copy.includes(one));
  });
