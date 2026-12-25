R='/home/user/w4-people/packages/substrate/'
def rd(f): return open(f).read()
def wr(f,s): open(f,'w').write(s)
def sub(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a[:90]); return s.replace(a,b)
def cut(s,a,b,new=''):
    i=s.index(a); j=s.index(b,i); return s[:i]+new+s[j:]
O=R+'organisations/'
s=rd(O+'src/readings.ts')
s=sub(s,'LINE_REMOVED, LINE_WITHDRAWAL','LINE_REMOVED, LINE_REMOVED_DOCUMENT, LINE_WITHDRAWAL') if 'LINE_REMOVED, LINE_WITHDRAWAL' in s else sub(s,'  LINE_REMOVED,\n','  LINE_REMOVED,\n  LINE_REMOVED_DOCUMENT,\n')
s=sub(s,'    [LINE_REMOVED.name]: SAYS_NOTHING,\n','    [LINE_REMOVED.name]: SAYS_NOTHING,\n    [LINE_REMOVED_DOCUMENT.name]: SAYS_NOTHING,\n')
wr(O+'src/readings.ts',s)
NEW='''/** What a line is seen by, all of it needed to see the line: the document its passage lies in and the events that
 *  bound it, none for a line that names neither; whether the line is still held, or was expunged; and, of one expunged,
 *  whether the document it was seen by was purged since, so that nobody might see it. That of a line held is judged by
 *  the document, which it names still. */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export type LineSeenBy = {
  readonly held: boolean;
  readonly purged: boolean;
'''
for f in (O+'contract.ts','/home/user/w4-people/docs/engineering/slices/splits/contracts/substrate-organisations.ts'):
    s=rd(f); s=cut(s,'/** What a line is seen by, all of it needed','  readonly documents: readonly Id<string>[];',NEW); wr(f,s)
# ---- people
P=R+'people/'
s=rd(P+'src/tables.ts')
s=sub(s,'''  migrations: readonly Migration[],
) =>
  must(
    declareTable({ name, mode, key, purge: "clear", exportClass, bundleColumn: null, migrations }),''','''  migrations: readonly Migration[],
  bundleColumn: string | null = null,
) =>
  must(
    declareTable({ name, mode, key, purge: "clear", exportClass, bundleColumn, migrations }),''')
s=cut(s,'/** The shape of a table of what is kept of things removed','/** What is kept of each identity claim','''/** The shape of a table of what is kept of things removed for good, each beside its tombstone: an opaque id of its own,
 *  the id the tombstone's key holds, what kind of thing it was, the person it is told of, how many documents it was
 *  seen by, and the events (as JSON). Who removed it, when and on what ground is the tombstone's to say; whom else it
 *  named, or which lines corroborated it, is not kept. */
const removedTable = (name: string, exportClass: ExportClass) =>
  table(
    name,
    exportClass,
    "append-only",
    ["id"],
    created((t) => [
      sql`CREATE TABLE ${t} (id TEXT NOT NULL, item TEXT NOT NULL, what TEXT NOT NULL, person TEXT NOT NULL, documents INTEGER NOT NULL, events TEXT NOT NULL)`,
      sql`CREATE INDEX ${t}_by_person ON ${t} (person)`,
    ]),
  );

/** The shape of a table of the documents that each of those (`kept`, its id) was seen by, a row for each. A purge of a
 *  document takes its rows, so one with fewer than were counted is told to nobody, in a copy put back too, where nothing
 *  else says that anything was purged. */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
const removedDocuments = (name: string, exportClass: ExportClass) =>
  table(
    name,
    exportClass,
    "append-only",
    ["kept", "document"],
    created((t) => [sql`CREATE TABLE ${t} (kept TEXT NOT NULL, document TEXT NOT NULL)`]),
    "document",
  );

''')
s=sub(s,'export const PERSON_REMOVED = removedTable("person_removed", "administrators_only");','export const PERSON_REMOVED = removedTable("person_removed", "administrators_only");\nexport const PERSON_REMOVED_DOCUMENT = removedDocuments("person_removed_document", "administrators_only");')
s=sub(s,'export const CONTACT_REMOVED = removedTable("contact_removed", "never");','export const CONTACT_REMOVED = removedTable("contact_removed", "never");\nexport const CONTACT_REMOVED_DOCUMENT = removedDocuments("contact_removed_document", "never");')
s=sub(s,'  PERSON_REMOVED,\n  CONTACT_REMOVED,\n]','  PERSON_REMOVED,\n  PERSON_REMOVED_DOCUMENT,\n  CONTACT_REMOVED,\n  CONTACT_REMOVED_DOCUMENT,\n]')
wr(P+'src/tables.ts',s)
s=rd(P+'src/readings.ts')
s=sub(s,'IDENTITY_CLAIM, PERSON_FACT, PERSON_REMOVED }','IDENTITY_CLAIM, PERSON_FACT, PERSON_REMOVED, PERSON_REMOVED_DOCUMENT }')
s=sub(s,'    [PERSON_REMOVED.name]: SAYS_NOTHING,\n','    [PERSON_REMOVED.name]: SAYS_NOTHING,\n    [PERSON_REMOVED_DOCUMENT.name]: SAYS_NOTHING,\n')
wr(P+'src/readings.ts',s)
s=rd(P+'src/removed.ts')
s=cut(s,'/** Keeps what is told of something removed','/** The order or the kind of demand','''/** Where what is kept of something removed stands, with the documents it was seen by. */
export type KeptIn = { readonly rows: TableDeclaration; readonly documents: TableDeclaration };
/** Of an identity claim or a person fact but a contact, and of a contact. */
export const KEPT: KeptIn = { rows: PERSON_REMOVED, documents: PERSON_REMOVED_DOCUMENT };
export const KEPT_OF_CONTACT: KeptIn = { rows: CONTACT_REMOVED, documents: CONTACT_REMOVED_DOCUMENT };

/** Keeps what is told of something removed, in the transaction that removes it. */
export function keepRemoved(state: PeopleState, tx: Transaction, where: KeptIn, kept: Kept): void {
  const id = must(allocateId(tx, ROW_ID, state.year(), null), "the id of what is kept");
  const documents = [...new Set(kept.documents)];
  const events = JSON.stringify([...new Set(kept.events)]);
  must(append(tx, where.rows, { ...kept, id, documents: documents.length, events }), "what is kept of something removed");
  for (const document of documents)
    must(append(tx, where.documents, { kept: id, document }), "a document something removed was seen by");
}

/** What something removed was seen by, by the row kept of it. */
function seenBy(state: PeopleState, { documents }: KeptIn, row: Row): SeenBy {
  const left = state
    .rows(sql`SELECT document FROM ${documents} WHERE kept = ${text(row.id)}`)
    .map((one) => text(one.document));
  return { purged: left.length < Number(row.documents), documents: left, events: json(row.events) };
}

''')
s=cut(s,'  const kept = [PERSON_REMOVED','  const place =','''  const kept = [KEPT, KEPT_OF_CONTACT].flatMap((where) =>
    state
      .rows(sql`SELECT * FROM ${where.rows} WHERE person = ${person.id}`)
      .filter((row) => sawAll(state, ctx, seenBy(state, where, row)))
      .flatMap((row) => {
        const from =
          where === KEPT_OF_CONTACT ? CONTACT : row.what === "identity_claim" ? IDENTITY_CLAIM : PERSON_FACT;
        const removed = told(state, from, row);
        return removed === null ? [] : [{ id: text(row.id), removed }];
      }),
  );
''')
s=sub(s,'import { personOf, sawAll } from "./sight.ts";','import { personOf, type SeenBy, sawAll } from "./sight.ts";')
s=sub(s,'import { CONTACT, CONTACT_REMOVED, IDENTITY_CLAIM, PERSON_FACT, PERSON_REMOVED } from "./tables.ts";','import { CONTACT, CONTACT_REMOVED, CONTACT_REMOVED_DOCUMENT, IDENTITY_CLAIM, PERSON_FACT, PERSON_REMOVED, PERSON_REMOVED_DOCUMENT } from "./tables.ts";')
wr(P+'src/removed.ts',s)
s=rd(P+'src/expunge.ts')
s=sub(s,'{ readonly in: TableDeclaration }','{ readonly in: KeptIn }')
s=sub(s,'        in: PERSON_REMOVED,\n','        in: KEPT,\n')
s=sub(s,'in: table === CONTACT ? CONTACT_REMOVED : PERSON_REMOVED,','in: table === CONTACT ? KEPT_OF_CONTACT : KEPT,')
s=sub(s,'/** What an act removes, and what is kept of it, in which table: `null`','/** What an act removes, and what is kept of it, and where: `null`')
s=sub(s,'      const { in: table, ...kept } = removing.kept;\n      keepRemoved(state, tx, table, kept);','      const { in: where, ...kept } = removing.kept;\n      keepRemoved(state, tx, where, kept);')
s=sub(s,'import { type Kept, keepRemoved } from "./removed.ts";','import { KEPT, KEPT_OF_CONTACT, type Kept, type KeptIn, keepRemoved } from "./removed.ts";')
s=sub(s,'  CONTACT_REMOVED,\n','') if '  CONTACT_REMOVED,\n' in s else s.replace('CONTACT_REMOVED, ','')
s=s.replace('  PERSON_REMOVED,\n','').replace('PERSON_REMOVED, ','')
wr(P+'src/expunge.ts',s)
s=rd(P+'src/sight.ts')
s=sub(s,'/** Whether the call may see all that something since removed was seen by. */','''/** What something since removed was seen by, and whether a document of these was purged since. */
export type SeenBy = {
  readonly purged: boolean;
  readonly documents: readonly string[];
  readonly events: readonly string[];
};

/** Whether the call may see all that something since removed was seen by; no call may, once a document was purged. */''')
s=cut(s,'export const sawAll = (','/** Whether the call may see a line','''// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export const sawAll = (state: PeopleState, ctx: CallContext, by: SeenBy): boolean =>
  !by.purged &&
  by.documents.every((document) => seenWhenHeld(state, ctx, document)) &&
  by.events.every((event) => eventSeen(state, ctx, event));

''')
wr(P+'src/sight.ts',s)
s=rd(P+'src/resting.ts')
s=sub(s,'''    if (by === null) return [];
''','''    if (by === null) return [];
    if (by.purged) return ["hidden"];
''')
wr(P+'src/resting.ts',s)
# tests
s=rd(O+'test/workers/expunge.cases.ts')
s=sub(s,'[{ held: true, ...seenBy }, null, null]','[{ held: true, purged: false, ...seenBy }, null, null]')
s=sub(s,'assert.deepEqual([of(id), of(tie)], [{ held: false, ...seenBy }, null]);','''assert.deepEqual([of(id), of(tie)], [{ held: false, purged: false, ...seenBy }, null]);
    value(await purge(w.database, TEAM, { form: "bundle", bundle: doc as never }));
    assert.deepEqual(of(id), { held: false, purged: true, documents: [], events: [event.id] });''')
s=sub(s,'"what a line was seen by is told alike once it is expunged, and nothing is ever told of a declared tie"','"what a line was seen by is told alike once it is expunged, a purge since too, and of a declared tie nothing"')
s=sub(s,'import { casesObject }','import { purge } from "@civicsmith/kernel-store";\nimport { casesObject }')
s=sub(s,'  refusedWith,\n','  refusedWith,\n  TEAM,\n  value,\n')
wr(O+'test/workers/expunge.cases.ts',s)
for q in (O,P):
    f=q+'test/workers/support.ts'; s=rd(f)
    s=sub(s,'export const ZONE = ','/** The name the team\'s store goes by. */\nexport const TEAM = value(parseStoreName("harbor-team"));\nexport const ZONE = ')
    s=sub(s,'value(parseStoreName("harbor-team")), clock','TEAM, clock')
    wr(f,s)
