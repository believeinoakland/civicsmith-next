// A sweep's run: its listing pages fetched, their links read once each page is cleared, and what matched fetched one by
// one within the budget. Every step is written as it is done, so that a run stopped anywhere goes on from there.
import { decodeText } from "@civicsmith/found-formats-container";
import { pageBounds, readListing } from "@civicsmith/found-html-capture";
import {
  type CopyServed,
  documentFacts,
  documentsAt,
  type InformationId,
  transportOf,
} from "@civicsmith/intake-capture";
import { readForUse } from "@civicsmith/intake-file-safety";
import { type HeldLater, heldLater, type StandingOrder } from "@civicsmith/intake-gathering";
import { heldDocuments } from "@civicsmith/intake-review";
import { canonicalJson, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  type AddressCame,
  archiveDueFrom,
  askAddress,
  captureCame,
  documentWaits,
  type Found,
  foundCounts,
  REMOVAL_WINDOW_HOURS,
} from "@civicsmith/slice-operations";
import { actRunning, addressKey, noteTurn, type StandingAct, type TurnOf } from "@civicsmith/slice-standing-acts";
import type { LinkSkipped, ListingRead, RunEnded, SweepFields } from "../contract.ts";
import { bothSchemes, isClosed, isUnder } from "./address.ts";
import { backlogOf } from "./backlog.ts";
import { directing, requestOf, requestSince } from "./requests.ts";
import { anomalyOf } from "./runs.ts";
import { fieldsOf, heldSweep } from "./sight.ts";
import { runIn, type SweepsState } from "./state.ts";
import { OPEN, RUN, RUN_LINK, RUN_PAGE, SWEEP, SWEPT } from "./tables.ts";
import { isCut, type Spent, termOf } from "./term.ts";
import {
  at,
  bit,
  HOUR,
  idOf,
  json,
  jsonOrNull,
  MINUTE,
  msOf,
  nextCheck,
  numberOrNull,
  textOrNull,
  written,
} from "./values.ts";

/** What asking an address came to, where its order was let out or its refusal is told as what was found. */
type AddressMet = Exclude<AddressCame, { readonly came: "refused" }>;

/** What the sweep's page and what it links to are asked for with: the address, and whether an archive may be asked. */
type AskedFor = { readonly address: string; readonly mayArchive: boolean };

const orderFor = (
  act: StandingAct,
  fields: SweepFields,
  { address, mayArchive }: AskedFor,
  isPage: boolean,
): StandingOrder => ({
  address,
  directedBy: directing(act.act),
  look: { kind: "sweep", act: act.act },
  page: "as_served",
  weighing: null,
  purpose: { question: null, project: act.project },
  archiveSave: isPage ? "declined" : fields.archiveSave,
  // canon:jzd4tr — A sweep names a scope, source constraints, a cadence and a breadth budget
  formats: isPage || fields.formats.length === 0 ? null : fields.formats,
  // canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
  archives: mayArchive ? "may" : "not_yet",
});

export const runRow = (state: SweepsState, sweep: string, n: number): Row | null =>
  state.row(sql`SELECT * FROM ${RUN} WHERE sweep = ${sweep} AND n = ${n}`);

/** The run of a sweep that goes on, or `null`. */
export const openRun = (state: SweepsState, sweep: string): Row | null =>
  state.row(sql`SELECT * FROM ${RUN} WHERE sweep = ${sweep} AND ended IS NULL ORDER BY n DESC LIMIT 1`);

// ---- beginning and ending ----

/** Begins a sweep's run, its next turn counted from it, and answers its number. */
export function beginRun(state: SweepsState, act: StandingAct): number {
  const sweep = act.act;
  const { pages } = fieldsOf<SweepFields>(act);
  return state.write(null, (tx) => {
    const now = state.now();
    const [last] = runIn(tx, sql`SELECT COALESCE(MAX(n), 0) AS n FROM ${RUN} WHERE sweep = ${sweep}`);
    const n = Number(last?.n) + 1;
    runIn(
      tx,
      sql`INSERT INTO ${RUN} (sweep, n, began, as_member, version, turn, fetch_ms) VALUES (${sweep}, ${n}, ${at(now)}, ${act.behind.member}, ${act.version}, ${written({ act: sweep, standing: act.standing, behind: act.behind } satisfies TurnOf)}, ${now})`,
    );
    pages.forEach((address, place) => {
      runIn(
        tx,
        sql`INSERT INTO ${RUN_PAGE} (sweep, n, place, address, read) VALUES (${sweep}, ${n}, ${place}, ${address}, 'not_reached')`,
      );
    });
    noteTurn(state.hold, tx, act, { turn: "taken", next: null, by: act.behind.member });
    return n;
  });
}

/** A run that is ended: its sweep as it now stands, its row, and what cut it short. */
type Ending = { readonly act: StandingAct; readonly run: Row; readonly cut: RunEnded["cut"] };

/** Ends a run. What it asked for is taken up first, and what it had not come to is let go of: a later run comes to
 *  it. */
// canon:phyj1j — What a sweep keeps of its runs, and five conditions that may need a member's look
export function endRun(state: SweepsState, ctx: CallContext, { act, run, cut }: Ending): void {
  const [sweep, n] = [String(run.sweep), Number(run.n)];
  takeUpAsked(state, ctx, act, run);
  const waiting = backlogOf(state, sweep);
  state.write(null, (tx) => {
    const now = state.instant();
    runIn(
      tx,
      sql`UPDATE ${RUN_PAGE} SET read = 'not_reached' WHERE sweep = ${sweep} AND n = ${n} AND read = 'waiting' AND document IS NULL`,
    );
    runIn(tx, sql`DELETE FROM ${RUN_LINK} WHERE sweep = ${sweep} AND n = ${n} AND state IN ('todo', 'asking')`);
    const [filed] = runIn(
      tx,
      sql`SELECT count(*) AS links FROM ${RUN_LINK} WHERE sweep = ${sweep} AND n = ${n} AND filed = 1`,
    );
    const anomaly = cut === null ? anomalyOf(state, sweep, Number(filed?.links)) : null;
    runIn(
      tx,
      sql`UPDATE ${RUN} SET ended = ${now}, cut = ${cut}, anomaly = ${anomaly === null ? null : written(anomaly)}, fetch_ms = NULL, check_ms = NULL WHERE sweep = ${sweep} AND n = ${n} AND ended IS NULL`,
    );
    noteHeld(tx, sweep, waiting, fieldsOf<SweepFields>(act).budget.backlog, now);
  });
}

/** Takes up what a run that ends had asked for and was stopped before it could note. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
function takeUpAsked(state: SweepsState, ctx: CallContext, act: StandingAct, run: Row): void {
  const [sweep, n] = [String(run.sweep), Number(run.n)];
  for (const page of state.rows(
    sql`SELECT * FROM ${RUN_PAGE} WHERE sweep = ${sweep} AND n = ${n} AND found IS NULL AND asked_ms IS NOT NULL`,
  )) {
    const came = askedAlready(state, ctx, act, page);
    if (came !== null) takePage(state, ctx, page, came);
  }
  for (const link of state.rows(
    sql`SELECT * FROM ${RUN_LINK} WHERE sweep = ${sweep} AND n = ${n} AND state = 'asking'`,
  )) {
    const came = askedAlready(state, ctx, act, link);
    if (came !== null) takeLink(state, link, came, act.version === run.version ? saysOf(act) : null);
  }
}

/** Notes since when a sweep is held at its ceiling. */
// canon:4r17eb — A sweep at or over its backlog ceiling is held, and an unreadable backlog counts as over it
export const noteHeld = (tx: Transaction, sweep: string, waiting: number | null, ceiling: number, now: string): void =>
  void runIn(
    tx,
    sql`UPDATE ${SWEEP} SET held_since = CASE WHEN ${waiting === null || waiting >= ceiling ? 1 : 0} = 1 THEN COALESCE(held_since, ${now}) END WHERE sweep = ${sweep}`,
  );

/** What cuts a run short now, or `null`. */
// canon:d43k4p — A sweep does not run while unratified, paused, its project closed, or held
export function cutOf(state: SweepsState, act: StandingAct, run: Row): RunEnded["cut"] {
  const running = actRunning(state.given.acts, act);
  if (!running.runs) return running.why[0];
  if (act.version !== run.version) return "sweep_changed";
  return running.due ? "next_turn_came" : null;
}

// ---- the listing pages ----

/** How a listing page that was met stands beside the one this sweep met there last. What a list says anew is judged by
 *  its links, so that its bytes differ is told and nothing is claimed of it. */
function pageFound(state: SweepsState, ctx: CallContext, page: Row, document: string): Found {
  const last = state.row(
    sql`SELECT document FROM ${RUN_PAGE} WHERE sweep = ${String(page.sweep)} AND address = ${String(page.address)} AND n < ${Number(page.n)} AND document IS NOT NULL ORDER BY n DESC LIMIT 1`,
  );
  if (last === null) return { found: "first" };
  const [now = null, before = null] = heldDocuments(state.given.reviewing, ctx, [idOf(document), idOf(last.document)]);
  return last.document === document || (now?.capture != null && now.capture === before?.capture)
    ? { found: "unchanged", by: "same_bytes" }
    : { found: "changed", judged: "undetermined", significance: null, changes: [] };
}

/** Whether a page failed so often in the sweep's last runs that an archive may be asked. */
// canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
function pageMayArchive(state: SweepsState, page: Row): boolean {
  const failures: number[] = [];
  for (const row of pagesBefore(state, page)) {
    const counts = foundCounts(json<Found>(row.found), routeOf(row));
    if (counts === "reached") break;
    if (counts === "failed") failures.push(Number(row.asked_ms));
  }
  const [last, first] = [failures[0], failures.at(-1)];
  return last !== undefined && first !== undefined && isDue(state, { times: failures.length, first, last });
}

type Failures = { readonly times: number; readonly first: number; readonly last: number };
const isDue = (state: SweepsState, { times, first, last }: Failures): boolean => {
  const from = archiveDueFrom(state.given.operating, { times, first: at(first), last: at(last) });
  return from !== null && msOf(from) <= state.now();
};

const routeOf = ({ route }: Row) => textOrNull<NonNullable<AddressMet["route"]>>(route);

/** What this sweep found of a page's address in the runs before, the last first. */
const pagesBefore = (state: SweepsState, { sweep, address, n }: Row): readonly Row[] =>
  state.rows(
    sql`SELECT found, route, asked_ms FROM ${RUN_PAGE} WHERE sweep = ${String(sweep)} AND address = ${String(address)} AND n < ${Number(n)} AND found IS NOT NULL ORDER BY n DESC LIMIT 200`,
  );

/** The same of a link's. */
const linksBefore = (state: SweepsState, { sweep, address_key, n }: Row): readonly Row[] =>
  state.rows(
    sql`SELECT found, route FROM ${RUN_LINK} WHERE sweep = ${String(sweep)} AND address_key = ${String(address_key)} AND n < ${Number(n)} AND found IS NOT NULL ORDER BY n DESC LIMIT 200`,
  );

/** A removal as this sweep's earlier runs have it: first when it first was gone with no run between that found it
 *  there, one that could not tell being none. */
// canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
function asRemoved(found: Found, before: () => readonly Row[]): Found {
  if (found.found !== "removed") return found;
  for (const row of before()) {
    const earlier = json<Found>(row.found);
    if (earlier.found === "removed") {
      const passed = msOf(found.first) - msOf(earlier.first);
      return { ...found, first: earlier.first, confirmed: passed >= REMOVAL_WINDOW_HOURS * HOUR };
    }
    if (foundCounts(earlier, routeOf(row)) === "reached") break;
  }
  return found;
}

type PageCame = { readonly found: Found; readonly document: string | null; readonly read: ListingRead["read"] };

function writePage(
  tx: Transaction,
  page: Row,
  { found, document, read }: PageCame,
  { movedTo, route }: Pick<AddressMet, "movedTo" | "route">,
): void {
  runIn(
    tx,
    sql`UPDATE ${RUN_PAGE} SET found = ${written(found)}, word = ${found.found}, route = ${route}, document = ${document}, moved_to = ${movedTo}, read = ${read} WHERE sweep = ${String(page.sweep)} AND n = ${Number(page.n)} AND place = ${Number(page.place)}`,
  );
}

function takePage(state: SweepsState, ctx: CallContext, page: Row, came: AddressMet): void {
  const told: PageCame =
    came.came === "document"
      ? { found: pageFound(state, ctx, page, came.document), document: came.document, read: "waiting" }
      : {
          found: asRemoved(came.found, () => pagesBefore(state, page)),
          document: null,
          read: came.came === "open" && came.found.found !== "unreachable" ? "waiting" : "not_reached",
        };
  state.write(null, (tx) => {
    writePage(tx, page, told, came);
    if (came.came === "open") noteOpen(state, tx, page, -1 - Number(page.place), came);
    runIn(
      tx,
      sql`UPDATE ${RUN} SET asked = asked + 1, check_ms = ${state.now()} WHERE sweep = ${String(page.sweep)} AND n = ${Number(page.n)}`,
    );
  });
}

/** Keeps a capture of a run's that goes on by itself. A listing page's place is told apart by being below zero. */
function noteOpen(
  state: SweepsState,
  tx: Transaction,
  of: Row,
  place: number,
  { request, until: held }: Extract<AddressMet, { readonly came: "open" }>,
): void {
  const now = state.now();
  const until = held === null ? now : msOf(held);
  runIn(
    tx,
    sql`INSERT OR REPLACE INTO ${OPEN} (request, sweep, n, place, check_ms) VALUES (${request}, ${String(of.sweep)}, ${Number(of.n)}, ${place}, ${until <= now ? now + 10 * MINUTE : until + MINUTE})`,
  );
}

const READ_AT_ONCE = 1_048_576;

/** A listing page's whole text, or why it is not read. */
async function textOf(
  state: SweepsState,
  ctx: CallContext,
  document: string,
): Promise<string | "too_large" | "no_links_readable" | "later"> {
  const { bound } = pageBounds.bytes;
  const parts: Uint8Array[] = [];
  let size = 0;
  for (let offset = 0; ; offset += READ_AT_ONCE) {
    const read = await readForUse(state.given.safety, ctx, idOf(document), null, { offset, length: READ_AT_ONCE });
    if (!read.ok)
      return read.code === "files_unavailable" || read.code === "file_not_in_use" ? "later" : "no_links_readable";
    if (read.value.size > bound) return "too_large";
    parts.push(read.value.bytes);
    size += read.value.bytes.length;
    if (size >= read.value.size || read.value.bytes.length === 0) break;
  }
  const whole = new Uint8Array(size);
  let from = 0;
  for (const part of parts) {
    whole.set(part, from);
    from += part.length;
  }
  const [held = null] = heldDocuments(state.given.reviewing, ctx, [idOf(document)]);
  const decoded = decodeText(whole, { declared: charsetOf(held?.mediaType ?? null) });
  return decoded.ok ? decoded.text : "no_links_readable";
}

const charsetOf = (mediaType: string | null): string | null =>
  /;\s*charset\s*=\s*"?([^";\s]+)/i.exec(mediaType ?? "")?.[1] ?? null;

/** The address a listing page's own links stand relative to: where it was served from, or what an archive's copy is a
 *  copy of. */
function baseOf(state: SweepsState, ctx: CallContext, page: Row): string {
  const fetches = transportOf(state.given.capturing, ctx, idOf(page.document));
  const last = fetches.ok ? fetches.value.at(-1) : undefined;
  if (last === undefined) return String(page.address);
  return last.through.route === "archive" ? last.through.original : last.servedFrom;
}

type Candidate = { readonly address: string; readonly key: string; readonly words: Set<string> };
/** The words of a link, wherever a run found it matching: each with the listing page that has them. */
type Worded = readonly (readonly [page: string, words: string])[];
/** The most of those kept of one link, since a page may repeat an address without end, each time in other words. */
const WORDINGS_MAX = 10;

/** What a sweep's matching admits: in scope, under one of its paths, and with one of its terms in the link's text or
 *  its address. */
// canon:1g9bz7 — What a sweep's run does
// canon:1080ds — A sweep's term is one bounded line, a literal or a safe regular expression, matched in linear time
function matcherOf(
  { scope, paths, terms }: SweepFields,
  spent: Spent,
): (address: string, text: string | null) => boolean {
  const read = terms.map(termOf);
  return (address, text) =>
    isUnder(address, scope) &&
    (paths.length === 0 || isUnder(address, paths)) &&
    (read.length === 0 ||
      read.some(
        (term) => term.ok && ((text !== null && term.test(text, spent)) || term.test(decoded(address), spent)),
      ));
}

/** An address as a member reads it, its escapes undone. */
function decoded(address: string): string {
  try {
    return decodeURI(address);
  } catch {
    return address;
  }
}

/** The most work one go at a page's links does, in states of the terms' machines: some seconds of a Worker's time at
 *  the worst, with the one link it ends within. */
const MATCHED_AT_ONCE = 50_000_000;

/** What a go at a page came to: nothing yet, as it waits; some of its links matched, and more to come; or all of it. */
type Read = "waits" | "more" | "done";

/** Reads the links of a listing page that was cleared, from where the last go left them. */
// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
async function readPage(state: SweepsState, ctx: CallContext, act: StandingAct, page: Row): Promise<Read> {
  const document = String(page.document);
  const held = documentWaits(state.given.operating, ctx, idOf(document));
  if (held?.found === "waiting") return "waits";
  const settle = (read: ListingRead["read"]): Read => {
    state.write(null, (tx) =>
      runIn(
        tx,
        sql`UPDATE ${RUN_PAGE} SET read = ${read} WHERE sweep = ${String(page.sweep)} AND n = ${Number(page.n)} AND place = ${Number(page.place)}`,
      ),
    );
    return "done";
  };
  if (held !== null) return settle("held_from_use");
  const text = await textOf(state, ctx, document);
  if (text === "later") return "waits";
  if (text === "too_large" || text === "no_links_readable") return settle(text);
  const listing = readListing({ text, base: baseOf(state, ctx, page) });
  if (!listing.ok)
    return settle(listing.code === "not_a_listing" || !("bound" in listing) ? "no_links_readable" : "too_large");
  // canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
  if (listing.form === "sitemap_index") return settle("no_links_readable");
  const spent: Spent = { steps: 0 };
  const matches = matcherOf(fieldsOf<SweepFields>(act), spent);
  const start = Number(page.matched);
  let end = start;
  const found = new Map<string, Candidate>();
  let cut = 0;
  for (const { url, text: words, cut: isShort } of listing.entries.slice(start)) {
    if (spent.steps >= MATCHED_AT_ONCE) break;
    end += 1;
    if (isShort || isCut(url)) cut += 1;
    const key = addressKey(url);
    const one = found.get(key);
    // One that a page has twice, as an icon and as a title, is one link, and either may say what it leads to.
    const isKnown = one !== undefined && (words === null || one.words.has(words) || one.words.size >= WORDINGS_MAX);
    if (isKnown || !matches(url, words)) continue;
    const all = one ?? { address: url, key, words: new Set<string>() };
    found.set(key, all);
    if (words !== null) all.words.add(words);
  }
  const all = listing.entries.length;
  const isDone = end === all;
  state.write(null, (tx) => {
    const [sweep, n] = [act.act, Number(page.n)];
    const [last] = runIn(
      tx,
      sql`SELECT COALESCE(MAX(place), -1) AS place FROM ${RUN_LINK} WHERE sweep = ${sweep} AND n = ${n}`,
    );
    const from = Number(last?.place);
    let place = from;
    for (const { address, key, words } of found.values()) {
      runIn(tx, sql`INSERT OR IGNORE INTO ${SWEPT} (sweep, address_key) VALUES (${sweep}, ${key})`);
      const here: Worded = [...words].map((one) => [String(page.address), one]);
      // One that another page of the run listed already is the same link, and has the words of both.
      const added = runIn(
        tx,
        sql`INSERT OR IGNORE INTO ${RUN_LINK} (sweep, n, place, address, address_key, page, words, state) VALUES (${sweep}, ${n}, ${place + 1}, ${address}, ${key}, ${String(page.address)}, ${JSON.stringify(here)}, 'todo') RETURNING place`,
      );
      if (added.length === 0) addWords(tx, { sweep, n, key }, here);
      place += added.length;
    }
    runIn(
      tx,
      sql`UPDATE ${RUN_PAGE} SET read = ${isDone ? "read" : "waiting"}, links = ${isDone ? all : 0}, matched = ${end} WHERE sweep = ${sweep} AND n = ${n} AND place = ${Number(page.place)}`,
    );
    runIn(
      tx,
      sql`UPDATE ${RUN} SET links = links + ${end - start}, cut_links = cut_links + ${cut}, matched = matched + ${place - from}, fetch_ms = ${state.now()} WHERE sweep = ${sweep} AND n = ${n}`,
    );
  });
  return isDone ? "done" : "more";
}

/** Adds words to a link that waits to be come to. */
function addWords(
  tx: Transaction,
  { sweep, n, key }: { readonly sweep: string; readonly n: number; readonly key: string },
  more: Worded,
): void {
  const [link] = runIn(
    tx,
    sql`SELECT place, words FROM ${RUN_LINK} WHERE sweep = ${sweep} AND n = ${n} AND address_key = ${key} AND state = 'todo'`,
  );
  if (link === undefined) return;
  const had = wordsOf(link);
  const isNew = ([page, words]: Worded[number]) => !had.some((one) => one[0] === page && one[1] === words);
  const all = [...had, ...more.filter(isNew)].slice(0, WORDINGS_MAX);
  if (all.length > had.length)
    runIn(
      tx,
      sql`UPDATE ${RUN_LINK} SET words = ${JSON.stringify(all)} WHERE sweep = ${sweep} AND n = ${n} AND place = ${Number(link.place)}`,
    );
}
const wordsOf = (link: Row): Worded => jsonOrNull<Worded>(link.words) ?? [];

// ---- the links ----

/** What a sweep says, as a digest: it stays the same when the sweep is only taken over or ratified again. */
const saysOf = (act: StandingAct): string => sha256(canonicalJson(act.fields));

/** What a document held says of how settled its data is, and the words that say so. */
export type SettledSo = Omit<HeldLater, "document">;
/** Why a link is passed over, and for `later_held` the document held. */
type Skipped = { readonly why: LinkSkipped; readonly held: HeldLater | null };

/** Whether the whole team may see one of the documents given, of which 200 are looked at. */
// canon:m3nb22 — A count is a disclosure
const isOpenToAll = (state: SweepsState, documents: readonly InformationId[]): boolean =>
  documentFacts(state.given.capturing, documents.slice(0, 200)).some((one) => one !== null && one.limitedTo === null);

/** Why a link that matched is not fetched, or `null`. A document fewer than the whole team may see is not told of, not
 *  even by a link being skipped, since whoever sees the sweep reads its list. */
// canon:1g9bz7 — What a sweep's run does
async function skippedAs(state: SweepsState, act: StandingAct, run: Row, link: Row): Promise<Skipped | null> {
  const why = skippedAtOnce(state, act, run, link);
  if (why !== null) return { why, held: null };
  // canon:b7098j — What a search or a standing request finds is listed, not brought in, where the team holds the same data in a later or more final state
  for (const words of new Set(wordsOf(link).map(([, one]) => one))) {
    const mayGoBy = (document: InformationId) => isOpenToAll(state, [document]);
    const held = await heldLater(state.given.gathering, act.behind.member, words, mayGoBy);
    if (held !== null) return { why: "later_held", held };
  }
  return null;
}

/** The same, of all that is told without asking what documents hold. */
function skippedAtOnce(state: SweepsState, act: StandingAct, run: Row, link: Row): LinkSkipped | null {
  const address = String(link.address);
  if (isClosed(state, address)) return "address_closed";
  const swept = state.row(
    sql`SELECT * FROM ${SWEPT} WHERE sweep = ${act.act} AND address_key = ${String(link.address_key)}`,
  );
  if (Number(swept?.filed) === 1) return "already_filed";
  if (swept?.refused_fields === saysOf(act)) return "format_not_taken_before";
  const held = bothSchemes(String(link.address_key)).flatMap((one) => documentsAt(state.given.capturing, one));
  if (held.length > 0 && isOpenToAll(state, held)) return "already_held";
  // canon:53wxrc — A sweep's breadth budget is part of its ratified definition and has three parts
  return Number(run.asked) >= fieldsOf<SweepFields>(act).budget.perRun ? "budget_spent" : null;
}

/** The next link of a run: first those this sweep never asked for, in the order it first met them, then the ones it
 *  asked for and brought nothing from, the longest ago first. */
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
const nextLink = (state: SweepsState, run: Row): Row | null =>
  state.row(
    sql`SELECT l.* FROM ${RUN_LINK} l JOIN ${SWEPT} s ON s.sweep = l.sweep AND s.address_key = l.address_key WHERE l.sweep = ${String(run.sweep)} AND l.n = ${Number(run.n)} AND l.state IN ('asking', 'todo') ORDER BY l.state, s.asked_ms IS NOT NULL, s.asked_ms, s.seq LIMIT 1`,
  );

const setLink = (tx: Transaction, link: Row, state: "todo" | "asking", now: number | null = null) =>
  runIn(
    tx,
    sql`UPDATE ${RUN_LINK} SET state = ${state}, asked_ms = COALESCE(${now}, asked_ms) WHERE sweep = ${String(link.sweep)} AND n = ${Number(link.n)} AND place = ${Number(link.place)}`,
  );

function skipLink(tx: Transaction, link: Row, { why, held }: Skipped): void {
  const { document = null, ...later } = held ?? {};
  runIn(
    tx,
    sql`UPDATE ${RUN_LINK} SET state = 'skipped', why = ${why}, words = NULL, document = ${document}, later = ${held === null ? null : written(later)} WHERE sweep = ${String(link.sweep)} AND n = ${Number(link.n)} AND place = ${Number(link.place)}`,
  );
}

/** Writes what fetching a link came to, and what the sweep remembers of it. `says` is what the sweep said as it asked,
 *  as a digest, or `null` where it may have said something else than it does now. */
// canon:y1p6hn — Each document a sweep brings in records the sweep that matched it and the actor that fetched it
function takeLink(state: SweepsState, link: Row, came: AddressMet, says: string | null): void {
  const [sweep, key] = [String(link.sweep), String(link.address_key)];
  const now = state.now();
  const document = came.came === "document" ? came.document : null;
  const filed = came.came === "document" && came.isNew;
  const found: Found =
    came.came === "document"
      ? filed
        ? { found: "first" }
        : { found: "unchanged", by: "same_bytes" }
      : asRemoved(came.found, () => linksBefore(state, link));
  const counts = foundCounts(found, came.route);
  const swept = state.row(sql`SELECT failed, failed_ms FROM ${SWEPT} WHERE sweep = ${sweep} AND address_key = ${key}`);
  const before = { times: Number(swept?.failed ?? 0), first: numberOrNull(swept?.failed_ms) };
  const failures =
    counts === "failed"
      ? { times: before.times + 1, first: before.first ?? now }
      : counts === "reached"
        ? { times: 0, first: null }
        : before;
  state.write(null, (tx) => {
    runIn(
      tx,
      sql`UPDATE ${RUN_LINK} SET state = ${came.came === "open" ? "waiting" : "fetched"}, words = ${came.came === "open" ? textOrNull(link.words) : null}, found = ${written(found)}, route = ${came.route}, moved_to = ${came.movedTo}, document = ${document}, filed = ${bit(filed)} WHERE sweep = ${sweep} AND n = ${Number(link.n)} AND place = ${Number(link.place)}`,
    );
    runIn(
      tx,
      sql`UPDATE ${SWEPT} SET asked_ms = ${now}, filed = MAX(filed, ${bit(filed)}), document = COALESCE(${filed ? document : null}, document), refused_fields = ${found.found === "not_taken" && found.why === "format_not_taken" ? says : null}, failed = ${failures.times}, failed_ms = ${failures.first} WHERE sweep = ${sweep} AND address_key = ${key}`,
    );
    if (came.came === "open") noteOpen(state, tx, link, Number(link.place), came);
  });
}

// ---- a run, step by step ----

/** The refusals of an order that hold the whole sweep, and are no answer about the one link. */
const HOLDS: ReadonlySet<string> = new Set([
  "unattended_paused",
  "member_gone",
  "act_not_in_force",
  "fetch_not_callers",
]);

type Step = "on" | "waits" | "done";

/** Does the next piece of a run's work that fetches. */
async function step(state: SweepsState, ctx: CallContext, act: StandingAct, run: Row): Promise<Step> {
  const [sweep, n] = [String(run.sweep), Number(run.n)];
  const fields = fieldsOf<SweepFields>(act);
  const page = state.row(
    sql`SELECT * FROM ${RUN_PAGE} WHERE sweep = ${sweep} AND n = ${n} AND found IS NULL ORDER BY place LIMIT 1`,
  );
  if (page !== null) {
    const address = String(page.address);
    if (isClosed(state, address)) {
      const found: Found = { found: "not_sent", why: "address_closed" };
      state.write(null, (tx) =>
        writePage(tx, page, { found, document: null, read: "not_reached" }, { movedTo: null, route: null }),
      );
      return "on";
    }
    const came = await adopted(state, ctx, { act, run, of: page }, () =>
      askAddress(
        state.given.operating,
        ctx,
        orderFor(act, fields, { address, mayArchive: pageMayArchive(state, page) }, true),
      ),
    );
    if (came === "held") return "waits";
    takePage(state, ctx, page, came);
    return "on";
  }
  const link = nextLink(state, run);
  if (link === null) return "done";
  if (link.state === "todo") {
    const skipped = await skippedAs(state, act, run, link);
    if (skipped !== null) {
      state.write(null, (tx) => skipLink(tx, link, skipped));
      return "on";
    }
    state.write(null, (tx) => {
      setLink(tx, link, "asking", state.now());
      runIn(tx, sql`UPDATE ${RUN} SET asked = asked + 1 WHERE sweep = ${sweep} AND n = ${n}`);
    });
  }
  const swept = state.row(
    sql`SELECT failed, failed_ms FROM ${SWEPT} WHERE sweep = ${sweep} AND address_key = ${String(link.address_key)}`,
  );
  const first = numberOrNull(swept?.failed_ms);
  const mayArchive = first !== null && isDue(state, { times: Number(swept?.failed), first, last: first });
  const came = await adopted(state, ctx, { act, run, of: link }, () =>
    askAddress(state.given.operating, ctx, orderFor(act, fields, { address: String(link.address), mayArchive }, false)),
  );
  if (came === "held") {
    state.write(null, (tx) => {
      setLink(tx, link, "todo");
      runIn(tx, sql`UPDATE ${RUN} SET asked = asked - 1 WHERE sweep = ${sweep} AND n = ${n}`);
    });
    return "waits";
  }
  takeLink(state, link, came, saysOf(act));
  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  if (came.came === "open" && came.found.found === "held_back") {
    const until = Date.parse(came.found.until);
    state.write(null, (tx) =>
      runIn(tx, sql`UPDATE ${RUN} SET fetch_ms = ${until} WHERE sweep = ${sweep} AND n = ${n}`),
    );
    return "waits";
  }
  return "on";
}

/** What a page or a link came to that a run asked for and was stopped before it could note, or `null` for one it had
 *  not asked for yet. */
function askedAlready(state: SweepsState, ctx: CallContext, act: StandingAct, of: Row): AddressMet | null {
  const since = numberOrNull(of.asked_ms);
  const request = since === null ? null : requestSince(state, act.act, String(of.address), since);
  if (since === null || request === null) return null;
  return (
    captureCame(state.given.operating, ctx, request, null) ?? {
      came: "open",
      request: request.request,
      until: request.until,
      found: { found: "waiting", for: "capture", since: at(since) },
      movedTo: null,
      route: null,
    }
  );
}

/** Asks, unless a run stopped before it could note its answer asked already, whose capture is then taken up. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
async function adopted(
  state: SweepsState,
  ctx: CallContext,
  { act, run, of }: { readonly act: StandingAct; readonly run: Row; readonly of: Row },
  ask: () => Promise<AddressCame>,
): Promise<AddressMet | "held"> {
  const sweep = act.act;
  if (of.asked_ms !== null && of.state !== "todo") {
    const came = askedAlready(state, ctx, act, of);
    if (came !== null) return came;
  } else if (of.state === undefined)
    state.write(null, (tx) =>
      runIn(
        tx,
        sql`UPDATE ${RUN_PAGE} SET asked_ms = ${state.now()} WHERE sweep = ${sweep} AND n = ${Number(of.n)} AND place = ${Number(of.place)}`,
      ),
    );
  const came = await ask();
  if (came.came !== "refused") return came;
  if (came.code === "browser_unread") {
    state.write(null, (tx) => noteTurn(state.hold, tx, json<TurnOf>(run.turn), { turn: "unsent" }));
    return "held";
  }
  if (HOLDS.has(came.code)) return "held";
  return { came: "found", found: { found: "not_sent", why: came.code }, movedTo: null, route: null };
}

/** Takes a run on until it ends, waits, or the time is up. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export async function goOn(
  state: SweepsState,
  ctx: CallContext,
  sweep: string,
  n: number,
  until: number,
): Promise<void> {
  for (;;) {
    const [act, run] = [heldSweep(state, sweep), runRow(state, sweep, n)];
    if (act === null || run === null || run.ended !== null) return;
    const cut = cutOf(state, act, run);
    if (cut !== null) return endRun(state, ctx, { act, run, cut });
    if (state.now() >= until) return;
    const hasMore = await readPages(state, ctx, act, run);
    const next = await step(state, ctx, act, runRow(state, sweep, n) as Row);
    if (next === "on" || (next === "done" && hasMore)) continue;
    const left = runRow(state, sweep, n) as Row;
    if (next === "done" && !stillWaits(state, left)) return endRun(state, ctx, { act, run: left, cut: null });
    // It goes on once a page is cleared or a capture ended, which the settling run finds; or once pacing allows.
    if (next === "done" || Number(left.fetch_ms) <= state.now())
      state.write(null, (tx) =>
        runIn(
          tx,
          sql`UPDATE ${RUN} SET fetch_ms = ${next === "done" ? null : state.now() + MINUTE} WHERE sweep = ${sweep} AND n = ${n}`,
        ),
      );
    // A refusal that stops the whole sweep is told as what cut the run.
    const stopped = heldSweep(state, sweep);
    const why = stopped === null ? null : cutOf(state, stopped, left);
    if (stopped !== null && why !== null) endRun(state, ctx, { act: stopped, run: left, cut: why });
    return;
  }
}

/** Keeps with a capture that goes on by itself how its copy came, as its end tells once. */
export const noteServed = (tx: Transaction, request: string, served: CopyServed): void =>
  void runIn(tx, sql`UPDATE ${OPEN} SET served = ${written(served)} WHERE request = ${request}`);

/** Goes on with the links of each listing page of a run that was cleared, up to one with more than one go matches;
 *  answers whether there is one. */
async function readPages(state: SweepsState, ctx: CallContext, act: StandingAct, run: Row): Promise<boolean> {
  for (const page of state.rows(
    sql`SELECT * FROM ${RUN_PAGE} WHERE sweep = ${String(run.sweep)} AND n = ${Number(run.n)} AND read = 'waiting' AND document IS NOT NULL ORDER BY place`,
  ))
    if ((await readPage(state, ctx, act, page)) === "more") return true;
  return false;
}

/** Whether something of a run is still to come: a page to be cleared, or a capture under way. */
const stillWaits = (state: SweepsState, run: Row): boolean =>
  state.row(
    sql`SELECT 1 AS waits FROM ${RUN_PAGE} WHERE sweep = ${String(run.sweep)} AND n = ${Number(run.n)} AND read = 'waiting' UNION ALL SELECT 1 FROM ${RUN_LINK} WHERE sweep = ${String(run.sweep)} AND n = ${Number(run.n)} AND state = 'waiting' AND found NOT LIKE '%"unreachable"%' LIMIT 1`,
  ) !== null;

/** Goes on with a run that waited, without fetching: reads what was cleared, ends it where nothing is left, and leaves
 *  the fetching of what matched to the sweeps' own turn. */
export async function goOnWaiting(state: SweepsState, ctx: CallContext, run: Row): Promise<void> {
  const [sweep, n] = [String(run.sweep), Number(run.n)];
  const act = heldSweep(state, sweep);
  if (act === null) return;
  const cut = cutOf(state, act, run);
  if (cut !== null) return endRun(state, ctx, { act, run, cut });
  await readPages(state, ctx, act, run);
  const left = runRow(state, sweep, n);
  if (left === null || left.ended !== null) return;
  if (left.fetch_ms !== null || stillWaits(state, left))
    return void state.write(null, (tx) =>
      runIn(
        tx,
        sql`UPDATE ${RUN} SET check_ms = ${nextCheck(state.now(), Date.parse(String(run.began)))} WHERE sweep = ${sweep} AND n = ${n}`,
      ),
    );
  if (nextLink(state, left) !== null)
    return void state.write(null, (tx) =>
      runIn(tx, sql`UPDATE ${RUN} SET fetch_ms = ${state.now()} WHERE sweep = ${sweep} AND n = ${n}`),
    );
  endRun(state, ctx, { act, run: left, cut: null });
}

/** Takes up a capture of a run's that went on by itself, once it has ended. */
export function takeUpForRun(state: SweepsState, ctx: CallContext, open: Row): void {
  const sweep = String(open.sweep);
  const act = heldSweep(state, sweep);
  const request = act === null ? null : requestOf(state, act.act, String(open.request));
  const ended: AddressMet | null =
    request === null
      ? { came: "found", found: { found: "not_sent", why: "act_not_in_force" }, movedTo: null, route: null }
      : captureCame(state.given.operating, ctx, request, jsonOrNull<CopyServed>(open.served));
  const now = state.now();
  if (ended === null)
    return void state.write(null, (tx) =>
      runIn(tx, sql`UPDATE ${OPEN} SET check_ms = ${now + 10 * MINUTE} WHERE request = ${String(open.request)}`),
    );
  const place = Number(open.place);
  const [n, table] = [Number(open.n), place < 0 ? RUN_PAGE : RUN_LINK];
  const of = state.row(
    sql`SELECT * FROM ${table} WHERE sweep = ${sweep} AND n = ${n} AND place = ${place < 0 ? -1 - place : place}`,
  );
  if (act !== null && of !== null) {
    if (place < 0) takePage(state, ctx, of, ended);
    else {
      // A capture that an earlier run asked for may have been asked for by other fields than the sweep now has.
      const run = runRow(state, sweep, n);
      const isAsItSays =
        run !== null &&
        request !== null &&
        run.version === act.version &&
        msOf(request.asked) >= msOf(String(run.began));
      takeLink(state, of, ended, isAsItSays ? saysOf(act) : null);
    }
  }
  state.write(null, (tx) => {
    // Its fetch was counted when it was asked for.
    if (place < 0) runIn(tx, sql`UPDATE ${RUN} SET asked = asked - 1 WHERE sweep = ${sweep} AND n = ${n}`);
    runIn(tx, sql`DELETE FROM ${OPEN} WHERE request = ${String(open.request)}`);
    runIn(tx, sql`UPDATE ${RUN} SET check_ms = ${now} WHERE sweep = ${sweep} AND n = ${n} AND ended IS NULL`);
  });
}
