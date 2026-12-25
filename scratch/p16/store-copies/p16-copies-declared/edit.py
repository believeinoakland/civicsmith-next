import re
def sub(f, pairs):
    s=open(f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,a[:60],s.count(a)); s=s.replace(a,b)
    open(f,'w').write(s)
M='// canon:m99y27 — A source\'s records leave the team only in a complete copy, locked with the passphrases of the members who may see them\n'
J='// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing\n'
X='// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility\n'
s=open('src/tables.ts').read()
a=s.index('/** The governing link from each source'); b=s.index('/** The shape of a table of what is kept of things removed')
s=s[:a]+'''/** The governing link from each source to a person: the link's own opaque id, which every later link of the pair keeps
 *  and by which it is expunged, so that its tombstone names neither end; its evidence, the members who may read it (as
 *  JSON), who linked it and when. */
'''+X+M+'''// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const SOURCE_LINK = table(
  "source_link",
  "leaves_locked",
  "mutable",
  ["link"],
  created((t) => [
    sql`CREATE TABLE ${t} (link TEXT NOT NULL UNIQUE, source TEXT NOT NULL, person TEXT NOT NULL, evidence TEXT NOT NULL, sight TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL, PRIMARY KEY (source, person))`,
    sql`CREATE INDEX ${t}_by_person ON ${t} (person)`,
  ]),
);

/** The links a later link of the same pair replaced, as they stood; answered to no call but as a part of a copy is made
 *  (`seenLocked`). Who replaced one, and when, is what the next of the pair says of itself: said here too, it would
 *  tell a member of a later link that they may not see. Mutable, since what a part of a copy brought is taken out again
 *  where another part says that it was expunged. */
'''+X+M+'''export const SOURCE_LINK_REPLACED = table(
  "source_link_replaced",
  "leaves_locked",
  "mutable",
  ["link"],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, link TEXT NOT NULL, source TEXT NOT NULL, person TEXT NOT NULL, evidence TEXT NOT NULL, sight TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_pair ON ${t} (source, person)`,
    sql`CREATE INDEX ${t}_by_link ON ${t} (link)`,
  ]),
);

/** The links that an opened part of a copy says were expunged where the copy was taken: the link's opaque id, and the
 *  member who expunged it. The tombstone it stands for travels in no copy. Like one it outlives a purge, so that no
 *  part opened later brings the link back. */
'''+J+M+'''export const SOURCE_LINK_REMOVED = table(
  "source_link_removed",
  "leaves_locked",
  "mutable",
  ["link"],
  created((t) => [sql`CREATE TABLE ${t} (link TEXT PRIMARY KEY, author TEXT NOT NULL)`]),
  null,
  "exempt",
);

'''+s[b:]
open('src/tables.ts','w').write(s)
sub('src/tables.ts',[
('Every row is team data a whole-store purge clears. A claim','Every row is team data a whole-store purge clears, but\n// for what a copy says was expunged. A claim'),
('  bundleColumn: string | null = null,\n) =>\n  must(declareTable({ name, mode, key, purge: "clear", exportClass','  bundleColumn: string | null = null,\n  purge: "clear" | "exempt" = "clear",\n) =>\n  must(declareTable({ name, mode, key, purge, exportClass'),
('  SOURCE_LINK_REPLACED,\n  PERSON','  SOURCE_LINK_REPLACED,\n  SOURCE_LINK_REMOVED,\n  PERSON'),
])
sub('src/declare.ts',[('  source_link: "never",\n','  source_link: "leaves_locked",\n  source_link_removed: "leaves_locked",\n'),
('// canon:gmza1f — Each fact about a person travels to another team with its citation\nexport const PEOPLE_E','// canon:gmza1f — Each fact about a person travels to another team with its citation\n'+M+'export const PEOPLE_E')])
p=open('src/people.ts').read()
a=p.index('    if (prior !== undefined) {\n'); b=p.index('    runIn(\n      tx,\n      sql`INSERT INTO ${SOURCE_LINK}')
p=p[:a]+'    if (prior !== undefined) replaceLink(tx, link);\n'+p[b:]
p=p.replace('/** A source link as held. */','''/** Moves the governing link of an id among those replaced, as it stood. */
export function replaceLink(tx: Transaction, link: string): void {
  runIn(
    tx,
    sql`INSERT INTO ${SOURCE_LINK_REPLACED} (link, source, person, evidence, sight, author, made_at) SELECT link, source, person, evidence, sight, author, made_at FROM ${SOURCE_LINK} WHERE link = ${link}`,
  );
  runIn(tx, sql`DELETE FROM ${SOURCE_LINK} WHERE link = ${link}`);
}

/** Whether a source link, as held, names the member among those who may read it. */
'''+X+'''export const namesReader = (row: Row, member: Actor): boolean => json<Actor[]>(row.sight).includes(member);

/** A source link as held. */''')
p=p.replace('  append,\n','').replace('  type TableDeclaration,\n}','  type TableDeclaration,\n  type Transaction,\n}')
p=p.replace('accept(rows.map(linkOf).filter((link) => link.sight.includes(ctx.caller)))','accept(rows.filter((row) => namesReader(row, ctx.caller)).map(linkOf))')
open('src/people.ts','w').write(p)
sub('src/expunge.ts',[
('SELECT link, sight FROM','SELECT link, source, person, sight FROM'),
('!(JSON.parse(text(row.sight)) as string[]).includes(ctx.caller)','!namesReader(row, ctx.caller)'),
('''    const key = { link: text(row.link) };
    const replaced = state.rows(sql`SELECT 1 AS h FROM ${SOURCE_LINK_REPLACED} WHERE link = ${key.link}`);
    return {
      removals: [{ table: SOURCE_LINK, key }, ...(replaced.length > 0 ? [{ table: SOURCE_LINK_REPLACED, key }] : [])],
''','''    // In a copy put back, a link of the pair made before a part was opened has another id than the one the part brought.
    const replaced = state.rows(
      sql`SELECT DISTINCT link FROM ${SOURCE_LINK_REPLACED} WHERE source = ${text(row.source)} AND person = ${text(row.person)}`,
    );
    return {
      removals: [
        { table: SOURCE_LINK, key: { link: text(row.link) } },
        ...replaced.map(({ link }) => ({ table: SOURCE_LINK_REPLACED, key: { link: text(link) } })),
      ],
'''),
('import { factRow, factView } from','import { factRow, factView, namesReader } from'),
])
c=[('''stated for each table whose rows travel: no history, file or text.
 *  The composition root registers it with the package that exports the record. */''','''stated for each table whose rows travel: no history, file or text.
 *  The tables of source links have none, since their rows leave locked (`peopleLocked`). The composition root registers
 *  it with the package that exports the record. */'''),
('above, and one whose ids mark its own rows and are answered as positions alone) and its dependencies. */','above, and one whose ids mark its own rows and are answered as positions, and by `peopleLocked`, alone) and its\n *  dependencies. */'),
('''are exported, each with its citation; contacts and source links never; of whom something removed for good is told,
 *  to administrators alone, and of whom a contact removed is told, never.''','''are exported, each with its citation; contacts never; source links, those a later one replaced among them, only
 *  locked, as `peopleLocked` answers them, and so what an opened part of a copy says was removed of them; of whom
 *  something removed for good is told, to administrators alone, and of whom a contact removed is told, never.'''),
('// canon:gmza1f — Each fact about a person travels to another team with its citation\nexport const PEOPLE_E','// canon:gmza1f — Each fact about a person travels to another team with its citation\n'+M+'export const PEOPLE_E'),
('''    "identity_claim" | "person_fact" | "contact" | "source_link" | "person_removed" | "contact_removed",
''','''    | "identity_claim"
    | "person_fact"
    | "contact"
    | "source_link"
    | "source_link_removed"
    | "person_removed"
    | "contact_removed",
'''),
('  MeaningScope,\n  OwnerReadings,','  MeaningScope,\n  OwnerLocked,\n  OwnerReadings,'),
('import { PEOPLE_READINGS as','import { peopleLocked as peopleLockedImpl } from "./src/locked.ts";\nimport { PEOPLE_READINGS as'),
('/** Takes the handle, and returns the reader by which is told what here rests on','''/** Takes the handle, and returns what this package offers of its tables that leave locked, those of source links, for the
 *  package that makes the source part of a team's copy. A member's part holds each link that `sourceLinksOf` would
 *  answer them in a session of their own, whether or not they are away; of each such pair, the replaced links that named
 *  them too; and of each link they expunged themselves its opaque id and that they did, so that no part of an earlier
 *  copy brings it back once theirs is opened. Nobody else's part says that one was expunged. To any other caller, one
 *  of the assistant's class among them, it answers nothing. Neither a replaced link's row nor its key says that there
 *  were others.
 *
 *  Put back, the latest link of a pair governs, by when it was made, one made here meanwhile among them, and the others
 *  stand as replaced; so a link put back is read by nobody whom a later one held here leaves out. What a part says was
 *  expunged is taken out of what another brought before. `expungings` counts what tells of each expunging here or in a
 *  part opened here, a tombstone or such a word, and only grows. */
'''+M+J+X+'''export const peopleLocked: (people: People) => OwnerLocked<CallContext> = peopleLockedImpl;

/** Takes the handle, and returns the reader by which is told what here rests on'''),
]
sub('contract.ts',c)
