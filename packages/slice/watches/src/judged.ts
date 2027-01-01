// When an AI looks through a limited document, and beside which questions: a round once a day finds what is due, and what
// is due is asked a few parts of a text at a time. All of it is worked out from rows, so it goes on wherever it was
// stopped, and before an answer is kept everything is judged again. With no AI tested for it nothing is asked and nothing
// written.
// canon:htd9m6 — An AI looks by itself through material limited to some projects for what bears on another project's question, and tells only its holder
import { documentFacts, type InformationId } from "@civicsmith/intake-capture";
import { limitedHeld } from "@civicsmith/intake-withholding";
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Actor, type Statement, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { isWithin, judgedRows, looksOf, markOf, type Reading, readingFrom, readingOf, type ToAsk } from "./beside.ts";
import { runIn, type State, textOrNull } from "./state.ts";
import { BESIDE, KEPT, READING } from "./tables.ts";
import { accept, must } from "./values.ts";

/** What one asking holds of a text at most, which the looker refuses more than. */
// canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
const PART = { pages: 5, units: 200, characters: 30_000 } as const;
/** 200 pages of a document, or as much text; what is more isn't read, and the names decide on it. */
const PARTS_MOST = 40;
const QUESTIONS_AT_ONCE = 100;
const QUESTIONS_MOST = 300;
/** How many documents a day the looking through is begun of. It is of the whole team, since who pays isn't known here. */
const BEGUN_A_DAY = 200;
/** New questions wait until the document was last read so many days ago, and then go together. */
const DAYS_BETWEEN = 7;
/** Among how many documents, the first in order, the holders take turns. */
const TURNS_MOST = 500;
const DOCUMENTS_AT_ONCE = 20;
const ASKINGS_AT_ONCE = 3;
const CHANGES_AT_ONCE = 500;
const MINUTE = 60_000;
/** After this a look that never ended is begun again. */
const CLAIM = 30 * MINUTE;
const PROVIDER_WAIT = 60 * MINUTE;

/** Answers of an AI by which nothing was judged, and that another day's asking would only pay for again: the part is
 *  passed over, till the questions are due once more. */
const PASSED_OVER: readonly string[] = ["nothing_to_read", "unreadable", "declined", "too_long", "form_refused"];
/** Nobody can be asked for now. */
const DOWN: readonly string[] = ["provider_down", "assistant_unavailable"];

// ---- the text and the questions ----

type Text = NonNullable<ReturnType<C.LimitedLooker["text"]>>;
/** A text in the parts it is read in, always the same for the same text; and whether they are all of it. */
export function partsOf({ units, isWhole }: Text): {
  readonly parts: readonly (readonly number[])[];
  readonly isWhole: boolean;
} {
  const parts: number[][] = [];
  let pages = new Set<number>();
  let characters = 0;
  for (const { unit, page, characters: more } of units) {
    const last = parts.at(-1);
    const isFull =
      last === undefined ||
      last.length === PART.units ||
      characters + more > PART.characters ||
      (page !== null && !pages.has(page) && pages.size === PART.pages);
    if (isFull) {
      if (parts.length === PARTS_MOST) return { parts, isWhole: false };
      parts.push([unit]);
      pages = new Set();
      characters = 0;
    } else last.push(unit);
    if (page !== null) pages.add(page);
    characters += more;
  }
  return { parts, isWhole };
}

/** Some of the questions, the projects that ask them taking turns, so that none crowds out the others. */
function inTurns(questions: readonly C.AskedElsewhere[], most: number): readonly C.AskedElsewhere[] {
  const queues = new Map<string, C.AskedElsewhere[]>();
  for (const one of questions)
    for (const { project } of one.projects) queues.set(project, [...(queues.get(project) ?? []), one]);
  const taken = new Set<C.AskedElsewhere>();
  for (let turn = 0; taken.size < Math.min(most, questions.length); turn += 1)
    for (const [, queue] of [...queues].sort(([a], [b]) => (a < b ? -1 : 1))) {
      const one = queue[turn];
      if (one !== undefined && taken.size < most) taken.add(one);
    }
  return [...taken];
}
/** Whether a question may be read beside a document: some project asks it that an AI may read for and that lacks the
 *  document. */
const isAskedOutside = ({ projects }: C.AskedElsewhere, has: readonly string[]): boolean =>
  projects.some(({ project, forAi }) => forAi && !has.includes(project));

// ---- the places kept ----

const keptAs = (state: State, name: string): string | null =>
  textOrNull(state.rows(sql`SELECT value FROM ${KEPT} WHERE name = ${name}`)[0]?.value);
const keeps = (name: string, value: string): Statement =>
  sql`INSERT INTO ${KEPT} (name, value) VALUES (${name}, ${value}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`;
const ROUND = "round of looks";
const CHANGES = "questions changed";

type Round = { readonly day: string; readonly after: string | null; readonly isOver: boolean };
/** How far today's round through the limited documents has come. */
function roundOf(state: State): Round {
  const { day } = state.today();
  const kept = keptAs(state, ROUND);
  const round = kept === null ? null : (JSON.parse(kept) as Round);
  return round?.day === day ? round : { day, after: null, isOver: false };
}
const writes = (state: State, statements: readonly Statement[]): void =>
  void state.transact(null, (tx) => {
    for (const statement of statements) runIn(tx, statement);
    return accept(true);
  });
const forgets = (document: string): readonly Statement[] => [
  sql`DELETE FROM ${BESIDE} WHERE document = ${document}`,
  sql`DELETE FROM ${READING} WHERE document = ${document}`,
];

// ---- what goes ----

const isAnyJudged = (state: State): boolean => state.rows(sql`SELECT 1 AS one FROM ${BESIDE} LIMIT 1`).length > 0;
const changesAfter = (state: State, looker: C.LimitedLooker, limit: number) => {
  const kept = keptAs(state, CHANGES);
  return looker.changed(kept === null ? null : Number(kept), limit);
};
/** Lets go of what was judged beside a question that reads otherwise now, is asked no longer, or whose words were
 *  expunged, since a reason may repeat them. That it is asked by nobody who may be told of, or was purged, no feed
 *  tells: the round of the day finds it. */
function takesChanges(state: State, looker: C.LimitedLooker): void {
  const { questions, next } = changesAfter(state, looker, CHANGES_AT_ONCE);
  const gone = [...new Set(questions)].flatMap((question): readonly Statement[] => {
    if (state.rows(sql`SELECT 1 AS one FROM ${BESIDE} WHERE question = ${question} LIMIT 1`).length === 0) return [];
    const one = looker.asked(question);
    const mark = one === null ? "" : markOf(state, one.words);
    return [sql`DELETE FROM ${BESIDE} WHERE question = ${question} AND words <> ${mark}`];
  });
  writes(state, [...gone, ...(next === null ? [] : [keeps(CHANGES, String(next))])]);
}

// ---- the round of the day ----

const daysFrom = (from: string, to: string): number => (Date.parse(to) - Date.parse(from)) / 86_400_000;

/** Finds, of some more limited documents, what no longer stands of what was judged, and what an AI is to look through.
 *  Of one that was opened or removed since, nothing is kept once a round has gone through them all. */
function goesRound(state: State, looker: C.LimitedLooker, ctx: CallContext): void {
  const { withholding, capturing } = state.given;
  const { day, after } = roundOf(state);
  const now = state.instant();
  const isTested = looker.isTested();
  const pageAt = (from: string | null) => {
    const page = limitedHeld(withholding, ctx, from, DOCUMENTS_AT_ONCE);
    return page.ok ? page.value : null;
  };
  // A position is none any longer in a copy put back: the round begins anew.
  const page = pageAt(after) ?? pageAt(null);
  const facts = documentFacts(capturing, page?.items ?? []);
  const read = new Map<string, C.AskedElsewhere | null>();
  const asked = (question: string): C.AskedElsewhere | null => {
    if (!read.has(question)) read.set(question, looker.asked(question as Id<string>));
    return read.get(question) ?? null;
  };
  let open: readonly C.AskedElsewhere[] | null = null;
  const statements: Statement[] = [];
  for (const one of facts) {
    if (one === null) continue;
    const { document, limitedTo } = one;
    const holder = looker.holder(document);
    const may = limitedTo === null || limitedTo.length === 0 ? "no" : looker.mayRead(limitedTo);
    const stands = looker.stands(document);
    if (limitedTo === null || holder === null || looksOf(state, holder) !== "on" || may === "no" || stands === null) {
      statements.push(...forgets(document));
      continue;
    }
    const seen = sql`UPDATE ${READING} SET seen = ${day} WHERE document = ${document}`;
    statements.push(seen);
    const held = readingOf(state, document);
    const reading = held?.stands === stands ? held : null;
    if (held !== null && reading === null) statements.push(...forgets(document));
    const judged = reading === null ? [] : judgedRows(state, document);
    const standing = judged.filter(({ question, words }) => {
      const now = asked(question);
      return now !== null && markOf(state, now.words) === words;
    });
    for (const { question, part } of judged.filter((row) => !standing.includes(row)))
      statements.push(
        sql`DELETE FROM ${BESIDE} WHERE document = ${document} AND question = ${question} AND part = ${part}`,
      );
    // Whether an AI may have it can't be told just now, or its holder is in none of its projects for now: what still
    // stands waits.
    if (may === "untold" || !isWithin(state, holder, limitedTo)) continue;
    const isResting = reading?.last != null && daysFrom(reading.last, day) < DAYS_BETWEEN;
    if (!isTested || reading?.asks != null || isResting) continue;
    open ??= looker.open().flatMap((question) => asked(question) ?? []);
    const parts = new Map<string, number>();
    for (const { question } of standing) parts.set(question, (parts.get(question) ?? 0) + 1);
    const left = open.filter(
      (one) => isAskedOutside(one, limitedTo) && (reading === null || (parts.get(one.question) ?? 0) < reading.parts),
    );
    const text = left.length === 0 ? null : looker.text(document);
    const inParts = text === null || text.stands !== stands ? null : partsOf(text);
    if (inParts === null || inParts.parts.length === 0) continue;
    const asks = inTurns(left, QUESTIONS_MOST).map(({ question, words }): ToAsk => [question, markOf(state, words)]);
    statements.push(
      sql`INSERT INTO ${READING} (document, stands, parts, whole, last, asks, place, begun, goes_on, seen) VALUES (${document}, ${stands}, ${inParts.parts.length}, ${inParts.isWhole ? 1 : 0}, NULL, ${JSON.stringify(asks)}, 0, 0, ${now}, ${day}) ON CONFLICT (document) DO UPDATE SET asks = excluded.asks, place = 0, begun = 0, goes_on = excluded.goes_on`,
    );
  }
  const next = page?.next ?? null;
  if (next === null)
    statements.push(
      sql`DELETE FROM ${READING} WHERE seen <> ${day}`,
      sql`DELETE FROM ${BESIDE} WHERE document NOT IN (SELECT document FROM ${READING})`,
    );
  statements.push(keeps(ROUND, JSON.stringify({ day, after: next, isOver: next === null } satisfies Round)));
  writes(state, statements);
}

// ---- the askings ----

const begunToday = (state: State): readonly InformationId[] =>
  state
    .rows(sql`SELECT document FROM ${READING} WHERE last = ${state.today().day}`)
    .map((row) => String(row.document) as InformationId);

/** From when something is to be asked, or `null` for nothing: what was begun goes on, and more is begun while the day
 *  has room. */
function asksFrom(state: State): Instant | null {
  const earliest = (isBegun: boolean): string | null =>
    textOrNull(
      state.rows(
        sql`SELECT MIN(goes_on) AS first FROM ${READING} WHERE asks IS NOT NULL AND begun = ${isBegun ? 1 : 0}`,
      )[0]?.first,
    );
  const begun = earliest(true);
  let first = earliest(false);
  if (first !== null && begunToday(state).length >= BEGUN_A_DAY) {
    const { ends } = state.today();
    first = first > ends ? first : ends;
  }
  const all = [begun, first].filter((one) => one !== null).sort();
  return (all[0] ?? null) as Instant | null;
}

/** The document to go on with: one begun before; else, the holders taking turns, one never read, and then the one read
 *  longest ago. */
function nextOf(state: State, looker: C.LimitedLooker, now: Instant): Reading | null {
  const [begun] = state.rows(
    sql`SELECT * FROM ${READING} WHERE asks IS NOT NULL AND begun = 1 AND goes_on <= ${now} ORDER BY goes_on, document LIMIT 1`,
  );
  if (begun !== undefined) return readingFrom(begun);
  const today = begunToday(state);
  if (today.length >= BEGUN_A_DAY) return null;
  const had = new Map<string, number>();
  const holderOf = (document: InformationId): string => String(looker.holder(document) ?? "");
  for (const document of today) had.set(holderOf(document), (had.get(holderOf(document)) ?? 0) + 1);
  let next: { readonly row: InformationId; readonly turns: number } | null = null;
  for (const row of state.rows(
    sql`SELECT document FROM ${READING} WHERE asks IS NOT NULL AND begun = 0 AND goes_on <= ${now} ORDER BY last IS NOT NULL, last, document LIMIT ${TURNS_MOST}`,
  )) {
    const document = String(row.document) as InformationId;
    const turns = had.get(holderOf(document)) ?? 0;
    if (next === null || turns < next.turns) next = { row: document, turns };
    if (turns === 0) break;
  }
  return next === null ? null : readingOf(state, next.row);
}

/** Whether a document may be looked through as things stand, for whom, and what it is limited to. */
function mayLook(
  state: State,
  looker: C.LimitedLooker,
  { document, stands }: Reading,
): { readonly holder: Actor; readonly limitedTo: readonly Id<string>[] } | null {
  const [facts] = documentFacts(state.given.capturing, [document]);
  const limitedTo = facts?.limitedTo ?? [];
  const holder = looker.holder(document);
  const isSo =
    looker.isTested() &&
    limitedTo.length > 0 &&
    holder !== null &&
    isWithin(state, holder, limitedTo) &&
    looksOf(state, holder) === "on" &&
    looker.mayRead(limitedTo) === "yes" &&
    looker.stands(document) === stands;
  return isSo ? { holder, limitedTo } : null;
}
/** Those questions of an asking that still read as they did when it was laid out, and are still asked elsewhere. */
const stillAsked = (
  state: State,
  looker: C.LimitedLooker,
  asks: readonly ToAsk[],
  has: readonly string[],
): readonly ToAsk[] =>
  asks.filter(([question, mark]) => {
    const now = looker.asked(question);
    return now !== null && isAskedOutside(now, has) && markOf(state, now.words) === mark;
  });

/** Goes on with one document by one asking. Answers whether an AI was asked, `false` where only its place moved on, and
 *  `null` where there is nothing to do now. */
async function looks(state: State, looker: C.LimitedLooker, ctx: CallContext): Promise<boolean | null> {
  const now = state.instant();
  const reading = nextOf(state, looker, now);
  if (reading === null || reading.asks === null) return null;
  const { document, stands, place, asks } = reading;
  const { day, ends } = state.today();
  const waits = (until: Instant) =>
    writes(state, [
      sql`UPDATE ${READING} SET goes_on = ${until} WHERE document = ${document} AND stands = ${stands} AND place = ${place}`,
    ]);
  const may = mayLook(state, looker, reading);
  const text = may === null ? null : looker.text(document);
  const parts = text === null || text.stands !== stands ? [] : partsOf(text).parts;
  const sets = Math.ceil(asks.length / QUESTIONS_AT_ONCE);
  const part = Math.floor(place / sets);
  const units = parts[part];
  // The next round finds what has become of it.
  if (may === null || units === undefined || parts.length !== reading.parts) {
    waits(ends);
    return false;
  }
  const from = (place % sets) * QUESTIONS_AT_ONCE;
  const some = stillAsked(state, looker, asks.slice(from, from + QUESTIONS_AT_ONCE), may.limitedTo);
  const isLast = place + 1 === parts.length * sets;
  /** Moves the place on, with what was judged, in one commit. */
  const goesOn = (judged: readonly Statement[]) =>
    writes(state, [
      ...judged,
      isLast
        ? sql`UPDATE ${READING} SET asks = NULL, place = 0, begun = 0 WHERE document = ${document}`
        : sql`UPDATE ${READING} SET place = ${place + 1}, goes_on = ${state.instant()} WHERE document = ${document}`,
    ]);
  const begins = sql`UPDATE ${READING} SET begun = 1, last = CASE begun WHEN 1 THEN last ELSE ${day} END, goes_on = ${instantAt(Date.parse(now) + CLAIM, "millisecond")} WHERE document = ${document}`;
  writes(state, [begins]);
  if (some.length === 0) {
    goesOn([]);
    return false;
  }
  let said: Awaited<ReturnType<C.LimitedLooker["look"]>>;
  try {
    said = await looker.look(ctx, { holder: may.holder, document, units, questions: some.map(([one]) => one) });
  } catch (thrown) {
    waits(ends);
    throw thrown;
  }
  // Its text may have been taken away or read anew meanwhile, and its place gone on with after the claim ran out.
  const after = readingOf(state, document);
  if (after === null || after.stands !== stands || after.place !== place || after.asks === null) return true;
  if (!said.ok) {
    if (PASSED_OVER.includes(said.code)) goesOn([]);
    else if (DOWN.includes(said.code)) {
      const until = instantAt(state.given.clock.now() + PROVIDER_WAIT, "millisecond");
      writes(state, [sql`UPDATE ${READING} SET goes_on = ${until} WHERE asks IS NOT NULL AND goes_on < ${until}`]);
    } else waits(state.today().ends);
    return true;
  }
  // canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
  const still = mayLook(state, looker, after);
  if (still === null) {
    waits(state.today().ends);
    return true;
  }
  const marks = new Map(stillAsked(state, looker, some, still.limitedTo).map(([question, mark]) => [question, mark]));
  const { model, version, judged } = said.value;
  const at = state.instant();
  goesOn(
    judged.flatMap(({ question, bears }): readonly Statement[] => {
      const mark = marks.get(question);
      return mark === undefined
        ? []
        : [
            sql`INSERT INTO ${BESIDE} (document, question, part, words, bears, unit, starts, ends, why, model, version, at) VALUES (${document}, ${question}, ${part}, ${mark}, ${bears === null ? 0 : 1}, ${bears?.unit ?? null}, ${bears?.from ?? null}, ${bears?.to ?? null}, ${bears?.why ?? null}, ${model}, ${version}, ${at}) ON CONFLICT (document, question, part) DO UPDATE SET words = excluded.words, bears = excluded.bears, unit = excluded.unit, starts = excluded.starts, ends = excluded.ends, why = excluded.why, model = excluded.model, version = excluded.version, at = excluded.at`,
          ];
    }),
  );
  return true;
}

// ---- the consumer ----

/** Goes round once a day, and asks what is due. While no AI is tested for it and nothing judged is kept, and in a team
 *  that limits nothing, it wants no wake. */
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
// canon:aqe6nw — What a consumer costs a team
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const readConsumer = (state: State): ConsumerSpec => {
  const isAny = (): boolean => {
    const page = limitedHeld(state.given.withholding, state.given.whole(), null, 1);
    return page.ok && page.value.items.length > 0;
  };
  const isKept = (): boolean => state.rows(sql`SELECT 1 AS one FROM ${READING} LIMIT 1`).length > 0;
  const isChanged = (looker: C.LimitedLooker): boolean =>
    isAnyJudged(state) && changesAfter(state, looker, 1).questions.length > 0;
  const wanted = (now: Instant): Instant | null => {
    const { looker } = state;
    if (looker === null) return null;
    const isTested = looker.isTested();
    if (!isKept() && !(isTested && isAny())) return null;
    if (isChanged(looker) || !roundOf(state).isOver) return now;
    const { ends } = state.today();
    const asks = isTested ? asksFrom(state) : null;
    if (asks === null || asks > ends) return ends;
    return asks < now ? now : asks;
  };
  return {
    name: "limited-read" satisfies C.WatchesConsumer,
    // After the documents' text, which it reads, and the names in it.
    phase: must(parsePhase(8), "the phase"),
    wake: wanted,
    due: wanted,
    holdsItself: false,
    run: async (ctx) => {
      const { looker } = state;
      const now = state.instant();
      const from = wanted(now);
      if (looker === null || from === null || from > now) return { endedRows: false };
      if (isChanged(looker)) takesChanges(state, looker);
      if (!roundOf(state).isOver) goesRound(state, looker, ctx);
      else if (looker.isTested())
        for (let askings = 0; askings < ASKINGS_AT_ONCE; ) {
          const asked = await looks(state, looker, ctx);
          if (asked === null) break;
          if (asked) askings += 1;
        }
      return { endedRows: true };
    },
  };
};
