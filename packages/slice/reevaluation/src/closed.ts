// The causes members closed: what is kept of each as it is closed, whether one is closed, and which a call may be told
// of. It alone reads and writes `closed`, `closed_thing`, `answered` and
// `reevaluation`, and writes `note`.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { bundleHeld, heldAndVisible } from "@civicsmith/kernel-record";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type { LegTarget } from "@civicsmith/slice-basis";
import { materialHeld } from "@civicsmith/slice-content";
import { type CandidateAct, type CandidateId, candidateHistory } from "@civicsmith/slice-contradiction";
import { readFiling } from "@civicsmith/slice-docket";
import { isFlagEventTold, restingOn, underivedMoves } from "@civicsmith/slice-question-reading";
import type { Written } from "@civicsmith/slice-understanding";
import { markedStale } from "@civicsmith/substrate-analysis";
import type * as C from "../contract.ts";
import { causeId } from "./causes.ts";
import { type Between, candidateIn, seesBoth } from "./conflicts.ts";
import { dutyOf, isToldOfChange } from "./duties.ts";
import { type Closings, type EventKey, eventTold } from "./events.ts";
import { openFlags } from "./flags.ts";
import { type HeldCause, idsOf, isTold, type LegHeld, shown } from "./found.ts";
import { isOwnSession, takesPart } from "./sight.ts";
import { runIn, type State } from "./state.ts";
import { ANSWERED, CLOSED, CLOSED_THING, NOTE, REEVALUATION } from "./tables.ts";
import { latestOf, readBack, written } from "./values.ts";

const CLOSED_SHOWN = 200;

/** What an event happened to, for a cause that tells of one by itself: a leg may rest on that without naming it, as an
 *  occurrence does on the event that began it. */
const sourceOf = ({ code, says, thing }: HeldCause): string | null =>
  code === "record_flagged" ? (says.event as { source: string }).source : eventTold(code) !== null ? thing : null;
/** Every id by which a cause would be found once what it was reached through is purged or expunged: of a conflict that was
 *  told whole, both its sides, either of which withholds it once it is gone. */
const idsIn = (one: HeldCause, sides: Between | undefined): readonly string[] => {
  const { legs, code, thing } = one;
  const isThing = code === "found_wrong" || code === "found_wrong_unseen" || code === "contested";
  const isOfConflict = code === "conflict_found" || code === "conflict_found_unseen";
  const own = [...(isThing ? [thing] : []), ...(isOfConflict ? [candidateIn(thing)] : [])];
  return [
    ...new Set([
      ...own,
      ...(sides?.ids ?? []),
      ...(sides?.documents ?? []),
      ...[sourceOf(one)].filter((id) => id !== null),
      ...legs.flatMap(({ target }) => idsOf(target)),
    ]),
  ];
};
/** Whether the record holds a thing that can be purged or expunged by itself: a bundle, or a member's account. */
const stillHeld = (state: State, id: string): boolean =>
  bundleHeld(state.given.record, id as Id<string>) ||
  materialHeld(state.given.contents, id as Id<string>)?.is === "observation";
/** The acts whose notes may repeat a document or an account that was expunged. */
export const notesOn = (state: State, id: string): readonly string[] =>
  state
    .rows(sql`SELECT t.act FROM ${CLOSED_THING} t JOIN ${NOTE} n ON n.act = t.act WHERE t.id = ${id} AND t.stood = 2`)
    .map(({ act }) => String(act));
/** The acts whose notes are withheld from everybody since something that one of their causes was reached through was
 *  purged; none for a thing still held, and none for one that was never held by itself. */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export const notesOnPurged = (state: State, id: string): readonly string[] =>
  stillHeld(state, id)
    ? []
    : state
        .rows(
          sql`SELECT t.act FROM ${CLOSED_THING} t JOIN ${NOTE} n ON n.act = t.act WHERE t.id = ${id} AND t.stood > 0`,
        )
        .map(({ act }) => String(act));
/** Whether an act's note is still held, and on which question. */
export function noteHeld(state: State, act: string): string | null {
  const [row] = state.rows(sql`SELECT question FROM ${NOTE} WHERE act = ${act}`);
  return row === undefined ? null : String(row.question);
}
/** Keeps that a member looked again, and what they noted, in the transaction of the act. */
export function keepAct(
  tx: Transaction,
  made: { readonly act: string; readonly question: string; readonly by: Actor; readonly at: Instant },
  note: { readonly words: string; readonly drafted: unknown },
): void {
  const { act, question, by, at } = made;
  const drafted = note.drafted === null ? null : written(note.drafted);
  runIn(
    tx,
    sql`INSERT INTO ${REEVALUATION} (act, question, by_actor, at, drafted) VALUES (${act}, ${question}, ${by}, ${at}, ${drafted})`,
  );
  runIn(tx, sql`INSERT INTO ${NOTE} (act, question, words) VALUES (${act}, ${question}, ${note.words})`);
}
/** Keeps that an act closed these causes and answered these events, in the transaction of the act. What another member
 *  wrote is never kept with a cause: it is read where it stands. */
// canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
export function keepClosed(
  state: State,
  tx: Transaction,
  act: string,
  question: string,
  causes: readonly HeldCause[],
  events: readonly { readonly key: EventKey; readonly by: C.CauseId }[],
  between: ReadonlyMap<C.CauseId, Between>,
): void {
  for (const one of causes) {
    const held = { ...one, says: one.code === "found_wrong" ? { ...one.says, reason: null } : one.says };
    runIn(
      tx,
      sql`INSERT INTO ${CLOSED} (question, cause, act, code, thing, since, held) VALUES (${question}, ${one.cause}, ${act}, ${one.code}, ${one.thing}, ${one.since}, ${written(held)})`,
    );
    const sides = between.get(one.cause);
    const documents = new Set<string | null>([
      ...(sides?.documents ?? []),
      ...one.legs.flatMap(({ target }) => (target.kind === "content" ? [target.document] : [])),
      sourceOf(one),
    ]);
    for (const id of idsIn(one, sides)) {
      const stood = !stillHeld(state, id) ? 0 : documents.has(id) ? 2 : 1;
      runIn(
        tx,
        sql`INSERT INTO ${CLOSED_THING} (id, act, question, stood) VALUES (${id}, ${act}, ${question}, ${stood}) ON CONFLICT (id, act) DO UPDATE SET stood = max(stood, excluded.stood)`,
      );
    }
  }
  for (const { key, by } of events)
    runIn(
      tx,
      sql`INSERT INTO ${ANSWERED} (question, event, act, cause) VALUES (${question}, ${key}, ${act}, ${by}) ON CONFLICT DO NOTHING`,
    );
}

type Row = { readonly cause: C.CauseId; readonly code: C.CauseCode; readonly thing: string; readonly at: Instant };
export type AllClosings = Closings & {
  /** How often a cause of a code on a thing was closed. */
  readonly timesOf: (code: C.CauseCode, thing: string) => number;
  /** When a member last recorded a re-evaluation of the question. */
  readonly lastAct: Instant | null;
};
/** What was closed on a question, as the causes that stand are told from it. */
export function closingsOf(state: State, question: string): AllClosings {
  const rows = state.rows(
    sql`SELECT c.cause, c.code, c.thing, r.at FROM ${CLOSED} c JOIN ${REEVALUATION} r ON r.act = c.act WHERE c.question = ${question}`,
  ) as unknown as readonly Row[];
  const ids = new Set(rows.map(({ cause }) => cause));
  const answered = state.rows(sql`SELECT event, cause FROM ${ANSWERED} WHERE question = ${question}`);
  const timesOf = (code: C.CauseCode, thing: string) =>
    rows.filter((one) => one.code === code && one.thing === thing).length;
  return {
    has: (cause) => ids.has(cause),
    answered: new Set(answered.map(({ event }) => String(event))),
    answering: new Set(answered.map(({ cause }) => cause as C.CauseId)),
    flaggedBefore: (thing) => timesOf("record_flagged", thing),
    timesOf,
    lastAct: latestOf(rows.map(({ at }) => at)),
  };
}

const sees = (state: State, ctx: CallContext, id: string): boolean =>
  heldAndVisible(state.given.record, ctx, id as Id<string>).ok;
/** Whether the call may see that a question rests or rested on a thing, by a leg withdrawn since too: as
 *  `slice/question-reading` tells of its legs, of a thing held no more as well. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
async function seesResting(state: State, ctx: CallContext, question: string, on: string): Promise<boolean> {
  let after: string | null = null;
  do {
    const page: Awaited<ReturnType<typeof ask>> = await ask(after);
    if (page.items.some((one) => one.question === question)) return true;
    after = page.next;
  } while (after !== null);
  return false;
  async function ask(from: string | null) {
    const page = await call(state.given.ops, ctx, restingOn, { on, after: from, limit: CLOSED_SHOWN });
    if (!page.ok) throw new TypeError(`reevaluation: what rests on something was refused (${page.code})`);
    return page.value;
  }
}
/** Whether the call may see a thing that a closed cause was reached through, where no account of the question that is
 *  read now holds a leg on it. */
const seesStill = async (state: State, ctx: CallContext, question: string, id: string): Promise<boolean> =>
  sees(state, ctx, id) || (await seesResting(state, ctx, question, id));
/** The one id that a leg's target is asked for by. */
const nameOf = (target: LegTarget): string => idsOf(target)[0] as string;

type Event = Parameters<typeof isFlagEventTold>[2];
/** Whether a call may be told of the event that a closed cause tells of: whoever closed it was. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
const isEventTold = ({ given }: State, ctx: CallContext, by: unknown, event: Omit<Event, "at">, at: Instant | null) =>
  by === ctx.caller || (at !== null && isFlagEventTold(given.reading, ctx, { ...event, at }));

/** A closed cause as the call may be told of it now, or `null`: by the same rules as if it stood. */
// canon:m3nb22 — A count is a disclosure
async function toldNow(
  state: State,
  ctx: CallContext,
  question: string,
  one: HeldCause,
  now: ReadonlyMap<string, boolean>,
  by: unknown,
): Promise<C.Cause | null> {
  const legs: LegHeld[] = [];
  for (const leg of one.legs) {
    const { target } = leg;
    legs.push({
      ...leg,
      seen: now.get(written(target)) ?? (await seesStill(state, ctx, question, nameOf(target))),
    });
  }
  const again = { ...one, legs, told: true };
  if (!isTold(again)) return null;
  const { says } = one;
  const cause = eventTold(one.code);
  if (cause !== null) {
    if (!isEventTold(state, ctx, by, { cause, source: one.thing as Id<string> }, one.since)) return null;
    return legs.some(({ seen, target }) => seen && idsOf(target).includes(one.thing)) ||
      (await seesStill(state, ctx, question, one.thing))
      ? shown(again)
      : null;
  }
  switch (one.code) {
    case "record_flagged":
      if (!isEventTold(state, ctx, by, says.event as Omit<Event, "at">, one.since)) return null;
      return (await seesStill(state, ctx, question, sourceOf(one) as string)) ? shown(again) : null;
    case "found_wrong": {
      const words = await wordsOfWrong(state, ctx, says.candidate as CandidateId, one.since);
      return words === null ? null : shown({ ...again, says: { ...says, reason: words.reason } });
    }
    case "found_wrong_unseen":
    case "conflict_found_unseen":
      return isOwnSession(ctx) && takesPart(state, ctx, String(says.project)) ? shown(again) : null;
    case "conflict_found":
      return (await seesBoth(state, ctx, String(says.candidate))) ? shown(again) : null;
    // That it was so, and from that day, may be by papers of others: it is told to whoever closed it, and to whoever sees
    // now what it was marked by on that day, though the mark was lifted since.
    // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
    case "calculation_stale":
      return by === ctx.caller ||
        markedStale(state.given.analysis, ctx, one.thing as Id<"CALC">).some((at) => at === one.since)
        ? shown(again)
        : null;
    // So it is of a duty: to whoever is told of that change of it.
    case "gone":
    case "occurrence_moved": {
      const [duty] = one.legs.flatMap(({ target }) => dutyOf(target) ?? []);
      const isTheirs = duty === undefined || by === ctx.caller || (await isToldOfChange(state, ctx, duty, one.since));
      return isTheirs ? shown(again) : null;
    }
    // That a connection was undone to all is told to all; that it was to some alone, by a paper that the others may not
    // see, to whoever closed it and to whom it is so now.
    case "underived": {
      const isTheirs =
        by === ctx.caller ||
        legs.some(({ target }) =>
          underivedMoves(state.given.reading, ctx, question as Id<string>, target).some(
            (move) => causeId(question, one.code, one.thing, move) === one.cause,
          ),
        );
      return isTheirs ? shown(again) : null;
    }
    case "contested": {
      const filing = await call(state.given.ops, ctx, readFiling, { filing: String(says.filing) });
      return filing.ok ? shown(again) : null;
    }
    case "flagged": {
      for (const { target, seen } of legs) {
        if (!seen || target.kind !== "imported_finding") continue;
        const flags = await openFlags(state, ctx, target, { cleared: true });
        if (flags?.some(({ flag }) => flag === one.thing)) return shown(again);
      }
      return null;
    }
    default:
      return shown(again);
  }
}
const FOUND_WRONG: readonly CandidateAct["did"][] = ["one_said_wrong", "resolved_by_question"];
/** Why a side was found wrong, read where it is kept; `null` where the call may not see the conflict. */
async function wordsOfWrong(state: State, ctx: CallContext, candidate: CandidateId, at: Instant | null) {
  const from = async (after: string | null): Promise<{ readonly reason: string | null } | null> => {
    const page = await call(state.given.ops, ctx, candidateHistory, { candidate, after, limit: CLOSED_SHOWN });
    if (!page.ok) return null;
    const { items, next } = page.value;
    const act = items.find(({ did, at: when }) => FOUND_WRONG.includes(did) && when === at);
    if (act !== undefined) return { reason: act.words };
    return next === null ? { reason: null } : from(next);
  };
  return from(null);
}

export type ActHeld = {
  readonly act: string;
  readonly by: Actor;
  readonly at: Instant;
  readonly note: Written;
  readonly causes: readonly C.Cause[];
};
/** One act as the call reads it: with every cause it closed, or `null` where the call may not be told of one of them, since
 *  the note may speak of them all. Words that may repeat a document which is gone since are answered to nobody. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export async function actRead(
  state: State,
  ctx: CallContext,
  act: string,
  now: ReadonlyMap<string, boolean>,
): Promise<ActHeld | null> {
  const [row] = state.rows(
    sql`SELECT r.question, r.by_actor, r.at, r.drafted, n.words FROM ${REEVALUATION} r LEFT JOIN ${NOTE} n ON n.act = r.act WHERE r.act = ${act}`,
  );
  if (row === undefined) return null;
  const causes: C.Cause[] = [];
  for (const { held } of state.rows(sql`SELECT held FROM ${CLOSED} WHERE act = ${act} ORDER BY cause`)) {
    const told = await toldNow(state, ctx, String(row.question), readBack<HeldCause>(held), now, row.by_actor);
    if (told === null) return null;
    causes.push(told);
  }
  const stood = state.rows(sql`SELECT id FROM ${CLOSED_THING} WHERE act = ${act} AND stood = 2`);
  const gone = stood.some(({ id }) => !stillHeld(state, String(id)));
  const words = row.words === null || gone ? null : String(row.words);
  const drafted = row.drafted === null ? null : readBack<Written["drafted"]>(row.drafted);
  return {
    act,
    by: row.by_actor as Actor,
    at: row.at as Instant,
    note: { act: act as Written["act"], words, drafted },
    causes,
  };
}
/** The acts recorded on a question, newest first, those before one of them where one is given. */
export const actsOn = (state: State, question: string, before: string | null = null): readonly string[] => {
  const from = before === null ? [] : state.rows(sql`SELECT n FROM ${REEVALUATION} WHERE act = ${before}`);
  const n = before === null ? Number.MAX_SAFE_INTEGER : Number(from[0]?.n ?? 0);
  return state
    .rows(sql`SELECT act FROM ${REEVALUATION} WHERE question = ${question} AND n < ${n} ORDER BY n DESC`)
    .map(({ act }) => String(act));
};
/** The question an act was recorded on. */
export function questionOfAct(state: State, act: string): string | null {
  const [row] = state.rows(sql`SELECT question FROM ${REEVALUATION} WHERE act = ${act}`);
  return row === undefined ? null : String(row.question);
}
/** Whether the call sees what each leg of a question names, by the target, for `actRead`. */
export const seenNow = (legs: readonly LegHeld[]): ReadonlyMap<string, boolean> =>
  new Map(legs.map(({ target, seen }) => [written(target), seen]));

/** The causes closed on a question that the call may be told of, newest first, at most 200. */
export async function closedShown(
  state: State,
  ctx: CallContext,
  question: string,
  legs: readonly LegHeld[],
): Promise<readonly C.CauseClosed[]> {
  const now = seenNow(legs);
  const all: C.CauseClosed[] = [];
  for (const act of actsOn(state, question)) {
    const read = await actRead(state, ctx, act, now);
    if (read === null) continue;
    all.push(...read.causes.map((cause) => ({ cause, by: read.by, at: read.at, note: read.note })));
    if (all.length >= CLOSED_SHOWN) break;
  }
  return all.slice(0, CLOSED_SHOWN);
}
