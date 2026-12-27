// Civicsmith's statement of a norm and an act, for whoever puts it into words. Where it is to stand outside the team it is
// worked out from the documents that may go alone, and is given only where they lead to what all that counts leads to.
import { daysIn, type RuleQuestion, type WordsRead } from "@civicsmith/found-rule-questions";
import { canonicalJson, type Id, type JsonValue } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { countsHere, type Eyes, isGone, toldOf } from "./counts.ts";
import { wentAt } from "./gone.ts";
import { datedBy } from "./laid.ts";
import { named } from "./named.ts";
import { markOf } from "./noted.ts";
import { type WorkedOut, workingOf } from "./outcome.ts";
import { isWithheld, reachesOf, wordsOf } from "./reading.ts";
import { endersOf, placeOf } from "./removed.ts";
import { documentsLaid, type LaidRow, type LeftOutRow, laidStill, type Rows } from "./standing.ts";
import { idOf, State } from "./state.ts";
import { WORDS } from "./tables.ts";
import { accept, refuse } from "./values.ts";

// ---- what was left out ----

/** One thing left out, with the documents of it and the kind it was laid as. */
type Out = { readonly one: LeftOutRow; readonly documents: readonly string[]; readonly as: string | null };
const WHOLE = "whole";
/** How much of its documents a thing laid says: a document of one act alone the `whole`; a passage of one of many acts
 *  itself, and a look what it was searched for. Each is left out by itself, since what else is laid of the document says
 *  nothing of it. */
function partOf({ lays, slots: [slot] }: LaidRow, { settledBy }: RuleQuestion): string {
  if (lays === "look" || slot === undefined) return "look";
  if (settledBy.some((kind) => kind.ofOneAct && kind.document === slot.as)) return WHOLE;
  return `at ${slot.pieces.get("shows")?.address ?? ""}`;
}
/** What was left out of each question and not laid again since: of one left out more than once, the last alone. One that
 *  is gone, and that the copy itself had found to be beside the point, is none any more. */
function outsOf(state: State, { rows, list, pair }: WorkedOut): readonly Out[] {
  const counts = (document: string) => countsHere(state, null, pair.project, document);
  return list.list.questions.flatMap((question) => {
    // Of a document that nobody laid, `null`, whatever is laid of it since is all that there is to say.
    const key = (document: string, part: string | null) => canonicalJson([document, part]);
    const still = laidStill(rows, question.question);
    const laidNow = new Set([
      ...documentsLaid(still).map((document) => key(document, null)),
      ...still.flatMap((row) => documentsLaid([row]).map((document) => key(document, partOf(row, question)))),
    ]);
    const isLaid = (document: string, part: string | null) =>
      laidNow.has(key(document, part)) || laidNow.has(key(document, WHOLE));
    const last = new Map<string, Out>();
    for (const one of rows.leftOut.filter((each) => each.question === question.question)) {
      const laid = rows.laid.find((row) => row.laid === one.laid);
      const documents = one.document === null ? documentsLaid(laid === undefined ? [] : [laid]) : [one.document];
      const as = laid?.slots[0]?.as ?? null;
      const part = laid === undefined ? null : partOf(laid, question);
      for (const document of documents) {
        const its = key(document, part);
        last.delete(its);
        if (!isLaid(document, part)) last.set(its, { one, documents: [document], as });
      }
    }
    return [...last.values()].filter(({ one, documents }) => !one.checked || documents.every(counts));
  });
}
/** Each document once of a question, as it is told: by what a member alone says of one of its passages, before what the
 *  copy found of another. */
function onceEach(outs: readonly Out[]): readonly Out[] {
  const each = new Map<string, Out>();
  for (const out of outs) {
    const its = canonicalJson([out.one.question, ...out.documents]);
    if (each.get(its)?.one.checked !== false || !out.one.checked) each.set(its, out);
  }
  return [...each.values()];
}
const hasWords = (state: State, act: string): boolean =>
  state.row(sql`SELECT 1 AS one FROM ${WORDS} WHERE act = ${act}`) !== null;
/** Whether what was left out holds a statement back from outside: a member's word alone that the reader couldn't be
 *  shown; or a document that is gone, until what would end the holding of its question is so. What the copy found itself
 *  holds nothing back. */
function isBarred(state: State, working: WorkedOut, { one, documents, as }: Out, mayGo: (id: Id<string>) => boolean) {
  const counts = (document: string) => countsHere(state, null, working.pair.project, document);
  if (one.checked) return false;
  if (documents.every(counts)) return !documents.every((id) => mayGo(idOf(id))) || !hasWords(state, one.act);
  const place = placeOf(
    working.list.list.questions.find(({ question }) => question === one.question),
    as,
  );
  const went = documents.filter((id) => !counts(id)).map((id) => ({ document: id, at: wentAt(state, id), place }));
  const known = went.flatMap(({ at, ...one }) => (at === null ? [] : [{ ...one, at }]));
  const { tells = [], says = [] } = working.parts.get(one.question) ?? {};
  const given = { key: one.question, all: [], tells, says, counts, rows: working.rows, list: working.list };
  return known.length < went.length || endersOf(state, given, known).length === 0;
}

// ---- whether two workings read alike ----

/** What is stated, by which list: the outcome, with what is missing of it, why the rule asked nothing, or the judgments it
 *  turns on, and how the act compares. By which documents and days, and whether one that makes no difference says
 *  otherwise, is no part of it. */
const statesOf = ({ worked, list }: WorkedOut): string =>
  canonicalJson({
    by: list.ref,
    states: { ...worked?.states, restsOn: null, bothWays: null } as unknown as JsonValue,
  });

// ---- the statement ----

/** The words by which each document laid gives its own day, for a reader to hold them to. */
function datesOf(state: State, working: WorkedOut): C.NormStatement["datedBy"] {
  const all = new Map<string, { readonly document: Id<string>; readonly read: WordsRead<Id<string>> }>();
  for (const { question } of working.list.list.questions)
    for (const slot of laidStill(working.rows, question).flatMap(({ slots }) => slots)) {
      const read = countsHere(state, null, working.pair.project, slot.document)
        ? datedBy(state, working.list, slot)
        : null;
      if (read !== null) all.set(canonicalJson(read as unknown as JsonValue), { document: idOf(slot.document), read });
    }
  return [...all.values()];
}
/** The evidence with the words that a member wrote of each sum, `null` where they were removed for good or are kept from
 *  the call, since they would tell of a source. */
function spoken(state: State, eyes: Eyes, rows: Rows, asked: WorkedOut["asked"]): WorkedOut["asked"] {
  const kept = new Set(
    rows.sums.flatMap(({ act }) => {
      const { words } = wordsOf(state, eyes, act);
      return words ?? [];
    }),
  );
  return {
    ...asked,
    answers: asked.answers.map((answer) => ({
      ...answer,
      laid: answer.laid.map((laid) => ({
        ...laid,
        sums:
          laid.sums === null
            ? null
            : {
                ...laid.sums,
                each: laid.sums.each.map((one) =>
                  one.said === null || kept.has(one.said) ? one : { ...one, said: null },
                ),
              },
      })),
    })),
  };
}
function stated(state: State, eyes: Eyes, working: WorkedOut, outs: readonly Out[]): C.NormStatement {
  const { pair, list, act, asked, worked, rows } = working;
  if (worked === null) throw new TypeError("norm-answers: a statement of no outcome");
  return {
    event: pair.event,
    office: pair.office,
    norm: pair.norm,
    portion: pair.portion,
    by: list.ref,
    place: { profile: list.list.place, sha256: list.placeSha },
    from: spoken(state, eyes, rows, asked),
    actShownBy: act.shownBy,
    datedBy: datesOf(state, working),
    worked,
    leftOut: onceEach(outs)
      // Within the team one that is gone for good is told too, by its id: the member's word is all that is left of it.
      .filter(({ documents }) =>
        documents.every(
          (id) => countsHere(state, null, pair.project, id) || (state.mayGo === null && isGone(state, id)),
        ),
      )
      .flatMap(({ one, documents }) =>
        documents.map((document) => ({
          question: one.question,
          document: idOf(document),
          why: one.why,
          checked: one.checked,
          says: wordsOf(state, eyes, one.act),
        })),
      ),
    reaches: reachesOf(working),
    stillPartOf: list.stillPartOf,
  };
}
/** Whether the act's first and last day stand in the words that give them, as whoever reads the statement finds days
 *  (`daysIn`): "February 2026" gives both within the team, and is no day that a reader finds. */
function isActShown({ act: { days, shownBy }, list }: WorkedOut): boolean {
  const read = new Set(shownBy.flatMap(({ words }) => daysIn(words, list.place).map(({ day }) => day)));
  return days === null || (read.has(days.first) && read.has(days.last));
}
/** Whether something stands in the way of stating outside the team what is stated within it. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
function isHeldBack(state: State, all: WorkedOut, outs: readonly Out[], mayGo: (id: Id<string>) => boolean): boolean {
  const parts = [...all.parts.values()];
  // Each document that counts is asked after, one already refused or not: whoever gave `mayGo` tells by it which stand in
  // the way.
  for (const id of new Set(parts.flatMap((one) => one.counted))) mayGo(idOf(id));
  const barred = outs.filter((one) => isBarred(state, all, one, mayGo));
  // What ended the hold of a removal, and may not go, leaves nothing to a reader outside by which that ended.
  const ends = parts.flatMap(({ lost, endedBy }) => [...lost.map((one) => one.endedBy), endedBy ?? []]);
  const isSilent = ends.some((by) => by.length > 0 && !by.some((id) => mayGo(idOf(id))));
  return parts.some(({ held, unread }) => held || unread.length > 0) || isSilent || barred.length > 0;
}
// canon:7tkt9r — That a rule was broken stands in a letter, a filing or a case only as Civicsmith's own statement, taken whole from a live determination
export const normStatement: typeof C.normStatement = (handle, ctx, of, mayGo) => {
  const state = State.of(handle).during(ctx);
  const read = named(state, ctx, of);
  if (!read.ok) return read;
  const { eyes, pair } = read.value;
  const all = workingOf(state, ctx, pair);
  if ("none" in all) return refuse("not_stated");
  const outs = outsOf(state, all);
  const left = outs.flatMap(({ documents }) => documents);
  if (isWithheld(state, eyes, all) || toldOf(state, eyes, left).size < new Set(left).size) return refuse("withheld");
  if (all.worked === null) return refuse("not_stated");
  const mark = markOf(state, all);
  if (mayGo === null) return accept({ states: stated(state, eyes, all, outs), mark });
  if (isHeldBack(state, all, outs, mayGo)) return refuse("not_publishable");
  const narrowed = state.narrowed(mayGo);
  const may = workingOf(narrowed, null, pair);
  if ("none" in may || !isActShown(may) || may.worked === null || statesOf(may) !== statesOf(all))
    return refuse("not_publishable");
  return accept({ states: stated(narrowed, eyes, may, outs), mark });
};
