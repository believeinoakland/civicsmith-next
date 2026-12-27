// Asking after what an outcome misses: a question of the team's, held already or opened now, tied to the one thing missing.
import type { Needed } from "@civicsmith/found-rule-questions";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { openFor } from "@civicsmith/slice-citing";
import { type QuestionId, questionOf } from "@civicsmith/slice-inquiry";
import type { Wording } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { NORM_ANSWERS_MAX } from "./declare.ts";
import { acted, keepAct } from "./laying.ts";
import type { Named } from "./named.ts";
import { note, noteHeld } from "./noted.ts";
import { workingOf } from "./outcome.ts";
import { isWithheld, normShown } from "./reading.ts";
import { spellingsOf } from "./spelling.ts";
import { idOf, runIn, type State } from "./state.ts";
import { ASKED } from "./tables.ts";
import { accept, overBound, refuse, written } from "./values.ts";
import { type Text, textOf } from "./wording.ts";

type Refusing<T, K extends string> = Outcome<T, K, OffendingItems>;
export type AskAsked = C.ActAndNorm & {
  readonly needs: Needed;
  readonly by: { readonly question: string } | { readonly ask: Wording; readonly acknowledged: readonly string[] };
};
type OpenRefused =
  | "text_malformed"
  | "person_unacknowledged"
  | "not_a_participant"
  | "not_joined"
  | "not_a_session"
  | "capability_missing";
const OPEN_REFUSED: readonly OpenRefused[] = [
  "text_malformed",
  "person_unacknowledged",
  "not_a_participant",
  "not_joined",
  "not_a_session",
  "capability_missing",
];

/** Whether the outcome misses the thing now. A call from which something that counts is withheld isn't told what is
 *  missing, and so isn't by this. */
function isMissing(state: State, { eyes, pair }: Named, needs: Needed): boolean {
  const working = workingOf(state, null, pair);
  if ("none" in working || working.worked === null || isWithheld(state, eyes, working)) return false;
  const { states } = working.worked;
  return states.is === "undetermined" && states.missing.some((one) => written(one.needs) === written(needs));
}
/** What is asked: a question held, or the words of a new one as they are kept. */
type AskedBy = { readonly question: string } | { readonly ask: Text; readonly acknowledged: readonly string[] };
function askedBy(by: AskAsked["by"]): Refusing<AskedBy, "text_malformed" | "arguments_malformed"> {
  if ("question" in by) return accept(by);
  const text = textOf(by.ask, "ask");
  return text.ok ? accept({ ask: text.value, acknowledged: by.acknowledged }) : text;
}
/** The question named, where it is open; or one opened now in the project and about the office. */
// canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
function questionFor(
  state: State,
  tx: Transaction,
  { eyes: { ctx }, pair }: Named,
  by: AskedBy,
): Refusing<QuestionId, OpenRefused | "question_unknown" | C.QuestionNotOpen> {
  if ("question" in by) {
    const about = { items: [idOf(by.question)] };
    const read = questionOf(state.given.inquiries, ctx, by.question);
    if (!read.ok) return refuse("question_unknown", about);
    return read.value.state === "open" ? accept(read.value.id) : refuse("question_not_open", about);
  }
  const opened = openFor(state.given.opener, tx, ctx, {
    ...by.ask,
    project: pair.project,
    about: [{ entity: pair.office }],
    acknowledged: by.acknowledged,
    of: `missing ${state.drawn()}`,
    surfaced: null,
    legs: null,
    concludesItself: false,
  });
  if (opened.ok) return accept(opened.value.question);
  const code = OPEN_REFUSED.find((one) => one === opened.code);
  if (code === undefined) throw new TypeError(`norm-answers: a question was not opened (${opened.code})`);
  return { ...opened, code };
}
/** The questions asked for a norm, each once with what it was asked for. */
const askedOf = (state: State, { pair }: Named) =>
  spellingsOf(state, pair)
    .flatMap((one) => state.rows(sql`SELECT needs, question FROM ${ASKED} WHERE pair = ${one} ORDER BY n`))
    .map((row) => ({ needs: String(row.needs), question: String(row.question) }));
const isOpen = (state: State, question: string): boolean => {
  const read = questionOf(state.given.inquiries, state.given.whole(), question);
  return read.ok && read.value.state === "open";
};

export async function runAsk(state: State, ctx: CallContext, asked: AskAsked) {
  const { needs, by } = asked;
  const first = acted(state, ctx, asked);
  if (!first.ok) return first;
  const from = askedBy(by);
  if (!from.ok) return from;
  return state.transact(ctx, (tx) => {
    const at = acted(state, ctx, asked);
    if (!at.ok) return at;
    noteHeld(state, tx, at.value.pair);
    if (!isMissing(state, at.value, needs)) return refuse("nothing_missing");
    const held = askedOf(state, at.value);
    const question = questionFor(state, tx, at.value, from.value);
    if (!question.ok) return question;
    const open = new Set(held.map((one) => one.question).filter((one) => isOpen(state, one)));
    const size = open.add(question.value).size;
    if (size > NORM_ANSWERS_MAX.asked) return refuse("too_many", overBound("by", size, NORM_ANSWERS_MAX.asked));
    if (!held.some((one) => one.needs === written(needs) && one.question === question.value)) {
      const { project, pair } = at.value.pair;
      const act = keepAct(state, tx, at.value, "ask", "ask" in from.value ? from.value.ask.drafted : null);
      runIn(
        tx,
        sql`INSERT INTO ${ASKED} (project, pair, needs, question, act) VALUES (${project}, ${pair}, ${written(needs)}, ${question.value}, ${act})`,
      );
      note(state, tx, at.value.pair, { by: ctx.caller, did: true });
    }
    return accept({ norm: normShown(state, at.value.eyes, at.value.pair), question: question.value });
  });
}
