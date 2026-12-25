import re
R='/home/user/w4-capture-starts/packages/intake/'
c=open(R+'withholding/contract.ts').read()
c=c.replace(''' the clock and the
 *  randomness. For now `demandKnown`, `redactor`, `forgetters` and `resting` hold as `startCapture` of `intake/capture`
 *  was given them, and must be the same here. */''',''' the clock and the
 *  randomness. */''')
open(R+'withholding/contract.ts','w').write(c)
N={'gathering':(67,'Gathering','GatheringStart','GATHERING_PACKAGE','startGathering','capture',"for the types of what the start is given, `intake/fetch`, `intake/member-sign-ins`, `kernel/authority`, `kernel/ops`, `kernel/provenance`, `kernel/record`, `kernel/scheduler` and `slice/looks`"),
'review':(77,'Reviewing','ReviewStart','REVIEW_PACKAGE','startReview','gathering',"for the types of what the start is given, `intake/attestations`, `intake/fetch`, `intake/gathering`, `kernel/authority`, `kernel/ops`, `kernel/provenance`, `kernel/record`, `kernel/scheduler` and `slice/looks`"),
'withholding':(54,'WithholdingActs','WithholdingStart','WITHHOLDING_PACKAGE','startWithholding','review',"for the types of what the start is given, `intake/attestations`, `intake/fetch`, `intake/gathering`, `intake/review`, `kernel/authority`, `kernel/ops`, `kernel/provenance`, `kernel/record`, `kernel/scheduler` and `slice/looks`")}
for n,(num,h,st,pk,sf,after,deps) in N.items():
    f=R+n+'/contract.ts'; s=open(f).read()
    s=re.sub(r' \*  reads what capture keeps\. It refuses nothing\. Called once by the composition root, at startup, after\n \*  `start\w+` of `intake/\w+`\. \*/',
     ' *  reads what capture keeps. It refuses nothing. What `startCapture` of `intake/capture` takes too is given alike to\n *  both, and that one goes by it. Called once by the composition root, at startup, after `start%s` of\n *  `intake/%s`. */'%(after.capitalize(),after),s)
    open(f,'w').write(s)
    f=R+n+'/CLAUDE.md'; s=open(f).read()
    s=re.sub(r"For now it is a name alone: it passes on \d+ items of `intake/capture`, and that package's handle as `\w+`\. It has no code, keeps nothing and starts nothing\.",
      "For now it has its declaration, its start and its handle, and passes on %d items of `intake/capture`, which keeps and provides them. It keeps nothing."%num,s)
    b="**Binding:** `%s`, `%s`, `%s`, `%s`, which is `Capturing` itself"%(st,pk,sf,h)
    if '**Binding:**' in s: s=re.sub(r'\*\*Binding:\*\* (.*?) \(types\)\.',lambda m:b+'; '+m.group(1)+' (types).',s,count=1)
    else: s=s.replace('## The contract\n\n','## The contract\n\n'+b+'. ',1)
    s=s.replace('while it is a name:','while it passes items on:')
    s=re.sub(r"2\. The contract holds nothing but.*\n","2. Whoever calls one of them gives it this package's handle, and never capture's, so that nothing changes for it as the code moves here.\n",s)
    s=s.replace('`intake/capture`, for every item. No third-party','`intake/capture`, for every item passed on; `kernel/grammar` and `kernel/store`, for the declaration; and %s. No third-party'%deps)
    open(f,'w').write(s)
