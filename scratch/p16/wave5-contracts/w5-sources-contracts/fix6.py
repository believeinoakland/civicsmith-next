S='/tmp/claude-0/s/952222146101/scratchpad/wave5-contracts/w5-sources-contracts/'
exec(open(S+'fix1.py').read().split('# ---------------- inbox')[0])
f=F('tpl/parts.ts')
f.w("whoever may see it and whoever chose; and beside that the length of one part of each complete copy that was put back here, whether or not any is still closed. So it is the same","whoever may see it and whoever chose. So it is the same")
f.w("| open | every owner has | its pages are let go |","| open | every owner has | its pages are let go, and as many filled with chance stand in their place |")
f.w("A part still closed goes along in a further complete copy as it is, sealed, within its own member's new part, if they choose a passphrase for that; it can be opened there once the new one was, so that what was expunged here meanwhile is known by then. If they choose none it stays out, which the item that asks them to choose tells them beforehand.",
"All parts of a copy put back go along in a further complete one as they stand, sealed, so that nobody can tell how many were opened. One still closed can be opened there once its member's part of the further copy was, so that what was expunged here meanwhile is known by then; so not by a member who chose no passphrase for that, which the item that asks them to choose tells them beforehand.")
f.w("a part still closed leaves locked, within its member's own new part; and who chose a passphrase,","the parts put back travel as they stand, sealed, in a complete one; and who opened one, who chose a passphrase,")
f.w("One that came sealed within the caller's part of a later copy is opened after that.","One that came along with a later copy is opened once the caller's part of that one was.")
f.w("their part of a later copy that holds it isn't open,","their part of a later copy it came along with isn't open,")
f.w("and without a passphrase so does a part of an earlier copy that they haven't opened.","and that without a passphrase a part of an earlier copy that they haven't opened can't be opened in the new one.")
f.save()
q=open(S+'page2.md').read()
def r(a,b,n=1):
    global q
    assert q.count(a)==n,(a[:80],q.count(a)); q=q.replace(a,b)
r("a stranger's note (`intake/capture`)","the parts of a copy put back, sealed (`intake/source-parts`); a stranger's note (`intake/capture`)")
r("; parts still closed (`intake/source-parts`, which is its own owner for them).",".")
r("and that an earlier part goes along only so.","and that a part of an earlier copy, not opened yet, can't be opened in the new one without it.")
r("`put_back`, with the length of its parts, `exported`; `closed_page`, `leaves_locked`. Whose a closed part is isn't known until it is opened, so a member's new part takes in every closed page of the parts whose number they could open only by trying: all of them, still sealed.","`put_back`, `exported`; `part_page`, with the locks of the parts put back, `complete_copy_only`; `opened` (member, copy), `never`. Whose a closed part is isn't known until it is opened, and an opened one's pages and lock are written over with chance.")
open(S+'page2.md','w').write(q)
