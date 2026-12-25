import re
R='/home/user/w6-users-content/packages/slice/'
for f in ['registers/test/workers/support.ts','standing/test/workers/support.ts','steps/test/workers/world.ts','case-drafts/test/workers/world.ts','docket/test/workers/world.ts','find/test/workers/support.ts']:
    s=open(R+f).read(); did=[]
    for pat,new in [(r'startContent\(\{|: ContentStart = \{',['text: acquiring','acquiring']),(r'startInquiry\(\{|: InquiryStart = \{',['text: acquiring','interpreting: acquiring']),(r'startContradiction\(\{|: ContradictionStart = \{',['text: acquiring','interpreting: acquiring'])]:
        ms=list(re.finditer(pat,s))
        if not ms: continue
        assert len(ms)==1,(f,pat,len(ms))
        k=ms[0].end(); m=re.compile(r'\n( +)acquiring,\n').search(s,k); assert m and m.start()-k<1500,(f,pat)
        s=s[:m.start()]+'\n'+''.join(f'{m.group(1)}{n},\n' for n in new)+s[m.end():]; did.append(pat[:18])
    open(R+f,'w').write(s); print(f,did)
