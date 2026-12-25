import re,sys
R='/home/user/p16-copy-kinds/packages/'
def ed(f,*prs):
    p=R+f; s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(f,s.count(a),a[:90])
        s=s.replace(a,b)
    open(p,'w').write(s)
K='// canon:5871np — A team\'s copy is complete with an administrator\'s signature, and a reduced one without\n'
ed('slice/export/contract.ts',
('// said of itself','// said of itself') if False else
('says of itself. What never travels is named, never left out in silence, and nothing is told of its rows but to the\n// member who wrote them. Every export is logged','says of itself. Every copy says which kind it is; those made here are reduced ones, without a source\'s records. What\n// does not travel is named, never left out in silence, and nothing is told of its rows but to the member who wrote them.\n// Every export is logged'),
('  leftOutNotices as leftOutNoticesImpl,\n','  leftOutNotices as leftOutNoticesImpl,\n'),
('  isWholeHistory as isWholeHistoryImpl,\n','  isWholeHistory as isWholeHistoryImpl,\n  kindOf as kindOfImpl,\n'),
('/** Takes a reason, and begins an export: it writes','''/** The kind of a team's copy: `complete`, which an administrator signs for and which holds a source's records, locked;
 *  or `reduced`, which holds none of them. Every copy made here is `reduced`. */
'''+K+'''export type TeamCopyKind = "complete" | "reduced";

/** Takes a reason, and begins an export: it writes'''),
('and answers the export, when it ends, and every table every scope declares, read\n *  afresh.','and answers the export, its kind, when it ends, and every table every scope\n *  declares, read afresh.'),
('''The act is reasoned, no rung being assigned it, and its effect cannot be taken back
 *  outside the record. */
// canon:cvdzrd — A full export of the working record needs the root of trust
''','''The act is reasoned, no rung being assigned it, and its effect cannot be taken back
 *  outside the record.
 *
 *  The kind is always `reduced`, and nothing given asks for another, since no complete copy can be made yet. A reduced
 *  copy leaves out who a source is and what is held of them, and the words that show a document to be genuine where
 *  they may name somebody. */
// canon:cvdzrd — A full export of the working record needs the root of trust
'''+K),
('  { readonly export: ExportId; readonly ends: Instant; readonly tables: readonly TableStated[] },\n','''  {
    readonly export: ExportId;
    readonly kind: TeamCopyKind;
    readonly ends: Instant;
    readonly tables: readonly TableStated[];
  },
'''),
('/** An export\'s manifest: its form and id, the producing team','/** An export\'s manifest: its form and id, its kind (`kindOf`), the producing team'),
('''  readonly export: ExportId;
  readonly team: TeamSlug | null;
  readonly producedBy''','''  readonly export: ExportId;
  readonly kind?: TeamCopyKind;
  readonly team: TeamSlug | null;
  readonly producedBy'''),
('''// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
export type ExportManifest = {''','''// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
'''+K+'''export type ExportManifest = {'''),
('/** Takes an export of which everything has been taken, makes its manifest','''/** Takes a manifest, and returns the kind of its copy: a manifest made before exports said it states none, and its copy
 *  is `reduced`. What a reduced copy leaves out follows from its kind (`beginExport`) and from the class of each table
 *  stated, and is said nowhere else in it. */
'''+K+'''export const kindOf: (manifest: Pick<ExportManifest, "kind">) => TeamCopyKind = kindOfImpl;

/** Takes an export of which everything has been taken, makes its manifest'''),
('/** One export, as administrators read it: its id, when it began and ends,','/** One export, as administrators read it: its id, its kind, when it began and ends,'),
('''// canon:pg8wrt — Every full export is recorded and every administrator is told
export type ExportLogEntry = {
  readonly export: ExportId;
''','''// canon:pg8wrt — Every full export is recorded and every administrator is told
'''+K+'''export type ExportLogEntry = {
  readonly export: ExportId;
  readonly kind: TeamCopyKind;
'''),
('  | FormUnknown\n  | ManifestAltered\n  | PartFault\n  | PageMissing\n','  | FormUnknown\n  | KindUnread\n  | ManifestAltered\n  | PartFault\n  | PageMissing\n'),
('/** The manifest is not the one the fingerprint given is of. */','''/** The manifest calls the copy complete, and this copy of Civicsmith can check none of that kind. */
'''+K+'''export type KindUnread = "kind_unread";
/** The manifest is not the one the fingerprint given is of. */'''),
('/** The manifest lists a page of a table it says carries no rows, or does not state at all. */','''/** The manifest lists a page of a table whose rows stay out of the copy: by what the manifest says, or by what the
 *  checker expects, whatever the manifest says; or of one it does not state at all. */'''),
(''' *  a form not read here is refused with its fingerprint. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
''',''' *  a form or a kind not read here is refused with its fingerprint. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
'''+K),
('  ManifestMalformed | FormUnknown,\n  { readonly fingerprint?','  ManifestMalformed | FormUnknown | KindUnread,\n  { readonly fingerprint?'),
('checks that every table is stated as expected, that its pages run without a gap and\n *  that no row travels of a table that carries none;','checks that the copy is of a kind read here, that every table is stated as\n *  expected, that its pages run without a gap and that no row travels of a table that carries none;'),
)
ed('slice/export/src/constants.ts') 
ed('slice/export/src/declare.ts',
('  { readonly export: ExportId; readonly ends: Instant; readonly tables: readonly TableStated[] },\n','''  {
    readonly export: ExportId;
    readonly kind: TeamCopyKind;
    readonly ends: Instant;
    readonly tables: readonly TableStated[];
  },
'''),
('  TableStated,\n','  TableStated,\n  TeamCopyKind,\n'))
ed('slice/export/src/tables.ts',
('/** Every export as it began. */\n// canon:pg8wrt — Every full export is recorded and every administrator is told\nexport const LOG = table("log", LOGGED, ["export"], (t) => [\n  sql`CREATE TABLE ${t} (export TEXT NOT NULL, began TEXT NOT NULL, ends TEXT NOT NULL, by_actor TEXT NOT NULL, reason TEXT NOT NULL)`,\n]);',
'''/** Every export as it began, with its kind. */
// canon:pg8wrt — Every full export is recorded and every administrator is told
'''+K+'''export const LOG = table(
  "log",
  LOGGED,
  ["export"],
  (t) => [
    sql`CREATE TABLE ${t} (export TEXT NOT NULL, began TEXT NOT NULL, ends TEXT NOT NULL, by_actor TEXT NOT NULL, reason TEXT NOT NULL)`,
  ],
  [{ step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN kind TEXT NOT NULL DEFAULT 'reduced'`] }],
);'''))
ed('slice/export/src/log.ts',
('  TableStated,\n} from','  TableStated,\n  TeamCopyKind,\n} from'),
('// canon:cvdzrd — A full export of the working record needs the root of trust\n','''/** The kind of every copy begun: a complete one can't be made. */
'''+K+'''const KIND: TeamCopyKind = "reduced";

// canon:cvdzrd — A full export of the working record needs the root of trust
'''),
('  { readonly export: ExportId; readonly ends: Instant; readonly tables: readonly TableStated[] },\n','''  {
    readonly export: ExportId;
    readonly kind: TeamCopyKind;
    readonly ends: Instant;
    readonly tables: readonly TableStated[];
  },
'''),
('must(append(tx, LOG, { export: id, began, ends, by_actor: ctx.caller, reason }), "an export\'s row in the log");','const row = { export: id, began, ends, by_actor: ctx.caller, reason, kind: KIND };\n    must(append(tx, LOG, row), "an export\'s row in the log");'),
('accept({ export: id, ends, tables','accept({ export: id, kind: KIND, ends, tables'),
('  export: row.export as ExportId,\n  began: row.began as Instant,\n','  export: row.export as ExportId,\n  kind: row.kind as TeamCopyKind,\n  began: row.began as Instant,\n'))
ed('slice/export/src/run.ts',
('export type Run = {\n  readonly export: ExportId;\n','export type Run = {\n  readonly export: ExportId;\n  readonly kind: TeamCopyKind;\n'),
('SELECT l.began, l.ends,','SELECT l.kind, l.began, l.ends,'),
('    export: named.value,\n','    export: named.value,\n    kind: row.kind as TeamCopyKind,\n'))
ed('slice/export/src/manifest.ts',
('/** The manifest that stands, where it states the tables declared,','/** The manifest that stands, where it states its kind, the tables declared,'),
('const { tables: stated, unsettled = [], leftOut: said } = made.manifest;\n  const isStated =\n','const { kind, tables: stated, unsettled = [], leftOut: said } = made.manifest;\n  const isStated =\n    kind === run.kind &&\n'),
('    export: run.export,\n    team:','    export: run.export,\n'+'    '+K+'    kind: run.kind,\n    team:'))
ed('slice/export/src/shapes.ts',
('''const LEFT_OUT = { leftOut: list(record({ owner, what: named })) };
const UNSETTLED = { unsettled: list(record({ scope: isScope, owner, table })) };
const MANIFESTS: readonly Judge[] = [
  record({ ...MANIFEST, ...LEFT_OUT, ...UNSETTLED }),
  record({ ...MANIFEST, ...LEFT_OUT }),
  record({ ...MANIFEST, ...UNSETTLED }),
  record(MANIFEST),
];

export const isManifest = (value: unknown): value is ExportManifest => MANIFESTS.some((judge) => judge(value));
''','''const SAID_SINCE: Readonly<Record<string, Judge>> = {
  // A complete copy is refused before its shape is judged (`readManifest`).
  kind: only("reduced"),
  leftOut: list(record({ owner, what: named })),
  unsettled: list(record({ scope: isScope, owner, table })),
};

export function isManifest(value: unknown): value is ExportManifest {
  if (!isObject(value)) return false;
  const said = Object.entries(SAID_SINCE).filter(([field]) => Object.hasOwn(value, field));
  return record({ ...MANIFEST, ...Object.fromEntries(said) })(value);
}
'''),
('// A copy is read whenever it was made: before exports said which tables did not hold still, or what they leave out, or\n','// A copy is read whenever it was made: before exports said their kind, which tables did not hold still, or what they\n// leave out, or\n'))
ed('slice/export/src/verify.ts',
('  FormUnknown,\n','  FormUnknown,\n  KindUnread,\n'),
('  TableStated,\n} from','  TableStated,\n  TeamCopyKind,\n} from'),
('// canon:hv0erp — An export carries its own manifest and is checked on both sides\nexport function readManifest(',K+'export const kindOf = ({ kind = "reduced" }: Pick<ExportManifest, "kind">): TeamCopyKind => kind;\n\n// canon:hv0erp — An export carries its own manifest and is checked on both sides\n'+K+'export function readManifest('),
('  ManifestMalformed | FormUnknown,\n','  ManifestMalformed | FormUnknown | KindUnread,\n'),
('    return { ok: false, code: "form_unknown", fingerprint: sha256(text) };\n','''    return { ok: false, code: "form_unknown", fingerprint: sha256(text) };
  if (isObject(read) && read.kind === ("complete" satisfies TeamCopyKind))
    return { ok: false, code: "kind_unread", fingerprint: sha256(text) };
'''),
('  /** Every table stated, by its place, held against those expected. */\n','''  /** Every table stated, by its place, held against those expected. One whose rows the checker expects to stay out of
   *  the copy is answered so, whatever the manifest says of it, and a page or a marker of it is then found. */
'''),
('''      else if (found.carried !== table.carried || found.class !== table.class) this.findings.add("table_misstated", at);
''','''      else if (found.carried !== table.carried || found.class !== table.class) {
        this.findings.add("table_misstated", at);
        const { scope, owner, table: name } = found;
        if (table.carried === "none")
          stated.set(key, { scope, owner, table: name, carried: "none", class: table.class as NeverExported });
      }
'''),
)
