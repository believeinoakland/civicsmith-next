// Laying something before a question, and trying what it would read as. A member says which document, which kind and which
// piece, and never what it comes to. An act judges first, waits for what must be waited for, and judges again in the
// transaction that writes.
import { isCalendarDate } from "@civicsmith/found-civil-time";
import { accusingUnlessGiven, type RuleQuestion, readLaid } from "@civicsmith/found-rule-questions";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { type DraftMark, parseDraftMark } from "@civicsmith/kernel-work";
import { cite, contentNamed, type NotCitableNow, type PieceAsked, type PieceNamed } from "@civicsmith/slice-content";
import { keptAt } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { countsHere } from "./counts.ts";
import { NORM_ANSWERS_MAX } from "./declare.ts";
import { searchedIn } from "./found.ts";
import { rowsKnown } from "./known.ts";
import { letterOf, pieceRead, type Slot, slotsOf } from "./laid.ts";
import { type Named, named } from "./named.ts";
import { keepPair, note, noteHeld } from "./noted.ts";
import { type WorkedOut, type Working, workingOf } from "./outcome.ts";
import { isWithheld, normShown } from "./reading.ts";
import { type LaidRow, laidStill, type Rows } from "./standing.ts";
import { idOf, runIn, State } from "./state.ts";
import { sumsShown } from "./sums.ts";
import { ACT, LAID, LAID_DOCUMENT, LAID_PIECE } from "./tables.ts";
import { accept, atField, overBound, refuse, written } from "./values.ts";

type Refusing<T, K extends string> = Outcome<T, K, OffendingItems>;

// ---- who may act ----

/** What a member's act is on: refused first by why it is no member's own act, then as what isn't held, and only then by
 *  the member's place in the project. */
// canon:6yerxn — A member takes every act that commits the team
export function acted(state: State, ctx: CallContext, of: C.ActAndNorm) {
  if (ctx.class !== "interface" || ctx.session === null || ctx.away) return refuse("not_a_session");
  if (!state.given.contribute(ctx)) return refuse("capability_missing");
  const read = named(state, ctx, of);
  if (!read.ok) return read;
  const { acts } = read.value.eyes.gate;
  return acts.may ? read : refuse(acts.why);
}

/** The words of a text that say whether a rule was followed, as the refusal names them with the field they stand in, or
 *  `null` for none. One that quotes them may, where they stand so in a piece that the act itself names, but for a member's
 *  own account. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
export function accuses(
  state: State,
  { list }: WorkedOut,
  field: string,
  words: string,
  shownBy: readonly PieceAsked[],
): OffendingItems | null {
  const given = () =>
    shownBy
      .filter(({ document }) => letterOf(state, document) !== null)
      .flatMap((piece) => pieceRead(state, piece)?.words ?? []);
  const [first] = accusingUnlessGiven(words, list.place, given) ?? [];
  if (first === undefined) return null;
  const { facts = [] } = atField(field);
  return { facts: [...facts, { name: "words", value: first.words }] };
}

// ---- the pieces ----

const key = ({ document, address }: PieceAsked): string => `${document}\n${address}`;
const pieceHeld = (state: State, ctx: CallContext, piece: PieceAsked) => {
  const [held = null] = contentNamed(state.given.contents, ctx, [piece as unknown as PieceNamed]);
  return held === null || held.withdrawn ? null : held;
};
export type Taken = ReadonlyMap<string, "content_unknown" | NotCitableNow | null>;
/** Why a piece may not be cited anew by the call, `null` where it may. */
export async function piecesTaken(state: State, ctx: CallContext, pieces: readonly PieceAsked[]): Promise<Taken> {
  const taken = new Map<string, "content_unknown" | NotCitableNow | null>();
  for (const piece of pieces) {
    if (taken.has(key(piece))) continue;
    const held = pieceHeld(state, ctx, piece);
    const again =
      held === null
        ? refuse("content_unknown")
        : await cite(state.given.contents, ctx, held.document, held.place as unknown as JsonValue);
    taken.set(key(piece), again.ok ? null : laterOnly(again.code));
  }
  return taken;
}
const LATER = [
  "document_not_in_use",
  "reading_under_way",
  "nothing_captured",
  "text_waiting",
] as const satisfies readonly NotCitableNow[];
const laterOnly = (code: string): "content_unknown" | NotCitableNow =>
  LATER.find((one) => one === code) ?? "content_unknown";
/** Whether what is named may be laid in the project: each document seen by the call and counting here, and each piece
 *  citable. One that the call doesn't see is refused as one not held. */
export function piecesMay(
  state: State,
  { eyes, pair }: Named,
  documents: readonly string[],
  pieces: readonly PieceAsked[],
  taken: Taken,
): Refusing<true, C.PieceRefused> {
  for (const document of documents) {
    const about = { items: [idOf(document)] };
    if (!heldAndVisible(state.given.record, eyes.ctx, idOf(document)).ok) return refuse("content_unknown", about);
    if (!countsHere(state, null, pair.project, document)) return refuse("not_for_this_project", about);
  }
  for (const piece of pieces) {
    const why = pieceHeld(state, eyes.ctx, piece) === null ? "content_unknown" : taken.get(key(piece));
    if (why !== null) return refuse(why ?? "content_unknown", { items: [idOf(piece.document)] });
  }
  return accept(true);
}
export const piecesIn = (slots: readonly Slot[]): readonly PieceAsked[] =>
  slots.flatMap(({ pieces }) => [...pieces.values()]);

// ---- the form ----

/** The question asked, where the norm has a list by which it reads and a document can answer it. */
export function questionIn(working: Working, question: string): RuleQuestion | null {
  if ("none" in working) return null;
  const asked = working.list.list.questions.find((one) => one.question === question);
  return asked === undefined || asked.takes.kind === "judgment" || asked.takes.kind === "open" ? null : asked;
}
/** A whole day of the calendar, as a case holds one: "2026-02-30" is none. */
export const isDay = (day: string): boolean => isCalendarDate(day);
function isLookFormed({ takes }: RuleQuestion, lays: Extract<C.LaidAsked, { lays: "look" }>): boolean {
  const absence = "absence" in takes ? takes.absence : null;
  if (absence === null || lays.listed.length === 0) return false;
  const listed = (absence.listed ?? absence.each).document;
  const terms = lays.terms.map(({ term }) => term);
  // A term that the list gives its own words for takes no piece.
  const able = new Set(absence.terms.filter((one) => !("words" in one)).map(({ term }) => term));
  return (
    lays.listed.every(({ as }) => as === listed) &&
    lays.held.every(({ day, of }) => isDay(day) && of.as === absence.each.document) &&
    new Set(terms).size === terms.length &&
    terms.every((term) => able.has(term))
  );
}
/** Whether what is laid has the form that the question takes. */
function isFormed(question: RuleQuestion, lays: C.LaidAsked): boolean {
  const { takes, settledBy } = question;
  if (lays.lays === "look") return isLookFormed(question, lays);
  if (lays.lays === "keeper") {
    const keeper = "absence" in takes ? takes.absence?.keeper : null;
    return keeper?.by.document === lays.of.as && lays.day === null && lays.votes === null;
  }
  const share = takes.kind === "vote" ? takes.share : null;
  return (
    settledBy.some(({ document }) => document === lays.of.as) &&
    (lays.day === null || takes.kind === "done" || takes.kind === "vote") &&
    (lays.votes !== null) === (share !== null) &&
    (share?.of !== "present" || (lays.votes?.present ?? null) !== null)
  );
}
/** Whether each piece of a slot lies in the slot's own document. */
const isOfItself = ({ document, pieces }: Slot): boolean =>
  [...pieces.values()].every((piece) => piece.document === document);

// ---- what it does to what stands ----

/** One spelling of what is laid, in which the order of its documents and marks tells nothing. */
function spellingOf(slots: readonly Slot[]): string {
  const plain = (name: string) => name.replace(/:\d+$/, "");
  return written(
    slots
      .map(({ slot, document, as, day, pieces }) => {
        const each = [...pieces].map(([part, piece]) => written([plain(part), key(piece)])).sort();
        return written([plain(slot), document, as, day, each]);
      })
      .sort(),
  );
}
/** Whether what stands gives way to what is laid now: the same passage of the same document, or a look that holds each
 *  document and term that it did. So a slip is mended, and nothing that was found is passed over. */
function givesWay(row: LaidRow, lays: C.LaidAsked, slots: readonly Slot[]): boolean {
  if (row.lays !== lays.lays) return false;
  if (row.lays === "look") {
    // A term is the words it was given by: by others an item that was found may be named no more.
    const kindOf = ({ slot, pieces }: Slot) =>
      slot.startsWith("term:") ? `${slot} ${pieces.get("term")?.address}` : slot.split(":")[0];
    return row.slots.every((one) =>
      slots.some((each) => kindOf(each) === kindOf(one) && each.document === one.document && each.day === one.day),
    );
  }
  const [was, now] = [row.slots[0]?.pieces.get("shows"), slots[0]?.pieces.get("shows")];
  return was !== undefined && now !== undefined && key(was) === key(now);
}

/** Whether a look that stands holds each document and term of one laid now, of the same kinds, days and marks: it was
 *  laid already then, in whichever order the two came. */
function isWithin(row: LaidRow, slots: readonly Slot[]): boolean {
  const held = new Set(row.slots.map((slot) => spellingOf([slot])));
  return row.lays === "look" && slots.every((slot) => held.has(spellingOf([slot])));
}

type Judged = {
  readonly at: Named;
  readonly working: WorkedOut;
  readonly question: RuleQuestion;
  readonly slots: readonly Slot[];
  readonly gaveWay: readonly LaidRow[];
};
type LayRefused = C.PieceRefused | C.NothingAsked | C.LaidMalformed | C.LaidAlready | "too_many";
/** Judges something to be laid, by how things stand now. */
function judged(state: State, at: Named, asked: string, lays: C.LaidAsked, taken: Taken): Refusing<Judged, LayRefused> {
  const working = workingOf(state, null, at.pair);
  const question = questionIn(working, asked);
  if (question === null || "none" in working) return refuse("nothing_asked");
  const slots = slotsOf(lays);
  if (!isFormed(question, lays) || !slots.every(isOfItself)) return refuse("laid_malformed", atField("lays"));
  const may = piecesMay(state, at, [...new Set(slots.map(({ document }) => document))], piecesIn(slots), taken);
  if (!may.ok) return may;
  // So is what was laid for an event joined to this one that the call didn't know.
  const still = laidStill(rowsKnown(state, at.eyes.ctx, at.pair, working.rows), asked);
  // What stands and doesn't count here is told to nobody, and so it moves no refusal either.
  const stands = still.filter((row) =>
    row.slots.every(({ document }) => countsHere(state, null, at.pair.project, document)),
  );
  const isSame = (row: LaidRow) =>
    lays.lays === "look" ? isWithin(row, slots) : row.lays === lays.lays && spellingOf(row.slots) === spellingOf(slots);
  if (stands.some(isSame)) return refuse("laid_already");
  const gaveWay = still.filter((row) => givesWay(row, lays, slots));
  const size = stands.filter((row) => !gaveWay.includes(row)).length + 1;
  return size > NORM_ANSWERS_MAX.laid
    ? refuse("too_many", overBound("lays", size, NORM_ANSWERS_MAX.laid))
    : accept({ at, working, question, slots, gaveWay });
}
const TRIED = "tried";
/** The rows with what is proposed among them. */
const withLaid =
  ({ question: { question }, slots, gaveWay }: Judged, lays: C.LaidAsked["lays"]) =>
  (rows: Rows): Rows => ({
    ...rows,
    laid: [
      ...rows.laid.filter(({ laid }) => !gaveWay.some((one) => one.laid === laid)),
      { laid: TRIED, question, act: TRIED, lays, gaveWay: null, slots },
    ],
  });

// ---- the ops ----

type LayAsked = C.QuestionOfNorm & { readonly lays: C.LaidAsked };
/** Judged before anything is written, for a trial and for a comparison. */
async function judgedFor(state: State, ctx: CallContext, { lays, question, ...of }: LayAsked) {
  const at = named(state, ctx, of);
  if (!at.ok) return at;
  return judged(state, at.value, question, lays, await piecesTaken(state, ctx, piecesIn(slotsOf(lays))));
}
type Tried = {
  readonly question: C.QuestionShown["reads"];
  readonly reads: C.ReadsAs | null;
  readonly sums: readonly C.SumShown[];
  readonly notReadWhole: readonly Id<string>[];
  readonly notChecked: readonly Id<string>[];
};
/** The documents of a look that were read so far and no further, but those that a term alone is of. Whoever asks named
 *  each of them. */
const readThrough = (state: State, lays: C.LaidAsked, how: "part" | "unchecked"): readonly Id<string>[] =>
  lays.lays !== "look"
    ? []
    : [...new Set([...lays.listed, ...lays.held.map(({ of }) => of)].map(({ document }) => document))]
        .filter((document) => searchedIn(state, document).through === how)
        .map(idOf);
export async function runReadBeforeLaying(
  state: State,
  ctx: CallContext,
  asked: LayAsked,
): Promise<Refusing<Tried, C.PairRefused | Exclude<LayRefused, "laid_already" | "too_many">>> {
  const { lays, question, ...of } = asked;
  const at = named(state, ctx, of);
  if (!at.ok) return at;
  const now = await judgedFor(state, ctx, asked);
  // What is laid already, or would be one too many, reads as it reads.
  if (!now.ok && now.code !== "laid_already" && now.code !== "too_many")
    return refuse(now.code, "items" in now && now.items !== undefined ? { items: now.items } : {});
  const tried = workingOf(state, null, at.value.pair, now.ok ? withLaid(now.value, lays.lays) : undefined);
  if ("none" in tried) return refuse("nothing_asked");
  const isKept = isWithheld(state, at.value.eyes, tried);
  const given = tried.asked.answers.find((one) => one.question === question);
  const own = [...(given?.laid ?? []), ...(given?.keeper ?? [])].find(({ laid }) => laid === TRIED);
  const read = own === undefined ? null : readLaid(tried.asked.list, question, own, tried.asked.by);
  const reads = tried.worked?.reads.find((one) => one.question === question) ?? null;
  const takes = questionIn(tried, question);
  const from = lays.lays === "passage" ? lays.of.document : null;
  const sums = takes === null ? [] : sumsShown(state, at.value.eyes, tried, takes);
  return accept({
    sums: sums.filter(({ document }) => document === from),
    question: isKept ? null : (reads as C.QuestionShown["reads"]),
    reads: read === null ? null : ((read.ok ? { value: read.value, day: read.day } : { why: read.why }) as C.ReadsAs),
    notReadWhole: readThrough(state, lays, "part"),
    notChecked: readThrough(state, lays, "unchecked"),
  });
}
export const mayBeLaid: typeof C.mayBeLaid = async (handle, ctx, of, lays) => {
  const now = await judgedFor(State.of(handle).during(ctx), ctx, { ...of, lays });
  if (now.ok || now.code === "too_many") return accept(true);
  return now as Extract<Awaited<ReturnType<typeof C.mayBeLaid>>, { readonly ok: false }>;
};

/** Keeps an act of a member's, and returns its id. */
export function keepAct(
  state: State,
  tx: Transaction,
  { eyes, own }: Named,
  did: "lay" | "leave_out" | "say_of_sums" | "ask" | "say_handed" | "agree_handed" | "take_back_handed",
  drafted: DraftMark | null,
): string {
  const act = state.drawn();
  const at = keptAt(state.given.time, eyes.ctx, [own.event], state.instant());
  keepPair(tx, own);
  runIn(
    tx,
    sql`INSERT INTO ${ACT} (act, project, pair, did, by_actor, at, drafted) VALUES (${act}, ${own.project}, ${own.pair}, ${did}, ${eyes.ctx.caller}, ${at}, ${drafted === null ? null : written(drafted)})`,
  );
  return act;
}
function keepLaid(state: State, tx: Transaction, act: string, lays: C.LaidAsked["lays"], one: Judged): C.LaidId {
  const { at, question, slots, gaveWay, working } = one;
  const { project, pair } = at.own;
  const laid = state.drawn() as C.LaidId;
  runIn(
    tx,
    sql`INSERT INTO ${LAID} (laid, project, pair, question, act, lays, list, gave_way) VALUES (${laid}, ${project}, ${pair}, ${question.question}, ${act}, ${lays}, ${working.list.ref.list}, NULL)`,
  );
  for (const { slot, document, as, day, pieces } of slots) {
    runIn(
      tx,
      sql`INSERT INTO ${LAID_DOCUMENT} (laid, slot, project, document, as_kind, day, gone) VALUES (${laid}, ${slot}, ${project}, ${document}, ${as}, ${day}, NULL)`,
    );
    for (const [part, piece] of pieces)
      runIn(
        tx,
        sql`INSERT INTO ${LAID_PIECE} (laid, slot, part, project, document, address) VALUES (${laid}, ${slot}, ${part}, ${project}, ${piece.document}, ${piece.address})`,
      );
  }
  for (const row of gaveWay) runIn(tx, sql`UPDATE ${LAID} SET gave_way = ${laid} WHERE laid = ${row.laid}`);
  return laid;
}
export async function runLay(
  state: State,
  ctx: CallContext,
  { lays, drafted, question, ...of }: LayAsked & { readonly drafted: DraftMark | null },
) {
  const mark = parseDraftMark(drafted);
  if (!mark.ok) return refuse("arguments_malformed");
  const first = acted(state, ctx, of);
  if (!first.ok) return first;
  const taken = await piecesTaken(state, ctx, piecesIn(slotsOf(lays)));
  return state.transact(ctx, (tx) => {
    const at = acted(state, ctx, of);
    if (!at.ok) return at;
    // What went since the last noting is noted first, before anything laid now could be taken for what was left.
    noteHeld(state, tx, at.value.pair);
    const now = judged(state, at.value, question, lays, taken);
    if (!now.ok) return now;
    const laid = keepLaid(state, tx, keepAct(state, tx, at.value, "lay", mark.value), lays.lays, now.value);
    note(state, tx, at.value.pair, { by: ctx.caller, did: true });
    return accept({ norm: normShown(state, at.value.eyes, at.value.pair), laid });
  });
}
