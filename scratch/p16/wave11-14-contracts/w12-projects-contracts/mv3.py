s=open('s.mjs').read(); p=open('p.mjs').read()
def r(t,a,c,cnt=1):
    assert t.count(a)==cnt,(t.count(a),a[:90]); return t.replace(a,c)
s=r(s,'''//   any but left                applyInProject       the same       a statement on a leg, or, where it stands concluded,
//                                                                   on the claim it adopted''','''//   any but left                applyInProject       the same       a statement on a leg, or on the claim where it
//                                                                   stands concluded''')
p=r(p,"and is written by the package that keeps what is flagged, of the other's flags clearing none.","and is written by the package that keeps what is flagged, which clears no flag of the other two's.")
p=r(p,"where a document or an account's claim is removed elsewhere, what quotes it here is flagged, and stands until a member removes it.","where a document, or a version of a question, is removed elsewhere, what names it here is flagged, and its words stand until a member removes them.")
p=r(p,"what must be destroyed in one is destroyed by `slice/publication`'s own act;","what must be destroyed in one is destroyed as `slice/publication` has it;")
p=r(p,'''project's gaps are to be worked out anew, and until they are \\`openGapReader\\` and \\`restingReader\\` answer as if nothing
 *  were kept; no news''','''project's gaps are to be worked out anew, and until they are \\`openGapReader\\` answers as if none were open and
 *  \\`restingReader\\` \\`null\\`; no news''')
open('s.mjs','w').write(s);open('p.mjs','w').write(p)
