import re,json
R='/home/user/w5-users-docket/packages/'
def sub(f,pairs):
    t=open(R+f).read()
    for a,b,n in pairs:
        c=t.count(a)
        assert c==n,(f,a,c)
        t=t.replace(a,b)
    open(R+f,'w').write(t)
D='slice/docket/'
sub(D+'src/cases.ts',[('  const { publication } = state.given;\n  const next = nextDocketEntry(publication, id','  const { docket, publication } = state.given;\n  const next = nextDocketEntry(docket, id',1),
 ('docketEntryAt(state.given.publication,','docketEntryAt(state.given.docket,',1),('docketOf(state.given.publication,','docketOf(state.given.docket,',1)])
sub(D+'src/prepare.ts',[('nextDocketEntry(state.given.publication,','nextDocketEntry(state.given.docket,',1),('foreseeEntry(state.given.publication,','foreseeEntry(state.given.docket,',1)])
sub(D+'src/placing.ts',[('  const { publication } = state.given;\n  const verified','  const { docket } = state.given;\n  const verified',1),
 ('await verifyDocketEntry(publication,','await verifyDocketEntry(docket,',1),('clearEntry(publication,','clearEntry(docket,',1),('readyEntry(publication,','readyEntry(docket,',1),('appendDocketEntry(publication,','appendDocketEntry(docket,',1),('verifyDocketEntry(state.given.publication,','verifyDocketEntry(state.given.docket,',1)])
sub(D+'src/inbox.ts',[('bindInboxKind(state.given.sources,','bindInboxKind(state.given.inbox,',2)])
sub(D+'src/start.ts',[('package: "intake/sources"','package: "intake/inbox"',1)])
sub(D+'test/workers/starting.cases.ts',[('package: "intake/sources"','package: "intake/inbox"',1)])
sub(D+'src/declare.ts',[('"capture", "file-safety", "sources"]','"capture", "file-safety", "inbox", "sources"]',1),
 ('  ...["case-document", "content", "contradiction", "inquiry", "publication"].map((name) => `slice-${name}`),','  ...["case-document", "content", "contradiction", "inquiry", "public-docket", "publication"].map(\n    (name) => `slice-${name}`,\n  ),',1)])
P='slice/public-read/'
sub(P+'src/pages.ts',[('anyFindingWithheld(publication)','anyFindingWithheld(docket)',1),('nextDocketEntry(kernel.start.publication','nextDocketEntry(kernel.start.docket',1),('docketOf(kernel.start.publication','docketOf(kernel.start.docket',1),('docketEntryAt(kernel.start.publication','docketEntryAt(kernel.start.docket',2),
 ('import {\n  anyFindingWithheld,\n  caseFileOf','import {\n  caseFileOf',1),('import {\n  type CaseUnknown,\n  DOCKET_FORMAT','import {\n  anyFindingWithheld,\n  type CaseUnknown,\n  DOCKET_FORMAT',1)])
C='slice/case-drafts/'
sub(C+'src/start.ts',[('bindInboxKind(start.sources,','bindInboxKind(start.inbox,',1),('refusedBy("intake/sources"','refusedBy("intake/inbox"',1)])
sub(C+'src/declare.ts',[('  "intake-sources",\n','  "intake-inbox",\n  "intake-sources",\n',1)])
sub(C+'test/workers/removing.cases.ts',[('package: "intake/sources"','package: "intake/inbox"',1)])
sub('slice/public-docket/contract.ts',[('export { docketEntryAt, docketOf } from','export { anyFindingWithheld, docketEntryAt, docketOf } from',1)])
# app/plane
t=open(R+'app/plane/src/compose.ts').read()
def after(t,start,line,new):
    i=t.index(start); j=t.index(line,i); assert j-i<900
    return t[:j]+new+t[j:]
t=after(t,'    startPublicRead({','      publication,\n','      docket: publicDocket,\n')
t=after(t,'    startDocket({','      sources,\n','      inbox,\n')
t=after(t,'    startDocket({','      publication,\n','      docket: publicDocket,\n')
t=after(t,'    startCaseDrafts({','      sources,\n','      inbox,\n')
open(R+'app/plane/src/compose.ts','w').write(t)
