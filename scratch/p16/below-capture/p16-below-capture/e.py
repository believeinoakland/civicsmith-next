import re
def sub(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,a[:60],s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
R='packages/kernel/record/'
p=R+'src/withdraw.ts'
s=open(p).read()
i=s.index('/** Whether every write that made'); j=s.index('// canon:72kdx3')
s=s[:i]+'''/** The edges of that kind to that target, but for the severed ones, each as text two alike share. */
const standing = (fields: Readonly<Record<string, unknown>>, named: Named): readonly string[] =>
  edgesIn(fields)
    .edges.filter((edge) => isNamed(edge, named) && edge.status !== "severed")
    .map((edge) => canonicalJson(edge as unknown as JsonValue));

/** An edge that stands, and whether mechanical writes alone made it what it is. */
type Made = { readonly told: string; readonly machine: boolean };

/** The edges after a write that left those told. One it left as it was keeps its maker, a member's being the one kept
 *  of two alike. One it wrote is a machine's where the write was, and took no member's edge out, which it may have
 *  altered. */
function madeAfter(before: readonly Made[], told: readonly string[], mechanical: boolean): readonly Made[] {
  const gone = [...before];
  const kept: Made[] = [];
  const written: string[] = [];
  for (const one of told) {
    const own = gone.findIndex((edge) => edge.told === one && !edge.machine);
    const at = own === -1 ? gone.findIndex((edge) => edge.told === one) : own;
    if (at === -1) written.push(one);
    else kept.push(...gone.splice(at, 1));
  }
  const machine = mechanical && gone.every((edge) => edge.machine);
  return [...kept, ...written.map((one) => ({ told: one, machine }))];
}

/** The standing edges of that kind to that target that mechanical writes alone made, read from the bundle's versions
 *  since it last held none: a severed edge is at an end, and one put in its place is a new one. Where an expunging took
 *  a version on the way there, nobody can say who made what the next one held, so none of that counts. */
// canon:wy73wr — A wrong sentence already written stays as written; the read corrects it
function madeByMachine(
  reach: Reach,
  row: BundleRow,
  versions: readonly VersionRow[],
  named: Named,
): readonly string[] {
  const since: { readonly told: readonly string[]; readonly mechanical: boolean }[] = [];
  let next = row.versions + 1;
  // A branch never became live, so it made nothing the bundle holds; it is counted, or its number would seem expunged.
  for (const version of versions.toReversed()) {
    if (version.seq !== next - 1) break;
    if (version.live) {
      const document = version.files.find((file) => file.path === DOCUMENT);
      const text = document === undefined ? null : textOf(reach, row.id, document.sha256);
      if (text === null) break;
      const told = standing(readDocument(text).fields ?? {}, named);
      since.unshift({ told, mechanical: version.writer.writer === "mechanical" });
      if (told.length === 0) break;
    }
    next = version.seq;
  }
  let made: readonly Made[] = [];
  for (const [at, { told, mechanical }] of since.entries()) {
    made = madeAfter(made, told, mechanical && (at > 0 || next === 1));
  }
  return made.filter((edge) => edge.machine).map((edge) => edge.told);
}

/** The fields without the edges told, one entry for each. */
function without(fields: FrontMatterFields, named: Named, told: readonly string[]): FrontMatterFields {
  const given = fields[REFERENCES];
  if (!Array.isArray(given)) return fields;
  const going = [...told];
  const kept = given.filter((entry: unknown) => {
    const [one] = standing({ [REFERENCES]: [entry] }, named);
    const at = one === undefined ? -1 : going.indexOf(one);
    if (at !== -1) going.splice(at, 1);
    return at === -1;
  });
  return { ...fields, [REFERENCES]: kept as FrontMatterFields[string] };
}

'''+s[j:]
open(p,'w').write(s)
sub(p,[('''    if (!madeByMachine(reach, live.row, versionRows(reach, holder, writerReader(kernel)), { kind, to })) continue;
''','''    const going = madeByMachine(reach, live.row, versionRows(reach, holder, writerReader(kernel)), { kind, to });
    if (going.length === 0) continue;
'''),('without(fields, { kind, to })','without(fields, { kind, to }, going)'),
('of a kind that a package registered"','of a registered kind that is not the record\'s own"')])
sub(R+'contract.ts',[
(''' *  is told, not even whether there was an edge. An edge stays, untold, that an authored write made or altered, a
 *  member's own among them; that is severed already; for which an expunging took what would tell who made it; or whose
 *  bundle would fail the gate without it,''',''' *  is told, not even whether there was an edge. An edge stays, untold, that an authored write made or altered, a
 *  member's own among them, though one a machine made beside it goes; that is severed already, one written anew in a
 *  severed one's place being its own writer's; for which an expunging took what would tell who made it; or whose
 *  bundle would fail the gate without it,'''),
(''' *  Internal: for the package that registered the kind, in an act of its own that it has judged. No op's caller names the
 *  kind. `CITES`, a kind nobody registered, and an operation that isn't the package's or lacks the field are defects and
 *  throw. */''',''' *  Internal: for the package that owns the bundles' type, in an act of its own that it has judged. The kind may be one
 *  that another package registered and handed to it; no op's caller names it. `CITES`, a kind nobody registered, and an
 *  operation that isn't the package's or lacks the field are defects and throw. */'''),
(''' That
 *  an order names the whole of an edition is the owner's to judge before it deletes one. */''',''' The
 *  record holds to the two grounds and to no more: that a whole edition goes only on an order that names the whole, and
 *  never as unlawful to hold, is for the package that owns its type to judge before it asks. */'''),
])
sub(R+'src/own-checks.ts',[('''/** What stops a write the record makes itself on a held bundle, a state change or a re-evaluation: its document, as the
 *  record would write it, passes the most one file holds inline.''','''/** What stops a write the record makes itself on a held bundle (a state change, a re-evaluation or a withdrawal of
 *  edges): its document, as the record would write it, passes the most one file holds inline.''')])
sub('packages/kernel/provenance/contract.ts',[(''' and a page's
 *  part its page's fetch. A record''',''' and a page's
 *  part its page's fetch, but for the address the part itself was fetched from, and without the one from which a run
 *  made the page's. A record''')])
sub(R+'test/workers/restrict.cases.ts',[('''      refusedWith(limit(byMember), "restriction_cited");
    },
''','''      refusedWith(limit(byMember), "restriction_cited");
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "a link the system wrote is withdrawn where a member severed an earlier one, and from beside a member's own": async (
    s,
  ) => {
    const { w } = await started(s);
    const kind = value(registerEdgeKind(w.notes, "links_to", "The page links to it."));
    const operation = value(declareMechanicalOperation(w.notes, "link", ["references"]));
    const target = note(w);
    const edge = (status: string, words = "") => ({ kind, target, status, note: words });
    const write = (writer: Promotion["writer"], references: ReturnType<typeof edge>[], held?: Promoted) =>
      value(
        writeNote(w, {
          writer,
          fields: { references },
          ...(held === undefined ? {} : { target: { bundle: held.bundle, base: held.version } }),
        }),
      ) as Promoted;
    const member = { writer: "authored" } as const;
    const system = { writer: "mechanical", operation } as const;
    const severed = write(member, [edge("severed", "Not this one.")], write(member, [edge("confirmed")]));
    const anew = write(system, [edge("confirmed")], severed);
    const own = edge("confirmed", "I checked it.");
    const both = write(member, [edge("confirmed"), own], write(system, [edge("confirmed")]));

    const withdrawn = { kind, to: target, operation };
    assert.deepEqual(
      inTx(w.notesStore, (tx) => withdrawEdges(w.notes, tx, w.ctx.bo, withdrawn)),
      accepted,
    );
    assert.deepEqual(value(readBundle(w.notes, w.ctx.ann, anew.bundle)).edges, []);
    assert.deepEqual(value(readBundle(w.notes, w.ctx.ann, both.bundle)).edges, [own]);
  },
''')])
sub('docs/engineering/slices/port/owed/p16-below-capture.md',[
("whoever sees those, and answers nothing of them.","whoever sees those, and answers nothing of them. It is for the package that owns the bundles' type; the kind may be another's. Each edge is judged by itself: one the system wrote goes where a member severed an earlier one, and from beside a member's own."),
("with `links_to` and an operation of its own that declares `references`,","with `links_to`, which `substrate/ties` registers and hands to it, and an operation of its own that declares `references`,"),
("its comment alone says more clearly which ground is whose;","its comment alone says more clearly which ground is whose, and what is left to the owner of the edition's type to judge;"),
("- `kernel/provenance` ServedWithPage ->","- `kernel/provenance` Receipt -> none: its comment alone, as for ServedWithPage.\n- `kernel/provenance` ServedWithPage ->"),
])
