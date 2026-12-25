import re,subprocess
R="/home/user/fc-edge-notes/packages/kernel/record/"
def sub(f,*prs):
    s=open(R+f).read()
    for a,b in prs:
        assert s.count(a)==1,(f,s.count(a),a[:80]); s=s.replace(a,b)
    open(R+f,"w").write(s)
main=lambda f: subprocess.check_output(["git","show","origin/main:packages/kernel/record/"+f],cwd=R,text=True)

# expunge.ts: whole-history removal and expungedOf as on main; the cuts read by version
s=open(R+"src/expunge.ts").read(); m=main("src/expunge.ts")
i=s.index("  // A version once cut goes by its own name"); j=s.index("  const removals: readonly Removal[] ="); s=s[:i]+s[j:]
a=s.index("  const removals: readonly Removal[] ="); b=s.index("  // Of a deleted bundle whose versions were each")
ma=m.index("  const removals: readonly Removal[] ="); mb=m.index("  // Of a deleted bundle whose versions were each")
s=s[:a]+m[ma:mb]+s[b:]
a=s.index("/** What the tombstones of the bundle's versions tell"); b=s.index("const entryOf =")
s=s[:a]+'''/** What expunging removed of the bundle's history where the reach is, oldest first. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const expungedOf = (reach: Reach, bundle: Id<string>): readonly ExpungedEntry[] =>
  Object.freeze(tombstonesOf(reach, VERSIONS, { bundle }).map(entryOf));

/** Each version of the bundle of which a note was cut, oldest cut first. A cut names the version alone, a removal its
 *  bundle too, so neither is taken for the other, in an export either (`RECORD_READINGS`). The versions are looked up
 *  one by one, from the feed, which names those removed since as well, and only where the bundle's texts were once all
 *  taken away, as each cut does. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function cutsOf(reach: Reach, bundle: Id<string>): readonly VersionCut[] {
  if (!tombstonesOf(reach, TEXTS, { bundle }).some(({ key }) => key.sha256 === undefined)) return Object.freeze([]);
  const versions = query(
    reach,
    sql`SELECT DISTINCT version FROM ${FEED} WHERE bundle = ${bundle} AND project IS ${reach.project} ORDER BY position`,
  ).map((row) => String(row.version) as VersionKey);
  return Object.freeze(
    versions
      .flatMap((version) =>
        tombstonesOf(reach, VERSIONS, { version })
          .filter(({ key }) => key.bundle === undefined)
          .map(({ by, at }): VersionCut => Object.freeze({ version, by, at })),
      )
      .sort((one, other) => (one.at < other.at ? -1 : one.at > other.at ? 1 : 0)),
  );
}

function tombstonesOf(reach: Reach, table: TableDeclaration, key: Row): readonly Tombstone[] {
  const found: Tombstone[] = [];
  let after = 0;
  for (;;) {
    const page = tombstonesFor(reach.store, table, key, after, TOMBSTONES_PAGE);
    if (!page.ok) throw new Error(`record: its own tombstones are refused (${page.code})`);
    if (page.value.tombstones.length === 0) return found;
    found.push(...page.value.tombstones);
    after = page.value.next;
  }
}

'''+s[b:]
s=s.replace("import { ADDRESSINGS, ANNOTATIONS, TEXTS, VERSIONS }","import { ADDRESSINGS, ANNOTATIONS, FEED, TEXTS, VERSIONS }")
open(R+"src/expunge.ts","w").write(s)
sub("src/reads.ts",("import { tombstonesTold }","import { cutsOf, expungedOf }"),("    ...tombstonesTold(reach, bundle, versions),","    expunged: expungedOf(reach, bundle),\n    cut: cutsOf(reach, bundle),"))

sub("src/tables.ts",
(''' whether a member has authored any live version of it, its pending annotations as its last write left them, and its
 *  re-evaluation flag. */''',''' whether a member has authored any live version of it, its pending annotations as its last write left them, and its
 *  re-evaluation flag; and, once notes of its edges were cut (`cutEdgeNotes`), which edges mechanical writes alone had
 *  made by then, which the versions no longer tell: by their places in the version live at the cut, as JSON. */'''),
('''(OLD.id, OLD.project); END`,
      ],
    },
''','''(OLD.id, OLD.project); END`,
      ],
    },
    { step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN machine_edges TEXT`] },
'''))
sub("src/rows.ts",
("  readonly flagAt: ",'''  readonly machineEdges: MachineEdges | null;
  readonly flagAt: '''),
("    flagAt: text(","    machineEdges: row.machine_edges === null ? null : (JSON.parse(String(row.machine_edges)) as MachineEdges),\n    flagAt: text("),
("/** A bundle's live row. */",'''/** Which edges mechanical writes alone had made when notes of the bundle were last cut: the number of the version live
 *  then, and their places among its edges. */
export type MachineEdges = { readonly version: number; readonly places: readonly number[] };

/** A bundle's live row. */'''))

sub("src/withdraw.ts",
('''/** The edges of that kind to that target, but for the severed ones, each as text two alike share. */
const standing = (fields: Readonly<Record<string, unknown>>, named: Named): readonly string[] =>
  edgesIn(fields)
    .edges.filter((edge) => isNamed(edge, named) && edge.status !== "severed")
    .map((edge) => canonicalJson(edge as unknown as JsonValue));
''','''const stands = (edge: Edge, named: Named): boolean => isNamed(edge, named) && edge.status !== "severed";

/** An edge as text two alike share. */
const toldAs = (edge: Edge): string => canonicalJson(edge as unknown as JsonValue);

/** The edges of that kind to that target, but for the severed ones. */
const standing = (edges: readonly Edge[], named: Named): readonly string[] =>
  edges.filter((edge) => stands(edge, named)).map(toldAs);
'''),
('''/** The standing edges of that kind to that target that mechanical writes alone made, read from the bundle's versions
 *  since it last held none: a severed edge is at an end, and one put in its place is a new one. Where an expunging took
 *  a version on the way there, nobody can say who made what the next one held, so none of that counts. */
''','''/** The edges a version's document holds, or `null` where the document is held no more. */
type EdgesOf = (version: VersionRow) => readonly Edge[] | null;

const edgesHeld =
  (reach: Reach): EdgesOf =>
  (version) => {
    const document = version.files.find((file) => file.path === DOCUMENT);
    const text = document === undefined ? null : textOf(reach, version.bundle, document.sha256);
    return text === null ? null : edgesIn(readDocument(text).fields ?? {}).edges;
  };

/** The standing edges of that kind to that target that mechanical writes alone made, read from the bundle's versions
 *  since it last held none: a severed edge is at an end, and one put in its place is a new one. Where an expunging took
 *  a version on the way there, nobody can say who made what the next one held, so none of that counts. The versions up
 *  to a cut of notes are not read, two notes that differed being perhaps alike since: what they told was kept then. */
'''),
("function madeByMachine(reach: Reach, row: BundleRow, versions: readonly VersionRow[], named: Named): readonly string[] {",
'''function madeByMachine(
  row: BundleRow,
  versions: readonly VersionRow[],
  edgesOf: EdgesOf,
  named: Named,
): readonly string[] {'''),
("  let next = row.versions + 1;\n","  let next = row.versions + 1;\n  let kept: readonly Made[] | null = null;\n"),
('''      const document = version.files.find((file) => file.path === DOCUMENT);
      const text = document === undefined ? null : textOf(reach, row.id, document.sha256);
      if (text === null) break;
      const told = standing(readDocument(text).fields ?? {}, named);
''','''      const edges = edgesOf(version);
      if (edges === null) break;
      if (version.seq === row.machineEdges?.version) {
        const { places } = row.machineEdges;
        kept = edges.flatMap((edge, place) =>
          stands(edge, named) ? [{ told: toldAs(edge), machine: places.includes(place) }] : [],
        );
        break;
      }
      const told = standing(edges, named);
'''),
("  let made: readonly Made[] = [];","  let made: readonly Made[] = kept ?? [];"),
("mechanical && (at > 0 || next === 1)","mechanical && (at > 0 || next === 1 || kept !== null)"),
('''/** The fields without the edges told''','''/** Which of the live version's edges mechanical writes alone made, kept with the bundle before a cut of notes changes
 *  what its versions tell. */
export function machineEdgesOf(reach: Reach, row: BundleRow, versions: readonly VersionRow[]): MachineEdges {
  const live = versions.find(({ version }) => version === row.version);
  if (live === undefined) throw new Error("record: a live bundle's version is held");
  const read = new Map<VersionRow, readonly Edge[] | null>();
  const held = edgesHeld(reach);
  const edgesOf: EdgesOf = (version) => {
    const known = read.get(version);
    if (known !== undefined) return known;
    const edges = held(version);
    read.set(version, edges);
    return edges;
  };
  const edges = edgesOf(live) ?? [];
  const judged = new Map<string, string[]>();
  const places: number[] = [];
  for (const [place, edge] of edges.entries()) {
    if (edge.status === "severed" || edge.kind === CITES) continue;
    const pair = JSON.stringify([edge.kind, edge.target]);
    const made = judged.get(pair) ?? [...madeByMachine(row, versions, edgesOf, { kind: edge.kind, to: edge.target })];
    judged.set(pair, made);
    const at = made.indexOf(toldAs(edge));
    if (at === -1) continue;
    made.splice(at, 1);
    places.push(place);
  }
  return { version: live.seq, places };
}

/** The fields without the edges told'''),
("standing({ [REFERENCES]: [entry] }, named)","standing(edgesIn({ [REFERENCES]: [entry] }).edges, named)"),
("madeByMachine(reach, live.row, versionRows(reach, holder, writerReader(kernel)), { kind, to })",
 "madeByMachine(live.row, versionRows(reach, holder, writerReader(kernel)), edgesHeld(reach), { kind, to })"),
("import { type BundleRow, DOCUMENT, edgesIn, type Reach, textOf, type VersionRow, versionRows }","import {\n  type BundleRow,\n  DOCUMENT,\n  edgesIn,\n  type MachineEdges,\n  type Reach,\n  textOf,\n  type VersionRow,\n  versionRows,\n}"),
)

s=open(R+"src/cut.ts").read()
a=s.index("/** The document with its fields made those given"); b=s.index("/** The document with each note that is to be cut")
s=s[:a]+'''/** The document with its fields made those given, which differ from its own in one note, written so in its place; every
 *  other byte stays, since a replayed creation's are the past's. The grammar escapes nothing, so a note stands in its
 *  document as it is, within quotation marks where it needs them, and the shorter one may need them where the longer
 *  did not. */
// canon:5mzwff — A replayed creation carries the past's bytes verbatim
function withNote(text: string, fields: FrontMatterFields, body: string, note: string, shorter: string): string {
  const end = text.length - body.length;
  const spellings = [shorter, `"${shorter}"`, `'${shorter}'`];
  for (let at = text.indexOf(note); at !== -1 && at < end; at = text.indexOf(note, at + 1)) {
    // As it stands, then with a mark on each side of it.
    for (const around of [0, 1]) {
      for (const spelt of spellings) {
        const cut = `${text.slice(0, at - around)}${spelt}${text.slice(at + note.length + around)}`;
        const read = readDocument(cut);
        if (read.body === body && read.fields !== null && sameFields(read.fields, fields)) return cut;
      }
    }
  }
  throw new Error("record: a note stands in its document's text, and front matter carries the shorter one there");
}

'''+s[b:]
def r(a,b):
    global s
    assert s.count(a)==1,a[:60]; s=s.replace(a,b)
r("  writeDocument,\n","")
r("    cutIn(reach, holder, isMeant, shorten, ctx, answer);","    cutIn(hold, reach, holder, isMeant, shorten, ctx, answer);")
r('''/** Cuts the notes meant in every version of one bundle, and the longer texts once no version holds them. */
function cutIn(
''','''/** Cuts the notes meant in every version of one bundle, and takes away the longer texts. A version goes by its own key
 *  alone, which holds its bundle's id: a tombstone that names the bundle accounts for a version gone from its history
 *  (`RECORD_READINGS`), and none goes here. The texts go by the bundle's, since the digest of a longer one would let
 *  whoever holds it test a guess of the words, all else of the document being held; those still named are added again. */
function cutIn(
  hold: Hold,
''')
r('''  const live = bundleRow(reach, bundle)?.version;
  const longer = new Set<Sha256Hex>();
''','''  const live = bundleRow(reach, bundle);
  let begun = false;
''')
r('''    const written: HeldFile =''','''    if (!begun && live !== null) {
      const machine = machineEdgesOf(reach, live, versionRows(reach, bundle, writerReader(hold.kernel)));
      write(reach, sql`UPDATE ${BUNDLES} SET machine_edges = ${JSON.stringify(machine)} WHERE id = ${bundle}`);
    }
    begun = true;
    const written: HeldFile =''')
r("    longer.add(document.sha256);\n","")
r("remove(VERSIONS, { bundle, version: row.version ?? null });","remove(VERSIONS, { version: row.version ?? null });")
r("if (row.version === live)","if (row.version === live?.version)")
r('''  for (const digest of longer) if (!held.has(digest)) remove(TEXTS, { bundle, sha256: digest });
''','''  if (!begun) return;
  const texts = [...held].map((digest) => ({ sha256: digest, text: textOf(reach, bundle, digest) }));
  remove(TEXTS, { bundle });
  for (const { sha256, text } of texts) if (text !== null) add(reach, TEXTS, { bundle, sha256, text });
''')
r('import { bundleRow, DOCUMENT, deletedType, edgesIn, query, type Reach, textOf } from "./rows.ts";\nimport { TEXTS, VERSIONS }','import { bundleRow, DOCUMENT, deletedType, edgesIn, query, type Reach, textOf, versionRows } from "./rows.ts";\nimport { BUNDLES, TEXTS, VERSIONS }')
r('import { utf8Length } from "./words.ts";\nimport { add, writeEdges, writeReach }','import { machineEdgesOf } from "./withdraw.ts";\nimport { utf8Length } from "./words.ts";\nimport { add, write, writeEdges, writeReach, writerReader }')
open(R+"src/cut.ts","w").write(s)

sub("src/projector.ts",('''    happened.push(Object.freeze({ happened: "expunged", owner, table, key }));
''','''    // A version cut is named by its own key alone (`cutIn`), which begins with its bundle's id.
    const cut = owner === RECORD_PACKAGE.name && table === VERSIONS.name && key.bundle === undefined;
    const named = cut ? { bundle: String(key.version).replace(/#\\d+$/, ""), ...key } : key;
    happened.push(Object.freeze({ happened: "expunged", owner, table, key: named }));
'''),("import { PURGED, VERSIONS }","import { PURGED, RECORD_PACKAGE, VERSIONS }"))
sub("src/readings.ts",('''// An expunging of versions accounts for the gaps in its bundle's history, and one of a text by its digest for that
// text. One of every text of a bundle names no digest and needs none, since every version that named them went with it.
''','''// An expunging of versions accounts for the gaps in its bundle's history, and one of a text by its digest for that
// text. A cut of a note took no version, and its tombstone, which names the version without its bundle, accounts for
// none. One of every text of a bundle names no digest and needs none: every version that named them went with it, or, at
// a cut, names what was added again.
'''))
