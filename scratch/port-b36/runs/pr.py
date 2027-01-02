f='/tmp/claude-0/s/003111130468/scratchpad/p19/b5-digest/pr.md'
s=open(f).read()
def r(a,b):
    global s
    assert s.count(a)==1,a[:80]; s=s.replace(a,b)
r(" It contains claude/sm-b5-wh, and lands after 935."," It closes `nzxggwxxq` and `nhdgkdkcr`.")
r("the receipt says `undetermined`. A published case","the receipt says `undetermined`. A file that a document came as loses its digest only where a stand-in takes its place, so one missing otherwise is `undetermined` too, whatever copy gave way since. A digest altered where it stands is told as it stands: inside the team's copy no check read what a row says before this either, and an export's fingerprints cover it. A published case")
i=s.index("7. *Rows from before*"); j=s.index("**The likes elsewhere.**")
s=s[:i]+"7. *No receipts from before.* No copy of Civicsmith is installed anywhere, so nothing reads or restates a receipt that holds such a digest in its own row; and with them went what found the files of an archive by the digests in their hops, for receipts older still. Tradeoff: a database made by an earlier build can't be read on.\n\n"+s[j:]
r("another document's; rows from before are emptied by a migration.","another document's.")
r(", `restateReceipts`, `Restating` are new"," are new")
s=s.rstrip()+"""

**How it was read and checked.** One blind reading, by whoever then mended it. Two things had to be mended: a refused `expungeDocument` had already taken the digests out, so a caller who went on and committed lost them, against its contract; and a digest taken out of a receipt read as lawfully gone once any copy of the same document gave way. Both have a line in `source-digest.cases.ts`. Smaller: once a letter's file is covered, a receipt tells the day that file went, and not that of the last copy; and no address is ever made of a container's digest. By a throwaway run through `intake/withholding`, of a file in an archive in an archive and its redacted copy, no table of any package keeps the digest of what was expunged, but where an archive still held has that very file in it.
@@CHECKS@@
"""
open(f,'w').write(s)
