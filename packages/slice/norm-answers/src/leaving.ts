// Leaving something out of a question: something laid before it, or a document that bears on it and that nobody laid. The
// reason is one of three, two of which the copy looks into itself: it refuses what it finds otherwise, and says of the rest
// whether it found it so or has only the member's word.
import { type RuleQuestion, readLaid, type Settling, termStands } from "@civicsmith/found-rule-questions";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { PieceAsked } from "@civicsmith/slice-content";
import type { Wording } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { countsHere, toldOf } from "./counts.ts";
import { NORM_ANSWERS_MAX } from "./declare.ts";
import { hides, holdsAll, phrasesRead, placesIn, searchedIn, spaced } from "./found.ts";
import { rowsKnown } from "./known.ts";
import { asksOf, lookLaid } from "./laid.ts";
import { accuses, acted, keepAct, piecesMay, piecesTaken, questionIn, type Taken } from "./laying.ts";
import type { Named } from "./named.ts";
import { note, noteHeld } from "./noted.ts";
import { type WorkedOut, workingOf } from "./outcome.ts";
import { normShown } from "./reading.ts";
import { documentsLaid, isTerm, type LaidRow, laidStill } from "./standing.ts";
import { runIn, type State } from "./state.ts";
import { LEFT_OUT, LEFT_OUT_PIECE, WORDS } from "./tables.ts";
import { kindsOf, mayBe } from "./unread.ts";
import { accept, because, overBound, refuse } from "./values.ts";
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
/** What is named, where it stands before the question and the call is told of it and of every document of it: what was laid
 *  for an event joined to this one that the call didn't know, or had lost by then, stands there for nobody it isn't told. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function leavingOf(
  state: State,
  { eyes, pair }: Named,
  asked: string,
  what: LeaveAsked["what"],
): Refusing<Leaving, C.NothingAsked | C.NothingToLeaveOut> {
  const held = workingOf(state, null, pair);
  const question = questionIn(held, asked);
  if (question === null || "none" in held) return refuse("nothing_asked");
  const working = { ...held, rows: rowsKnown(state, eyes.ctx, pair, held.rows) };
  const kinds = kindsOf(question);
  if ("document" in what) {
    const { document } = what;
    const isLaid = documentsLaid(laidStill(working.rows, asked)).includes(document);
    const isUnread = working.parts.get(asked)?.unread.includes(document) === true && !isLaid;
    if (!isUnread || !toldOf(state, eyes, [document]).has(document)) return refuse("nothing_to_leave_out");
    const may = kinds.filter((kind) => mayBe(state, document, [kind]));
    // One of which a look's term alone can't be read is of no kind asked for: the look is left out, and not the document.
    if (may.length === 0) return refuse("nothing_to_leave_out");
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

/** What it finds of a reason: that it is so, or nothing, where a member's word stands alone; or otherwise, with what the
 *  refusal tells of that. */
type Finds = "so" | "nothing" | { readonly otherwise: OffendingItems };
const otherwise = (found: C.FoundThere, at: Parameters<typeof because>[1] = {}): Finds => ({
  otherwise: because(found, at),
});
/** The most characters told of what stands in a document. */
const TOLD = 200;
const told = (words: string): string => {
  const plain = spaced(words);
  return plain.length > TOLD ? `${plain.slice(0, TOLD)}…` : plain;
};
/** A document that was read whole, in words of the file's own or that were checked, is alone one of which it can be told
 *  that something doesn't stand in it. */
const isSure = (state: State, document: string): boolean => searchedIn(state, document).through === "whole";

/** Whether it is of none of the kinds: the words that such a one must hold don't all stand in it. A kind that needs no
 *  words can't be told by them. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function kindFinds(state: State, { question, row, documents }: Leaving): Finds {
  const isTold = kindsOf(question).every(({ holds }) => holds.length > 0);
  const each = documents.map(({ document, kinds }) => {
    const is = kinds.find(({ holds }) => holds.length > 0 && holdsAll(state, document, holds, termStands));
    if (is !== undefined) return { holds: is.holds, read: phrasesRead(state, document, is.holds, termStands) };
    return isSure(state, document) && isTold ? "so" : "nothing";
  });
  // Of a look one document that isn't what it was laid as is enough.
  if (each.includes("so")) return "so";
  if (each.includes("nothing")) return "nothing";
  if (row?.lays === "look") return otherwise("every_paper_is_of_its_kind");
  const found = each.flatMap((one) => (typeof one === "string" ? [] : [one]));
  return otherwise("holds_words_of_kind", {
    documents: documents.map(({ document }) => document),
    words: [...new Set(found.flatMap(({ holds }) => holds))].join("; "),
    read: found.some(({ read }) => read === "machine") ? "machine" : "own",
  });
}
/** Whether what the question asks stands nowhere in it. Of a passage the document is searched whole, whichever part of
 *  it was laid; of a look it is what it found of the act. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function sayingFinds(state: State, leaving: Leaving): Finds {
  const { working, question, row, documents } = leaving;
  const { list, asked } = working;
  const given = asked.answers.find((one) => one.question === question.question);
  const isSureOf = documents.every(
    ({ document, kinds }) => isSure(state, document) && kinds.every(({ holds }) => holds.length > 0),
  );
  const asks = asksOf(list, question.question);
  const isHidden = documents.some(({ document }) => hides(state, document, (text) => asks.find(text).length > 0));
  const isKnown = isSureOf && !isHidden;
  const there = documents.flatMap(({ document }) => {
    const { places, joined, in: read } = placesIn(state, document, asks);
    const [first] = places;
    if (first === undefined) return joined > 0 ? [{ documents: [document] }] : [];
    const [n, start, end] = first;
    const unit = read.units[n];
    return unit === undefined
      ? [{ documents: [document] }]
      : [{ documents: [document], words: told(unit.text.slice(start, end)), read: unit.read, place: unit.place }];
  });
  if (row?.lays === "look") {
    const look = given?.looks.find(({ looked }) => looked === row.laid);
    if (look?.held.some(({ named }) => named.length > 0) === true)
      return otherwise("search_found_it", namedIn(state, leaving, row));
    // By which words it was searched is the member's choice: where what is asked stands there, of whatever, it is their word.
    return isKnown && there.length === 0 ? "so" : "nothing";
  }
  const laid = [...(given?.laid ?? []), ...(given?.keeper ?? [])].find((one) => one.laid === row?.laid);
  // What the keeper wrote says what it says, though nobody vouched yet for how the team got it.
  const own =
    laid === undefined || row?.lays !== "keeper" ? laid : { ...laid, of: { ...laid.of, had: "from_body" as const } };
  const read = own === undefined ? null : readLaid(list.list, question.question, own, asked.by);
  const [first] = there;
  if (first !== undefined || read?.ok === true)
    return otherwise("says_what_is_asked", first ?? { documents: documents.map(({ document }) => document) });
  return isKnown ? "so" : "nothing";
}
/** The first paper of a look that names the act by the look's own words, and the item that does. By those of another look
 *  before the question a paper may name it too: that is told of no paper, whoever asks, since they may be the words of a
 *  document that the call may not see. */
// canon:m3nb22 — A count is a disclosure
function namedIn(state: State, { working, question }: Leaving, row: LaidRow): Parameters<typeof because>[1] {
  const { held } = lookLaid(state, working.list, question, row.laid, row.slots);
  const [first] = held.flatMap(({ named }) => named);
  if (first === undefined) return {};
  const { document, extent } = first.passage;
  return { documents: [String(document)], words: told(first.words), read: first.text, place: extent };
}
/** Whether it is about this act after all: it attests the event, and nobody laid it, or as of one act alone. That it is
 *  about another is never found, and stays the member's word. */
function actFinds({ working, question, row, documents }: Leaving): Finds {
  const ofOneAct = new Set(question.settledBy.filter((one) => one.ofOneAct).map(({ document }) => document));
  const ofThis = documents.filter(
    ({ document, kinds }) =>
      working.act.documents.includes(document) && (row === null || kinds.some((kind) => ofOneAct.has(kind.document))),
  );
  return ofThis.length === 0
    ? "nothing"
    : otherwise("shows_the_act", { documents: [...new Set(ofThis.map(({ document }) => document))] });
}
const finds = (state: State, why: C.LeftOutWhy, leaving: Leaving): Finds =>
  why === "other_kind"
    ? kindFinds(state, leaving)
    : why === "says_nothing"
      ? sayingFinds(state, leaving)
      : actFinds(leaving);

// ---- the op ----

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
  const may = piecesMay(state, at, [...new Set(shownBy.map(({ document }) => document))], shownBy, taken);
  if (!may.ok) return may;
  const accusing = accuses(state, working, "says", text.words, shownBy);
  if (accusing !== null) return refuse("words_accuse", accusing);
  const found = finds(state, why, leaving.value);
  if (typeof found === "object") return refuse("reads_there", found.otherwise);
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
  const { pair, project } = at.own;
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
