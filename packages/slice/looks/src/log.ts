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
import { keepOpening } from "./missing.ts";
import { accept, refuse } from "./outcome.ts";
import { type Named, namedBy, namedIn, summed } from "./rows.ts";
import { type Apart, json, keyOf, matchOf, msOf, pageLimit, partedOf, partFits, said } from "./shapes.ts";
import { homesNow, purgedNow, seenWith } from "./sight.ts";
import { add, LooksState, runIn } from "./state.ts";
import {
  ANSWERED,
  FEED_PLACE,
  FORGOTTEN,
  LEAD_ANSWERED,
  LEAD_LOOK,
  LOOK,
  LOOK_FOUND,
  LOOK_WORDS,
  MESSAGE,
  MESSAGE_FOUND,
  RUN_END,
  SEEN,
} from "./tables.ts";

/** A look as its row is written, whether made on a lead or not: a checked look, or one on a lead, whose subject is the
 *  lead. */
type Written = Omit<Checked, "subject"> & {
  readonly subject: Checked["subject"] | { readonly kind: "lead"; readonly lead: Id<"LEAD"> };
};

/** The documents each capture a look names has as its homes now, whoever may see each: kept for the row's own judgment of who
 *  sees it, and never answered. */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
function homesOf(state: LooksState, look: Written): Readonly<Record<string, readonly string[]>> {
  const captures = [look.subject, look.result].flatMap((one) => (one?.kind === "capture" ? [one.capture] : []));
  return Object.fromEntries(captures.map((capture) => [capture, homesNow(state, capture)]));
}

/** Writes the row of a look, on a lead or not, and returns its id. What stands apart from it is not in it. */
// canon:cxrek2 — One log, one shape for every level, and one place where a row is appended
export function writeRow(
  state: LooksState,
  tx: Transaction,
  table: TableDeclaration,
  looker: Looker,
  look: Written,
  subjectKey: string | null,
): { readonly id: LookId; readonly recordedAt: Instant } {
  const id = state.drawLookId() as LookId;
  const recordedAt = state.now();
  const text = (value: object | null) => (value === null ? null : canonicalJson(value as unknown as JsonValue));
  const { subject } = look;
  const held = subject.kind === "lead" ? { subject, result: look.result } : partedOf({ ...look, subject });
  add(tx, table, {
    id,
    at: look.at,
    ms: look.ms,
    made_by: looker.by,
    class: looker.class,
    level: look.level,
    authority: text(look.authority),
    authority_key: keyOf(look.authority),
    subject: text(held.subject),
    subject_key: subjectKey ?? id,
    state: look.state,
    governed: look.governed ? 1 : 0,
    condition: look.condition,
    bound: text(look.bound),
    ends_run: 0,
    result: text(held.result),
    change: look.change,
    detail: text(look.detail),
    homes: canonicalJson(homesOf(state, look)),
    recorded_at: recordedAt,
  });
  return { id, recordedAt };
}

/** The next place in the order looks and revisits are recorded in. */
const nextPlace = (tx: Transaction): number =>
  Number(runIn(tx, sql`SELECT coalesce(max(place), 0) + 1 AS place FROM ${SEEN}`)[0]?.place);

/** Whether what was taken from a document or an import is not to be kept any more: it was expunged here, or purged. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
const isForgotten = (state: LooksState, tx: Transaction, source: string): boolean =>
  runIn(tx, sql`SELECT 1 FROM ${FORGOTTEN} WHERE source = ${source}`).length > 0 || purgedNow(state, source);

/** How many rows are read at a time in search of the row a revisit repeats. */
const BATCH = 50;

/** Whether everything one look names is named by the other. A capture is the same thing in both while one document is its
 *  home in both, or while it has none in either: a home gained or lost beside it changes nothing that a reader of the
 *  first would be told. */
// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
const within = (one: Named, other: Named): boolean =>
  (["ids", "entities", "records"] as const).every((kind) => one[kind].every((id) => other[kind].includes(id))) &&
  one.captures.every(({ capture, homes }) =>
    other.captures.some(
      (its) =>
        its.capture === capture &&
        (homes.length === 0 ? its.homes.length === 0 : homes.some((home) => its.homes.includes(home))),
    ),
  );

/** The row a routine revisit repeats, or `null`: the row of the last look made at the subject and level under the same
 *  authority, up to the instant given, where it found the subject present and names the same things. A look naming
 *  anything the new one does not is passed over: someone who sees the new one may not see it, and is answered as though
 *  it had not been recorded. A row revisited stands at its latest revisit where that was made by then. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
function lastUnder(state: LooksState, tx: Transaction, look: Checked): Row | null {
  const { key, rest, words } = matchOf(look.subject);
  const mine = namedIn({ ...look, homes: homesOf(state, look) });
  for (let from = 0; ; from += BATCH) {
    const rows = runIn(
      tx,
      sql`SELECT l.*, s.revisits, s.last_seen, s.latest_ms FROM ${LOOK} AS l JOIN ${SEEN} AS s ON s.look = l.id WHERE (l.subject_key = ${key} OR l.id IN (SELECT look FROM ${LOOK_WORDS} WHERE words = ${words} AND subject = ${rest})) AND l.level = ${look.level} AND l.authority_key = ${keyOf(look.authority)} AND l.ms <= ${look.ms} ORDER BY iif(s.latest_ms <= ${look.ms}, s.latest_ms, l.ms) DESC, s.place DESC LIMIT ${BATCH} OFFSET ${from}`,
    );
    for (const row of rows) {
      const its = namedBy(row);
      if (!within(its, mine)) continue;
      return row.state === "present" && within(mine, its) ? row : null;
    }
    if (rows.length < BATCH) return null;
  }
}

/** What was recorded: the answer, the row, and the address a counted look found its subject at that the row does not say:
 *  its own (`foundAt`), or one taken from a source (`taken`). */
type Recorded = {
  readonly answer: LookLogged | LookCounted;
  readonly row: LookId;
  readonly foundAt: string | null;
  readonly taken: Apart | null;
};

/** Records a checked look: a routine revisit moves the count of the row it repeats and writes none; every other look
 *  writes its row. Either then answers what it answers. */
// canon:5j76j9 — First looks and transitions are logged; a routine revisit that finds nothing changed writes no row
function record(state: LooksState, tx: Transaction, looker: Looker, look: Checked): Recorded {
  keepOpening(state, tx);
  const { words, found, ...held } = partedOf(look);
  const kept = (part: Apart | null) =>
    part !== null && (part.source === null || !isForgotten(state, tx, part.source)) ? part : null;
  const [saying, finding] = [kept(words), kept(found)];
  // A look whose own words are not kept is compared with none: neither a revisit of one nor its answer.
  const wordless = words !== null && saying === null;
  const last = !wordless && look.state === "present" && look.change === "unchanged" ? lastUnder(state, tx, look) : null;
  if (last !== null) {
    const row = String(last.id) as LookId;
    const later = last.last_seen === null || look.ms >= Number(last.latest_ms);
    const lastSeen = later ? look.at : (String(last.last_seen) as Instant);
    runIn(
      tx,
      later
        ? sql`UPDATE ${SEEN} SET revisits = revisits + 1, last_seen = ${look.at}, latest_ms = ${look.ms}, place = ${nextPlace(tx)} WHERE look = ${row}`
        : sql`UPDATE ${SEEN} SET revisits = revisits + 1 WHERE look = ${row}`,
    );
    answerEarlier(state, tx, look, { id: row, at: look.at, ms: look.ms, row: last });
    const { result } = look;
    const foundAt =
      found === null && result?.kind === "address" && canonicalJson(result) !== last.result ? result.address : null;
    const [held] = runIn(tx, sql`SELECT address FROM ${LOOK_FOUND} WHERE look = ${row}`);
    const taken = finding !== null && finding.text !== held?.address ? finding : null;
    return { answer: { logged: "counted", lastSeen }, row, foundAt, taken };
  }
  // A row is keyed by its subject where it says the whole of it; else by its own id, as a search of the open web is.
  const { id } = writeRow(state, tx, LOOK, looker, look, words === null ? matchOf(look.subject).key : null);
  if (saying !== null)
    add(tx, LOOK_WORDS, { look: id, subject: keyOf(held.subject), words: saying.text, source: saying.source });
  if (finding !== null) add(tx, LOOK_FOUND, { look: id, address: finding.text, source: finding.source });
  const place = nextPlace(tx);
  runIn(
    tx,
    sql`INSERT INTO ${SEEN} (look, level, revisits, last_seen, latest_ms, place, written) VALUES (${id}, ${look.level}, 0, NULL, ${look.ms}, ${place}, ${place})`,
  );
  const answer = { logged: "row", look: id, state: look.state } as const;
  const recorded = { answer, row: id, foundAt: null, taken: null };
  if (wordless) return recorded;
  if (look.state === "present") {
    const [row] = runIn(tx, sql`SELECT * FROM ${LOOK} WHERE id = ${id}`);
    if (row !== undefined) answerEarlier(state, tx, look, { id, at: look.at, ms: look.ms, row });
  } else if (look.state !== "partial") answerFromHeld(state, tx, look, { id, ms: look.ms });
  return recorded;
}

// ---- something looked for and found later ----

type Made = { readonly id: LookId; readonly at: Instant; readonly ms: number };

/** The other level a find of the same subject counts at: an address looked for on the internet is found among the
 *  documents. */
const alsoAt = (look: Checked, from: SearchLevel, to: SearchLevel): SearchLevel =>
  look.subject.kind === "address" && look.level === from ? to : look.level;

// A position is the present in milliseconds, or the one after the last given: it only increases, in a copy put back too,
// and what lies between two of them does not tell whether a look on a private lead was answered there.
// canon:1ddnn4 — Counts of a member's leads and of indeterminate-marker reads are not published; the log's tallies are taken through the viewer's sight
function answer(
  state: LooksState,
  tx: Transaction,
  table: TableDeclaration,
  { earlier, found, at }: { readonly earlier: string; readonly found: string; readonly at: string },
): void {
  const [last] = runIn(tx, sql`SELECT position FROM ${FEED_PLACE} WHERE feed = 'answered'`);
  const position = Math.max(Number(last?.position ?? 0) + 1, state.nowMs());
  add(tx, table, { earlier, found, found_at: at, position });
  runIn(tx, sql`INSERT OR REPLACE INTO ${FEED_PLACE} (feed, position) VALUES ('answered', ${position})`);
}

/** Answers, with a look that found its subject present, every look made before it at that subject that found nothing or
 *  could not tell, the earliest made first; but for one answered already by a find that whoever sees this one sees. */
// canon:txwjk4 — Data a step looked for and found later is brought to the step and its questions, and the earlier look stays
function answerEarlier(state: LooksState, tx: Transaction, look: Checked, found: Made & { readonly row: Row }): void {
  const { key, rest, words } = matchOf(look.subject);
  const levels = JSON.stringify([look.level, alsoAt(look, "documents", "internet")]);
  const earlier = sql`SELECT id FROM ${LOOK} WHERE (subject_key = ${key} OR id IN (SELECT look FROM ${LOOK_WORDS} WHERE words = ${words} AND subject = ${rest})) AND level IN (SELECT value FROM json_each(${levels})) AND state IN ('looked_absent', 'looked_indeterminate') AND ms < ${found.ms} ORDER BY ms, coalesce(first_order, write_order)`;
  const ids = JSON.stringify(runIn(tx, earlier).map((row) => String(row.id)));
  const named = namedBy(found.row);
  const enough = runIn(
    tx,
    sql`SELECT l.id, l.authority, l.subject, l.result, l.homes FROM ${LOOK} AS l WHERE l.id IN (SELECT found FROM ${ANSWERED} WHERE earlier IN (SELECT value FROM json_each(${ids})))`,
  ).filter((row) => row.id === found.id || seenWith(state, named, namedBy(row)));
  const waiting = runIn(
    tx,
    sql`SELECT e.value AS id FROM json_each(${ids}) AS e WHERE NOT EXISTS (SELECT 1 FROM ${ANSWERED} AS a WHERE a.earlier = e.value AND a.found IN (SELECT value FROM json_each(${JSON.stringify(enough.map((row) => String(row.id)))}))) ORDER BY e.key`,
  );
  for (const row of waiting) answer(state, tx, ANSWERED, { earlier: String(row.id), found: found.id, at: found.at });
}

/** Answers a look that found nothing or could not tell with the earliest find made after it that is recorded already,
 *  as when the look is handed over late, and then with each later one that somebody sees who sees none before it. */
// canon:txwjk4 — Data a step looked for and found later is brought to the step and its questions, and the earlier look stays
function answerFromHeld(state: LooksState, tx: Transaction, look: Checked, earlier: Omit<Made, "at">): void {
  const { key, rest, words } = matchOf(look.subject);
  const rows = runIn(
    tx,
    sql`SELECT l.id, l.authority, l.subject, l.result, l.homes, iif(l.ms > ${earlier.ms}, l.at, s.last_seen) AS found_at FROM ${LOOK} AS l JOIN ${SEEN} AS s ON s.look = l.id WHERE (l.subject_key = ${key} OR l.id IN (SELECT look FROM ${LOOK_WORDS} WHERE words = ${words} AND subject = ${rest})) AND l.level IN (${look.level}, ${alsoAt(look, "internet", "documents")}) AND l.state = 'present' AND s.latest_ms > ${earlier.ms} ORDER BY iif(l.ms > ${earlier.ms}, l.ms, s.latest_ms), coalesce(l.first_order, l.write_order)`,
  );
  const told: Named[] = [];
  for (const row of rows) {
    const named = namedBy(row);
    if (told.some((one) => seenWith(state, named, one))) continue;
    told.push(named);
    answer(state, tx, ANSWERED, { earlier: earlier.id, found: String(row.id), at: String(row.found_at) });
  }
}

/** The same two answers among the looks on one lead. */
export function answerOnLead(state: LooksState, tx: Transaction, leadKey: string, looked: LookState, made: Made): void {
  if (looked === "present") {
    const waiting = runIn(
      tx,
      sql`SELECT l.id FROM ${LEAD_LOOK} AS l WHERE l.subject_key = ${leadKey} AND l.state IN ('looked_absent', 'looked_indeterminate') AND l.ms < ${made.ms} AND NOT EXISTS (SELECT 1 FROM ${LEAD_ANSWERED} AS a WHERE a.earlier = l.id) ORDER BY l.ms, coalesce(l.first_order, l.write_order)`,
    );
    for (const row of waiting)
      answer(state, tx, LEAD_ANSWERED, { earlier: String(row.id), found: made.id, at: made.at });
  } else if (looked !== "partial") {
    const [found] = runIn(
      tx,
      sql`SELECT l.id, l.at FROM ${LEAD_LOOK} AS l WHERE l.subject_key = ${leadKey} AND l.state = 'present' AND l.ms > ${made.ms} ORDER BY l.ms, coalesce(l.first_order, l.write_order) LIMIT 1`,
    );
    if (found !== undefined)
      answer(state, tx, LEAD_ANSWERED, { earlier: made.id, found: String(found.id), at: String(found.at) });
  }
}

/** Starts the feed's last position again in a copy just put back, from the rows it carried. */
export function restartFeed(tx: Transaction): void {
  runIn(
    tx,
    sql`INSERT INTO ${FEED_PLACE} (feed, position) SELECT 'answered', max(position) FROM (SELECT position FROM ${ANSWERED} UNION ALL SELECT position FROM ${LEAD_ANSWERED}) HAVING max(position) IS NOT NULL ON CONFLICT (feed) DO UPDATE SET position = max(position, excluded.position)`,
  );
}

export function answeredAfter(
  looks: Looks,
  after: AnsweredPosition | null,
  limit: number,
): { readonly answered: readonly AnsweredLook[]; readonly next: AnsweredPosition | null } {
  const state = LooksState.of(looks);
  const rows = state.rows(
    sql`SELECT a.position, a.earlier, a.found, a.found_at, l.authority FROM ${ANSWERED} AS a JOIN ${LOOK} AS l ON l.id = a.earlier WHERE a.position > ${after ?? 0} UNION ALL SELECT a.position, a.earlier, a.found, a.found_at, l.authority FROM ${LEAD_ANSWERED} AS a JOIN ${LEAD_LOOK} AS l ON l.id = a.earlier WHERE a.position > ${after ?? 0} ORDER BY 1 LIMIT ${pageLimit(limit, LOOKS_PAGE_MAX)}`,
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
  if (ctx.away) throw new TypeError("looks: no look is recorded in a call made for a member who is away");
  const state = LooksState.of(looks);
  const joined = joinTransaction(tx, state.store);
  const looker = { by: ctx.caller, class: ctx.class, run: ctx.run?.id ?? null };
  const checked = checkLook(look, looker, state.nowMs());
  return checked.ok ? accept(record(state, joined, looker, checked.value).answer) : checked;
}

/** What stands for the digest of a look an address of which was cut back since: the digest was of the longer address too,
 *  which could be guessed from it. */
export const DIGEST_CUT = "address_cut";

/** The longest message id, in characters. */
const MESSAGE_MAX = 200;

/** Whether what stands apart from a look handed over again is what is held of the message, or else of the row it was
 *  recorded as or counted on; `true` where nothing is held, as once it is expunged. */
function wordsAgree(state: LooksState, sender: string, message: string, row: string, look: Checked): boolean {
  const { words, found } = partedOf(look);
  if (words === null && found === null) return true;
  const [held] = state.rows(
    sql`SELECT (SELECT words FROM ${LOOK_WORDS} WHERE look = ${row}) AS words, coalesce((SELECT address FROM ${MESSAGE_FOUND} WHERE sender = ${sender} AND message = ${message}), (SELECT address FROM ${LOOK_FOUND} WHERE look = ${row})) AS found`,
  );
  const agrees = (part: Apart | null, its: unknown) => part === null || (its ?? null) === null || its === part.text;
  return agrees(words, held?.words) && agrees(found, held?.found);
}

// canon:2frjyx — The log keeps one append site, beside the captures; a look made in another scope joins it a moment later
export function carryLook(
  looks: Looks,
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
    return taken.digest === DIGEST_CUT ||
      (taken.digest === digest && wordsAgree(state, from.name, message, String(taken.look), checked.value))
      ? accept(json<LookLogged | LookCounted>(taken.answer))
      : refuse("message_reused");
  return state.act(by.by, (tx) => {
    const recorded = record(state, tx, looker, checked.value);
    add(tx, MESSAGE, {
      sender: from.name,
      message,
      digest,
      look: recorded.row,
      answer: canonicalJson(recorded.answer),
      recorded_at: state.now(),
      found_at: recorded.foundAt,
    });
    if (recorded.taken !== null) {
      const { text, source } = recorded.taken;
      add(tx, MESSAGE_FOUND, { sender: from.name, message, address: text, source });
    }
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
  if (
    !said(run) ||
    !partFits(run) ||
    !ended.ok ||
    msOf(ended.value) > state.nowMs() ||
    (bound !== null && stopped === null)
  )
    return refuse("look_malformed");
  const [taken] = state.rows(sql`SELECT answer FROM ${RUN_END} WHERE run = ${run}`);
  if (taken !== undefined) return accept(json<RunSummed>(taken.answer));
  const authority = { kind: "run" as const, act: run };
  return state.act(by.by, (tx) => {
    keepOpening(state, tx);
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
