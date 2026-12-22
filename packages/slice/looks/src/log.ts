// Recording a look: the one place a row of the log is written, in the caller's own transaction or, for work in another
// scope, in one of its own and once only; and the looks a new one answers, or is answered by.
import { SEARCH_LEVELS, type SearchLevel } from "@civicsmith/kernel-dimension";
import {
  canonicalJson,
  type Id,
  type Instant,
  type JsonValue,
  type Outcome,
  parseInstant,
  sha256,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  joinTransaction,
  type PackageDeclaration,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type {
  AnsweredLook,
  AnsweredPosition,
  LookAuthority,
  LookBound,
  LookCounted,
  LookedBy,
  LookGiven,
  LookId,
  LookLogged,
  LookRefused,
  LookState,
  Looks,
  MessageMalformed,
  MessageReused,
  RunSummed,
} from "../contract.ts";
import { boundOf, type Checked, checkLook, type Looker, withoutWords } from "./check.ts";
import { LOOKS_PAGE_MAX } from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { namedBy, summed } from "./rows.ts";
import { json, keyOf, msOf, pageLimit, said } from "./shapes.ts";
import { homePurged, Viewer } from "./sight.ts";
import { add, LooksState, runIn } from "./state.ts";
import { ANSWERED, FEED_PLACE, LEAD_LOOK, LOOK, LOOK_WORDS, MESSAGE, RUN_END, SEEN } from "./tables.ts";

/** A look as its row is written, whether made on a lead or not: a checked look, or one on a lead, whose subject is the
 *  lead. */
type Written = Omit<Checked, "subject"> & {
  readonly subject: Checked["subject"] | { readonly kind: "lead"; readonly lead: Id<"LEAD"> };
};

/** The document each capture a look names has as its home now, where the call recording the look may see it. */
function homesOf(viewer: Viewer, look: Written): Readonly<Record<string, string | null>> {
  const captures = [look.subject, look.result].flatMap((one) => (one?.kind === "capture" ? [one.capture] : []));
  return Object.fromEntries(captures.map((capture) => [capture, viewer.homeNow(capture)]));
}

/** Writes the row of a look, on a lead or not, and returns its id. A described subject's words are not in it. */
// canon:cxrek2 — One log, one shape for every level, and one place where a row is appended
export function writeRow(
  viewer: Viewer,
  tx: Transaction,
  table: TableDeclaration,
  looker: Looker,
  look: Written,
  subjectKey: string | null,
): { readonly id: LookId; readonly recordedAt: Instant } {
  const { state } = viewer;
  const id = state.drawLookId() as LookId;
  const recordedAt = state.now();
  const text = (value: object | null) => (value === null ? null : canonicalJson(value as unknown as JsonValue));
  add(tx, table, {
    id,
    at: look.at,
    ms: look.ms,
    made_by: looker.by,
    class: looker.class,
    level: look.level,
    authority: text(look.authority),
    authority_key: keyOf(look.authority),
    subject: text(look.subject.kind === "described" ? { kind: "described" } : look.subject),
    subject_key: subjectKey ?? id,
    state: look.state,
    governed: look.governed ? 1 : 0,
    condition: look.condition,
    bound: text(look.bound),
    ends_run: 0,
    result: text(look.result),
    change: look.change,
    detail: text(look.detail),
    homes: canonicalJson(homesOf(viewer, look)),
    recorded_at: recordedAt,
  });
  return { id, recordedAt };
}

/** The next place in the order looks and revisits are recorded in. */
const nextPlace = (tx: Transaction): number =>
  Number(runIn(tx, sql`SELECT coalesce(max(place), 0) + 1 AS place FROM ${SEEN}`)[0]?.place);

/** The words a described subject was looked for in, and the key any other subject shares with its equals. */
const matched = (subject: Checked["subject"]) =>
  subject.kind === "described" ? { key: null, words: subject.words } : { key: keyOf(subject), words: null };

/** The row of the last look made at the subject and level under the same authority, up to the instant given: a
 *  revisited row stands at its latest revisit where that was made by then. */
function lastUnder(tx: Transaction, look: Checked): Row | null {
  const { key, words } = matched(look.subject);
  const [row] = runIn(
    tx,
    sql`SELECT l.*, s.revisits, s.last_seen, s.latest_ms FROM ${LOOK} AS l JOIN ${SEEN} AS s ON s.look = l.id WHERE (l.subject_key = ${key} OR l.id IN (SELECT look FROM ${LOOK_WORDS} WHERE words = ${words})) AND l.level = ${look.level} AND l.authority_key = ${keyOf(look.authority)} AND l.ms <= ${look.ms} ORDER BY iif(s.latest_ms <= ${look.ms}, s.latest_ms, l.ms) DESC, s.place DESC LIMIT 1`,
  );
  return row ?? null;
}

/** Whether a row names anything purged since. A capture whose home is not known, and which has none now, may have been. */
function namesPurged(viewer: Viewer, row: Row): boolean {
  const { ids, captures } = namedBy(row);
  return (
    ids.some((id) => homePurged(viewer.state, id)) ||
    captures.some(({ capture, home }) =>
      home === null ? viewer.homeNow(capture) === null : homePurged(viewer.state, home),
    )
  );
}

type Recorded = { readonly answer: LookLogged | LookCounted; readonly row: LookId };

/** Records a checked look: a routine revisit moves the count of the row it repeats and writes none; every other look
 *  writes its row. Either then answers what it answers. */
// canon:5j76j9 — First looks and transitions are logged; a routine revisit that finds nothing changed writes no row
function record(viewer: Viewer, tx: Transaction, looker: Looker, look: Checked): Recorded {
  const last = look.state === "present" && look.change === "unchanged" ? lastUnder(tx, look) : null;
  if (last !== null && last.state === "present" && !namesPurged(viewer, last)) {
    const row = String(last.id) as LookId;
    const later = last.last_seen === null || look.ms >= Number(last.latest_ms);
    const lastSeen = later ? look.at : (String(last.last_seen) as Instant);
    runIn(
      tx,
      later
        ? sql`UPDATE ${SEEN} SET revisits = revisits + 1, last_seen = ${look.at}, latest_ms = ${look.ms}, place = ${nextPlace(tx)} WHERE look = ${row}`
        : sql`UPDATE ${SEEN} SET revisits = revisits + 1 WHERE look = ${row}`,
    );
    answerEarlier(tx, look, { id: row, at: look.at, ms: look.ms });
    return { answer: { logged: "counted", lastSeen }, row };
  }
  const { key, words } = matched(look.subject);
  const { id } = writeRow(viewer, tx, LOOK, looker, look, key);
  if (words !== null) add(tx, LOOK_WORDS, { look: id, words });
  runIn(
    tx,
    sql`INSERT INTO ${SEEN} (look, level, revisits, last_seen, latest_ms, place) VALUES (${id}, ${look.level}, 0, NULL, ${look.ms}, ${nextPlace(tx)})`,
  );
  if (look.state === "present") answerEarlier(tx, look, { id, at: look.at, ms: look.ms });
  else if (look.state !== "partial") answerFromHeld(tx, look, { id, ms: look.ms });
  return { answer: { logged: "row", look: id, state: look.state }, row: id };
}

// ---- something looked for and found later ----

type Made = { readonly id: LookId; readonly at: Instant; readonly ms: number };

/** The other level a find of the same subject counts at: an address looked for on the internet is found among the
 *  documents. */
const alsoAt = (look: Checked, from: SearchLevel, to: SearchLevel): SearchLevel =>
  look.subject.kind === "address" && look.level === from ? to : look.level;

function answer(tx: Transaction, earlier: string, found: string, foundAt: string): void {
  const [last] = runIn(tx, sql`SELECT position FROM ${FEED_PLACE} WHERE feed = 'answered'`);
  const position = Number(last?.position ?? 0) + 1;
  add(tx, ANSWERED, { earlier, found, found_at: foundAt, position });
  runIn(tx, sql`INSERT OR REPLACE INTO ${FEED_PLACE} (feed, position) VALUES ('answered', ${position})`);
}

/** Answers, with a look that found its subject present, every look made before it at that subject that found nothing
 *  or could not tell and that none has answered, the earliest made first. */
// canon:txwjk4 — Data a step looked for and found later is brought to the step and its questions, and the earlier look stays
function answerEarlier(tx: Transaction, look: Checked, found: Made): void {
  const { key, words } = matched(look.subject);
  const waiting = runIn(
    tx,
    sql`SELECT l.id FROM ${LOOK} AS l WHERE (l.subject_key = ${key} OR l.id IN (SELECT look FROM ${LOOK_WORDS} WHERE words = ${words})) AND l.level IN (${look.level}, ${alsoAt(look, "documents", "internet")}) AND l.state IN ('looked_absent', 'looked_indeterminate') AND l.ms < ${found.ms} AND NOT EXISTS (SELECT 1 FROM ${ANSWERED} AS a WHERE a.earlier = l.id) ORDER BY l.ms, l.write_order`,
  );
  for (const row of waiting) answer(tx, String(row.id), found.id, found.at);
}

/** Answers a look that found nothing or could not tell with the earliest find made after it that is recorded already,
 *  as when the look is handed over late. */
// canon:txwjk4 — Data a step looked for and found later is brought to the step and its questions, and the earlier look stays
function answerFromHeld(tx: Transaction, look: Checked, earlier: Omit<Made, "at">): void {
  const { key, words } = matched(look.subject);
  const [found] = runIn(
    tx,
    sql`SELECT l.id, iif(l.ms > ${earlier.ms}, l.at, s.last_seen) AS found_at FROM ${LOOK} AS l JOIN ${SEEN} AS s ON s.look = l.id WHERE (l.subject_key = ${key} OR l.id IN (SELECT look FROM ${LOOK_WORDS} WHERE words = ${words})) AND l.level IN (${look.level}, ${alsoAt(look, "internet", "documents")}) AND l.state = 'present' AND s.latest_ms > ${earlier.ms} ORDER BY iif(l.ms > ${earlier.ms}, l.ms, s.latest_ms), l.write_order LIMIT 1`,
  );
  if (found !== undefined) answer(tx, earlier.id, String(found.id), String(found.found_at));
}

/** The same two answers among the looks on one lead. */
export function answerOnLead(tx: Transaction, leadKey: string, state: LookState, made: Made): void {
  if (state === "present") {
    const waiting = runIn(
      tx,
      sql`SELECT l.id FROM ${LEAD_LOOK} AS l WHERE l.subject_key = ${leadKey} AND l.state IN ('looked_absent', 'looked_indeterminate') AND l.ms < ${made.ms} AND NOT EXISTS (SELECT 1 FROM ${ANSWERED} AS a WHERE a.earlier = l.id) ORDER BY l.ms, l.write_order`,
    );
    for (const row of waiting) answer(tx, String(row.id), made.id, made.at);
  } else if (state !== "partial") {
    const [found] = runIn(
      tx,
      sql`SELECT l.id, l.at FROM ${LEAD_LOOK} AS l WHERE l.subject_key = ${leadKey} AND l.state = 'present' AND l.ms > ${made.ms} ORDER BY l.ms, l.write_order LIMIT 1`,
    );
    if (found !== undefined) answer(tx, made.id, String(found.id), String(found.at));
  }
}

export function answeredAfter(
  looks: Looks,
  after: AnsweredPosition | null,
  limit: number,
): { readonly answered: readonly AnsweredLook[]; readonly next: AnsweredPosition | null } {
  const state = LooksState.of(looks);
  const rows = state.rows(
    sql`SELECT a.*, coalesce(l.authority, d.authority) AS authority FROM ${ANSWERED} AS a LEFT JOIN ${LOOK} AS l ON l.id = a.earlier LEFT JOIN ${LEAD_LOOK} AS d ON d.id = a.earlier WHERE a.position > ${after ?? 0} ORDER BY a.position LIMIT ${pageLimit(limit, LOOKS_PAGE_MAX)}`,
  );
  const answered = rows.map((row) => ({
    position: Number(row.position) as AnsweredPosition,
    earlier: String(row.earlier) as LookId,
    authority: json<LookAuthority>(row.authority),
    found: String(row.found) as LookId,
    foundAt: String(row.found_at) as Instant,
  }));
  return { answered, next: answered.at(-1)?.position ?? after };
}

// ---- the two ways in ----

// canon:2frjyx — The log keeps one append site, beside the captures; a look made in another scope joins it a moment later
// canon:p832q6 — No transaction spans two scopes
export function appendLook(
  looks: Looks,
  tx: Transaction,
  ctx: CallContext,
  look: LookGiven,
): Outcome<LookLogged | LookCounted, LookRefused> {
  const state = LooksState.of(looks);
  const joined = joinTransaction(tx, state.store);
  const looker = { by: ctx.caller, class: ctx.class, run: ctx.run?.id ?? null };
  const checked = checkLook(look, looker, state.nowMs());
  return checked.ok ? accept(record(new Viewer(state, ctx), joined, looker, checked.value).answer) : checked;
}

/** The longest message id, in characters. */
const MESSAGE_MAX = 200;

/** Whether the words of a look handed over again are those held of the row it was recorded as; `true` where none are
 *  held, as once they are expunged. */
function wordsAgree(state: LooksState, row: string, look: Checked): boolean {
  if (look.subject.kind !== "described") return true;
  const [held] = state.rows(sql`SELECT words FROM ${LOOK_WORDS} WHERE look = ${row}`);
  return held === undefined || held.words === look.subject.words;
}

// canon:2frjyx — The log keeps one append site, beside the captures; a look made in another scope joins it a moment later
export function carryLook(
  looks: Looks,
  ctx: CallContext,
  from: PackageDeclaration,
  message: string,
  by: LookedBy,
  look: LookGiven,
): Outcome<LookLogged | LookCounted, LookRefused | MessageReused | MessageMalformed> {
  const state = LooksState.of(looks);
  if (!said(message) || message.length > MESSAGE_MAX) return refuse("message_malformed");
  const looker = { by: by.by, class: by.class, run: by.class === "assistant" ? by.run : null };
  const checked = checkLook(look, looker, state.nowMs());
  if (!checked.ok) return checked;
  const digest = sha256(canonicalJson({ by: looker, look: withoutWords(checked.value) } as unknown as JsonValue));
  const [taken] = state.rows(
    sql`SELECT digest, look, answer FROM ${MESSAGE} WHERE sender = ${from.name} AND message = ${message}`,
  );
  if (taken !== undefined)
    return taken.digest === digest && wordsAgree(state, String(taken.look), checked.value)
      ? accept(json<LookLogged | LookCounted>(taken.answer))
      : refuse("message_reused");
  return state.act(by.by, (tx) => {
    const recorded = record(new Viewer(state, ctx), tx, looker, checked.value);
    add(tx, MESSAGE, {
      sender: from.name,
      message,
      digest,
      look: recorded.row,
      answer: canonicalJson(recorded.answer),
      recorded_at: state.now(),
    });
    return accept(recorded.answer);
  });
}

// ---- summing a run up ----

// canon:rrzspw — "Never looked" is never stored; it is read
// canon:qxbc6a — A summary row over a run's looks reads present only if one of them did, and points at that look
// canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
export function endRunLooks(
  looks: Looks,
  run: Id<string>,
  by: LookedBy,
  at: Instant,
  bound: LookBound | null,
): Outcome<RunSummed, "look_malformed"> {
  const state = LooksState.of(looks);
  const ended = parseInstant(at);
  const stopped = bound === null ? null : boundOf(bound);
  if (!said(run) || !ended.ok || msOf(ended.value) > state.nowMs() || (bound !== null && stopped === null))
    return refuse("look_malformed");
  const [taken] = state.rows(sql`SELECT answer FROM ${RUN_END} WHERE run = ${run}`);
  if (taken !== undefined) return accept(json<RunSummed>(taken.answer));
  const authority = { kind: "run" as const, act: run };
  return state.act(by.by, (tx) => {
    const rows: LookId[] = [];
    for (const level of SEARCH_LEVELS) {
      const under = runIn(
        tx,
        sql`SELECT l.id, l.state FROM ${LOOK} AS l JOIN ${SEEN} AS s ON s.look = l.id WHERE l.authority_key = ${keyOf(authority)} AND l.level = ${level} ORDER BY s.latest_ms DESC, s.place DESC`,
      );
      // What the row holds is the whole run's; what a caller reads of it is worked out from the looks that caller sees.
      const summary = summed(new Set(under.map((row) => String(row.state) as LookState)));
      if (summary === null) continue;
      const found = under.find((row) => row.state === "present");
      const id = state.drawLookId() as LookId;
      add(tx, LOOK, {
        id,
        at: ended.value,
        ms: msOf(ended.value),
        made_by: by.by,
        class: by.class,
        level,
        authority: canonicalJson(authority),
        authority_key: keyOf(authority),
        subject: canonicalJson({ kind: "run", run }),
        subject_key: id,
        state: summary,
        governed: 0,
        condition: null,
        bound: stopped === null ? null : canonicalJson(stopped),
        ends_run: 1,
        result: found === undefined ? null : canonicalJson({ kind: "look", look: String(found.id) }),
        change: null,
        detail: null,
        homes: "{}",
        recorded_at: state.now(),
      });
      rows.push(id);
    }
    const answered: RunSummed = { rows, boundUnkept: rows.length === 0 ? stopped : null };
    add(tx, RUN_END, { run, answer: canonicalJson(answered as unknown as JsonValue), recorded_at: state.now() });
    return accept(answered);
  });
}
