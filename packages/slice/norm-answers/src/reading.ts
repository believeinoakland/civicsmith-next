// An act and a norm as a call reads them: what the evidence shows, worked out for the project, less whatever would tell the
// call of a document that it may not see.
import { type AnswerGiven, type RuleQuestion, readLaid, samePart, sayings } from "@civicsmith/found-rule-questions";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type { PieceAsked, PieceNamed } from "@civicsmith/slice-content";
import type * as C from "../contract.ts";
import { countsHere, type Eyes, isGone, isSeen, tellsWords, toldOf } from "./counts.ts";
import { formOf, listNamed } from "./form.ts";
import { goneSince } from "./gone.ts";
import { handedKept, handedShown } from "./handed.ts";
import { knewAct, knewPair, knowsAll, knowsOf, rowsKnown } from "./known.ts";
import { asLaid } from "./laid.ts";
import { named } from "./named.ts";
import { eachNotedOf } from "./noted-row.ts";
import { ACT_DAYS, countedFrom, outcomeOf, partOf, type WorkedOut, type Working, workingOf } from "./outcome.ts";
import { type Out, outsOf, outsStated } from "./outs.ts";
import { isOpen } from "./removed.ts";
import { type Pair, spellingsOf } from "./spelling.ts";
import type { LaidRow, LeftOutRow, Rows } from "./standing.ts";
import { idOf, type State } from "./state.ts";
import { sumsShown } from "./sums.ts";
import { ACT, ASKED, HAD, LEFT_OUT_PIECE, WORDS } from "./tables.ts";
import { normTold } from "./then.ts";
import { tiesUntold } from "./unread.ts";
import { accept, dayOfInstant, orNullText, readAs } from "./values.ts";

// ---- acts and words ----

export function actOf(state: State, act: string) {
  const row = state.row(sql`SELECT by_actor, at, drafted FROM ${ACT} WHERE act = ${act}`);
  return {
    by: String(row?.by_actor) as Actor,
    at: String(row?.at) as Instant,
    drafted: row?.drafted === null || row === null ? null : readAs<C.LaidShown["drafted"]>(row.drafted),
  };
}
/** The words of a reason, or why they are gone. */
export function wordsOf(state: State, eyes: Eyes, act: string): C.AnswerWritten {
  const row = state.row(sql`SELECT words FROM ${WORDS} WHERE act = ${act}`);
  const isKept = row !== null && tellsWords(state, eyes, act);
  const gone = row === null ? "expunged" : isKept ? "source" : null;
  return {
    act: act as C.AnswerActId,
    words: gone === null ? String(row?.words) : null,
    gone: gone as C.AnswerWritten["gone"],
    drafted: actOf(state, act).drafted,
  };
}

// ---- what is withheld ----

/** Every document that a part of an outcome turns on, one whose going holds it among them. */
const bearingOn = ({ parts }: WorkedOut, key: string): readonly string[] => {
  const part = parts.get(key);
  return part === undefined
    ? []
    : [...part.counted, ...part.unread, ...(part.held ? part.lost.filter(isOpen).map(({ document }) => document) : [])];
};
/** Every document by which a question reads as it does: its own, those that give the act's days, and those of each question
 *  from whose day it is counted. A reading tells the day it is held against. */
function bearing(working: WorkedOut, key: string): readonly string[] {
  const keys = new Set([key, ACT_DAYS]);
  // Those found on the way are gone through too: a set gives what is added to it while it is read.
  for (const one of keys) {
    const question = working.list.list.questions.find((each) => each.question === one);
    for (const from of countedFrom(question?.takes)) keys.add(from);
  }
  return [...keys].flatMap((one) => bearingOn(working, one));
}
export const tellsAll = (told: ReadonlySet<string>, documents: readonly string[]): boolean =>
  documents.every((document) => told.has(document));

/** Every document that an outcome turns on, by whichever of its questions. */
export const bearingOnAny = (working: Working): readonly string[] =>
  "none" in working ? [] : [...working.parts.keys()].flatMap((key) => bearingOn(working, key));
/** Whether a document is unread here that is tied to the act by nothing that the call is told of (`tiesUntold`). */
export function isTiedUntold(state: State, { ctx }: Pick<Eyes, "ctx">, working: Working): boolean {
  const untold = tiesUntold(state, ctx, working);
  return untold.size > 0 && bearingOnAny(working).some((document) => untold.has(document));
}
/** Whether anything that counts, or by its going holds something, is withheld from the call, or was done for an event
 *  joined to this one that the call didn't know then (`known.ts`, `tiesUntold`). */
export function isWithheld(state: State, eyes: Eyes, working: Working): boolean {
  if (!knowsOf(state, eyes.ctx, working.pair)) return true;
  const all = bearingOnAny(working);
  if (isTiedUntold(state, eyes, working)) return true;
  const kept = handedKept(state, eyes, working.rows);
  return all.some((document) => kept.has(document)) || !tellsAll(toldOf(state, eyes, all), all);
}

// ---- one question ----

const piecesNamed = (pieces: Iterable<PieceAsked>): readonly PieceNamed[] =>
  [...pieces] as unknown as readonly PieceNamed[];
const answersIn = (working: WorkedOut, question: string): AnswerGiven<Id<string>> | undefined =>
  working.asked.answers.find((one) => one.question === question);
function readsAs(working: WorkedOut, { laid, question }: LaidRow): C.ReadsAs | null {
  const given = answersIn(working, question);
  const one = [...(given?.laid ?? []), ...(given?.keeper ?? [])].find((each) => each.laid === laid);
  if (one === undefined) return null;
  const read = readLaid(working.asked.list, question, one, working.asked.by);
  return (read.ok ? { value: read.value, day: read.day } : { why: read.why }) as C.ReadsAs;
}
function laidShown(state: State, eyes: Eyes, working: WorkedOut, question: RuleQuestion, row: LaidRow): C.LaidShown {
  const { slots } = row;
  const isLook = row.lays === "look";
  const counts = slots.map(({ document }) => countsHere(state, null, working.pair.project, document));
  const isRemoved = slots.every(({ gone, document }) => gone !== null || isGone(state, document));
  const isAway = isLook ? !counts.includes(true) : counts.includes(false);
  const is = isRemoved ? "removed" : row.gaveWay !== null ? "gave_way" : isAway ? "not_now" : "stands";
  return {
    laid: row.laid as C.LaidId,
    is,
    lays: row.lays,
    documents: slots.map(({ document, as }) => ({ document: document as Id<string>, as })),
    pieces: piecesNamed(slots.flatMap(({ pieces }) => [...pieces.values()])),
    reads: isLook ? null : readsAs(working, row),
    asLaid: asLaid(
      row.lays,
      slots.filter(({ document }) => !isGone(state, document)),
    ),
    ...actOf(state, row.act),
    brought: null,
    handed: is === "stands" ? handedShown(state, eyes, working, question, row) : null,
  };
}
const shownBy = (state: State, act: string): readonly PieceAsked[] =>
  state
    .rows(sql`SELECT document, address FROM ${LEFT_OUT_PIECE} WHERE act = ${act} ORDER BY n`)
    .map((row) => ({ document: String(row.document), address: String(row.address) }));

/** Every document that something left out names: what was laid, or nobody laid, and what shows why. */
export const documentsOfOut = (state: State, { laid }: Rows, one: LeftOutRow): readonly string[] => [
  ...(one.document === null ? [] : [one.document]),
  ...(laid.find((row) => row.laid === one.laid)?.slots.map(({ document }) => document) ?? []),
  ...shownBy(state, one.act).map(({ document }) => document),
];
type Told = { readonly shown: C.QuestionShown; readonly withheld: boolean };
/** One question. What a document that the call isn't told of was laid for, or left out of, is no entry. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
function questionShown(state: State, eyes: Eyes, working: WorkedOut, question: RuleQuestion, isKnown: boolean): Told {
  const { question: key, asks } = question;
  const { rows, parts } = working;
  const part = parts.get(key);
  const removedRows = rows.removed.filter((one) => one.key === key);
  const laidRows = rows.laid.filter((one) => one.question === key);
  const outRows = rows.leftOut.filter((one) => one.question === key);
  const outOf = (one: LeftOutRow) => laidRows.find(({ laid }) => laid === one.laid);
  const documentsOfLeftOut = (one: LeftOutRow) => documentsOfOut(state, rows, one);
  const turnsOn = bearing(working, key);
  const all = [
    ...turnsOn,
    ...laidRows.flatMap(({ slots }) => slots.map(({ document }) => document)),
    ...outRows.flatMap(documentsOfLeftOut),
    ...removedRows.map(({ document }) => document),
  ];
  // One whose handing over would tell of a source to this call is none that it is told of.
  const kept = handedKept(state, eyes, rows);
  const told = new Set([...toldOf(state, eyes, all)].filter((document) => !kept.has(document)));
  const isOut = new Set(outRows.map(({ laid }) => laid));
  const read = working.worked?.reads.find((one) => one.question === key) ?? null;
  const last = removedRows.filter(({ document }) => told.has(document) && isGone(state, document)).at(-1)?.at;
  const shown: C.QuestionShown = {
    question: key,
    asks,
    form: formOf(working.list.list, question),
    reads: isKnown && tellsAll(told, turnsOn) ? (read as C.QuestionShown["reads"]) : null,
    laid: laidRows
      .filter(
        (one) =>
          !isOut.has(one.laid) &&
          tellsAll(
            told,
            one.slots.map(({ document }) => document),
          ),
      )
      .map((one) => laidShown(state, eyes, working, question, one)),
    leftOut: outRows
      .filter((one) => tellsAll(told, documentsOfLeftOut(one)))
      .map((one) => {
        const row = outOf(one);
        const { by, at } = actOf(state, one.act);
        return {
          what:
            row === undefined
              ? { document: one.document as Id<string> }
              : { laid: { ...laidShown(state, eyes, working, question, row), handed: null } },
          why: one.why,
          checked: one.checked,
          says: wordsOf(state, eyes, one.act),
          shownBy: piecesNamed(shownBy(state, one.act)),
          by,
          at,
        };
      }),
    sums: sumsShown(state, eyes, working, question),
    unread: (isKnown ? (part?.unread ?? []) : []).filter((one) => told.has(one)).map(idOf),
    removed: last === undefined ? null : dayOfInstant(last, working.list.zone),
    withheld: !isKnown || !tellsAll(told, all),
  };
  return { shown, withheld: shown.withheld };
}

// ---- the whole ----

/** The last day that each record looked through reaches, of the questions that the outcome rests on. */
export function reachesOf({
  list,
  asked,
  worked,
}: WorkedOut): readonly { readonly record: string; readonly to: string }[] {
  const rests = new Set(
    (worked?.states.restsOn ?? []).flatMap((one) =>
      typeof one === "object" && "question" in one ? [one.question] : [],
    ),
  );
  const last = new Map<string, string>();
  for (const { question, takes } of list.list.questions) {
    const record = "absence" in takes ? takes.absence?.record : undefined;
    if (record === undefined || !rests.has(question)) continue;
    const looks = asked.answers.find((one) => one.question === question)?.looks ?? [];
    for (const { reaches } of looks.flatMap(({ listed }) => listed))
      if (reaches > (last.get(record) ?? "")) last.set(record, reaches);
  }
  return [...last].map(([record, to]) => ({ record, to })).sort((a, b) => (a.record < b.record ? -1 : 1));
}
/** How many documents a statement within the team would say were left out as about another act, of those alone that the call
 *  is told were left out so, by whichever of its passages: any other is counted for nobody. */
// canon:m3nb22 — A count is a disclosure
function aboutOthers(state: State, eyes: Eyes, working: WorkedOut): number {
  const isOther = ({ one }: Out) => one.why === "another_act";
  const each = outsOf(state, working);
  const stated = new Set(
    outsStated(state, working.pair, each)
      .filter(isOther)
      .flatMap(({ documents }) => documents),
  );
  const outs = each.filter((out) => isOther(out) && out.documents.every((document) => stated.has(document)));
  const all = outs.map((out) => ({ out, named: [...out.documents, ...documentsOfOut(state, working.rows, out.one)] }));
  const told = toldOf(
    state,
    eyes,
    all.flatMap(({ named: each }) => each),
  );
  return new Set(all.filter(({ named: each }) => tellsAll(told, each)).flatMap(({ out }) => out.documents)).size;
}
function showsOf(state: State, eyes: Eyes, working: Working, withheld: boolean): C.Shows {
  if ("none" in working) return { none: working.none };
  if (withheld) return { none: "withheld" };
  if (working.worked === null) return { none: "overridden" };
  const { list, worked } = working;
  return {
    by: list.ref,
    part: list.list.part,
    worked: worked as unknown as Extract<C.Shows, { by: unknown }>["worked"],
    sayings: sayings(list.list, worked) as unknown as Extract<C.Shows, { by: unknown }>["sayings"],
    reaches: reachesOf(working),
    stillPartOf: list.stillPartOf,
    aboutOthers: aboutOthers(state, eyes, working),
  };
}
/** The act's days as the outcome was worked out, which a removal may hold, with their zone; the days are told to nobody
 *  from whom a document that gives one, or by its going holds them, is withheld. That the list's place has a zone tells
 *  of no document. */
// canon:m3nb22 — A count is a disclosure
function datedOf(state: State, eyes: Eyes, working: Working): C.ActDated | null {
  if ("none" in working) return null;
  const by = bearingOn(working, ACT_DAYS);
  const { act } = working.asked.by;
  return { zone: working.list.zone, days: tellsAll(toldOf(state, eyes, by), by) ? act : null };
}
/** The outcomes it had, the newest first, each with every document it rested on or changed by. */
export const eachHad = (state: State, pair: Pair, spelled = spellingsOf(state, pair)) =>
  spelled
    .flatMap((one) => state.rows(sql`SELECT * FROM ${HAD} WHERE pair = ${one}`))
    .sort((one, other) => Number(other.n) - Number(one.n))
    .map((row) => {
      const by = readAs<C.OutcomeHad["by"]>(row.by_what);
      const pairs = [String(row.pair), ...(row.of === null ? [] : readAs<readonly string[]>(row.of))] as const;
      const documents = [...readAs<readonly string[]>(row.documents), ...by.flatMap((one) => one.documents)];
      const list = row.list === null ? null : { list: String(row.list), version: Number(row.version) };
      const had = {
        outcome: orNullText(row.outcome),
        list,
        part: row.part === null ? null : readAs(row.part),
        from: String(row.from_at),
        until: String(row.until_at),
        moved: String(row.moved),
        by,
      } as C.OutcomeHad;
      return { had, documents, pairs };
    });
/** The documents of an outcome that was noted last and is another by now, or is of another part of the norm. Its history lacks it until that is noted, and
 *  whom it is kept from then is told no sooner that nothing is. */
const documentsUnnoted = (state: State, working: Working): readonly string[] =>
  eachNotedOf(state, working.pair)
    .filter(({ outcome, part }) => outcome !== outcomeOf(working) || !samePart(part, partOf(working)))
    .flatMap(({ documents, each }) => [...documents, ...Object.values(each).flatMap(({ u }) => u)]);
/** Every document that an outcome it had rested on, one that isn't noted as past yet too. */
export const documentsHad = (state: State, working: Working): readonly string[] => [
  ...new Set([
    ...eachHad(state, working.pair).flatMap(({ documents }) => documents),
    ...documentsUnnoted(state, working),
  ]),
];
/** The outcomes it had, each but one that rested on a document of which the call isn't told, or that was of an event that
 *  it didn't know, or of what was done for such a one, a paper that is tied to the act by that alone among it. */
function hadOf(state: State, eyes: Eyes, working: Working) {
  const all = eachHad(state, working.pair);
  const past = documentsUnnoted(state, working);
  const told = toldOf(state, eyes, [...past, ...all.flatMap(({ documents }) => documents)]);
  const isKnown = ({ had: { from, until }, pairs: [pair, ...others] }: (typeof all)[number]): boolean =>
    knewPair(state, eyes.ctx, pair, from) && knowsAll(state, eyes.ctx, [pair, ...others], until);
  const untold = tiesUntold(state, eyes.ctx, working);
  const isOut = ({ documents }: (typeof all)[number]) => documents.some((one) => untold.has(one));
  const had = all.filter((one) => isKnown(one) && !isOut(one) && tellsAll(told, one.documents)).map((one) => one.had);
  return { had, withheld: had.length < all.length || !tellsAll(told, past) };
}
export function normShown(state: State, eyes: Eyes, pair: Pair): C.NormRead {
  const held = workingOf(state, eyes.ctx, pair);
  const isKnown = knowsOf(state, eyes.ctx, pair) && !isTiedUntold(state, eyes, held);
  const working = { ...held, rows: rowsKnown(state, eyes.ctx, pair, held.rows) };
  const then = normTold(state, eyes.ctx, pair, pair);
  const isKept = isWithheld(state, eyes, working);
  const questions = "none" in working ? [] : working.list.list.questions;
  const each = "none" in working ? [] : questions.map((one) => questionShown(state, eyes, working, one, isKnown));
  const since = "none" in working || !eyes.gate.acts.may || working.act.days === null ? null : working;
  const { had, withheld: lacksHad } = hadOf(state, eyes, working);
  const untold = new Set(each.filter(({ shown }) => shown.reads === null).map(({ shown }) => shown.question));
  const asked = spellingsOf(state, pair)
    .flatMap((one) => state.rows(sql`SELECT needs, question, act FROM ${ASKED} WHERE pair = ${one} ORDER BY n`))
    .filter((row) => isKnown || knewAct(state, eyes.ctx, String(row.act)))
    .map((row) => ({ needs: readAs(row.needs), question: String(row.question) }) as C.NormRead["asked"][number]);
  const isTold = ({ needs }: C.NormRead["asked"][number]): boolean =>
    typeof needs === "object" && "question" in needs ? !untold.has(needs.question) : !isKept;
  return {
    ...then,
    norm: pair.norm,
    portion: pair.portion,
    reads: isKept ? null : outcomeOf(working),
    shows: showsOf(state, eyes, working, isKept),
    dated: datedOf(state, eyes, working),
    had,
    answers: each.map(({ shown }) => shown),
    asked: asked.filter((one) => (!isKept || isTold(one)) && isSeen(state, eyes.ctx, one.question)),
    removedSince: since === null ? null : goneSince(state, eyes, since.act.days?.first ?? "", since.list.zone),
    list: "none" in working ? null : listNamed(working.list.list),
    withheld:
      isKept ||
      lacksHad ||
      asked.some((one) => !isSeen(state, eyes.ctx, one.question)) ||
      then.inForce === null ||
      then.binds === null ||
      each.some(({ withheld }) => withheld),
  };
}
export const runReadNormAnswers = async (
  state: State,
  ctx: CallContext,
  of: C.ActAndNorm,
): Promise<Outcome<{ readonly norm: C.NormRead }, C.PairRefused, OffendingItems>> => {
  const read = named(state, ctx, of);
  return read.ok ? accept({ norm: normShown(state, read.value.eyes, read.value.pair) }) : read;
};
