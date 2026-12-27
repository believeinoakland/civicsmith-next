// Civicsmith's statement of a norm and an act, for whoever puts it into words. Where it is to stand outside the team it is
// worked out from the documents that may go alone, and is given only where they show what all that counts shows.
import { daysIn, type QuestionRead, type ValueRead, type WordsRead } from "@civicsmith/found-rule-questions";
import { canonicalJson, type Id, type JsonValue } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { countsHere, type Eyes, toldOf } from "./counts.ts";
import { placesIn } from "./found.ts";
import { wentAt } from "./gone.ts";
import { asksOf, datedBy } from "./laid.ts";
import { named } from "./named.ts";
import { markOf } from "./noted.ts";
import { RULE, type WorkedOut, workingOf } from "./outcome.ts";
import { isWithheld, reachesOf, wordsOf } from "./reading.ts";
import { isEnded, placeOf } from "./removed.ts";
import { documentsLaid, type LeftOutRow, laidStill, type Rows } from "./standing.ts";
import { idOf, State } from "./state.ts";
import { WORDS } from "./tables.ts";
import { accept, refuse } from "./values.ts";

// ---- what was left out ----

/** One thing left out, with the documents of it and the kind it was laid as. */
type Out = { readonly one: LeftOutRow; readonly documents: readonly string[]; readonly as: string | null };
/** What was left out of each question and not laid again since: of one left out more than once, the last alone. One that
 *  is gone, and that the copy itself had found to be beside the point, is none any more. */
function outsOf(state: State, { rows, list, pair }: WorkedOut): readonly Out[] {
  const counts = (document: string) => countsHere(state, null, pair.project, document);
  return list.list.questions.flatMap(({ question }) => {
    const laidNow = new Set(documentsLaid(laidStill(rows, question)));
    const last = new Map<string, Out>();
    for (const one of rows.leftOut.filter((each) => each.question === question)) {
      const laid = rows.laid.find((row) => row.laid === one.laid);
      const documents = one.document === null ? documentsLaid(laid === undefined ? [] : [laid]) : [one.document];
      const as = laid?.slots[0]?.as ?? null;
      const fresh = documents.filter((document) => !laidNow.has(document));
      for (const document of fresh) last.delete(document);
      for (const document of fresh) last.set(document, { one, documents: [document], as });
    }
    return [...last.values()].filter(({ one, documents }) => !one.checked || documents.every(counts));
  });
}
const hasWords = (state: State, act: string): boolean =>
  state.row(sql`SELECT 1 AS one FROM ${WORDS} WHERE act = ${act}`) !== null;
/** Whether what was left out holds a statement back from outside: a member's word alone that the reader couldn't be
 *  shown, or that it says nothing where by its text as it reads now it does; or a document that is gone, until what would end the holding of its question is so. What the copy found itself
 *  holds nothing back. */
function isBarred(state: State, working: WorkedOut, { one, documents, as }: Out, mayGo: (id: Id<string>) => boolean) {
  const counts = (document: string) => countsHere(state, null, working.pair.project, document);
  // Its text may have been read anew since it was found to say nothing.
  const asks = asksOf(working.list, one.question);
  const speaks = (id: string) => {
    const { places, joined } = placesIn(state, id, asks);
    return places.length > 0 || joined > 0;
  };
  if (one.why === "says_nothing" && documents.some((id) => counts(id) && speaks(id))) return true;
  if (one.checked) return false;
  if (documents.every(counts)) return !documents.every((id) => mayGo(idOf(id))) || !hasWords(state, one.act);
  const place = placeOf(
    working.list.list.questions.find(({ question }) => question === one.question),
    as,
  );
  const went = documents.filter((id) => !counts(id)).map((id) => ({ document: id, at: wentAt(state, id), place }));
  const known = went.flatMap(({ at, ...one }) => (at === null ? [] : [{ ...one, at }]));
  const given = { key: one.question, all: [], counts, rows: working.rows, list: working.list };
  return known.length < went.length || !isEnded(state, given, known);
}

// ---- whether two workings read alike ----

/** What was read, less the words themselves and how an amount is written, which another document puts otherwise. */
function valueOf(value: ValueRead | null): JsonValue {
  if (value === null || "words" in value) return value === null ? null : "words";
  if (!("figure" in value)) return value as unknown as JsonValue;
  const { asRead: _, ...amount } = value.figure as unknown as Readonly<Record<string, JsonValue>>;
  return amount;
}
/** How a question reads: which way, by which amounts and days, for which reasons, and by which days of a record missing;
 *  never by which document. */
const readingOf = ({ reads, why, missing, shown }: QuestionRead): string =>
  canonicalJson({
    reads,
    why: [...why].sort(),
    missing: [...missing].sort(),
    shown: [
      ...new Set(
        shown.map((one) =>
          canonicalJson({
            reads: one.reads,
            value: valueOf(one.value),
            day: one.day,
            against: one.against as unknown as JsonValue,
          }),
        ),
      ),
    ].sort(),
  });
const readingsOf = ({ act, asked, worked, list }: WorkedOut): string =>
  canonicalJson({
    by: list.ref,
    act: act.days,
    stands: asked.stands as unknown as JsonValue,
    is: worked?.states.is ?? null,
    compares: worked?.states.compares ?? null,
    reads: (worked?.reads ?? []).map(readingOf),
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
    leftOut: outs
      .filter(({ documents }) => documents.every((id) => countsHere(state, null, pair.project, id)))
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
  const counted = [...new Set(parts.flatMap((one) => one.counted))];
  const barred = new Set(counted.filter((id) => !mayGo(idOf(id))));
  const outsBarred = outs.filter((one) => isBarred(state, all, one, mayGo));
  return (
    parts.some(({ held, unread }) => held || unread.length > 0) ||
    all.parts.get(RULE)?.counted.some((id) => barred.has(id)) !== false ||
    outsBarred.length > 0
  );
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
  if ("none" in may || !isActShown(may) || may.worked === null || readingsOf(may) !== readingsOf(all))
    return refuse("not_publishable");
  return accept({ states: stated(narrowed, eyes, may, outs), mark });
};
