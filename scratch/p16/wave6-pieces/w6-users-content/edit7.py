R='/home/user/w6-users-content/packages/slice/'
def sub(f,*prs):
    s=open(R+f).read()
    for a,b in prs:
        assert s.count(a)==1,(f,a[:80],s.count(a)); s=s.replace(a,b)
    open(R+f,'w').write(s)
s=open(R+'content/contract.ts').read()
i=s.index(' *  below; and returns the handle, or refuses. Called once'); j=s.index(' *\n',i); print(s[i:j])
new=''' *  below; and returns the handle, or refuses. Called once by the composition root, at startup, which then gives
 *  `passageReader` to `kernel/passages` and `memberAccounts` to `substrate/policies`, and fills the slots below.
 *  Withholding is given this package's name among those that must forget a document (`WithholdingStart.forgetters`).
'''
s=s[:i]+new+s[j:]
open(R+'content/contract.ts','w').write(s)
sub('inquiry/contract.ts',('''  /** The edition was deleted, by a court's order or as unlawful to hold: the leg is undetermined. `slice/publication`
   *  still gives the letters it froze, and they are not counted: nobody can check any more what they stood on, and a
   *  leg would go on saying what the edition may not.''','''  /** The edition was deleted whole: the leg is undetermined. `slice/publication` still gives the letters it froze, and
   *  they are not counted: nobody can check any more what they stood on, and a leg would go on saying what the edition
   *  may not.'''))
sub('content/CLAUDE.md',("from acquisition's `citedFacts` or","from `intake/text`'s `citedFacts` or"),
('- `start.ts` registers, and provides every op;','- `start.ts` registers, and provides every op; it is given what makes copies (`derived`, `capturing`, `scheduler`) or none of it, and `copies()` of `state.ts` is the one way to that, which every item of a copy asks first;'))
