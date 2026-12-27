// The documents that the record ties to an act and that nobody laid or left out before a question: until one or the other is
// done, what they say of it isn't known.
import { type RuleQuestion, type Settling, termStands } from "@civicsmith/found-rule-questions";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { ActHeld } from "./act.ts";
import { countsHere } from "./counts.ts";
import { mayHold } from "./found.ts";
import type { ListHeld } from "./list.ts";
import { type Pair, pairsOfAct } from "./spelling.ts";
import { documentsLaid, laidStill, leftOutUnlaid, type Rows } from "./standing.ts";
import type { State } from "./state.ts";
import { LAID, LAID_DOCUMENT } from "./tables.ts";

/** Each kind of document that a question names, those of the record it is silent by among them. */
export function kindsOf(question: RuleQuestion): readonly Settling[] {
  const absence = "absence" in question.takes ? question.takes.absence : null;
  const ofRecord = absence === null ? [] : [absence.listed, absence.each, absence.keeper?.by ?? null];
  return [...question.settledBy, ...ofRecord].filter((kind) => kind !== null);
}
/** Whether a document may be of a kind that a question names: whose words all stand in it, or that needs none, or while
 *  not every page of it was read. */
export const mayBe = (state: State, document: string, kinds: readonly Settling[]): boolean =>
  kinds.some(({ holds }) => mayHold(state, document, holds, termStands));

/** What ties documents to an act by the record: that they attest it, or were laid in this project for it, by question. */
export type Tied = (question: string) => readonly string[];
/** What was laid under another norm, portion or office of the same act, before a question of the same list, or before one
 *  that the list asks no more, which bears on any. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
export function tiedTo(state: State, { project, event }: Pair, { ref, list }: ListHeld, act: ActHeld): Tied {
  const asked = new Set(list.questions.map(({ question }) => question));
  const laid = pairsOfAct(state, project, event).flatMap(({ pair }) =>
    state
      .rows(
        sql`SELECT DISTINCT l.question, d.document FROM ${LAID} l JOIN ${LAID_DOCUMENT} d ON d.laid = l.laid WHERE l.pair = ${pair} AND l.list = ${ref.list}`,
      )
      .map((row) => ({ question: String(row.question), document: String(row.document) })),
  );
  return (question) => [
    ...new Set([
      ...act.documents,
      ...laid.filter((one) => one.question === question || !asked.has(one.question)).map(({ document }) => document),
    ]),
  ];
}
/** The documents tied to the act that bear on a question, count here, and were neither laid nor left out. */
export function unreadFor(
  state: State,
  within: CallContext | null,
  { project }: Pair,
  question: RuleQuestion,
  rows: Rows,
  tied: Tied,
): readonly string[] {
  const kinds = kindsOf(question);
  const { question: key } = question;
  if (kinds.length === 0) return [];
  const byLaid = new Set(rows.leftOut.map(({ laid }) => laid));
  const done = new Set([
    ...documentsLaid(laidStill(rows, key)),
    ...documentsLaid(rows.laid.filter((one) => one.question === key && byLaid.has(one.laid))),
    ...leftOutUnlaid(rows, key),
  ]);
  return tied(key)
    .filter((one) => !done.has(one) && countsHere(state, within, project, one) && mayBe(state, one, kinds))
    .sort();
}
