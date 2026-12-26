// The frontier at a level, read from the log and from what each channel knows of. It keeps nothing of its own: which
// subject comes next is worked out from the looks the call may see, so a hidden look moves no entry, order or count.
import { parseSearchLevel, type SearchLevel } from "@civicsmith/kernel-dimension";
import { type Id, type Instant, type Outcome, parseInstant } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type {
  AddressSeen,
  CutAddress,
  FrontierChannel,
  FrontierLooked,
  FrontierNotLooked,
  FrontierPage,
  FrontierPart,
  FrontierSource,
  KnownHow,
  KnownSubject,
  LevelUnknown,
  Look,
  LookState,
  LookSubject,
  LooksPage,
  LookTally,
  NotRead,
  PartUnknown,
  PositionMalformed,
  ReferenceSubject,
  SubjectLooked,
  SubjectSeen,
  WebSearchSubject,
} from "../contract.ts";
import { EARLIER_TRACES, FRONTIER_CHANNELS, FRONTIER_PARTS, LOOKS_PAGE_MAX, oneOf, TALLY_MAX } from "./declare.ts";
import { leadsRead } from "./leads.ts";
import { openedOf, readMissing } from "./missing.ts";
import { accept, refuse } from "./outcome.ts";
import { pageOf } from "./reads.ts";
import { isGuess, lookOf, type Place, rowOf, type SubjectAt, standingAt, walkRows } from "./rows.ts";
import { isCode, isObject, json, leadKey, matchOf, matchOfRow, pageLimit, subjectOf, textOrNull } from "./shapes.ts";
import { Viewer } from "./sight.ts";
import type { LooksState } from "./state.ts";
import { LEAD, LEAD_LOOK, LEAD_SHARE, LOOK, LOOK_FOUND, LOOK_WORDS, SEEN } from "./tables.ts";

/** How many rows of the subjects looked at are read at a time. */
const WALK = 100;
const LATEST = Number.MAX_SAFE_INTEGER;

/** What an answer did not read, each once. */
class Unread {
  readonly list: NotRead[] = [];
  add(what: NotRead["what"], why: NotRead["why"]): void {
    if (!this.list.some((one) => one.what === what)) this.list.push({ what, why });
  }
}

// ---- the subjects looked at ----

/** A place in the order of the subjects looked at: by when the latest look was made; at one instant, looks before
 *  looks on leads; then the row written last first, an order no later revisit moves. */
type At = { readonly ms: number; readonly written: number; readonly onLead: boolean };
type Written = Omit<At, "onLead">;

const levelRows = (state: LooksState, level: SearchLevel, { ms, written }: Written): readonly Row[] =>
  state.rows(
    sql`SELECT l.*, s.revisits, s.last_seen, s.latest_ms, s.written, w.words, w.source, f.address AS found, f.source AS found_source FROM ${SEEN} AS s JOIN ${LOOK} AS l ON l.id = s.look LEFT JOIN ${LOOK_WORDS} AS w ON w.look = l.id LEFT JOIN ${LOOK_FOUND} AS f ON f.look = l.id WHERE s.level = ${level} AND (s.latest_ms, s.written) < (${ms}, ${written}) ORDER BY s.latest_ms DESC, s.written DESC LIMIT ${WALK}`,
  );

/** The looks on the leads the call may read, latest first: the lead's reach is applied before any latest is chosen. */
// canon:nyx5qk — At the internet level, everyone outside a lead's reach is answered as for a lead that does not exist
function leadRows(viewer: Viewer, { ms, written }: Written): readonly Row[] {
  const { author, projects } = viewer.reach();
  return viewer.state.rows(
    sql`SELECT l.*, l.ms AS latest_ms, coalesce(l.first_order, l.write_order) AS written FROM ${LEAD_LOOK} AS l JOIN ${LEAD} AS d ON d.id = json_extract(l.subject, '$.lead') WHERE (d.author = ${author} OR EXISTS (SELECT 1 FROM ${LEAD_SHARE} AS s WHERE s.lead = d.id AND s.project IN (SELECT value FROM json_each(${JSON.stringify(projects)})))) AND (l.ms, coalesce(l.first_order, l.write_order)) < (${ms}, ${written}) ORDER BY l.ms DESC, coalesce(l.first_order, l.write_order) DESC LIMIT ${WALK}`,
  );
}

type Standing = { readonly at: At; readonly subject: SubjectAt; readonly looked: SubjectLooked };

/** Each subject once, at its latest look the call may see: a row that is not its subject's latest is passed over. How a
 *  subject stands is worked out once, at the first of its rows met, so a long history is not walked again for each
 *  row of it. */
// canon:56px7a — No test depends on load, and load on a copy never causes an error
function* standings(
  viewer: Viewer,
  level: SearchLevel,
  next: (from: Written) => readonly Row[],
  from: Written,
  onLead: boolean,
): Generator<Standing> {
  const met = new Map<string, SubjectLooked | null>();
  for (let at = from; ; ) {
    const rows = next(at);
    for (const row of rows) {
      at = { ms: Number(row.latest_ms), written: Number(row.written) };
      const look = lookOf(viewer, row);
      if (look === null || isGuess(look)) continue;
      const subject = onLead ? { lead: String(row.subject_key) } : matchOfRow(row);
      const key = JSON.stringify(subject);
      const known = met.get(key);
      const looked = known === undefined ? standingAt(viewer, level, subject) : known;
      const latest = looked !== null && looked.latest.id === row.id;
      met.set(key, latest ? null : looked);
      if (latest) yield { at: { ...at, onLead }, subject, looked };
    }
    if (rows.length < WALK) return;
  }
}

/** Every subject looked at at a level that the call may see, latest first, after a place. */
// canon:dwgd18 — The frontier at a level is the latest row for each subject, a view of the log
// canon:dwbk5b — At the internet level the frontier reads looks on a lead, a run's searches and capture attempts, each only to a viewer who may see why it was made
function* lookedAt(viewer: Viewer, level: SearchLevel, after: At | null): Generator<Standing> {
  const start = { ms: LATEST, written: LATEST };
  const from: Written = after === null ? start : after.onLead ? { ms: after.ms, written: 0 } : after;
  const looks = standings(viewer, level, (place) => levelRows(viewer.state, level, place), from, false);
  if (level !== "internet") {
    yield* looks;
    return;
  }
  const leadsFrom: Written = after === null || after.onLead ? (after ?? start) : { ms: after.ms, written: LATEST };
  const leads = standings(viewer, level, (place) => leadRows(viewer, place), leadsFrom, true);
  let look = looks.next();
  let lead = leads.next();
  while (look.done !== true || lead.done !== true) {
    if (lead.done === true || (look.done !== true && look.value.at.ms >= lead.value.at.ms)) {
      if (look.done !== true) yield look.value;
      look = looks.next();
    } else {
      yield lead.value;
      lead = leads.next();
    }
  }
}

/** Why each subject could now be read better, in the order given: `null` for one not asked about, and for all where
 *  nobody can say. */
// canon:wcnrqy — The frontier is the list of the next repairs
function repairsOf(
  viewer: Viewer,
  level: SearchLevel,
  subjects: readonly SubjectSeen[],
  unread: Unread,
): readonly (ForeignCode | null)[] {
  const none = subjects.map(() => null);
  const reader = viewer.state.repairs.get(level);
  if (reader === undefined) {
    unread.add("repair", "channel_unfilled");
    return none;
  }
  const given = subjects.filter(repairable);
  if (given.length === 0) return none;
  try {
    const answered: unknown = reader(viewer.ctx, given);
    if (
      Array.isArray(answered) &&
      answered.length === given.length &&
      answered.every((one) => one === null || isCode(one))
    ) {
      let next = 0;
      return subjects.map((subject) => (repairable(subject) ? (answered[next++] as ForeignCode | null) : null));
    }
  } catch {
    // Said below: what could be read better is not known.
  }
  unread.add("repair", "channel_unreadable");
  return none;
}

const isKnownHow = (value: unknown): value is KnownHow =>
  isObject(value) &&
  (value.foundIn === null || typeof value.foundIn === "string") &&
  typeof value.throughHunch === "boolean";

const NOWHERE: KnownHow = { foundIn: null, throughHunch: false };

/** Whether what is told of a subject names nothing that could be looked at again: an address cut back or not told, or a
 *  run's search of the open web, of which no words are held. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
// canon:arfq6z — What each level's looks record
const namesNothing = (
  subject: SubjectSeen,
): subject is CutAddress | WebSearchSubject | (AddressSeen & { readonly address: null }) =>
  subject.kind === "cut_address" ||
  subject.kind === "web_search" ||
  (subject.kind === "address" && subject.address === null);

/** Whether the reader of what could be read better is asked about a subject: not where it names nothing to look at
 *  again, or its words are not told. */
const repairable = (subject: SubjectSeen): boolean =>
  !namesNothing(subject) &&
  !("words" in subject && subject.words === null) &&
  !(subject.kind === "reference" && subject.reference === null);

/** A subject as the channels are asked about it, or `null` where they are not: a lead, which only its own channel
 *  knows of, one that names nothing to look at again, and one whose words are not told. */
function askable(subject: SubjectSeen): LookSubject | null {
  if (subject.kind === "lead" || subject.kind === "run" || namesNothing(subject)) return null;
  if (subject.kind === "described") return subject.words === null ? null : { kind: "described", words: subject.words };
  if (subject.kind === "reference") return subject.reference === null ? null : (subject as ReferenceSubject);
  return subject as LookSubject;
}

/** How each channel of the level knows of each subject, in the channels' order. */
// canon:d8fea6 — A proposed area to explore is never indistinguishable from a member's lead
// canon:2jc2b0 — A hunch stays visible in whatever builds a plan, and never lends a plan a grade
function knownBy(
  viewer: Viewer,
  level: SearchLevel,
  subjects: readonly SubjectSeen[],
  unread: Unread,
): readonly FrontierLooked["known"][] {
  const known: (KnownHow & { readonly channel: FrontierChannel })[][] = subjects.map(() => []);
  const asked = subjects.map(askable);
  const given = asked.filter((one) => one !== null);
  for (const channel of FRONTIER_CHANNELS[level]) {
    if (channel === "lead") {
      subjects.forEach((subject, at) => {
        if (subject.kind === "lead") known[at]?.push({ channel, ...NOWHERE });
      });
      continue;
    }
    const answered = fromSource(viewer.state, level, channel, unread, (source) => source.known(viewer.ctx, given));
    if (answered === null) continue;
    if (
      !Array.isArray(answered) ||
      answered.length !== given.length ||
      !answered.every((one) => one === null || isKnownHow(one))
    ) {
      unread.add(channel, "channel_unreadable");
      continue;
    }
    let next = 0;
    asked.forEach((subject, at) => {
      if (subject === null) return;
      const how = answered[next++] as KnownHow | null;
      if (how !== null) known[at]?.push({ channel, foundIn: how.foundIn, throughHunch: how.throughHunch });
    });
  }
  return known;
}

/** Asks a channel's reader, and says why where it was not read: none is registered, it refused, or it threw. What it
 *  answers is still to be checked. */
function fromSource<T>(
  state: LooksState,
  level: SearchLevel,
  channel: FrontierChannel,
  unread: Unread,
  ask: (source: FrontierSource) => Outcome<T, ForeignCode>,
): unknown {
  const source = state.sources.get(`${level} ${channel}`);
  if (source === undefined) {
    unread.add(channel, "channel_unfilled");
    return null;
  }
  try {
    const answered: unknown = ask(source);
    if (isObject(answered) && answered.ok === true && answered.value !== null) return answered.value;
    unread.add(
      channel,
      isObject(answered) && isCode(answered.code) ? (answered.code as ForeignCode) : "channel_unreadable",
    );
  } catch {
    unread.add(channel, "channel_unreadable");
  }
  return null;
}

type Entry = Standing & { readonly repair: ForeignCode | null };

/** A page of the subjects looked at, or of those to look at again. */
function lookedPage(
  viewer: Viewer,
  level: SearchLevel,
  part: Exclude<FrontierPart, "not_looked">,
  after: At | null,
  limit: number,
  unread: Unread,
): LooksPage<FrontierLooked> {
  const entries: Entry[] = [];
  const found = lookedAt(viewer, level, after);
  for (let done = false; !done && entries.length <= limit; ) {
    const batch: Standing[] = [];
    while (batch.length < Math.min(limit + 1 - entries.length, LOOKS_PAGE_MAX)) {
      const next = found.next();
      done = next.done === true;
      if (next.done === true) break;
      batch.push(next.value);
    }
    const subjects = batch.map(({ looked }) => looked.latest.subject);
    const repairs = repairsOf(viewer, level, subjects, unread);
    batch.forEach((standing, at) => {
      const repair = repairs[at] ?? null;
      if (part === "looked" || isCandidate(standing.looked.latest, repair)) entries.push({ ...standing, repair });
    });
  }
  const held = entries.slice(0, limit);
  const last = held.at(-1);
  const known = knownBy(
    viewer,
    level,
    held.map(({ looked }) => looked.latest.subject),
    unread,
  );
  return {
    items: held.map(({ looked, repair }, at) => ({
      ...looked,
      candidate: isCandidate(looked.latest, repair),
      repair,
      known: known[at] ?? [],
    })),
    next:
      entries.length > limit && last !== undefined
        ? JSON.stringify([part, level, last.at.ms, last.looked.latest.id])
        : null,
  };
}

const isCandidate = (latest: Look, repair: ForeignCode | null): boolean =>
  !namesNothing(latest.subject) && (latest.state !== "present" || repair !== null);

/** The place a position names: the instant of the look answered last, and that look, which the call must still see. */
function placeOf(viewer: Viewer, level: SearchLevel, ms: unknown, id: unknown): At | null {
  if (typeof ms !== "number" || typeof id !== "string") return null;
  const row = rowOf(viewer.state, id);
  if (row === null || row.level !== level || row.written === null || lookOf(viewer, row) === null) return null;
  return {
    ms,
    written: Number(row.written),
    onLead: json<{ readonly kind: string }>(row.authority).kind === "lead",
  };
}

// ---- the subjects not looked at ----

/** Where a page of the subjects not looked at begins: a channel of the level, and a position of its own in it. */
type Channelled = { readonly channel: FrontierChannel; readonly after: string | null };

/** Reads the level's channels in order from a place, and answers the first subjects no look the call may see was made
 *  at, with the place after them. One more is looked for, so that `next` is `null` when none follows. A channel is
 *  asked for a whole page at a time, however few are wanted, since every subject of it may have been looked at. */
// canon:56px7a — No test depends on load, and load on a copy never causes an error
function notLookedPage(
  viewer: Viewer,
  level: SearchLevel,
  from: Channelled | null,
  limit: number,
  unread: Unread,
): LooksPage<FrontierNotLooked> {
  const channels = FRONTIER_CHANNELS[level];
  const opened = openedOf(viewer.state);
  const items: FrontierNotLooked[] = [];
  // Where the next page begins, once this one is full: after the subject answered last.
  let resume: Channelled | null = null;
  for (let at = from === null ? 0 : channels.indexOf(from.channel); at < channels.length; at += 1) {
    const channel = channels[at] as FrontierChannel;
    let after = channel === from?.channel ? from.after : null;
    do {
      const page = channelPage(viewer, level, channel, after, LOOKS_PAGE_MAX, unread);
      if (page === null) break;
      for (const [passed, { subject, seen, entered, trace, foundIn, throughHunch }] of page.items.entries()) {
        if (standingAt(viewer, level, subject) !== null) continue;
        if (items.length === limit)
          return { items, next: resume && JSON.stringify(["not_looked", level, resume.channel, resume.after]) };
        items.push({
          looked: false,
          missing: readMissing(opened, entered, trace),
          foundIn,
          throughHunch,
          subject: seen,
          channel,
        });
        if (items.length < limit) continue;
        const count = passed + 1;
        const reached =
          count === page.items.length ? page.next : positionAfter(viewer, level, channel, after, count, unread);
        const following = channels[at + 1];
        if (reached !== null) resume = { channel, after: reached };
        else if (following !== undefined) resume = { channel: following, after: null };
      }
      after = page.next;
    } while (after !== null);
  }
  return { items, next: null };
}

/** A channel's own position after so many of its subjects from another, which only it can make: it is asked for that
 *  many. `null` where nothing follows them, or the channel no longer answers. */
function positionAfter(
  viewer: Viewer,
  level: SearchLevel,
  channel: FrontierChannel,
  from: string | null,
  count: number,
  unread: Unread,
): string | null {
  let after = from;
  for (let left = count; left > 0; ) {
    const page = channelPage(viewer, level, channel, after, left, unread);
    if (page === null || page.next === null) return null;
    left -= page.items.length;
    after = page.next;
  }
  return after;
}

type Known = Omit<KnownSubject, "subject"> & { readonly subject: SubjectAt; readonly seen: SubjectSeen };

/** A page of what a channel knows of, or `null` where it was not read. */
function channelPage(
  viewer: Viewer,
  level: SearchLevel,
  channel: FrontierChannel,
  after: string | null,
  limit: number,
  unread: Unread,
): { readonly items: readonly Known[]; readonly next: string | null } | null {
  if (channel === "lead") return leadsPage(viewer, after, limit);
  const answered = fromSource(viewer.state, level, channel, unread, (source) => source.page(viewer.ctx, after, limit));
  if (answered === null) return null;
  const items =
    isObject(answered) && Array.isArray(answered.items) && answered.items.length <= limit
      ? answered.items.map((one) => knownOf(viewer, one))
      : [null];
  const next = isObject(answered) ? answered.next : undefined;
  // A page that stands still would be read for ever.
  const moves = next === null || (typeof next === "string" && next !== after);
  if (moves && items.every((one) => one !== null)) return { items, next };
  unread.add(channel, "channel_unreadable");
  return null;
}

/** A subject as the call is told it: a reference without its words where they are kept from the call. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
const seenBy = (viewer: Viewer, subject: LookSubject): SubjectSeen =>
  subject.kind === "reference" && viewer.keeps(subject.document)
    ? { ...subject, reference: null, membersOnly: true }
    : subject;

/** One subject a channel knows of, as the call is told it, or `null` for an answer that is none. */
function knownOf(viewer: Viewer, value: unknown): Known | null {
  if (!isObject(value) || !oneOf(EARLIER_TRACES, value.trace)) return null;
  const subject = subjectOf(value.subject);
  const entered = value.entered === null ? null : parseInstant(value.entered);
  const { trace } = value;
  if (subject === null || (entered !== null && !entered.ok) || !isKnownHow(value)) return null;
  return {
    subject: matchOf(subject),
    seen: seenBy(viewer, subject),
    entered: entered?.value ?? null,
    trace,
    foundIn: value.foundIn,
    throughHunch: value.throughHunch,
  };
}

/** The leads the call may read, newest first, as a channel answers them. None can have been looked at before the log
 *  was open, since each is written in it. */
// canon:622vw6 — A derived frontier is blind where the held documents are, and the authored lead is the only channel outside
function leadsPage(
  viewer: Viewer,
  after: string | null,
  limit: number,
): { readonly items: readonly Known[]; readonly next: string | null } {
  const page = pageOf(leadsRead(viewer, after === null ? null : viewer.lead(after)), limit, (row) => String(row.id));
  const items = page.items.map(
    (row): Known => ({
      subject: { lead: leadKey(String(row.id)) },
      seen: { kind: "lead", lead: String(row.id) as Id<"LEAD">, words: textOrNull(row.words ?? null) },
      entered: String(row.at) as Instant,
      trace: "none",
      ...NOWHERE,
    }),
  );
  return { items, next: page.next };
}

// ---- the tally ----

const latestRows = (state: LooksState, level: SearchLevel, { ms, place }: Place, size: number): readonly Row[] =>
  state.rows(
    sql`SELECT l.*, s.revisits, s.last_seen, s.latest_ms, s.place, w.words, w.source, f.address AS found, f.source AS found_source FROM ${SEEN} AS s JOIN ${LOOK} AS l ON l.id = s.look LEFT JOIN ${LOOK_WORDS} AS w ON w.look = l.id LEFT JOIN ${LOOK_FOUND} AS f ON f.look = l.id WHERE s.level = ${level} AND (s.latest_ms, s.place) < (${ms}, ${place}) ORDER BY s.latest_ms DESC, s.place DESC LIMIT ${size}`,
  );

/** How many of a level's subjects stand in each state, by their latest look the call may see. Rows are walked latest
 *  first, so the first of a subject is its latest. */
// canon:1ddnn4 — Counts of a member's leads and of indeterminate-marker reads are not published; the log's tallies are taken through the viewer's sight
// canon:m3nb22 — A count is a disclosure
function tallyOf(viewer: Viewer, level: SearchLevel): LookTally {
  const counts: Record<LookState, number> = { present: 0, partial: 0, looked_absent: 0, looked_indeterminate: 0 };
  const subjects = new Set<string>();
  for (const [look, row] of walkRows(viewer, (from, size) => latestRows(viewer.state, level, from, size))) {
    if (isGuess(look)) continue;
    const key = JSON.stringify(matchOfRow(row));
    if (subjects.has(key)) continue;
    if (subjects.size === TALLY_MAX) return { ...counts, bounded: true };
    subjects.add(key);
    counts[look.state] += 1;
  }
  return { ...counts, bounded: false };
}

// ---- the read ----

type Position = { readonly at: At } | { readonly from: Channelled };

/** A position as this read made it, or `null`. */
function positionOf(viewer: Viewer, part: FrontierPart, level: SearchLevel, after: string): Position | null {
  let given: unknown;
  try {
    given = JSON.parse(after);
  } catch {
    return null;
  }
  if (!Array.isArray(given) || given.length !== 4 || given[0] !== part || given[1] !== level) return null;
  const [, , first, second] = given as readonly unknown[];
  if (part !== "not_looked") {
    const at = placeOf(viewer, level, first, second);
    return at === null ? null : { at };
  }
  if (!oneOf(FRONTIER_CHANNELS[level], first) || (second !== null && typeof second !== "string")) return null;
  if (first === "lead" && second !== null && viewer.lead(second) === null) return null;
  return { from: { channel: first, after: second } };
}

// canon:9bva5m — Frontier
// canon:0gw5ah — A plan of where to look is a proposal, never a fetch
export async function readFrontierRun(
  state: LooksState,
  ctx: CallContext,
  given: { readonly level: string; readonly part: string; readonly after: string | null; readonly limit: number },
): Promise<Outcome<FrontierPage, LevelUnknown | PartUnknown | PositionMalformed>> {
  const level = parseSearchLevel(given.level);
  if (!level.ok) return refuse("level_unknown");
  const { part } = given;
  if (!oneOf(FRONTIER_PARTS, part)) return refuse("part_unknown");
  const viewer = new Viewer(state, ctx);
  const position = given.after === null ? null : positionOf(viewer, part, level.value, given.after);
  if (given.after !== null && position === null) return refuse("position_malformed");
  const limit = pageLimit(given.limit, LOOKS_PAGE_MAX);
  const unread = new Unread();
  const entries =
    part === "not_looked"
      ? notLookedPage(
          viewer,
          level.value,
          position !== null && "from" in position ? position.from : null,
          limit,
          unread,
        )
      : lookedPage(
          viewer,
          level.value,
          part,
          position !== null && "at" in position ? position.at : null,
          limit,
          unread,
        );
  return accept({
    level: level.value,
    opened: openedOf(state),
    entries,
    tally: level.value === "internet" ? null : tallyOf(viewer, level.value),
    notRead: unread.list,
  });
}
