// What members say of a paper by a record's keeper that an office handed to one of them: from whom and on what day, and that
// a second member looked at the paper and agrees. Both words are of one paper, one act and one norm, and of the very file
// that was looked at: with another file, or without the words, nothing was said. Whoever asks how a paper was handed over
// asks here.
import type { DocumentLaid, RuleQuestion } from "@civicsmith/found-rule-questions";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { countsHere, type Eyes, tellsWords, toldOf } from "./counts.ts";
import { NORM_ANSWERS_MAX } from "./declare.ts";
import { knewAct, rowsKnown } from "./known.ts";
import { hadOn, isDayRead, ownDay } from "./laid.ts";
import { accuses, acted, isDay, keepAct } from "./laying.ts";
import type { ListHeld } from "./list.ts";
import type { Named } from "./named.ts";
import { note, noteHeld } from "./noted.ts";
import { type WorkedOut, type Working, workingOf } from "./outcome.ts";
import { actOf, normShown, wordsOf } from "./reading.ts";
import { digestHeld, transportHeld } from "./recorded.ts";
import { type HandedRow, type LaidRow, laidStill, type Rows } from "./standing.ts";
import { idOf, runIn, type State } from "./state.ts";
import { HANDED, WORDS } from "./tables.ts";
import { accept, atField, refuse, wrongDay } from "./values.ts";
import { textOf } from "./wording.ts";

// ---- what stands ----

/** The word that stands for a paper, with from whom, and the one that agrees to it, `null` while nobody does. */
type HandedNow = { readonly said: HandedRow; readonly from: string; readonly agreed: HandedRow | null };
function handedNow(state: State, { handed }: Pick<Rows, "handed">, document: string): HandedNow | null {
  const own = handed.filter((one) => one.document === document && one.over === null);
  const said = own.filter(({ agreesTo }) => agreesTo === null).at(-1);
  if (said === undefined || said.digest === null || said.digest !== digestHeld(state, idOf(document))) return null;
  const words = state.row(sql`SELECT words FROM ${WORDS} WHERE act = ${said.act}`);
  if (words === null) return null;
  const agreed = own.filter(({ agreesTo, digest }) => agreesTo === said.act && digest === said.digest).at(-1);
  return { said, from: String(words.words), agreed: agreed ?? null };
}
/** Why a paper can't have been handed over on a day, `null` where it can: it gives a later day as its own, `by` the words
 *  of it that were pointed at, wherever it stands before a question, for nobody hands over what isn't written yet; or its
 *  copy had come in before. It is asked whenever a word is given, agreed to, read or gone by, so that one falls as the
 *  paper's day is pointed at or changed, and counts again once that is put right. */
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
function cannotBe(state: State, rows: Rows, held: ListHeld, document: string, on: string) {
  const [last] = held.list.questions
    .flatMap(({ question }) => laidStill(rows, question).flatMap(({ slots }) => slots))
    .filter((slot) => slot.document === document)
    .flatMap((by) => {
      const day = ownDay(state, held, by);
      return day === null ? [] : [{ day, by }];
    })
    .sort((one, other) => (one.day < other.day ? 1 : -1));
  if (last !== undefined && on < last.day) return { why: "before_its_day", ...last } as const;
  const had = hadOn(state, held, document);
  return had === null || on > had ? ({ why: "after_it_came" } as const) : null;
}
/** The same as a call is told it: the paper's own day only where the call reads the words that give it, and never the day
 *  on which the copy came in, which the paper's page tells to whoever may see it. */
function cannotBeShown(state: State, ctx: CallContext, no: ReturnType<typeof cannotBe>): C.HandedShown["cannotBe"] {
  if (no === null) return null;
  return { why: no.why, day: "day" in no && isDayRead(state, ctx, no.by) ? no.day : null };
}
/** How a paper reached the team by its members' words, as the outcome is worked out by it; `null` where they say nothing.
 *  One of a day that can't be is none. Outside the team a word that nobody agreed to is none either, nor is one that may
 *  tell of somebody who isn't named. */
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
export function handedHad(state: State, rows: Rows, held: ListHeld, document: string): DocumentLaid["had"] | null {
  const now = handedNow(state, rows, document);
  if (now === null || now.said.on === null || cannotBe(state, rows, held, document, now.said.on) !== null) return null;
  if (state.mayGo !== null && (now.agreed === null || !state.given.offices.mayTell(idOf(document), now.from)))
    return null;
  return { handed: { from: now.from, on: now.said.on, agreed: now.agreed !== null } };
}
/** Whether a question takes what its record's keeper wrote only as had from the body itself. */
export const takesFromBody = ({ takes }: Pick<RuleQuestion, "takes">): boolean =>
  "absence" in takes && takes.absence?.keeper?.by.fromBody === true;
/** Whether Civicsmith fetched a copy itself: where it came from is then known, and nobody's word is asked for. */
const isFetched = (state: State, document: string): boolean => {
  const fetched = transportHeld(state, idOf(document));
  return fetched.ok && fetched.value.length > 0;
};
/** The papers of which the words on who handed them over are kept from a call that a published case let in. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export const handedKept = (state: State, eyes: Eyes, { handed }: Rows): ReadonlySet<string> =>
  new Set(
    handed
      .filter(({ act, agreesTo, over }) => agreesTo === null && over === null && tellsWords(state, eyes, act))
      .map((one) => one.document),
  );

// ---- who may ----

const givenBy = (state: State, { act }: HandedRow): Actor => actOf(state, act).by;
/** Whether a caller may take a word back: their own, or that of a member who has left the team. */
const isTheirs = (state: State, ctx: CallContext, one: HandedRow): boolean => {
  const by = givenBy(state, one);
  return by === ctx.caller || !state.given.activeMembers().includes(by);
};
/** What is said of a paper laid, and what the call may do there; `null` where nothing is asked of it. */
export function handedShown(
  state: State,
  eyes: Eyes,
  { rows, list }: WorkedOut,
  question: RuleQuestion,
  { lays, slots: [slot] }: LaidRow,
): C.HandedShown | null {
  if (lays !== "keeper" || slot === undefined || !takesFromBody(question) || isFetched(state, slot.document))
    return null;
  const now = handedNow(state, rows, slot.document);
  const { ctx, gate } = eyes;
  const isOwn = ctx.class === "interface" && ctx.session !== null && !ctx.away && state.given.contribute(ctx);
  const closed = state.given.isSourceUnnamed(ctx, idOf(slot.document))
    ? ("source_unnamed" as const)
    : state.given.activeMembers().length < 2
      ? ("team_of_one" as const)
      : null;
  const may = isOwn && gate.acts.may;
  const isOpen = may && closed === null;
  const no = now === null || now.said.on === null ? null : cannotBe(state, rows, list, slot.document, now.said.on);
  const words = now === null ? [] : [now.said, ...(now.agreed === null ? [] : [now.agreed])];
  const given = ({ act }: HandedRow) => {
    const { by, at } = actOf(state, act);
    return { act: act as C.AnswerActId, by, at };
  };
  return {
    said:
      now === null || now.said.on === null
        ? null
        : { ...given(now.said), from: wordsOf(state, eyes, now.said.act), on: now.said.on },
    agreed: now === null || now.agreed === null ? null : given(now.agreed),
    cannotBe: cannotBeShown(state, ctx, no),
    known: state.given.offices.given(ctx, idOf(slot.document)),
    maySay: isOpen && (now === null || isTheirs(state, ctx, now.said)),
    mayAgree: isOpen && now !== null && no === null && now.agreed === null && givenBy(state, now.said) !== ctx.caller,
    mayTakeBack: may ? words.filter((one) => isTheirs(state, ctx, one)).map(({ act }) => act as C.AnswerActId) : [],
    closed,
  };
}

// ---- the ops ----

type Refusing<T, K extends string> = Outcome<T, K, OffendingItems>;
/** The paper named, where members' words are asked for it here: one that the call isn't told of is answered as one that
 *  isn't laid. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function askedOf(
  state: State,
  { eyes, pair }: Named,
  held: Working,
  document: string,
): Refusing<WorkedOut, C.HandedNotAsked | C.HandedFetched | C.HandedSourceUnnamed> {
  const about = { items: [idOf(document)] };
  if ("none" in held) return refuse("handed_not_asked");
  const working = { ...held, rows: rowsKnown(state, eyes.ctx, pair, held.rows) };
  const isLaid = working.list.list.questions.some(
    (question) =>
      takesFromBody(question) &&
      laidStill(working.rows, question.question).some(
        ({ lays, slots }) => lays === "keeper" && slots.some((slot) => slot.document === document),
      ),
  );
  const isTold = toldOf(state, eyes, [document]).has(document) && countsHere(state, null, pair.project, document);
  if (!isLaid || !isTold) return refuse("handed_not_asked");
  if (isFetched(state, document)) return refuse("handed_fetched", about);
  return state.given.isSourceUnnamed(eyes.ctx, idOf(document))
    ? refuse("handed_source_unnamed", about)
    : accept(working);
}
/** Keeps one word on a paper, of the file as it is held now. */
function keepWord(
  state: State,
  tx: Transaction,
  { own: { project, pair } }: Named,
  act: string,
  { document, on = null, agreesTo = null }: { document: string; on?: string | null; agreesTo?: string | null },
): void {
  const digest = digestHeld(state, idOf(document));
  runIn(
    tx,
    sql`INSERT INTO ${HANDED} (project, pair, act, document, digest, on_day, agrees_to, over) VALUES (${project}, ${pair}, ${act}, ${document}, ${digest}, ${on}, ${agreesTo}, NULL)`,
  );
}
const endWord = (tx: Transaction, { act }: HandedRow, by: string): void =>
  void runIn(tx, sql`UPDATE ${HANDED} SET over = ${by} WHERE act = ${act}`);
/** Whether words name a member of the team: who brought a paper in, or vouches for it, is never who gave it. */
// canon:hpw9ba — The capturing member is never recorded as the source
const isMember = (state: State, ctx: CallContext, words: string): boolean => {
  const name = words.trim().replace(/^@\s*/, "").toLowerCase();
  return [ctx.caller, ...state.given.activeMembers()].some((one) => one.toLowerCase() === name);
};
/** Runs an act on a paper in one transaction: what went since the last noting is noted first, and how things stand after. */
async function onPaper<K extends string>(
  state: State,
  ctx: CallContext,
  asked: C.ActAndNorm,
  run: (tx: Transaction, at: Named, working: Working) => Refusing<true, K>,
) {
  return state.transact(ctx, (tx) => {
    const at = acted(state, ctx, asked);
    if (!at.ok) return at;
    noteHeld(state, tx, at.value.pair);
    const done = run(tx, at.value, workingOf(state, null, at.value.pair));
    if (!done.ok) return done;
    note(state, tx, at.value.pair, { by: ctx.caller, did: true });
    return accept({ norm: normShown(state, at.value.eyes, at.value.pair) });
  });
}

export type SayHandedAsked = C.ActAndNorm & {
  readonly document: string;
  readonly from: string;
  readonly on: string;
};
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
// canon:6yerxn — A member takes every act that commits the team
export async function runSayHanded(state: State, ctx: CallContext, asked: SayHandedAsked) {
  const first = acted(state, ctx, asked);
  if (!first.ok) return first;
  const text = textOf({ words: asked.from, drafted: null }, "from", NORM_ANSWERS_MAX.handedFrom);
  if (!text.ok) return text;
  const { words } = text.value;
  if (/[\r\n\t\u2028\u2029]/u.test(words)) return refuse("text_malformed", atField("from"));
  const done = await onPaper(
    state,
    ctx,
    asked,
    (
      tx,
      at,
      now,
    ): Refusing<
      true,
      | C.HandedNotAsked
      | C.HandedFetched
      | C.HandedSourceUnnamed
      | C.HandedSaidAlready
      | C.HandedByMember
      | C.HandedDayRefused
      | C.WordsAccuse
    > => {
      const { document, on } = asked;
      const working = askedOf(state, at, now, document);
      if (!working.ok) return working;
      const { rows, list } = working.value;
      const before = handedNow(state, rows, document);
      if (before !== null && !isTheirs(state, ctx, before.said)) return refuse("handed_said_already");
      if (isMember(state, ctx, words)) return refuse("handed_by_member", atField("from"));
      const accusing = accuses(state, working.value, "from", words, []);
      if (accusing !== null) return refuse("words_accuse", accusing);
      if (!isDay(on)) return refuse("handed_day_refused", atField("on"));
      const no = cannotBeShown(state, ctx, cannotBe(state, rows, list, document, on));
      if (no !== null) return refuse("handed_day_refused", wrongDay(on, no.day, "on"));
      const act = keepAct(state, tx, at, "say_handed", null);
      runIn(tx, sql`INSERT INTO ${WORDS} (act, project, words) VALUES (${act}, ${at.pair.project}, ${words})`);
      for (const one of rows.handed.filter((row) => row.document === document && row.over === null))
        endWord(tx, one, act);
      keepWord(state, tx, at, act, { document, on });
      return accept(true);
    },
  );
  if (!done.ok) return done;
  // It is kept in another scope, so after this act's transaction. Cut off between the two, the word stands, and the
  // document's page asks who gave it still.
  const document = idOf(asked.document);
  const before = state.given.offices.given(ctx, document);
  state.given.offices.give(ctx, document, { office: words.trim(), why: `${words.trim()}, ${asked.on}` });
  if (state.given.offices.given(ctx, document) === before) return done;
  const at = acted(state, ctx, asked);
  return at.ok ? accept({ norm: normShown(state, at.value.eyes, at.value.pair) }) : done;
}

export type OfHandedAsked = C.ActAndNorm & { readonly document: string; readonly word: string };
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
// canon:6yerxn — A member takes every act that commits the team
export const runAgreeHanded = (state: State, ctx: CallContext, asked: OfHandedAsked) =>
  onPaper(
    state,
    ctx,
    asked,
    (
      tx,
      at,
      now,
    ): Refusing<
      true,
      | C.HandedNotAsked
      | C.HandedFetched
      | C.HandedSourceUnnamed
      | C.HandedChanged
      | C.HandedDayRefused
      | C.HandedOwnWord
      | C.HandedAgreedAlready
    > => {
      const { document, word } = asked;
      const working = askedOf(state, at, now, document);
      if (!working.ok) return working;
      const { rows, list } = working.value;
      const before = handedNow(state, rows, document);
      if (before === null || before.said.act !== word || before.said.on === null) return refuse("handed_changed");
      const { on } = before.said;
      const no = cannotBeShown(state, ctx, cannotBe(state, rows, list, document, on));
      if (no !== null) return refuse("handed_day_refused", wrongDay(on, no.day));
      if (givenBy(state, before.said) === ctx.caller) return refuse("handed_own_word");
      if (before.agreed !== null) return refuse("handed_agreed_already");
      keepWord(state, tx, at, keepAct(state, tx, at, "agree_handed", null), { document, agreesTo: word });
      return accept(true);
    },
  );

// canon:6yerxn — A member takes every act that commits the team
export const runTakeBackHanded = (state: State, ctx: CallContext, asked: OfHandedAsked) =>
  onPaper(state, ctx, asked, (tx, at, { rows }): Refusing<true, C.HandedChanged | C.HandedNotYours> => {
    const { document, word } = asked;
    const one = rows.handed.find((row) => row.act === word && row.document === document && row.over === null);
    // A word of a paper that the call isn't told of is answered as one that isn't there; and so is one that was given for an
    // event joined to this one that the call didn't know, or had lost by then, though it was the member's own.
    const isTold = toldOf(state, at.eyes, [document]).has(document) && knewAct(state, ctx, at.pair.event, word);
    if (one === undefined || !isTold) return refuse("handed_changed");
    if (!isTheirs(state, ctx, one)) return refuse("handed_not_yours");
    endWord(tx, one, keepAct(state, tx, at, "take_back_handed", null));
    return accept(true);
  });
