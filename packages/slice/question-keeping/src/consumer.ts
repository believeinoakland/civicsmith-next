// `inquiry-cascades`: what happened elsewhere to the things questions rest on, brought to the questions. It reads each
// feed by a position of its own and does a piece in the commit that marks it done, so it may be stopped at any instant.
import { type Id, type Instant, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type CascadePosition,
  type CascadeSetOff,
  cascadesSetOff,
  purgedBundle,
  replayCascade,
} from "@civicsmith/kernel-record";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Row, sql, type Transaction, transact } from "@civicsmith/kernel-store";
import { CASE_KIND, type Move, movesAfter, publishedEdition } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { INQUIRY_ID, ITSELF, PRODUCED_BY } from "./declare.ts";
import { tell } from "./effects.ts";
import { eventsOn, setOffMove } from "./flag.ts";
import { keep, runIn, type State } from "./state.ts";
import { ACT, CHANGE, LEG, LEG_NAMES } from "./tables.ts";
import { namedBy } from "./targets.ts";
import { accept, must } from "./values.ts";

/** How many cascades, moves and rows one firing takes. */
const CASCADES = 50;
const MOVES = 50;
const ROWS = 1000;
const DAY = 86_400_000;

const inOwn = (state: State, work: (tx: Transaction) => void): void => {
  must(
    transact(state.given.store, { producedBy: PRODUCED_BY, actor: ITSELF }, (tx) => {
      work(tx);
      return accept(true);
    }),
    "a piece of the consumer's work",
  );
};
const tellFlagged = (
  state: State,
  tx: Transaction,
  bundles: readonly Id<string>[],
  setOff: string | null = null,
): void => {
  for (const bundle of bundles) {
    const question = parseId(INQUIRY_ID, bundle);
    if (question.ok) tell(tx, question.value, "flagged", null, state.instant(), setOff);
  }
};

// ---- cascades ----

type Feed = "corpus" | "meaning";
const placeOf = (feed: Feed) => `cascades of ${feed}`;
const cascadesOf = (state: State, ctx: CallContext, feed: Feed): readonly CascadeSetOff[] => {
  const kept = state.kept(placeOf(feed));
  const after = kept === null ? null : (Number(kept) as CascadePosition);
  return must(cascadesSetOff(state.given.record, ctx, feed, after, CASCADES), "the feed of cascades").cascades;
};
/** Whether this package set a cascade off itself, and told then of what it flagged. */
const isOwn = ({ event: { cause, source } }: CascadeSetOff): boolean =>
  (cause === "source_status" && parseId(INQUIRY_ID, source).ok) || parseId(CASE_KIND, source).ok;

/** Flags what a cascade of the corpus reaches here. The record passes over what it flagged for that one before. */
// canon:cqpe2q — A cascade flags every direct dependent
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
function replay(state: State, tx: Transaction, ctx: CallContext, one: CascadeSetOff): void {
  const replayed = replayCascade(state.given.record, tx, ctx, one);
  // A purge of the whole corpus takes its feed too, and then nothing is left to replay.
  if (!replayed.ok && replayed.code === "cascade_unknown") return;
  tellFlagged(state, tx, must(replayed, "a cascade replayed").flagged);
}
/** Tells of the questions that another package's cascade flagged in this scope, which it does without saying so to
 *  anybody but the record. One whose flag was settled since is told of no more, nor one that was told of for it before,
 *  as the feed says in a copy put back too. */
function tellOf(state: State, tx: Transaction, ctx: CallContext, one: CascadeSetOff): void {
  if (isOwn(one)) return;
  const { cause, source } = one.event;
  const setOff = JSON.stringify([one.at, cause, source]);
  const naming = state
    .rows(sql`SELECT DISTINCT question FROM ${LEG_NAMES} WHERE name = ${source}`)
    .map(({ question }) => String(question) as C.QuestionId);
  tellFlagged(
    state,
    tx,
    naming.filter(
      (question) =>
        state.rows(sql`SELECT 1 FROM ${CHANGE} WHERE question = ${question} AND set_off = ${setOff}`).length === 0 &&
        eventsOn(state, ctx, question).some(
          (event) => event.cause === cause && event.source === source && event.at === one.at,
        ),
    ),
    setOff,
  );
}
const FEEDS = { corpus: replay, meaning: tellOf } as const;
/** Its own cascades alone are no work: they are passed over with the next of another's, or once there are many. */
const cascadesOwed = (state: State, ctx: CallContext, feed: Feed): boolean => {
  const waiting = cascadesOf(state, ctx, feed);
  return waiting.length === CASCADES || waiting.some((one) => feed === "corpus" || !isOwn(one));
};
function cascades(state: State, ctx: CallContext, feed: Feed): boolean {
  const waiting = cascadesOf(state, ctx, feed);
  for (const one of waiting)
    inOwn(state, (tx) => {
      FEEDS[feed](state, tx, ctx, one);
      keep(tx, placeOf(feed), String(one.position));
    });
  return waiting.length > 0;
}

// ---- published editions ----

const MOVED = "published moves";
/** The file of a case file that is the edition's whole text, by the name the open format of a case file gives it. */
const SIGNED_TEXT = "case.md";
type Position = Parameters<typeof movesAfter>[1];
const movesOwed = (state: State, limit: number): readonly Move[] =>
  movesAfter(state.given.publication, state.kept(MOVED) as Position, limit).items;

/** Which edition a move left standing no longer as it was, and how; `null` for a move that leaves every edition so. A
 *  document deleted from an edition, or withheld from it, is one: the edition stands. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
function editionMoved(state: State, move: Move): Omit<Parameters<typeof setOffMove>[3], "moved"> | null {
  const { publication } = state.given;
  if (move.happened === "published")
    return move.supersedes === null
      ? null
      : { at: { case: move.case, edition: move.supersedes }, became: "superseded" };
  if (move.happened === "withdrawn" || move.happened === "deleted")
    return { at: { case: move.case, edition: move.edition }, became: move.happened };
  if (move.happened !== "ordered" || move.effect === "unseal") return null;
  const at = { case: move.case, edition: move.edition };
  const shown = publishedEdition(publication, at);
  if (!shown.ok || shown.value.document.shown !== "withheld") return null;
  // It is withheld whole, and this order did it by naming the edition or the file of its text.
  const { withheld } = shown.value.standing;
  const whole = withheld.some(
    ({ by, at: field, part }) =>
      field === null &&
      by.case === move.by.case &&
      by.entry === move.by.entry &&
      (part.part === "edition" || (part.part === "file" && part.path === SIGNED_TEXT)),
  );
  return whole ? { at, became: "withheld" } : null;
}
function moves(state: State, ctx: CallContext): boolean {
  let done = 0;
  for (; done < MOVES; done += 1) {
    const { items, next } = movesAfter(state.given.publication, state.kept(MOVED) as Position, 1);
    const [move] = items;
    if (move === undefined || next === null) break;
    inOwn(state, (tx) => {
      const moved = editionMoved(state, move);
      if (moved !== null) tellFlagged(state, tx, setOffMove(state, tx, ctx, { ...moved, moved: move.at }));
      keep(tx, MOVED, next);
    });
  }
  return done > 0;
}

// ---- what a purge cleared ----

const PASS = "purges marked";
/** The day's turn over everything that names something: when it began, and how far it has come, `null` once it is done. */
type Pass = { readonly began: number; readonly at: { readonly in: "legs" | "acts"; readonly after: number } | null };
const passOf = (state: State): Pass | null => {
  const kept = state.kept(PASS);
  return kept === null ? null : (JSON.parse(kept) as Pass);
};
/** From when the next part of a turn is owed, or `null` while nothing is named. */
function passOwed(state: State, now: number): number | null {
  const pass = passOf(state);
  if (pass !== null && pass.at !== null) return now;
  const names = state.rows(
    sql`SELECT 1 WHERE EXISTS (SELECT 1 FROM ${LEG}) OR EXISTS (SELECT 1 FROM ${ACT} WHERE stood IS NOT NULL)`,
  );
  if (names.length === 0) return null;
  return pass === null ? now : pass.began + DAY;
}
/** Writes, on the next rows, that a purge cleared what they name: the word leaves with a copy, and the record's own answer
 *  doesn't. */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
function markPurged(state: State, now: number): boolean {
  const owed = passOwed(state, now);
  if (owed === null || owed > now) return false;
  const pass = passOf(state);
  const { began, at } = pass?.at ? { began: pass.began, at: pass.at } : { began: now, at: { in: "legs", after: 0 } };
  const cleared = new Map<string, boolean>();
  const isPurged = (row: Row): boolean =>
    namedBy(JSON.parse(String(row.target)) as C.HeldLeg["target"]).some((id) => {
      const known = cleared.get(id) ?? purgedBundle(state.given.record, id);
      cleared.set(id, known);
      return known;
    });
  inOwn(state, (tx) => {
    const rows =
      at.in === "legs"
        ? state.rows(
            sql`SELECT n, target, limited FROM ${LEG} WHERE n > ${at.after} AND stood = 1 ORDER BY n LIMIT ${ROWS}`,
          )
        : state.rows(
            sql`SELECT place AS n, target, json_extract(stood, '$.limited') AS limited FROM ${ACT} WHERE place > ${at.after} AND stood IS NOT NULL ORDER BY place LIMIT ${ROWS}`,
          );
    // A leg's row holds the word in JSON, and a line of the history gives it out of its JSON.
    const purged = JSON.stringify("purged");
    for (const row of rows) {
      const { n = null } = row;
      if (row.limited === purged || row.limited === "purged" || !isPurged(row)) continue;
      runIn(
        tx,
        at.in === "legs"
          ? sql`UPDATE ${LEG} SET limited = ${purged} WHERE n = ${n}`
          : sql`UPDATE ${ACT} SET stood = json_set(stood, '$.limited', 'purged') WHERE place = ${n}`,
      );
    }
    const last = rows.at(-1);
    const on =
      rows.length === ROWS && last !== undefined
        ? { in: at.in, after: Number(last.n) }
        : at.in === "legs"
          ? { in: "acts", after: 0 }
          : null;
    keep(tx, PASS, JSON.stringify({ began, at: on }));
  });
  return true;
}

// ---- the consumer ----

// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
function owedFrom(state: State, now: Instant): number | null {
  const ctx = state.given.whole();
  const at = Date.parse(now);
  const waits = cascadesOwed(state, ctx, "corpus") || cascadesOwed(state, ctx, "meaning") || movesOwed(state, 1).length;
  return waits ? at : passOwed(state, at);
}
const instantOf = (at: number | null): Instant | null => (at === null ? null : (new Date(at).toISOString() as Instant));

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:rmtktn — The consequences of a change are written before the record of the change
export const cascadesConsumer = (state: State): ConsumerSpec => ({
  name: "inquiry-cascades",
  // After the packages whose cascades it replays, and before those that read what is told of questions.
  phase: must(parsePhase(5), "the phase"),
  wake: (now) => instantOf(owedFrom(state, now)),
  due: (now) => instantOf(owedFrom(state, now)),
  holdsItself: false,
  async run(ctx, began) {
    const did = [
      cascades(state, ctx, "corpus"),
      cascades(state, ctx, "meaning"),
      moves(state, ctx),
      markPurged(state, Date.parse(began)),
    ];
    return { endedRows: did.includes(true) };
  },
});
