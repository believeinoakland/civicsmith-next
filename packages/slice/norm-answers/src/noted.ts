// The noting of an act and a norm: by each act here, before it writes and after, and by the consumer. It compares what the
// evidence shows with what was noted, and writes what is new: the outcome it had, each removal and whether it holds, and the
// feed's entry, together. What is held of a document gone for good is cleared by the consumer (`clearing.ts`).
import { samePart } from "@civicsmith/found-rule-questions";
import { canonicalJson, type Instant, type JsonValue } from "@civicsmith/kernel-grammar";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import { eventIdsSeen } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { actHeld } from "./act.ts";
import { countsHere, isGone } from "./counts.ts";
import { placesIn, placesRow } from "./found.ts";
import { asksOf } from "./laid.ts";
import { stoodThen } from "./list.ts";
import { type EachNoted, eachNotedOf, type NotedRow, notedOf } from "./noted-row.ts";
import { ACT_DAYS, outcomeOf, type Part, partOf, RULE, type WorkedOut, type Working, workingOf } from "./outcome.ts";
import { bearingOnAny } from "./reading.ts";
import { isOpen } from "./removed.ts";
import { type Pair, pairNamed, spellingsOf } from "./spelling.ts";
import { laidStill } from "./standing.ts";
import { idOf, keep, runIn, type State } from "./state.ts";
import { CHANGED, HAD, LAID_DOCUMENT, NOTED, PAIR, REMOVED, TURNED, WORDS } from "./tables.ts";
import { zoneOf } from "./then.ts";
import { written } from "./values.ts";

export const keepPair = (tx: Transaction, { pair, project, event, office, norm, portion }: Pair): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${PAIR} (pair, project, event, office, norm, portion) VALUES (${pair}, ${project}, ${event}, ${office}, ${norm}, ${portion}) ON CONFLICT (pair) DO NOTHING`,
  );
const LAST = "last position";
/** The next position of the feed. It is made of the clock, so that it is past every one given before in a copy put back
 *  too, in which neither the feed nor the last position is; and it never stands still where the clock does. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
function nextPosition(state: State, tx: Transaction): number {
  const next = Math.max(Number(state.kept(LAST) ?? 0) + 1, state.given.clock.now() * 1000);
  keep(tx, LAST, next);
  return next;
}
export const tell = (
  state: State,
  tx: Transaction,
  { pair, project }: Pair,
  told: {
    readonly did: C.NormAnswersChanged["did"];
    readonly had: string | null;
    readonly part: C.NormAnswersChanged["part"];
    readonly by: Actor | null;
    /** The ids of the one event that the outcome was of, before that was joined to another. */
    readonly events?: readonly string[] | null;
  },
  at: Instant,
): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${CHANGED} (position, project, pair, did, had, part, by_actor, at, events) VALUES (${nextPosition(state, tx)}, ${project}, ${pair}, ${told.did}, ${told.had}, ${told.part === null ? null : written(told.part)}, ${told.by}, ${at}, ${(told.events ?? null) === null ? null : written(told.events)})`,
  );

/** All by which an act and a norm were worked out, as one digest. */
export function stoodBy(state: State, working: Working): string {
  if ("none" in working) return state.sealed("none", working.none);
  const { list, asked, parts } = working;
  const { answers, stands, by } = asked;
  const all = { ref: list.ref, answers, stands, act: by.act, corrected: by.corrected, level: by.level };
  return state.sealed(
    canonicalJson(all as unknown as JsonValue),
    [...parts.values()].map(({ digest }) => digest).join(),
  );
}

/** How often what an outcome rests on was found to be another, with what is found now: the same before that is noted as
 *  after, so that noting a change changes nothing more. */
const movesOf = (before: NotedRow | null, stood: string): number =>
  before === null ? 0 : before.moves + (before.stood === stood ? 0 : 1);
/** All that a statement or its absence rests on besides, for the packages that hold one: each thing laid, given way and
 *  left out, by the act that did it, with whether the words of the reason are there, so that one put back is another; what
 *  is unread or held; the place's profile; and of a rule without a list how it stood on the act's days, and why. */
function behind(state: State, working: Working): string {
  const { rows, pair } = working;
  const hasWords = (act: string) => state.row(sql`SELECT 1 AS one FROM ${WORDS} WHERE act = ${act}`) !== null;
  const held = {
    laid: rows.laid.map(({ act, gaveWay }) => [act, gaveWay]),
    leftOut: rows.leftOut.map(({ act, checked }) => [act, checked, hasWords(act)]),
    sums: rows.sums.map(({ act }) => [act, hasWords(act)]),
    // Only where there are any, so that no other mark made before differs; and alike before a removal is noted and after.
    ...(rows.handed.length > 0 && {
      handed: rows.handed.map(({ act, over, document }) => [act, over, isGone(state, document) || hasWords(act)]),
    }),
  };
  if (!("none" in working)) {
    // What went reads alike before it is noted and after.
    const parts = [...working.parts.values()].map(({ key, unread, lost, held: isHeld }) => {
      const noted = rows.removed.filter((one) => one.key === key).map(({ document }) => document);
      const went = [
        ...noted.filter((one) => !countsHere(state, null, pair.project, one)),
        ...lost.map((one) => one.document),
      ];
      return [key, unread, [...new Set(went)].sort(), isHeld];
    });
    return written({ ...held, place: working.list.placeSha, parts });
  }
  const zone = zoneOf(state);
  const days = zone === null ? null : actHeld(state, null, pair, zone).days;
  return written({ ...held, days, stood: stoodThen(state, null, pair, days) });
}
/** What stood behind an outcome, or behind there being none: another once anything moved by which it was worked out,
 *  though it was put back since, as far as an act or a firing noted it between. */
export function markOf(state: State, working: Working): C.AnswersMark {
  const stood = stoodBy(state, working);
  const moves = movesOf(notedOf(state, working.pair), stood);
  return state.sealed("mark", stood, behind(state, working), String(moves)) as C.AnswersMark;
}

/** Keeps of a document gone for good when that was found; what is held of it the consumer clears (`clearGone`). */
function markGone(state: State, tx: Transaction, { rows }: Working, at: Instant): void {
  for (const { laid, slots } of rows.laid)
    for (const { document } of slots.filter(({ gone, document }) => gone === null && isGone(state, document)))
      runIn(tx, sql`UPDATE ${LAID_DOCUMENT} SET gone = ${at} WHERE laid = ${laid} AND document = ${document}`);
}
/** Notes each removal once, with whether it holds, or which document laid since ended that; and drops what was noted of a document that counts again. */
function noteRemovals(state: State, tx: Transaction, { pair, rows, list, parts }: WorkedOut, at: Instant): void {
  for (const { key, lost, held, rests, endedBy } of parts.values()) {
    const missing = new Set(lost.map(({ document }) => document));
    const ended = held || endedBy === null ? null : written(endedBy);
    for (const { n, holds, document } of rows.removed.filter((one) => one.key === key)) {
      const isBack = holds ? !missing.has(document) : countsHere(state, null, pair.project, document);
      if (isBack) runIn(tx, sql`DELETE FROM ${REMOVED} WHERE n = ${n}`);
      else if (holds && lost.some((one) => one.document === document && isOpen(one)))
        runIn(
          tx,
          sql`UPDATE ${REMOVED} SET holds = ${held || rests || ended !== null ? 1 : 0}, ended_by = ${ended} WHERE n = ${n}`,
        );
    }
    for (const { document, place } of lost.filter(({ isNew }) => isNew))
      runIn(
        tx,
        sql`INSERT INTO ${REMOVED} (project, pair, question, document, at, place, list, version, for_good, holds) VALUES (${pair.project}, ${pair.pair}, ${key}, ${document}, ${at}, ${place}, ${list.ref.list}, ${list.ref.version}, ${isGone(state, document) ? 1 : 0}, ${held ? 1 : 0})`,
      );
  }
}
/** What is noted of each thing: how it reads now, and of one that is held as it read before. */
const eachOf = (parts: Iterable<Part>, before: NotedRow | null): EachNoted =>
  Object.fromEntries(
    [...parts].map(({ key, digest, counted, untold, held, isAgain }) => {
      const was = before?.each[key];
      if (!held) return [key, { d: digest, c: counted, u: untold }];
      const join = (one: readonly string[] = [], other: readonly string[] = []) =>
        [...new Set([...one, ...other])].sort();
      const since = was === undefined ? [] : counted.filter((one) => !was.c.includes(one));
      const now = { c: join(was?.c, counted), u: join(was?.u, untold), h: join(was?.h, since) };
      return [key, { d: isAgain ? "" : (was?.d ?? ""), ...now }];
    }),
  );

type Moved = Pick<C.OutcomeHad, "moved" | "by">;
/** What changed as an outcome came to be another: the list; each question that came to read otherwise, by the documents
 *  that came to it or went; or else the norm, whom it binds or the act's day. */
// canon:kx7enk — An escalation can end with "no breach", which says what the evidence now shows, by what, and since when
function movedBy(working: Working, before: NotedRow): Moved {
  const list = "none" in working ? null : working.list.ref;
  if ((list?.list ?? null) !== before.list || (list?.version ?? null) !== before.version)
    return { moved: "list", by: [] };
  const parts = "none" in working ? [] : [...working.parts.values()];
  const by = parts
    .filter(({ key }) => key !== ACT_DAYS && key !== RULE)
    .flatMap(({ key, digest, counted, unread, held }) => {
      const was = before.each[key];
      if (was?.d === digest && !held) return [];
      const [now, then] = [new Set([...counted, ...unread]), new Set([...(was?.c ?? []), ...(was?.u ?? [])])];
      const other = [...new Set([...now, ...then])].filter((one) => now.has(one) !== then.has(one)).sort();
      return [{ question: key, documents: (other.length > 0 ? other : [...now].sort()).map(idOf) }];
    });
  return by.length === 0 ? { moved: "norm", by } : { moved: "answer", by };
}

/** The documents that came or went by which the act's days, or how the rule stood, came to be told otherwise: they made
 *  the outcome another too, and nobody else is told of them. */
const turnedBy = (working: Working, before: NotedRow): readonly string[] =>
  "none" in working
    ? []
    : [ACT_DAYS, RULE].flatMap((key) => {
        const [part, was] = [working.parts.get(key), before.each[key]];
        if (part === undefined || (was?.d === part.digest && !part.held)) return [];
        const [now, then] = [new Set(part.counted), new Set(was?.c ?? [])];
        return [...now, ...then].filter((one) => now.has(one) !== then.has(one));
      });

/** Of an outcome noted of one event before that was joined to another that had its own, or under whose id both are held
 *  since: the ids of that one event, those joined into it before among them; `null` of any other. What it said is no word
 *  of the other. */
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
function eventsOfOne(state: State, pair: Pair, all: readonly NotedRow[], { pair: of }: NotedRow) {
  const event = pairNamed(state, of)?.event ?? pair.event;
  const others = new Set([pair.event, ...all.flatMap((one) => pairNamed(state, one.pair)?.event ?? [])]);
  others.delete(event);
  if (others.size === 0) return null;
  const { time, whole } = state.given;
  const joined = eventIdsSeen(time, whole(), pair.event).find(({ id }) => id === event)?.joined ?? {};
  const since = (one: string): number => Date.parse(joined[one] ?? "") || Number.POSITIVE_INFINITY;
  const first = Math.min(...[...others].map(since));
  return [event, ...Object.keys(joined).filter((one) => since(one) < first)];
}

/** Whose act it is and whether it did something that the feed tells of even where nothing reads otherwise. */
export type Doing = { readonly by: Actor | null; readonly did: boolean };
/** Notes how things stand in this transaction, and tells what is new. */
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
export function note(state: State, tx: Transaction, pair: Pair, { by, did }: Doing): Working {
  const at = state.instant();
  const before = notedOf(state, pair);
  const noted = eachNotedOf(state, pair);
  const working = workingOf(state, null, pair);
  keepPair(tx, pair);
  const list = "none" in working ? null : working.list.ref;
  if (!("none" in working)) noteRemovals(state, tx, working, at);
  markGone(state, tx, working, at);
  const [outcome, part, stood] = [outcomeOf(working), partOf(working), stoodBy(state, working)];
  const isAlike = (one: NotedRow): boolean => one.outcome === outcome && samePart(one.part, part);
  // Of two events that were joined since, each had an outcome of its own, and is told to have had it under its own id, so
  // that neither reads as the other did once they are parted.
  const others = noted.filter((one) => !isAlike(one));
  const isOther = before !== null && !isAlike(before);
  for (const one of others) {
    const stoodSo = { ...one, each: before?.each ?? one.each };
    const { moved, by: what } = movedBy(working, stoodSo);
    const documents = [...new Set([...one.documents, ...turnedBy(working, stoodSo)])].sort();
    runIn(
      tx,
      sql`INSERT INTO ${HAD} (project, pair, outcome, list, version, part, from_at, until_at, moved, by_what, documents, of) VALUES (${pair.project}, ${one.pair}, ${one.outcome}, ${one.list}, ${one.version}, ${one.part === null ? null : written(one.part)}, ${one.since}, ${at}, ${moved}, ${written(what)}, ${written(documents)}, ${one.of === null ? null : written(one.of)})`,
    );
    const events = eventsOfOne(state, pair, noted, one);
    tell(state, tx, { ...pair, pair: one.pair }, { did: "restated", had: one.outcome, part: one.part, by, events }, at);
  }
  if (others.length === 0 && (did || (before !== null && before.stood !== stood)))
    tell(state, tx, pair, { did: "answered", had: null, part: null, by }, at);
  // While a norm has no list nothing is compared, and what was noted of its answers stays to be compared with later.
  const parts = "none" in working ? null : [...working.parts.values()];
  const each = parts === null ? (before?.each ?? {}) : eachOf(parts, before);
  const documents = [...new Set((parts ?? []).flatMap(({ counted }) => counted))].sort();
  const since = before === null || isOther ? at : before.since;
  const moves = movesOf(before, stood);
  // One that read so before any other was joined to it goes on as its own, and so does one that reads so still, parted.
  const own = noted.find((one) => one.pair === pair.pair);
  const further = spellingsOf(state, pair).filter((one) => one !== pair.pair);
  const isStill = own?.of?.every((one) => further.includes(one)) === true;
  const isAlone = further.length === 0 || (own !== undefined && isAlike(own) && !isStill);
  const of = isAlone ? null : further;
  for (const one of spellingsOf(state, pair)) runIn(tx, sql`DELETE FROM ${NOTED} WHERE pair = ${one}`);
  runIn(
    tx,
    sql`INSERT INTO ${NOTED} (pair, project, list, version, part, outcome, since, stood, moves, each, documents, of) VALUES (${pair.pair}, ${pair.project}, ${list?.list ?? null}, ${list?.version ?? null}, ${part === null ? null : written(part)}, ${outcome}, ${since}, ${stood}, ${moves}, ${written(each)}, ${written(documents)}, ${of === null ? null : written(of)})`,
  );
  keepTurned(state, tx, working, at);
  if (!("none" in working)) keepPlaces(state, tx, working);
  return working;
}
/** Keeps how the norm reads and what it turns on, where either is another than was kept last. */
function keepTurned(state: State, tx: Transaction, working: Working, at: Instant): void {
  const { pair, project } = working.pair;
  const [outcome, documents] = [outcomeOf(working), written([...new Set(bearingOnAny(working))].sort())];
  const last = state.row(sql`SELECT outcome, documents FROM ${TURNED} WHERE pair = ${pair} ORDER BY n DESC LIMIT 1`);
  if (last === null || last.outcome !== outcome || last.documents !== documents)
    runIn(
      tx,
      sql`INSERT INTO ${TURNED} (project, pair, outcome, documents, from_at) VALUES (${project}, ${pair}, ${outcome}, ${documents}, ${at})`,
    );
}
/** Notes how things stand before an act changes them, of one that was held already: of one named here for the first time
 *  nothing was stated before. */
export function noteHeld(state: State, tx: Transaction, pair: Pair): void {
  if (spellingsOf(state, pair).some((one) => pairNamed(state, one) !== null))
    note(state, tx, pair, { by: null, did: false });
}
/** Keeps where what a question asks stands in each document of one act alone, so that a read needn't search again. */
function keepPlaces(state: State, tx: Transaction, { list, rows }: WorkedOut): void {
  for (const { question, settledBy } of list.list.questions) {
    const ofOneAct = new Set(settledBy.filter((one) => one.ofOneAct).map(({ document }) => document));
    const slots = laidStill(rows, question).flatMap((one) => (one.lays === "look" ? [] : one.slots));
    for (const { document, as } of slots)
      if (ofOneAct.has(as) && !isGone(state, document)) {
        const asks = asksOf(list, question);
        runIn(tx, placesRow(document, asks, placesIn(state, document, asks)));
      }
  }
}
