// Civicsmith's statement of a norm and an act, for whoever puts it into words. Where it is to stand outside the team it is
// worked out from the documents that may go alone, and is given only where they lead to what all that counts leads to.
import { daysIn, type WordsRead } from "@civicsmith/found-rule-questions";
import { canonicalJson, type Id, type JsonValue } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { countsHere, type Eyes, isElsewhere, isGone, toldOf } from "./counts.ts";
import { wentAt } from "./gone.ts";
import { datedBy } from "./laid.ts";
import { named } from "./named.ts";
import { markOf } from "./noted.ts";
import { type WorkedOut, workingOf } from "./outcome.ts";
import { type Out, outsOf, outsStated } from "./outs.ts";
import { isWithheld, reachesOf, wordsOf } from "./reading.ts";
import { endersOf, placeOf } from "./removed.ts";
import { laidStill, type Rows } from "./standing.ts";
import { idOf, State } from "./state.ts";
import { WORDS } from "./tables.ts";
import { accept, refuse } from "./values.ts";

// ---- what holds one back ----

const hasWords = (state: State, act: string): boolean =>
  state.row(sql`SELECT 1 AS one FROM ${WORDS} WHERE act = ${act}`) !== null;
/** Whether something left out on a member's word alone is gone, and what would end the holding of its question isn't so. */
function isOfGone(state: State, working: WorkedOut, { one, documents, as }: Out): boolean {
  const counts = (document: string) => countsHere(state, null, working.pair.project, document);
  if (one.checked || documents.every(counts)) return false;
  const place = placeOf(
    working.list.list.questions.find(({ question }) => question === one.question),
    as,
  );
  const went = documents.filter((id) => !counts(id)).map((id) => ({ document: id, at: wentAt(state, id), place }));
  const known = went.flatMap(({ at, ...one }) => (at === null ? [] : [{ ...one, at }]));
  const { tells = [], says = [] } = working.parts.get(one.question) ?? {};
  const given = {
    ...{ key: one.question, all: [], tells, says, counts, rows: working.rows, list: working.list },
    isElsewhere: (document: string) => isElsewhere(state, working.pair.project, document),
  };
  return known.length < went.length || endersOf(state, given, known).length === 0;
}
/** Whether what was left out holds a statement back from outside: a member's word alone that the reader couldn't be
 *  shown; or a document that is gone, until what would end the holding of its question is so. What the copy found itself
 *  holds nothing back. */
function isBarred(state: State, working: WorkedOut, out: Out, mayGo: (id: Id<string>) => boolean): boolean {
  const { one, documents } = out;
  if (one.checked) return false;
  if (documents.every((document) => countsHere(state, null, working.pair.project, document)))
    return !documents.every((id) => mayGo(idOf(id))) || !hasWords(state, one.act);
  return isOfGone(state, working, out);
}
/** What of the things left out holds a statement back whichever may go: the questions of which a member's reason has no
 *  words any more; and those that a document which is gone holds, each with whether it went for good. */
// canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
export function lackingOuts(state: State, working: WorkedOut) {
  const outs = outsOf(state, working);
  const counts = (document: string) => countsHere(state, null, working.pair.project, document);
  const wordless = outs.filter(
    ({ one, documents }) => !one.checked && documents.every(counts) && !hasWords(state, one.act),
  );
  return {
    reasonsGone: [...new Set(wordless.map(({ one }) => one.question))],
    held: outs
      .filter((out) => isOfGone(state, working, out))
      .map(({ one, documents }) => ({
        question: one.question,
        gone: documents.some((id) => !counts(id) && isGone(state, id)),
      })),
  };
}

// ---- whether two workings read alike ----

/** The codes of what is missing, in which a word that another member has yet to agree to is none: outside it isn't told, and
 *  neither way does the paper count. */
const withoutWaiting = (states: NonNullable<WorkedOut["worked"]>["states"]) =>
  states.is !== "undetermined"
    ? states
    : {
        ...states,
        missing: states.missing.map(({ why, ...one }) => ({
          ...one,
          why: [...new Set(why.map((code) => (code === "handing_unagreed" ? "handing_unsaid" : code)))],
        })),
      };
/** What is stated, by which list: the outcome, with what is missing of it, why the rule asked nothing, or the judgments it
 *  turns on, and how the act compares. By which documents and days, and whether one that makes no difference says
 *  otherwise, is no part of it. */
const statesOf = ({ worked, list }: WorkedOut): string =>
  canonicalJson({
    by: list.ref,
    states: {
      ...(worked === null ? {} : withoutWaiting(worked.states)),
      ...{ restsOn: null, bothWays: null },
    } as unknown as JsonValue,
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
    leftOut: outsStated(state, pair, outs).flatMap(({ one, documents }) =>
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
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
export const normStatement: typeof C.normStatement = (handle, ctx, of, mayGo, undated, within) => {
  const state = State.of(handle).during(within ?? ctx);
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
  if ("none" in may || may.worked === null || statesOf(may) !== statesOf(all)) return refuse("not_publishable");
  if (isActShown(may)) return accept({ states: stated(narrowed, eyes, may, outs), mark });
  // Where only a paper that may not go gives the day, the outcome needs that one.
  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  if (undated === undefined || (all.act.days !== null && isActShown(all))) return refuse("not_publishable");
  // Else no reader finds the day in anything held: then none is given, and the evidence says so, while all that counts
  // comes to the same.
  const daylessBy = (goes: (document: Id<string>) => boolean) => state.narrowed(goes).undated();
  const [its, whole] = [mayGo, () => true].map((goes) => workingOf(daylessBy(goes), null, pair));
  if (its === undefined || "none" in its || its.worked === null) return refuse("not_publishable");
  if (whole === undefined || "none" in whole || statesOf(its) !== statesOf(whole)) return refuse("not_publishable");
  return accept({ states: stated(daylessBy(mayGo), eyes, its, outs), mark });
};
