R="/home/user/fc-edge-notes/packages/kernel/record/"
def sub(f,*prs):
    s=open(R+f).read()
    for a,b in prs:
        assert s.count(a)==1,(f,s.count(a),a[:80]); s=s.replace(a,b)
    open(R+f,"w").write(s)
sub("src/rows.ts",("machineEdges: row.machine_edges === null ? null : (JSON.parse(String(row.machine_edges)) as MachineEdges),","machineEdges: JSON.parse(text(row.machine_edges) ?? \"null\") as MachineEdges | null,"))
s=open(R+"contract.ts").read()
a=s.index(" *  Each version so cut keeps all but the note, and with it"); b=s.index(" *  Refused is a bundle the caller may not see, or of a type not the package's, one deleted being named")
s=s[:a]+''' *  Each version so cut keeps all but the note, and with it its document's digest and size: its key, its place, its base,
 *  who wrote it and how, its instant and its stamp. No version is made and no change is told in the feed, so a match
 *  stays whose it was, and `withdrawEdges` withdraws what it did before. The longer texts go from the store, and no
 *  tombstone names their digests. Each version cut leaves a tombstone on the confidential ground in the caller's name,
 *  by which a projector is told to read it again (`RowsExpunged`), which the bundle's history tells apart from a removal
 *  (`VersionCut`), and which accounts for no gap in that history (`RECORD_READINGS`).
 *
 *  The version's key being the same, no write can tell that its base was read before the cut: one composed then brings
 *  the longer note back, and lands as any other. So the package composes a write to such a bundle from what is held in
 *  the write's own transaction, or cuts again after one that wasn't.
 *
'''+s[b:]
open(R+"contract.ts","w").write(s)
sub("contract.ts",(''' *  as the store's tombstone holds them. The projection drops''',''' *  as the store's tombstone holds them, a version's bundle always with it. The projection drops'''))
