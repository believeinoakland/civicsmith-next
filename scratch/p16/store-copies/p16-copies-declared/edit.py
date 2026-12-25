import re
R='/home/user/p16-copies-declared/packages/substrate/people/'
def sub(f,pairs):
    s=open(R+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,a[:60],s.count(a)); s=s.replace(a,b)
    open(R+f,'w').write(s)

# ---- locked.ts
s=open(R+'src/locked.ts').read()
i=s.index('/** The most tombstones read at a time. */')
j=s.index('const isActor = ')
top='''// What leaves the team locked, of source links: what of them one member's part of a copy holds, and what a part that was
// opened puts back.
import { type Instant, instantAt, parseId, parseInstant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  allocateId,
  append,
  type LockedRow,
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
import { accept, must } from "./outcome.ts";
import { namesReader, replaceLink } from "./people.ts";
import { idText, json, keysAre, memberText, text } from "./shapes.ts";
import { PeopleState, runIn } from "./state.ts";
import { SOURCE_LINK, SOURCE_LINK_REMOVED, SOURCE_LINK_REPLACED } from "./tables.ts";

/** Whose writes these are: no member's, since the member who opens their part made none of what is in it. */
const ITSELF = must(parseActor(PACKAGE_NAME), "the package's name as an actor");

/** A source link as a part holds it: all that its readers may see, and an opaque id that no other link has, so that it
 *  tells of no other of the same pair. The id its pair has here stays here. */
type HeldLink = Readonly<
  Record<"version" | "source" | "person" | "evidence" | "sight" | "author" | "made_at", string>
>;
const COLUMNS = ["version", "source", "person", "evidence", "sight", "author", "made_at"] as const;

/** One that was replaced, and the link that governed its pair as the part was made, which its reader sees too. */
type ReplacedLink = HeldLink & { readonly under: string };

/** That a link was expunged, and who could read it: each of them saw the others named. */
type Removed = { readonly version: string; readonly sight: string };

/** Keeps that a link was expunged, once. */
export function keepRemovedLink(tx: Transaction, { version, sight }: Removed): void {
  if (!isRemoved(tx, version))
    must(append(tx, SOURCE_LINK_REMOVED, { version, sight }), "that a source link was expunged");
}

const isRemoved = (tx: Transaction, version: string): boolean =>
  runIn(tx, sql`SELECT 1 AS h FROM ${SOURCE_LINK_REMOVED} WHERE version = ${version}`).length > 0;

/** What a member's part of a copy holds of source links. A replaced link is seen by whoever it named, while the one that
 *  governs names them still: one who was dropped is answered as if none were held. That a link was expunged is told to
 *  whoever it named, since a part of theirs of an earlier copy may hold it. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
// canon:gg6zb4 — Members' ties, the link from a source to a person, and a hidden project's rows stay out of what the assistant may read
export function seenLocked(state: PeopleState, ctx: CallContext): readonly LockedRow[] {
  if (ctx.class !== "interface" || (ctx.session === null && !ctx.away)) return [];
  const named = (rows: readonly Row[]) => rows.filter((row) => namesReader(row, ctx.caller));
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
  const removed = named(state.rows(sql`SELECT version, sight FROM ${SOURCE_LINK_REMOVED} ORDER BY version`));
  const locked = (table: TableDeclaration, rows: readonly Row[]): readonly LockedRow[] =>
    rows.map((row) => ({ table: table.name, key: text(row.version), row }));
  return [
    ...locked(SOURCE_LINK, governing),
    ...locked(SOURCE_LINK_REPLACED, replaced),
    ...locked(SOURCE_LINK_REMOVED, removed),
  ];
}

'''
mid=s[j:s.index('const isInstant = ')]
rest='''/** Whether a text is an instant to the millisecond, as every link's is written, so that two compare as text. */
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

const removedFrom = (row: Row): Removed | null =>
  keysAre(row, ["version", "sight"]) && isLinkId(row.version) && isSight(row.sight) ? (row as Removed) : null;

/** Records a link's id as one that was issued elsewhere; one that the ledger knows already stays as it is. */
function known(tx: Transaction, version: string): void {
  const recorded = recordId(tx, ROW_ID, must(parseId(ROW_ID, version), "a source link's id"));
  if (!recorded.ok && recorded.code !== "id_spent") must(recorded, "a source link's id");
}

type Pair = { readonly source: string; readonly person: string };
const pairOf = ({ source, person }: Row): string => JSON.stringify([source, person]);

/** The id by which a pair's links are expunged here, which none of a part's rows says; a new one where none is held. */
function pairId(state: PeopleState, tx: Transaction, { source, person }: Pair): string {
  for (const table of [SOURCE_LINK, SOURCE_LINK_REPLACED]) {
    const [held] = runIn(tx, sql`SELECT link FROM ${table} WHERE source = ${source} AND person = ${person} LIMIT 1`);
    if (held !== undefined) return text(held.link);
  }
  return must(allocateId(tx, ROW_ID, state.year(), null), "a source link's id");
}

/** Puts a part's link among the replaced ones, for `settle` to judge which of its pair governs, and with it the link it
 *  stood under, if any. `false` where that id is another link's here, which stays as it is. */
function place(state: PeopleState, tx: Transaction, one: HeldLink, under: string | null): boolean {
  if (isRemoved(tx, one.version)) return true;
  const holding = (table: TableDeclaration) => runIn(tx, sql`SELECT * FROM ${table} WHERE version = ${one.version}`)[0];
  const governing = holding(SOURCE_LINK);
  const held = governing ?? holding(SOURCE_LINK_REPLACED);
  if (held === undefined) {
    known(tx, one.version);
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

/** Takes out what was expunged, and what had been replaced by such a link: an expunging is of all a pair had. Answers
 *  the pairs that lost a link. */
function takeOut(tx: Transaction): readonly Pair[] {
  for (;;) {
    const with_ = runIn(
      tx,
      sql`SELECT r.version, r.sight FROM ${SOURCE_LINK_REPLACED} AS r WHERE EXISTS (SELECT 1 FROM json_each(r.under) AS u JOIN ${SOURCE_LINK_REMOVED} AS x ON x.version = u.value) AND r.version NOT IN (SELECT version FROM ${SOURCE_LINK_REMOVED})`,
    );
    if (with_.length === 0) break;
    for (const row of with_) keepRemovedLink(tx, row as Removed);
  }
  return [SOURCE_LINK, SOURCE_LINK_REPLACED].flatMap(
    (table) =>
      runIn(
        tx,
        sql`DELETE FROM ${table} WHERE version IN (SELECT version FROM ${SOURCE_LINK_REMOVED}) RETURNING source, person`,
      ) as readonly Pair[],
  );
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
export function putBackLocked(state: PeopleState, rows: readonly LockedRow[]): number {
  const read = <T>(table: TableDeclaration, from: (row: Row) => T | null): readonly T[] =>
    rows
      .filter((one) => one.table === table.name)
      .map(({ row }) => from(row))
      .filter((one) => one !== null);
  const governing = read(SOURCE_LINK, linkFrom);
  const replaced = read(SOURCE_LINK_REPLACED, replacedFrom);
  const removed = read(SOURCE_LINK_REMOVED, removedFrom);
  const written = transact(state.store, { producedBy: PRODUCED_BY, actor: ITSELF }, (tx) => {
    for (const one of removed) {
      known(tx, one.version);
      keepRemovedLink(tx, one);
    }
    const governed = governing.filter((one) => place(state, tx, one, null));
    const over = new Map(governed.map((one) => [one.version, pairOf(one)]));
    const under = replaced.filter((one) => over.get(one.under) === pairOf(one) && place(state, tx, one, one.under));
    const touched = new Map([...governed, ...takeOut(tx)].map((one) => [pairOf(one), one]));
    for (const pair of touched.values()) settle(tx, pair);
    return accept(removed.length + governed.length + under.length);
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
'''
rest=rest.replace('with_','gone')
open(R+'src/locked.ts','w').write(top+mid+rest)

# ---- people.ts
s=open(R+'src/people.ts').read()
a=s.index('/** Moves the governing link of an id'); b=s.index('/** Whether a source link, as held, names')
s=s[:a]+'''/** Moves a governing link among those replaced, as it stood; what it is replaced by is the caller's to say. */
export function replaceLink(tx: Transaction, version: string): void {
  runIn(
    tx,
    sql`INSERT INTO ${SOURCE_LINK_REPLACED} (version, link, source, person, evidence, sight, author, made_at, under) SELECT version, link, source, person, evidence, sight, author, made_at, '[]' FROM ${SOURCE_LINK} WHERE version = ${version}`,
  );
  runIn(tx, sql`DELETE FROM ${SOURCE_LINK} WHERE version = ${version}`);
}

'''+s[b:]
a=s.index('    const link = text(prior?.link'); b=s.index('    return accept(linkOf(runIn(tx')
s=s[:a]+'''    const allocated = () => must(allocate(tx, ROW_ID, state.year(), null), "a source link's id");
    const version = allocated();
    const link = text(prior?.link ?? allocated());
    if (prior !== undefined) {
      replaceLink(tx, text(prior.version));
      runIn(
        tx,
        sql`UPDATE ${SOURCE_LINK_REPLACED} SET under = ${JSON.stringify([version])} WHERE link = ${link} AND under = '[]'`,
      );
    }
    runIn(
      tx,
      sql`INSERT INTO ${SOURCE_LINK} (version, link, source, person, evidence, sight, author, made_at) VALUES (${version}, ${link}, ${source}, ${person.id}, ${evidence}, ${JSON.stringify(sight)}, ${ctx.caller}, ${at})`,
    );
'''+s[b:]
open(R+'src/people.ts','w').write(s)

# ---- tables.ts
s=open(R+'src/tables.ts').read()
def cut(s,a,b,new):
    i=s.index(a); return s[:i]+new+s[s.index(b,i):]
s=cut(s,"/** The governing link from each source","// canon:3jyfzs",'''/** The governing link from each source to a person: an opaque id of its own (`version`), by which a part of a copy
 *  tells it apart; the pair's (`link`), which every link of the pair has here and by which they are expunged, so that
 *  the tombstone names neither end, and which no part holds; its evidence, the members who may read it (as JSON), who
 *  linked it and when. */
''')
s=s.replace("sql`CREATE TABLE ${t} (link TEXT NOT NULL UNIQUE, source","sql`CREATE TABLE ${t} (version TEXT NOT NULL UNIQUE, link TEXT NOT NULL UNIQUE, source")
s=cut(s,"/** The links a later link of the same pair replaced","// canon:3jyfzs",'''/** The links that a later one of the same pair stands over, as they stood; answered to no call but as a part of a copy
 *  is made (`seenLocked`). `under` holds the ids of the links known to have replaced it (as JSON), by an act here or by
 *  what an opened part says; none, where it only came later by an opened part, and may govern again. Mutable, since
 *  what a part brought is taken out again where another part says that it was expunged. */
''')
s=s.replace("(seq INTEGER PRIMARY KEY, link TEXT NOT NULL, source TEXT NOT NULL, person TEXT NOT NULL, evidence TEXT NOT NULL, sight TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)","(version TEXT PRIMARY KEY, link TEXT NOT NULL, source TEXT NOT NULL, person TEXT NOT NULL, evidence TEXT NOT NULL, sight TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL, under TEXT NOT NULL)")
s=cut(s,"/** The links that an opened part of a copy says","// canon:j3d8gp",'''/** The links that were expunged, here or as an opened part of a copy says: the link's own opaque id, and the members it
 *  named (as JSON), whose parts of a later copy say so. The tombstone travels in no copy. Like one it outlives a purge,
 *  so that no part opened later brings the link back. */
''')
i=s.index('export const SOURCE_LINK_REMOVED'); t=s[i:]
t=t.replace('"mutable",\n  ["link"]','"append-only",\n  ["version"]',1).replace("(link TEXT PRIMARY KEY, author TEXT NOT NULL, removed_at TEXT NOT NULL)","(version TEXT PRIMARY KEY, sight TEXT NOT NULL)",1)
s=s[:i]+t
s=s.replace('''// People's tables in the meaning scope, under no project. Every row is team data a whole-store purge clears, but
// for what a copy says was expunged. A claim and
// a person fact are never changed in place but by their withdrawal, kept with them; the tables an expunging reaches
// declare the key it names, so its tombstone holds no content.
''','''// People's tables in the meaning scope, under no project. Every row is team data a whole-store purge clears, but for
// what says that a source link was expunged. A claim and a person fact are never changed in place but by their
// withdrawal, kept with them; the tables an expunging reaches declare the key it names, so its tombstone holds no
// content.
''')
open(R+'src/tables.ts','w').write(s)

# ---- expunge.ts
s=open(R+'src/expunge.ts').read()
s=cut(s,"/** What an act removes, and what is kept","/** Whether an active profile",'''/** What an act removes, and what is kept of it, and where: of a source link, only which links went and who could read
 *  each. */
type Removing = { readonly removals: readonly Removal[] } & (
  | { readonly kept: Kept & { readonly in: KeptIn } }
  | { readonly links: readonly Row[] }
);

''')
s=cut(s,"      sql`SELECT link, source, person, sight FROM","  }\n  return \"arguments_malformed\"",'''      sql`SELECT link, version, sight FROM ${SOURCE_LINK} WHERE source = ${String(item.source)} AND person = ${String(item.person)}`,
    );
    if (row === undefined || !namesReader(row, ctx.caller)) return "source_unknown";
    const key = { link: text(row.link) };
    const replaced = state.rows(sql`SELECT version, sight FROM ${SOURCE_LINK_REPLACED} WHERE link = ${key.link}`);
    return {
      removals: [{ table: SOURCE_LINK, key }, ...(replaced.length > 0 ? [{ table: SOURCE_LINK_REPLACED, key }] : [])],
      links: [row, ...replaced],
    };
''')
s=cut(s,"    if (removing.kept !== null) {","    return accept({ expunged: true",'''    if ("kept" in removing) {
      const { in: where, ...kept } = removing.kept;
      keepRemoved(state, tx, where, kept);
    } else for (const { version, sight } of removing.links) keepRemovedLink(tx, { version: text(version), sight: text(sight) });
''')
s=s.replace('import { accept, refuse } from "./outcome.ts";','import { keepRemovedLink } from "./locked.ts";\nimport { accept, refuse } from "./outcome.ts";')
open(R+'src/expunge.ts','w').write(s)
