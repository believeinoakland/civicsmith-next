// Leaving something out of a question: something laid before it, or a document that bears on it and that nobody laid. The
// reason is one of three, two of which the copy looks into itself: it refuses what it finds otherwise, and says of the rest
// whether it found it so or has only the member's word.
import {
  accusingWords,
  type RuleQuestion,
  readLaid,
  type Settling,
  termStands,
} from "@civicsmith/found-rule-questions";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { PieceAsked } from "@civicsmith/slice-content";
import type { Wording } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { countsHere, toldOf } from "./counts.ts";
import { NORM_ANSWERS_MAX } from "./declare.ts";
import { holdsAll, placesIn, searchedIn } from "./found.ts";
import { asksOf } from "./laid.ts";
import { acted, keepAct, piecesMay, piecesTaken, questionIn, type Taken } from "./laying.ts";
import type { Named } from "./named.ts";
import { note, noteHeld } from "./noted.ts";
import { type WorkedOut, workingOf } from "./outcome.ts";
import { normShown } from "./reading.ts";
import { isTerm, type LaidRow, laidStill } from "./standing.ts";
import { runIn, type State } from "./state.ts";
import { LEFT_OUT, LEFT_OUT_PIECE, WORDS } from "./tables.ts";
import { kindsOf, mayBe } from "./unread.ts";
import { accept, atField, overBound, refuse } from "./values.ts";
import { type Text, textOf } from "./wording.ts";

type Refusing<T, K extends string> = Outcome<T, K, OffendingItems>;
export type LeaveAsked = C.QuestionOfNorm & {
  readonly what: { readonly laid: string } | { readonly document: string };
  readonly why: C.LeftOutWhy;
  readonly says: Wording;
  readonly shownBy: readonly PieceAsked[];
};

/** What is to be left out: something laid, or a document that nobody laid; and each document of it with the kinds that
 *  it was laid as, or that it may be. */
type Leaving = {
  readonly working: WorkedOut;
  readonly question: RuleQuestion;
  readonly row: LaidRow | null;
  readonly documents: readonly { readonly document: string; readonly kinds: readonly Settling[] }[];
};
/** What is named, where it stands before the question and the call is told of every document of it. */
function leavingOf(
  state: State,
  { eyes, pair }: Named,
  asked: string,
  what: LeaveAsked["what"],
): Refusing<Leaving, C.NothingAsked | C.NothingToLeaveOut> {
  const working = workingOf(state, null, pair);
  const question = questionIn(working, asked);
  if (question === null || "none" in working) return refuse("nothing_asked");
  const kinds = kindsOf(question);
  if ("document" in what) {
    const { document } = what;
    const isLaid = laidStill(working.rows, asked).some(({ slots }) => slots.some((one) => one.document === document));
    const isUnread = working.parts.get(asked)?.unread.includes(document) === true && !isLaid;
    if (!isUnread || !toldOf(state, eyes, [document]).has(document)) return refuse("nothing_to_leave_out");
    const may = kinds.filter((kind) => mayBe(state, document, [kind]));
    return accept({ working, question, row: null, documents: [{ document, kinds: may }] });
  }
  const row = laidStill(working.rows, asked).find(({ laid }) => laid === what.laid);
  const all = row?.slots.map(({ document }) => document) ?? [];
  const counts = all.map((document) => countsHere(state, null, pair.project, document));
  const isThere = row?.lays === "look" ? counts.includes(true) : !counts.includes(false);
  const told = toldOf(state, eyes, all);
  if (row === undefined || !isThere || !all.every((one) => told.has(one))) return refuse("nothing_to_leave_out");
  const documents = row.slots
    .filter((slot) => !isTerm(slot))
    .map(({ document, as }) => ({ document, kinds: kinds.filter((kind) => kind.document === as) }));
  return accept({ working, question, row, documents });
}

// ---- what the copy finds itself ----

/** What it finds of a reason: that it is `otherwise`, that it is `so`, or nothing, where a member's word stands alone. */
type Finds = "otherwise" | "so" | "nothing";
/** A document that was read whole, in words of the file's own or that were checked, is alone one of which it can be told
 *  that something doesn't stand in it. */
const isSure = (state: State, document: string): boolean => searchedIn(state, document).through === "whole";

/** Whether it is of none of the kinds: the words that such a one must hold don't all stand in it. A kind that needs no
 *  words can't be told by them. */
function kindFinds(state: State, { documents }: Leaving): Finds {
  const each = documents.map(({ document, kinds }): Finds => {
    const isOne = kinds.some(({ holds }) => holds.length > 0 && holdsAll(state, document, holds, termStands));
    if (isOne) return "otherwise";
    return isSure(state, document) && kinds.every(({ holds }) => holds.length > 0) ? "so" : "nothing";
  });
  // Of a look one document that isn't what it was laid as is enough.
  return each.includes("so") ? "so" : each.includes("nothing") ? "nothing" : "otherwise";
}
/** Whether what the question asks stands nowhere in it. Of a passage the document is searched whole, whichever part of
 *  it was laid; of a look it is what it found of the act. */
function sayingFinds(state: State, { working, question, row, documents }: Leaving): Finds {
  const { list, asked } = working;
  const given = asked.answers.find((one) => one.question === question.question);
  const isKnown = documents.every(
    ({ document, kinds }) => isSure(state, document) && kinds.every(({ holds }) => holds.length > 0),
  );
  if (row?.lays === "look") {
    const look = given?.looks.find(({ looked }) => looked === row.laid);
    const isNamed = look?.held.some(({ named }) => named.length > 0) === true;
    return isNamed ? "otherwise" : isKnown ? "so" : "nothing";
  }
  const asks = asksOf(list, question.question);
  const isThere = documents.some(({ document }) => {
    const { places, joined } = placesIn(state, document, asks);
    return places.length > 0 || joined > 0;
  });
  const laid = [...(given?.laid ?? []), ...(given?.keeper ?? [])].find((one) => one.laid === row?.laid);
  const read = laid === undefined ? null : readLaid(list.list, question.question, laid, asked.by);
  if (isThere || read?.ok === true) return "otherwise";
  // A vote read by its counts is found by no search, so what else its document holds of one isn't told.
  const isCounted = question.takes.kind === "vote" && question.takes.share !== null;
  return isKnown && !isCounted ? "so" : "nothing";
}
/** Whether it is about this act after all: it attests the event, and nobody laid it, or as of one act alone. That it is
 *  about another is never found, and stays the member's word. */
function actFinds({ working, question, row, documents }: Leaving): Finds {
  const ofOneAct = new Set(question.settledBy.filter((one) => one.ofOneAct).map(({ document }) => document));
  const isOfThis = documents.some(
    ({ document, kinds }) =>
      working.act.documents.includes(document) && (row === null || kinds.some((kind) => ofOneAct.has(kind.document))),
  );
  return isOfThis ? "otherwise" : "nothing";
}
const finds = (state: State, why: C.LeftOutWhy, leaving: Leaving): Finds =>
  why === "other_kind"
    ? kindFinds(state, leaving)
    : why === "says_nothing"
      ? sayingFinds(state, leaving)
      : actFinds(leaving);

// ---- the op ----

/** The words of a text that accuse, as the refusal names them, or `null` for none. */
// canon:c02xkd — A member's own words never say that an office or an official broke a rule
function accuses({ list }: WorkedOut, { words }: Text): OffendingItems | null {
  const found = accusingWords(words, list.place) ?? [];
  const [first] = found;
  if (first === undefined) return null;
  const { facts = [] } = atField("says");
  return { facts: [...facts, { name: "words", value: first.words }] };
}
type Judged = { readonly leaving: Leaving; readonly checked: boolean };
type LeaveRefused = C.NothingAsked | C.NothingToLeaveOut | C.ReadsThere | C.WordsAccuse | C.PieceRefused | "too_many";
function judged(
  state: State,
  at: Named,
  { question, what, why, shownBy }: LeaveAsked,
  text: Text,
  taken: Taken,
): Refusing<Judged, LeaveRefused> {
  const leaving = leavingOf(state, at, question, what);
  if (!leaving.ok) return leaving;
  const { working } = leaving.value;
  const accusing = accuses(working, text);
  if (accusing !== null) return refuse("words_accuse", accusing);
  const may = piecesMay(state, at, [...new Set(shownBy.map(({ document }) => document))], shownBy, taken);
  if (!may.ok) return may;
  const found = finds(state, why, leaving.value);
  if (found === "otherwise") return refuse("reads_there");
  if (shownBy.length > NORM_ANSWERS_MAX.leftOut)
    return refuse("too_many", overBound("shownBy", shownBy.length, NORM_ANSWERS_MAX.leftOut));
  const size = leftOutHere(state, at, working, question) + 1;
  return size > NORM_ANSWERS_MAX.leftOut
    ? refuse("too_many", overBound("what", size, NORM_ANSWERS_MAX.leftOut))
    : accept({ leaving: leaving.value, checked: found === "so" });
}
/** How many things are left out of a question whose documents count here: what doesn't is told to nobody. */
function leftOutHere(state: State, { pair }: Named, { rows }: WorkedOut, question: string): number {
  const counts = (document: string) => countsHere(state, null, pair.project, document);
  return rows.leftOut.filter((one) => {
    const laid = rows.laid.find((row) => row.laid === one.laid)?.slots.map(({ document }) => document) ?? [];
    return one.question === question && [...laid, ...(one.document === null ? [] : [one.document])].every(counts);
  }).length;
}
function keepLeft(state: State, tx: Transaction, at: Named, asked: LeaveAsked, text: Text, one: Judged): void {
  const { pair, project } = at.pair;
  const act = keepAct(state, tx, at, "leave_out", text.drafted);
  const { row, documents } = one.leaving;
  const document = row === null ? (documents[0]?.document ?? null) : null;
  runIn(tx, sql`INSERT INTO ${WORDS} (act, project, words) VALUES (${act}, ${project}, ${text.words})`);
  runIn(
    tx,
    sql`INSERT INTO ${LEFT_OUT} (project, pair, question, act, laid, document, why, checked) VALUES (${project}, ${pair}, ${asked.question}, ${act}, ${row?.laid ?? null}, ${document}, ${asked.why}, ${one.checked ? 1 : 0})`,
  );
  for (const [n, piece] of asked.shownBy.entries())
    runIn(
      tx,
      sql`INSERT INTO ${LEFT_OUT_PIECE} (act, n, project, document, address) VALUES (${act}, ${n}, ${project}, ${piece.document}, ${piece.address})`,
    );
}
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export async function runLeave(state: State, ctx: CallContext, asked: LeaveAsked) {
  const first = acted(state, ctx, asked);
  if (!first.ok) return first;
  const text = textOf(asked.says, "says");
  if (!text.ok) return text;
  const taken = await piecesTaken(state, ctx, asked.shownBy);
  return state.transact(ctx, (tx) => {
    const at = acted(state, ctx, asked);
    if (!at.ok) return at;
    // What went since the last noting is noted first, before what is left could be taken for what stood.
    noteHeld(state, tx, at.value.pair);
    const now = judged(state, at.value, asked, text.value, taken);
    if (!now.ok) return now;
    keepLeft(state, tx, at.value, asked, text.value, now.value);
    note(state, tx, at.value.pair, { by: ctx.caller, did: true });
    return accept({ norm: normShown(state, at.value.eyes, at.value.pair) });
  });
}
