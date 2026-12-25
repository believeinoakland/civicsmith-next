// What leaves the team locked, of source links: what of them one member's part of a copy holds, and what a part that was
// opened puts back.
import { type Instant, instantAt, parseId, parseInstant, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type LockedRow,
  type OwnerLocked,
  parseActor,
  type Row,
  recordId,
  sql,
  type TableDeclaration,
  type Transaction,
  tombstones,
  transact,
} from "@civicsmith/kernel-store";
import type { People } from "../contract.ts";
import { PACKAGE_NAME, PRODUCED_BY, ROW_ID } from "./declare.ts";
import { accept, must } from "./outcome.ts";
import { namesReader, replaceLink } from "./people.ts";
import { idText, keysAre, memberText, text } from "./shapes.ts";
import { PeopleState, runIn } from "./state.ts";
import { SOURCE_LINK, SOURCE_LINK_REMOVED, SOURCE_LINK_REPLACED } from "./tables.ts";

/** The most tombstones read at a time. */
const MOST = 1000;

/** Whose writes these are: no member's, since the member who opens their part made none of what is in it. */
const ITSELF = must(parseActor(PACKAGE_NAME), "the package's name as an actor");

/** A source link as a part holds it, governing or replaced: all that its readers may see, and its opaque id. */
type HeldLink = Readonly<Record<"link" | "source" | "person" | "evidence" | "sight" | "author" | "made_at", string>>;
const COLUMNS = ["link", "source", "person", "evidence", "sight", "author", "made_at"] as const;

/** That a link was expunged, by whom and when. A link of that id made later isn't meant: a member made it in a copy put
 *  back, before anything there said that the one it replaced had been expunged. */
type Removed = { readonly link: string; readonly author: string; readonly removed_at: string };

/** An instant to the millisecond, as every link's is written, so that the two compare as text. */
const toMillisecond = (at: string): string => instantAt(Date.parse(at), "millisecond");

/** What an opened part said was expunged. */
const told = (state: PeopleState): readonly Removed[] =>
  state
    .rows(sql`SELECT link, author, removed_at FROM ${SOURCE_LINK_REMOVED}`)
    .map((row) => ({ link: text(row.link), author: text(row.author), removed_at: text(row.removed_at) }));

/** What was expunged here, by the tombstones: a link and those it replaced leave one each, of one instant. */
function expunged(state: PeopleState): readonly Removed[] {
  const found: Removed[] = [];
  for (let page = tombstones(state.store, 0, MOST); page.tombstones.length > 0; ) {
    for (const { owner, table, key, by, at } of page.tombstones)
      if (owner === PACKAGE_NAME && (table === SOURCE_LINK.name || table === SOURCE_LINK_REPLACED.name))
        found.push({ link: text(key.link), author: by, removed_at: toMillisecond(at) });
    page = tombstones(state.store, page.next, MOST);
  }
  return found;
}

/** The key of a replaced link: its id is that of every link of its pair, and its place among them would say how many
 *  there were, so it is told apart by a digest of what each of its readers sees of it. */
const keyOf = (row: Row): string => `${text(row.link)} ${sha256(JSON.stringify(COLUMNS.map((name) => row[name])))}`;

/** What a member's part of a copy holds of source links. A replaced link is seen by whoever it named, while the one that
 *  governs names them still: one who was dropped is answered as if none were held. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
// canon:gg6zb4 — Members' ties, the link from a source to a person, and a hidden project's rows stay out of what the assistant may read
export function seenLocked(state: PeopleState, ctx: CallContext): readonly LockedRow[] {
  if (ctx.class !== "interface" || (ctx.session === null && !ctx.away)) return [];
  const governing = state
    .rows(sql`SELECT link, source, person, evidence, sight, author, made_at FROM ${SOURCE_LINK} ORDER BY link`)
    .filter((row) => namesReader(row, ctx.caller));
  const replaced = governing.flatMap(({ source, person }) =>
    state
      .rows(
        sql`SELECT link, source, person, evidence, sight, author, made_at FROM ${SOURCE_LINK_REPLACED} WHERE source = ${text(source)} AND person = ${text(person)} ORDER BY seq`,
      )
      .filter((row) => namesReader(row, ctx.caller)),
  );
  const own = new Map(
    [...told(state), ...expunged(state)].filter(({ author }) => author === ctx.caller).map((one) => [one.link, one]),
  );
  return [
    ...governing.map((row) => ({ table: SOURCE_LINK.name, key: text(row.link), row })),
    ...replaced.map((row) => ({ table: SOURCE_LINK_REPLACED.name, key: keyOf(row), row })),
    ...[...own.values()].map((row) => ({ table: SOURCE_LINK_REMOVED.name, key: row.link, row })),
  ];
}

const isActor = (value: unknown): boolean => typeof value === "string" && parseActor(value).ok;

/** Whether a text is a list of the members who may read a link, as it is held. */
function isSight(value: unknown): boolean {
  if (typeof value !== "string") return false;
  try {
    const members: unknown = JSON.parse(value);
    return Array.isArray(members) && members.length > 0 && members.every(isActor);
  } catch {
    return false;
  }
}

const isInstant = (value: unknown): boolean => {
  const read = parseInstant(value);
  return read.ok && toMillisecond(read.value) === value;
};

const isLinkId = (value: unknown): boolean => parseId(ROW_ID, value).ok;

/** A link from a part, or `null` where it can't be read as one. */
const linkFrom = (row: Row): HeldLink | null =>
  keysAre(row, COLUMNS) &&
  isLinkId(row.link) &&
  idText(row.source) !== null &&
  idText(row.person) !== null &&
  memberText(row.evidence) === row.evidence &&
  isSight(row.sight) &&
  isActor(row.author) &&
  isInstant(row.made_at)
    ? (row as HeldLink)
    : null;

const removedFrom = (row: Row): Removed | null =>
  keysAre(row, ["link", "author", "removed_at"]) &&
  isLinkId(row.link) &&
  isActor(row.author) &&
  isInstant(row.removed_at)
    ? (row as Removed)
    : null;

/** Whether the table holds this very link. */
const holds = (tx: Transaction, table: TableDeclaration, one: HeldLink): boolean =>
  runIn(
    tx,
    sql`SELECT 1 AS h FROM ${table} WHERE link = ${one.link} AND source = ${one.source} AND person = ${one.person} AND evidence = ${one.evidence} AND sight = ${one.sight} AND author = ${one.author} AND made_at = ${one.made_at}`,
  ).length > 0;

const insert = (tx: Transaction, table: TableDeclaration, one: HeldLink): void => {
  runIn(
    tx,
    sql`INSERT INTO ${table} (link, source, person, evidence, sight, author, made_at) VALUES (${one.link}, ${one.source}, ${one.person}, ${one.evidence}, ${one.sight}, ${one.author}, ${one.made_at})`,
  );
};

/** Records a link's id as one that was issued elsewhere; one that the ledger knows already stays as it is. */
function known(tx: Transaction, link: string): void {
  const recorded = recordId(tx, ROW_ID, must(parseId(ROW_ID, link), "a source link's id"));
  if (!recorded.ok && recorded.code !== "id_spent") must(recorded, "a source link's id");
}

/** Puts back a link that a part says was replaced. It never comes to govern: whoever it named may have been dropped. */
function putReplaced(tx: Transaction, one: HeldLink): void {
  if (holds(tx, SOURCE_LINK_REPLACED, one)) return;
  if (holds(tx, SOURCE_LINK, one)) replaceLink(tx, one.link);
  else insert(tx, SOURCE_LINK_REPLACED, one);
}

/** Puts back a link that governed where the part was made: it governs here unless one held was made later. */
function putGoverning(tx: Transaction, one: HeldLink): void {
  if (holds(tx, SOURCE_LINK, one) || holds(tx, SOURCE_LINK_REPLACED, one)) return;
  const [held] = runIn(
    tx,
    sql`SELECT link, made_at FROM ${SOURCE_LINK} WHERE source = ${one.source} AND person = ${one.person}`,
  );
  if (held !== undefined && text(held.made_at) >= one.made_at) {
    insert(tx, SOURCE_LINK_REPLACED, one);
    return;
  }
  if (held !== undefined) replaceLink(tx, text(held.link));
  insert(tx, SOURCE_LINK, one);
}

/** Writes what a part holds beside what is held here, and answers how many of its rows couldn't be read. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
export function putBackLocked(state: PeopleState, rows: readonly LockedRow[]): number {
  const governing: HeldLink[] = [];
  const replaced: HeldLink[] = [];
  const removed: Removed[] = [];
  let unread = 0;
  const take = <T>(list: T[], one: T | null): void => {
    if (one === null) unread += 1;
    else list.push(one);
  };
  for (const { table, row } of rows) {
    if (table === SOURCE_LINK.name) take(governing, linkFrom(row));
    else if (table === SOURCE_LINK_REPLACED.name) take(replaced, linkFrom(row));
    else take(removed, table === SOURCE_LINK_REMOVED.name ? removedFrom(row) : null);
  }
  // An id expunged here is given to no later link, so nothing of it stays, whatever the clocks of the two said.
  const here = new Set(expunged(state).map(({ link }) => link));
  const elsewhere = [...told(state), ...removed];
  const stays = (one: HeldLink): boolean =>
    !here.has(one.link) && !elsewhere.some(({ link, removed_at }) => link === one.link && one.made_at <= removed_at);
  const written = transact(state.store, { producedBy: PRODUCED_BY, actor: ITSELF }, (tx) => {
    for (const { link } of [...governing, ...replaced, ...removed]) known(tx, link);
    for (const { link, author, removed_at } of removed) {
      runIn(
        tx,
        sql`INSERT INTO ${SOURCE_LINK_REMOVED} (link, author, removed_at) VALUES (${link}, ${author}, ${removed_at}) ON CONFLICT DO NOTHING`,
      );
      for (const table of [SOURCE_LINK, SOURCE_LINK_REPLACED])
        runIn(tx, sql`DELETE FROM ${table} WHERE link = ${link} AND made_at <= ${removed_at}`);
    }
    for (const one of replaced.filter(stays)) putReplaced(tx, one);
    for (const one of governing.filter(stays)) putGoverning(tx, one);
    return accept(true);
  });
  must(written, "a part of a copy");
  return unread;
}

export function peopleLocked(people: People): OwnerLocked<CallContext> {
  const state = PeopleState.of(people);
  return {
    owner: PACKAGE_NAME,
    seen: (call) => seenLocked(state.serve(), call),
    expungings: () => {
      state.serve();
      return told(state).length + expunged(state).length;
    },
    putBack: (rows, _opened: Instant) => putBackLocked(state.serve(), rows),
  };
}
