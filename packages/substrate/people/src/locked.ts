// What leaves the team locked, of source links: what of them one member's part of a copy holds, and what a part that
// was opened puts back.
import { type Instant, instantAt, parseId, parseInstant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  allocateId,
  type LockedRow,
  lastWholePurge,
  type OwnerLocked,
  parseActor,
  type Row,
  recordId,
  sql,
  type TableDeclaration,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { People } from "../contract.ts";
import { PACKAGE_NAME, PRODUCED_BY, ROW_ID } from "./declare.ts";
import { type Fingerprint, fingerprintOf, type Pair, readyPair, seal, testerOf } from "./fingerprint.ts";
import { accept, must } from "./outcome.ts";
import { namesReader, openedPrint, replaceLink } from "./people.ts";
import { idText, json, keysAre, memberText, text } from "./shapes.ts";
import { PeopleState, runIn } from "./state.ts";
import { SOURCE_LINK, SOURCE_LINK_READ, SOURCE_LINK_REMOVED, SOURCE_LINK_REPLACED } from "./tables.ts";

/** Whose writes these are: no member's, since the member who opens their part made none of what is in it. */
const ITSELF = must(parseActor(PACKAGE_NAME), "the package's name as an actor");

/** A source link as a part holds it: all that its readers may see, and an opaque id that no other link has, so that it
 *  tells of no other of the same pair. The id its pair has here stays here. */
type HeldLink = Readonly<Record<"version" | "source" | "person" | "evidence" | "sight" | "author" | "made_at", string>>;
const COLUMNS = ["version", "source", "person", "evidence", "sight", "author", "made_at"] as const;

/** One that was replaced, and the link that governed its pair as the part was made, which its reader sees too. */
type ReplacedLink = HeldLink & { readonly under: string };

/** That a link was expunged: its own id, who could read it (each of them saw the others named) and when it was made. */
type Removed = Readonly<Record<"version" | "sight" | "made_at", string>>;

/** The same as a part holds it, with the fingerprint of the pair and the removal's own key, or neither. */
type HeldRemoval = Removed & (Fingerprint | { readonly print: null; readonly key: null });

/** All of a pair's links that were made until an instant: how far an expunging reaches. */
type Reach = Pair & { readonly made_at: string };

/** Keeps that a link was expunged, once. One that is held without a fingerprint that this installation's key opens gets
 *  the one given, whichever comes first. Answers whether it has one only now. */
function keepRemoval(state: PeopleState, tx: Transaction, link: Removed, made: Fingerprint | null): boolean {
  const { version, sight, made_at } = link;
  const [held] = runIn(tx, sql`SELECT sealed_under FROM ${SOURCE_LINK_REMOVED} WHERE version = ${version}`);
  const { print, sealed, sealed_under } = seal(state.linkKey, version, made);
  if (held === undefined)
    runIn(
      tx,
      sql`INSERT INTO ${SOURCE_LINK_REMOVED} (version, sight, made_at, print, sealed, sealed_under) VALUES (${version}, ${sight}, ${made_at}, ${print}, ${sealed}, ${sealed_under})`,
    );
  else if (made === null || held.sealed_under === sealed_under) return false;
  else
    runIn(
      tx,
      sql`UPDATE ${SOURCE_LINK_REMOVED} SET print = ${print}, sealed = ${sealed}, sealed_under = ${sealed_under} WHERE version = ${version}`,
    );
  return made !== null;
}

/** Keeps of a link that is expunged its id, who could read it, when it was made, and the fingerprint of its pair. Whom
 *  it joined is kept nowhere. */
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
export const keepRemovedLink = (state: PeopleState, tx: Transaction, link: Removed & Pair): boolean =>
  keepRemoval(state, tx, link, fingerprintOf(state.linkKey, link.version, link));

const isRemoved = (tx: Transaction, version: string): boolean =>
  runIn(tx, sql`SELECT 1 AS h FROM ${SOURCE_LINK_REMOVED} WHERE version = ${version}`).length > 0;

/** What a member's part of a copy holds of source links. A replaced link is seen by whoever it named, while the one
 *  that governs names them still: one who was dropped is answered as if none were held. That a link was expunged is
 *  told to whoever it named, since a part of theirs of an earlier copy may hold it; with it goes the key its fingerprint
 *  was made under, opened, or neither where that can't be opened. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
// canon:gg6zb4 — Members' ties, the link from a source to a person, and a hidden project's rows stay out of what the assistant may read
export function seenLocked(state: PeopleState, ctx: CallContext): readonly LockedRow[] {
  if (ctx.class !== "interface" || (ctx.session === null && !ctx.away)) return [];
  const named = (rows: readonly Row[]) => rows.filter((row) => namesReader(state, row, ctx.caller));
  const governing = named(
    state.rows(
      sql`SELECT version, source, person, evidence, sight, author, made_at FROM ${SOURCE_LINK} ORDER BY version`,
    ),
  );
  const replaced = governing.flatMap(({ version, source, person }) =>
    named(
      state.rows(
        sql`SELECT version, source, person, evidence, sight, author, made_at FROM ${SOURCE_LINK_REPLACED} WHERE source = ${text(source)} AND person = ${text(person)} ORDER BY version`,
      ),
    ).map((row) => ({ ...row, under: text(version) })),
  );
  const removed = named(state.rows(sql`SELECT * FROM ${SOURCE_LINK_REMOVED} ORDER BY version`)).map((row) => {
    const { version, sight, made_at } = row as Removed;
    return { version, sight, made_at, ...(openedPrint(state, row) ?? { print: null, key: null }) };
  });
  const locked = (table: TableDeclaration, rows: readonly Row[]): readonly LockedRow[] =>
    rows.map((row) => ({ table: table.name, key: text(row.version), row }));
  const versions = new Set([...governing, ...(replaced as readonly Row[])].map((row) => text(row.version)));
  const reads = state
    .rows(sql`SELECT read, version, by_member, at FROM ${SOURCE_LINK_READ} ORDER BY at, read`)
    .filter((row) => versions.has(text(row.version)));
  return [
    ...reads.map((row) => ({ table: SOURCE_LINK_READ.name, key: text(row.read), row })),
    ...locked(SOURCE_LINK, governing),
    ...locked(SOURCE_LINK_REPLACED, replaced),
    ...locked(SOURCE_LINK_REMOVED, removed),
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

/** Whether a text is an instant to the millisecond, as every link's is written, so that two compare as text. */
const isInstant = (value: unknown): boolean => {
  const read = parseInstant(value);
  return read.ok && instantAt(Date.parse(read.value), "millisecond") === value;
};

const isLinkId = (value: unknown): boolean => parseId(ROW_ID, value).ok;

/** A link from a part, or `null` where it can't be read as one. */
const linkFrom = (row: Row): HeldLink | null =>
  keysAre(row, COLUMNS) &&
  isLinkId(row.version) &&
  idText(row.source) !== null &&
  idText(row.person) !== null &&
  memberText(row.evidence) === row.evidence &&
  isSight(row.sight) &&
  isActor(row.author) &&
  isInstant(row.made_at)
    ? (row as HeldLink)
    : null;

const replacedFrom = ({ under, ...row }: Row): ReplacedLink | null => {
  const link = linkFrom(row);
  return link !== null && isLinkId(under) ? { ...link, under: text(under) } : null;
};

const isHex = (value: unknown, characters: number): boolean =>
  typeof value === "string" && value.length === characters && /^[0-9a-f]+$/.test(value);

const removalFrom = (row: Row): HeldRemoval | null =>
  keysAre(row, ["version", "sight", "made_at", "print", "key"]) &&
  isLinkId(row.version) &&
  isSight(row.sight) &&
  isInstant(row.made_at) &&
  (row.print === null ? row.key === null : isHex(row.print, 68) && isHex(row.key, 64))
    ? (row as HeldRemoval)
    : null;

/** That a link was read, as a part holds it. */
type HeldReading = Readonly<Record<"read" | "version" | "by_member" | "at", string>>;
const readingFrom = (row: Row): HeldReading | null =>
  keysAre(row, ["read", "version", "by_member", "at"]) &&
  isLinkId(row.read) &&
  isLinkId(row.version) &&
  isActor(row.by_member) &&
  parseInstant(row.at).ok
    ? (row as HeldReading)
    : null;
/** Puts a part's readings beside the links held once the rest of it is in; one of a link that isn't held is left out. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
function placeReadings(tx: Transaction, readings: readonly HeldReading[]): void {
  for (const { read, version, by_member, at } of readings) {
    if (runIn(tx, sql`SELECT 1 AS h FROM ${SOURCE_LINK_READ} WHERE read = ${read}`).length > 0) continue;
    const [held] = [SOURCE_LINK, SOURCE_LINK_REPLACED].flatMap((table) =>
      runIn(tx, sql`SELECT link FROM ${table} WHERE version = ${version}`),
    );
    if (held === undefined) continue;
    known(tx, read);
    runIn(
      tx,
      sql`INSERT INTO ${SOURCE_LINK_READ} (read, link, version, by_member, at) VALUES (${read}, ${text(held.link)}, ${version}, ${by_member}, ${at})`,
    );
  }
}

/** Records a link's id as one that was issued elsewhere; one that the ledger knows already stays as it is. */
function known(tx: Transaction, version: string): void {
  const recorded = recordId(tx, ROW_ID, must(parseId(ROW_ID, version), "a source link's id"));
  if (!recorded.ok && recorded.code !== "id_spent") must(recorded, "a source link's id");
}

const pairOf = ({ source, person }: Row): string => JSON.stringify([source, person]);

/** The id by which a pair's links are expunged here, which none of a part's rows says; a new one where none is held. */
function pairId(state: PeopleState, tx: Transaction, { source, person }: Pair): string {
  for (const table of [SOURCE_LINK, SOURCE_LINK_REPLACED]) {
    const [held] = runIn(tx, sql`SELECT link FROM ${table} WHERE source = ${source} AND person = ${person} LIMIT 1`);
    if (held !== undefined) return text(held.link);
  }
  return must(allocateId(tx, ROW_ID, state.year(), null), "a source link's id");
}

/** What a part brought that wasn't known here: the pairs of its links (as `pairOf`), the removals whose fingerprint can
 *  be tested only now (their ids), and how far those reach whose own link the part holds. */
type Brought = { readonly pairs: Set<string>; readonly removals: Set<string>; readonly reaches: Reach[] };

/** Puts a part's link among the replaced ones, for `settle` to judge which of its pair governs, and with it the link it
 *  stood under, if any. One that was expunged stays out, and says whom it joined where that couldn't be tested yet.
 *  `false` where that id is another link's here, which stays as it is. */
function place(
  state: PeopleState,
  tx: Transaction,
  brought: Brought,
  { one, under }: { readonly one: HeldLink; readonly under: string | null },
): boolean {
  if (isRemoved(tx, one.version)) {
    if (keepRemovedLink(state, tx, one)) brought.reaches.push(one);
    return true;
  }
  const holding = (table: TableDeclaration) => runIn(tx, sql`SELECT * FROM ${table} WHERE version = ${one.version}`)[0];
  const governing = holding(SOURCE_LINK);
  const held = governing ?? holding(SOURCE_LINK_REPLACED);
  if (held === undefined) {
    known(tx, one.version);
    brought.pairs.add(pairOf(one));
    runIn(
      tx,
      sql`INSERT INTO ${SOURCE_LINK_REPLACED} (version, link, source, person, evidence, sight, author, made_at, under) VALUES (${one.version}, ${pairId(state, tx, one)}, ${one.source}, ${one.person}, ${one.evidence}, ${one.sight}, ${one.author}, ${one.made_at}, '[]')`,
    );
  } else if (COLUMNS.some((name) => held[name] !== one[name])) return false;
  if (under === null) return true;
  if (governing !== undefined) replaceLink(tx, one.version);
  const [row] = runIn(tx, sql`SELECT under FROM ${SOURCE_LINK_REPLACED} WHERE version = ${one.version}`);
  const all = JSON.stringify([...new Set([...json<string[]>(row?.under), under])].sort());
  runIn(tx, sql`UPDATE ${SOURCE_LINK_REPLACED} SET under = ${all} WHERE version = ${one.version}`);
  return true;
}

/** How far the removals held here reach by their fingerprints, among the links held. Each was tested already against
 *  every pair held as it came, so a removal new here is tested against every pair, and any other against the pairs that
 *  the part brought. A link made too late to be reached is passed over. */
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
function reachedByPrint(state: PeopleState, tx: Transaction, { pairs, removals }: Brought): readonly Reach[] {
  if (pairs.size === 0 && removals.size === 0) return [];
  const held = runIn(
    tx,
    sql`SELECT source, person, min(made_at) AS made_at FROM (SELECT source, person, made_at FROM ${SOURCE_LINK} UNION ALL SELECT source, person, made_at FROM ${SOURCE_LINK_REPLACED}) GROUP BY source, person`,
  ).map((row) => {
    const pair = readyPair(row as Pair);
    return { ...pair, made_at: text(row.made_at), isNew: pairs.has(pairOf(row)) };
  });
  const came = held.filter((pair) => pair.isNew);
  return runIn(tx, sql`SELECT * FROM ${SOURCE_LINK_REMOVED}`).flatMap((row) => {
    const made_at = text(row.made_at);
    const tested = removals.has(text(row.version)) ? held : came;
    const fingerprint = tested.length === 0 ? null : openedPrint(state, row);
    if (fingerprint === null) return [];
    const isOfThis = testerOf(fingerprint);
    const met = tested.find((pair) => pair.made_at <= made_at && isOfThis(pair));
    return met === undefined ? [] : [{ source: met.source, person: met.person, made_at }];
  });
}

/** Takes out what was expunged: the links that a removal held here names or reaches, and with each what it had replaced
 *  and every link of its pair made until then, since an expunging is of all a pair had. Each is kept as one expunged.
 *  Answers the links that went. */
function takeOut(state: PeopleState, tx: Transaction, reaches: readonly Reach[]): readonly Reach[] {
  const gone: Reach[] = [];
  const remaining = [...reaches];
  const take = (rows: readonly Row[]): void => {
    for (const row of rows as readonly (Removed & Pair)[]) {
      keepRemovedLink(state, tx, row);
      for (const table of [SOURCE_LINK, SOURCE_LINK_REPLACED, SOURCE_LINK_READ])
        runIn(tx, sql`DELETE FROM ${table} WHERE version = ${row.version}`);
      gone.push(row);
      remaining.push(row);
    }
  };
  do {
    for (const { source, person, made_at } of remaining.splice(0))
      for (const table of [SOURCE_LINK, SOURCE_LINK_REPLACED])
        take(
          runIn(
            tx,
            sql`SELECT version, source, person, sight, made_at FROM ${table} WHERE source = ${source} AND person = ${person} AND made_at <= ${made_at}`,
          ),
        );
    take(
      runIn(
        tx,
        sql`SELECT version, source, person, sight, made_at FROM ${SOURCE_LINK} WHERE version IN (SELECT version FROM ${SOURCE_LINK_REMOVED})`,
      ),
    );
    take(
      runIn(
        tx,
        sql`SELECT version, source, person, sight, made_at FROM ${SOURCE_LINK_REPLACED} AS r WHERE version IN (SELECT version FROM ${SOURCE_LINK_REMOVED}) OR EXISTS (SELECT 1 FROM json_each(r.under) AS u JOIN ${SOURCE_LINK_REMOVED} AS x ON x.version = u.value)`,
      ),
    );
  } while (remaining.length > 0);
  return gone;
}

/** Lets the latest link of a pair govern, by when it was made, of those that no part or act says were replaced: whoever
 *  one of these named may have been dropped. */
function settle(tx: Transaction, { source, person }: Pair): void {
  const [held] = runIn(
    tx,
    sql`SELECT version, made_at FROM ${SOURCE_LINK} WHERE source = ${source} AND person = ${person}`,
  );
  // Parts that each say the other's link was replaced would leave none; then the latest governs, so that whatever is
  // held can be read by somebody, and expunged.
  const [latest] = runIn(
    tx,
    sql`SELECT version, made_at, under FROM ${SOURCE_LINK_REPLACED} WHERE source = ${source} AND person = ${person} ORDER BY under <> '[]', made_at DESC, version DESC LIMIT 1`,
  );
  if (latest === undefined) return;
  if (held !== undefined) {
    const order = (row: Row) => `${text(row.made_at)} ${text(row.version)}`;
    if (latest.under !== "[]" || order(latest) < order(held)) return;
    replaceLink(tx, text(held.version));
  }
  runIn(
    tx,
    sql`INSERT INTO ${SOURCE_LINK} (version, link, source, person, evidence, sight, author, made_at) SELECT version, link, source, person, evidence, sight, author, made_at FROM ${SOURCE_LINK_REPLACED} WHERE version = ${text(latest.version)}`,
  );
  runIn(tx, sql`DELETE FROM ${SOURCE_LINK_REPLACED} WHERE version = ${text(latest.version)}`);
}

/** Writes what a part holds beside what is held here, and answers how many of its rows couldn't be read. What is held
 *  afterwards is the same in whatever order parts are opened. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
// canon:0c6kn6 — Purge
export function putBackLocked(state: PeopleState, rows: readonly LockedRow[]): number {
  const read = <T>(table: TableDeclaration, from: (row: Row) => T | null): readonly T[] =>
    rows
      .filter((one) => one.table === table.name)
      .map(({ row }) => from(row))
      .filter((one) => one !== null);
  const governing = read(SOURCE_LINK, linkFrom);
  const replaced = read(SOURCE_LINK_REPLACED, replacedFrom);
  const removed = read(SOURCE_LINK_REMOVED, removalFrom);
  const readings = read(SOURCE_LINK_READ, readingFrom);
  // A copy is put back only where nothing was ever purged. So a purge here came after it, and took every link of its
  // parts with the people they lead to: each is read and left out, and what was expunged stays out.
  const isPurged = lastWholePurge(state.store) !== null;
  const written = transact(state.store, { producedBy: PRODUCED_BY, actor: ITSELF }, (tx) => {
    const brought: Brought = { pairs: new Set(), removals: new Set(), reaches: [] };
    for (const one of removed) {
      known(tx, one.version);
      if (keepRemoval(state, tx, one, one.print === null ? null : one)) brought.removals.add(one.version);
    }
    const governed = governing.filter((one) => isPurged || place(state, tx, brought, { one, under: null }));
    const over = new Map(governed.map((one) => [one.version, pairOf(one)]));
    const under = replaced.filter(
      (one) =>
        over.get(one.under) === pairOf(one) && (isPurged || place(state, tx, brought, { one, under: one.under })),
    );
    const gone = takeOut(state, tx, [...brought.reaches, ...reachedByPrint(state, tx, brought)]);
    const touched = new Map([...governed, ...gone].map((one) => [pairOf(one), one]));
    for (const pair of touched.values()) settle(tx, pair);
    placeReadings(tx, readings);
    return accept(removed.length + governed.length + under.length + readings.length);
  });
  return rows.length - must(written, "a part of a copy");
}

export function peopleLocked(people: People): OwnerLocked<CallContext> {
  const state = PeopleState.of(people);
  return {
    owner: PACKAGE_NAME,
    seen: (call) => seenLocked(state.serve(), call),
    expungings: () => Number(state.serve().rows(sql`SELECT count(*) AS n FROM ${SOURCE_LINK_REMOVED}`)[0]?.n),
    putBack: (rows, _opened: Instant) => putBackLocked(state.serve(), rows),
  };
}
