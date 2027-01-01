// The documents that the record ties to an act and that nobody laid or left out before a question: until one or the other is
// done, what they say of it isn't known.
import { type RuleQuestion, type Settling, termStands } from "@civicsmith/found-rule-questions";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { ActHeld } from "./act.ts";
import { countsHere } from "./counts.ts";
import { holdsAll, mayHold, placesIn, searchedIn } from "./found.ts";
import { isJoined, knewAct } from "./known.ts";
import { asksOf, lookLaid } from "./laid.ts";
import type { ListHeld } from "./list.ts";
import type { Working } from "./outcome.ts";
import { type Pair, pairsOfAct } from "./spelling.ts";
import { documentsLaid, documentsLeft, isTerm, type LeftOutRow, laidStill, type Rows } from "./standing.ts";
import type { State } from "./state.ts";
import { LAID, LAID_DOCUMENT } from "./tables.ts";

/** Each kind of document that a question names, those of the record it is silent by among them. */
export function kindsOf(question: RuleQuestion): readonly Settling[] {
  const absence = "absence" in question.takes ? question.takes.absence : null;
  const ofRecord = absence === null ? [] : [absence.listed, absence.each, absence.keeper?.by ?? null];
  return [...question.settledBy, ...ofRecord].filter((kind) => kind !== null);
}
/** Whether a document may be of a kind that a question names: whose words all stand in it, or that needs none, or while
 *  not every page of it was read, or a machine alone read some of it. */
export const mayBe = (state: State, document: string, kinds: readonly Settling[]): boolean =>
  kinds.some(({ holds }) => mayHold(state, document, holds, termStands));

/** What ties documents to an act by the record: that they attest it, or were laid in this project for it, by question. */
export type Tied = (question: string) => readonly string[];
type LaidOfAct = { readonly act: string; readonly question: string; readonly document: string };
/** Every document laid for an act by the same list, whichever norm, portion or office it was laid under. */
const laidOfAct = (state: State, { project, event }: Pair, { ref }: ListHeld): readonly LaidOfAct[] =>
  pairsOfAct(state, project, event).flatMap(({ pair }) =>
    state
      .rows(
        sql`SELECT DISTINCT l.question, l.act, d.document FROM ${LAID} l JOIN ${LAID_DOCUMENT} d ON d.laid = l.laid WHERE l.pair = ${pair} AND l.list = ${ref.list} AND d.slot NOT LIKE 'term:%'`,
      )
      .map((row) => ({ act: String(row.act), question: String(row.question), document: String(row.document) })),
  );
/** What was laid under another norm, portion or office of the same act, before a question of the same list, or before one
 *  that the list asks no more, which bears on any. One that only gave a look its terms was laid before none. */
function tiedBy(laid: readonly LaidOfAct[], { list }: ListHeld, act: ActHeld): Tied {
  const asked = new Set(list.questions.map(({ question }) => question));
  return (question) => [
    ...new Set([
      ...act.documents,
      ...laid.filter((one) => one.question === question || !asked.has(one.question)).map(({ document }) => document),
    ]),
  ];
}
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
export const tiedTo = (state: State, pair: Pair, held: ListHeld, act: ActHeld): Tied =>
  tiedBy(laidOfAct(state, pair, held), held, act);
/** Whether what was left out is otherwise now than was said: of `says_nothing`, what the question asks stands in it as it
 *  reads now, or of a look a paper names the act; of `other_kind`, it holds the words of a kind
 *  that the question names, whichever it was laid as; of either that the copy found so itself, it isn't read whole any more; of `another_act`, it attests this very event, and nobody laid it, or as of one act alone. It
 *  is what `leaving.ts` refuses, asked again: a text may be read anew, an event attested or merged since. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
export function isOverruled(
  state: State,
  held: ListHeld,
  question: RuleQuestion,
  { laid }: Rows,
  act: ActHeld,
  { laid: id, why, checked }: LeftOutRow,
  document: string,
): boolean {
  // What the copy found so itself it found in a text read whole, and says of no other.
  if (checked && searchedIn(state, document).through !== "whole") return true;
  const row = laid.find((one) => one.laid === id);
  const as = row?.slots.find((slot) => slot.document === document && !isTerm(slot))?.as;
  // Laid as what it isn't and left out for that, it may be another that the question names.
  if (why === "other_kind")
    return kindsOf(question).some(({ holds }) => holds.length > 0 && holdsAll(state, document, holds, termStands));
  if (why === "another_act")
    return (
      act.documents.includes(document) &&
      (as === undefined || question.settledBy.some((kind) => kind.ofOneAct && kind.document === as))
    );
  if (row?.lays === "look")
    return lookLaid(state, held, question, row.laid, row.slots).held.some(
      ({ of, named }) => of.document === document && named.length > 0,
    );
  const { places, joined } = placesIn(state, document, asksOf(held, question.question));
  return places.length > 0 || joined > 0;
}
/** The documents tied to the act that bear on a question, count here, and were neither laid nor left out; one left out
 *  for what isn't so any more is as one that nobody did. */
export function unreadFor(
  state: State,
  within: CallContext | null,
  { project }: Pair,
  held: ListHeld,
  question: RuleQuestion,
  rows: Rows,
  tied: Tied,
  act: ActHeld,
): readonly string[] {
  const kinds = kindsOf(question);
  const { question: key } = question;
  if (kinds.length === 0) return [];
  const laid = new Set(documentsLaid(laidStill(rows, key)));
  const outs = rows.leftOut
    .filter((one) => one.question === key)
    .map((one) => ({ one, documents: documentsLeft(rows, one) }));
  const counts = (document: string) => countsHere(state, within, project, document);
  // Of one left out more than once the last holds.
  const isOut = (document: string): boolean => {
    const last = outs.filter(({ documents }) => documents.includes(document)).at(-1);
    return last !== undefined && !isOverruled(state, held, question, rows, act, last.one, document);
  };
  // What was laid and left out is tied to the act by that, whatever tied it before.
  return [...new Set([...tied(key), ...outs.flatMap(({ documents }) => documents)])]
    .filter((one) => !laid.has(one) && counts(one) && mayBe(state, one, kinds) && !isOut(one))
    .sort();
}
/** The documents tied to an act for that alone, that they were laid under another norm, portion or office for an event that
 *  was joined to this one and that the call didn't know then: that one is of this act would tell that the two are one.
 *  `unread`, those that a question is unread by for that; `ever`, those that may have been, by which an outcome it had is
 *  told or not. One that counts here by itself, as what says that the rule was in force, tells nothing by that. */
export type Untold = { readonly unread: ReadonlySet<string>; readonly ever: ReadonlySet<string> };
const ALL_TOLD: Untold = { unread: new Set(), ever: new Set() };
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function tiesUntold(state: State, ctx: CallContext, working: Working): Untold {
  if ("none" in working || ctx === state.given.whole() || !isJoined(state, working.pair.event)) return ALL_TOLD;
  const { pair, list, act, rows, parts } = working;
  const laid = laidOfAct(state, pair, list);
  const known = new Set([...new Set(laid.map((one) => one.act))].filter((one) => knewAct(state, ctx, pair.event, one)));
  const own = laid.filter((one) => known.has(one.act));
  if (own.length === laid.length) return ALL_TOLD;
  const [all, told] = [tiedBy(laid, list, act), tiedBy(own, list, act)];
  const each = list.list.questions.map(({ question }) => {
    const left = rows.leftOut.filter((one) => one.question === question).flatMap((one) => documentsLeft(rows, one));
    const its = new Set([...told(question), ...left]);
    const unread = new Set(parts.get(question)?.unread);
    return { its, tied: all(question), unread: all(question).filter((one) => !its.has(one) && unread.has(one)) };
  });
  const unread = new Set(each.flatMap((one) => one.unread));
  const toldOnce = new Set(each.flatMap(({ its }) => [...its]));
  const countsItself = (document: string): boolean =>
    [...parts.values()].some((part) => part.counted.includes(document) && !part.unread.includes(document));
  const ever = each.flatMap(({ tied }) => tied.filter((one) => !toldOnce.has(one) && !countsItself(one)));
  return { unread, ever: new Set([...unread, ...ever]) };
}
