R='/home/user/p16-copy-kinds/packages/'
def ed(f,*prs):
    p=R+f; s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(f,s.count(a),a[:90])
        s=s.replace(a,b)
    open(p,'w').write(s)
K='// canon:5871np — A team\'s copy is complete with an administrator\'s signature, and a reduced one without\n'
M='// canon:m99y27 — A source\'s records leave the team only in a complete copy, locked with the passphrases of the members who may see them\n'
ed('slice/export/contract.ts',
('''// does not travel is named, never left out in silence, and nothing is told of its rows but to the member who wrote them.
// Every export is logged as it begins, before a row leaves, where administrators read it. An
// export can also be rendered in open standards for events, people and money. Its own tables live in the head.
// Rebuilding''','''// does not travel is named, never left out in silence, and nothing is told of its rows but to the member who wrote them.
// Every export is logged as it begins, before a row leaves, where administrators read it. An export can also be rendered
// in open standards for events, people and money. Its own tables live in the head. Rebuilding'''),
(' the published record needs none of this: anyone does it from what was published.',' the published record needs none of\n// this: anyone does it from what was published.'))
ed('slice/export/src/run.ts',('ExportUnknown, TableStated }','ExportUnknown, TableStated, TeamCopyKind }'))
ed('slice/export/src/verify.ts',
('carried: "none", class: table.class as NeverExported });','carried: "none", class: table.class } as TableStated);'))
ed('slice/restore/contract.ts',
('  FormUnknown,\n  LeftOutStated,','  FormUnknown,\n  KindUnread,\n  LeftOutStated,'),
('  SlotClosed,\n} from "@civicsmith/slice-export";','  SlotClosed,\n  TeamCopyKind,\n} from "@civicsmith/slice-export";'),
('''a table whose class has become `never` or `leaves_locked` is still read in the copies
 *  that carry its rows, by the reading its owner had for it, and without one no such copy is verified. */''','''a table whose class has become `never` is still read in the copies that carry its
 *  rows, by the reading its owner had for it, and without one no such copy is verified. */'''),
('''/** Why a table comes back empty: its rows never leave a team's copy, or leave only locked (`leaves_locked`), in a kind
 *  of copy that isn't made yet, so what it held is to be entered again; or the copy does not state it, as one an
 *  earlier release took does not state a table added since; or the copy withheld its rows,''','''/** Why a table comes back empty: its rows never leave the team, in any copy, so what it held is to be entered again; or
 *  they are a source's (`only_locked`), which leave only in a complete copy, and there locked, so that the copy put back
 *  holds none of them that can be read; or the copy does not state it, as one an earlier release took does not state a
 *  table added since; or the copy withheld its rows,'''),
('''// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export type NotCarried = "never_leaves" | "in_part" | "unstated" | "withheld";''','''// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
'''+M+'''export type NotCarried = "never_leaves" | "only_locked" | "in_part" | "unstated" | "withheld";'''),
('/** What a copy is, and what putting it back would bring: the export it is, the team','/** What a copy is, and what putting it back would bring: the export it is, its kind, the team'),
('''  readonly export: ExportId;
  readonly team: TeamSlug | null;''','''  readonly export: ExportId;
  readonly kind: TeamCopyKind;
  readonly team: TeamSlug | null;'''),
('export type CopyRead = {',K+'export type CopyRead = {'),
('  ArgumentsMalformed | ManifestMalformed | FormUnknown,\n  "look"','  ArgumentsMalformed | ManifestMalformed | FormUnknown | KindUnread,\n  "look"'),
('''A table whose class has become
 *  `never` or `leaves_locked` since the copy was taken is to be as empty, where the copy carries its rows.''','''A table whose class has become
 *  `never` since the copy was taken is to be as empty, where the copy carries its rows.'''),
('  | FormUnknown\n  | ManifestAltered\n  | CopyMisfits,','  | FormUnknown\n  | KindUnread\n  | ManifestAltered\n  | CopyMisfits,'),
(''' *  their own, but for two things. That a table''',''' *  their own, but for three things. That a table'''),
('''the verdict says that the tables were not checked (`tables_unknown`). And
''','''the verdict says that the tables were not checked (`tables_unknown`). A
 *  copy that states rows of a table whose rows leave only locked here (`leaves_locked`) is at fault, though nothing else
 *  is held to the tables declared here: no such row is ever put back. And
'''),
('/** One restoration as administrators read it: the export put back, when,','/** One restoration as administrators read it: the export put back, the kind of its copy, when,'),
('''export type RestorationEntry = {
  readonly export: ExportId;
''',K+'''export type RestorationEntry = {
  readonly export: ExportId;
  readonly kind: TeamCopyKind;
'''),
)
ed('slice/restore/src/tables.ts',
('/** Each restoration completed; `counts` and `empty` are JSON. */','/** Each restoration completed, with the kind of the copy; `counts` and `empty` are JSON. */\n'+K.rstrip()),
('''const table = (name: string, kept: Kept, statements: Migration["statements"]): TableDeclaration =>
  must(declareTable({ name, ...kept, bundleColumn: null, migrations: [{ step: 1, statements }] }), `the table ${name}`);''','''const table = (
  name: string,
  kept: Kept,
  statements: Migration["statements"],
  later: readonly Migration[] = [],
): TableDeclaration =>
  must(
    declareTable({ name, ...kept, bundleColumn: null, migrations: [{ step: 1, statements }, ...later] }),
    `the table ${name}`,
  );'''),
('''remarks INTEGER NOT NULL, empty TEXT NOT NULL)`,
  ],
);''','''remarks INTEGER NOT NULL, empty TEXT NOT NULL)`,
  ],
  [{ step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN kind TEXT NOT NULL DEFAULT 'reduced'`] }],
);'''))
ed('slice/restore/src/write.ts',
('  PageMisplaced,\n} from "@civicsmith/slice-export";','  PageMisplaced,\n  TeamCopyKind,\n} from "@civicsmith/slice-export";'),
('} from "@civicsmith/kernel-store";\nimport type {\n  ExportCounts','} from "@civicsmith/kernel-store";\nimport { kindOf } from "@civicsmith/slice-export";\nimport type {\n  ExportCounts'),
('      export: manifest.export,\n      at: completed,','      export: manifest.export,\n      kind: kindOf(manifest),\n      at: completed,'),
('      export: row.export as ExportId,\n      completed:','      export: row.export as ExportId,\n      kind: row.kind as TeamCopyKind,\n      completed:'))
ed('slice/restore/src/fit.ts',
('import { carriedAs, type ExportManifest, type TableStated }','import { carriedAs, type ExportManifest, kindOf, type TableStated }'),
('''// Why a table that fits comes back empty or in part, or `null` for one that holds rows again, put back or rebuilt.
function lackOf({ carried }: TableStated, own: RestorableTable | undefined, inPart: InPart): NotCarried | null {
  if (carried === "rows" || (own !== undefined && own.derivedFrom.length > 0)) return null;
  if (own === undefined) return carried === "none" ? "never_leaves" : null;
''','''/** Whether a table's rows leave only locked, so that none is put back from a copy that states them open. */
'''+M+'''export const isOnlyLocked = (own: RestorableTable | undefined): boolean => own?.exportClass === "leaves_locked";

// Why a table that fits comes back empty or in part, or `null` for one that holds rows again, put back or rebuilt.
function lackOf(stated: TableStated, own: RestorableTable | undefined, inPart: InPart): NotCarried | null {
  if (own !== undefined && own.derivedFrom.length > 0) return null;
  if (isOnlyLocked(own)) return "only_locked";
  if (stated.carried === "rows") return null;
  if (own === undefined) {
    if (stated.carried === "rule") return null;
    return stated.class === "leaves_locked" ? "only_locked" : "never_leaves";
  }
'''),
('''/** The tables whose rows are written here: all the copy carries but those rebuilt here from others. */''','''/** The tables whose rows are written here: all the copy carries but those rebuilt here from others, and those whose rows
 *  leave only locked, which put the copy at fault. */'''),
('  const rebuilt = new Set(own.filter((table) => table.derivedFrom.length > 0).map(keyOf));\n','  const passed = new Set(own.filter((table) => table.derivedFrom.length > 0 || isOnlyLocked(table)).map(keyOf));\n'),
('!rebuilt.has(','!passed.has('),
('  export: manifest.export,\n  team','  export: manifest.export,\n  kind: kindOf(manifest),\n  team'),
)
ed('slice/restore/src/begin.ts',
('  type FormUnknown,\n','  type FormUnknown,\n  type KindUnread,\n'),
('import { fitOf, isStatedAlike,','import { fitOf, isOnlyLocked, isStatedAlike,'),
('function manifestIn(text: string): Outcome<Read, ManifestMalformed | FormUnknown> {','function manifestIn(text: string): Outcome<Read, ManifestMalformed | FormUnknown | KindUnread> {'),
('): Outcome<CopyRead, ManifestMalformed | FormUnknown> {','): Outcome<CopyRead, ManifestMalformed | FormUnknown | KindUnread> {'),
('''  ReasonMalformed | RestoreUnready | CopyNotEmpty | ManifestMalformed | FormUnknown | ManifestAltered | CopyMisfits;''','''  | ReasonMalformed
  | RestoreUnready
  | CopyNotEmpty
  | ManifestMalformed
  | FormUnknown
  | KindUnread
  | ManifestAltered
  | CopyMisfits;'''),
('''    if (carried === "rows") add(scope, owner, table, here !== undefined && here.derivedFrom.length > 0);
''','''    if (carried === "rows" && isOnlyLocked(here)) addFault(query, "table_misstated", { scope, owner, table });
    else if (carried === "rows") add(scope, owner, table, here !== undefined && here.derivedFrom.length > 0);
'''),
('''// Lays out what the copy is to give: each table whose rows it carries, in the order it states them, then the scopes'
// markers.
''','''// Lays out what the copy is to give: each table whose rows it carries, in the order it states them, then the scopes'
// markers. One whose rows leave only locked is not laid out, by which its pages are known as no pages to be given.
'''),
('    keepEntries(query, run.manifest.tables, entries.value, part);','    keepEntries(query, run.manifest.tables, state.tables(), entries.value, part);'),
('  tables: readonly TableStated[],\n  entries: readonly ManifestEntry[],','  tables: readonly TableStated[],\n  own: ReturnType<RestoreState["tables"]>,\n  entries: readonly ManifestEntry[],'),
('  const stated = new Map(tables.map((table) => [`${table.scope} ${table.owner} ${table.table}`, table]));\n','''  const keyOf = (at: TableAt): string => `${at.scope} ${at.owner} ${at.table}`;
  const stated = new Map(tables.map((table) => [keyOf(table), table]));
  const locked = new Set(own.filter(isOnlyLocked).map(keyOf));
'''),
('      const of = stated.get(`${scope} ${owner} ${table}`);\n      if (of?.carried !== "rows") {','      const of = stated.get(keyOf(entry));\n      if (of?.carried !== "rows" || locked.has(keyOf(entry))) {'),
('RestorationUnbegun, RestoreUnready, StepOther }','RestorationUnbegun, RestoreUnready, StepOther, TableAt }'),
)
