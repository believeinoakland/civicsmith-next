import re,os,json
R='/home/user/w4-capture-users-slices/'
S=R+'packages/slice/'
def ed(f,*prs):
    p=(S if not f.startswith(('packages','tools')) else R)+f
    t=open(p).read()
    for a,b,*n in prs:
        n=n[0] if n else 1
        assert t.count(a)==n,(f,a,t.count(a))
        t=t.replace(a,b)
    open(p,'w').write(t)
G='state.given.capturing';RV='state.given.reviewing';WH='state.given.withholding'
# ---- docket
ed('docket/src/still.ts',(f'documentsGone({G}',f'documentsGone({WH}'))
ed('docket/src/documents.ts',(f'heldDocuments({G}',f'heldDocuments({RV}'))
ed('docket/src/cited.ts',('''  const { capturing } = state.given;
  const newer = (newerDocuments(capturing)''','''  const { capturing, reviewing } = state.given;
  const newer = (newerDocuments(reviewing)'''))
ed('docket/src/declare.ts',('["attestations", "capture", "file-safety", "sources"]','["attestations", "capture", "file-safety", "review", "sources", "withholding"]'))
ed('docket/contract.ts',
('import type { RestingReader } from "@civicsmith/intake-withholding";','import type { RestingReader, WithholdingActs } from "@civicsmith/intake-withholding";'),
('  readonly capturing: Capturing;\n','  readonly capturing: Capturing;\n  readonly reviewing: Reviewing;\n  readonly withholding: WithholdingActs;\n'),
('''the handles of the inbox, of capture, of attestations, which
 *  knows a capture's archive copy, of file safety, through which alone it reads a file, of content, which compares a
 *  cited part with a newer copy, of inquiry, contradiction and the published record; authority's readers; the kinds of lawful
 *  demand; the team's day; and the clock. Of the record's kernel it has its hold, by which it asks who sees a document,
 *  one since removed too, and the reader of the team recorded, which every entry names; of authority's readers also
 *  whether a project is hidden; and the team's jurisdiction, by which a telephone number or a street address is told in
 *  what is written here. */''','''the handles of the inbox, of capture, of review, which
 *  answers a document held and those newer, of withholding, which tells what was expunged, of attestations, which knows
 *  a capture's archive copy, of file safety, through which alone it reads a file, of content, which compares a cited
 *  part with a newer copy, of inquiry, contradiction and the published record; authority's readers; the kinds of lawful
 *  demand; the team's day; and the clock. Of the record's kernel it has its hold, by which it asks who sees a document,
 *  one since removed too, and the reader of the team recorded, which every entry names; of authority's readers also
 *  whether a project is hidden; and the team's jurisdiction, by which a telephone number or a street address is told in
 *  what is written here. */'''),
('which an expunging of its own removes (`intake/capture`)','which an expunging of its own removes (`intake/withholding`)'),
("offers `intake/capture`'s\n *  `expungeDocument`","offers\n *  `intake/withholding`'s `expungeDocument`"),
('not the document, which `intake/capture` expunges','not the document, which `intake/withholding` expunges'),
('''the reader the composition root gives capture (`registerRestingReader`) of what rests here
 *  on documents about to be limited to some projects: each filing on one that no member has taken back, since limiting
 *  its document would take it out of the sight of everybody else, the subject's own response among them. What the
 *  published record carries is `slice/publication`'s to say. */''','''the reader the composition root gives withholding (`registerRestingReader`) of what
 *  rests here on documents about to be limited to some projects: each filing on one that no member has taken back, since
 *  limiting its document would take it out of the sight of everybody else, the subject's own response among them. What
 *  the published record carries is `slice/publication`'s to say. */'''))
ed('docket/contract.ts',('} from "@civicsmith/intake-inbox";\n','} from "@civicsmith/intake-inbox";\nimport type { Reviewing } from "@civicsmith/intake-review";\n'))
ed('find/contract.ts',('from "@civicsmith/intake-text";\n','from "@civicsmith/intake-text";\nimport type { WithholdingActs } from "@civicsmith/intake-withholding";\n'))
ed('import/contract.ts',('import type { AsData, FileSafety } from "@civicsmith/intake-file-safety";\n','import type { AsData, FileSafety } from "@civicsmith/intake-file-safety";\nimport type { Gathering } from "@civicsmith/intake-gathering";\nimport type { Reviewing } from "@civicsmith/intake-review";\n'))
for f,i in (('steps','      '),('case-drafts','    ')):
    ed(f+'/test/workers/world.ts',(f'{i}contents,\n{i}capturing,\n{i}acquiring,\n{i}sources,\n{i}bias,\n',f'{i}contents,\n{i}capturing,\n{i}reviewing: capturing,\n{i}acquiring,\n{i}sources,\n{i}bias,\n'))
# ---- find
ed('find/src/start.ts',('{ acquiring, capturing, scheduler }','{ acquiring, scheduler, withholding }'),('"intake-capture"','"intake-withholding"'),('registerDocumentForgetter(capturing','registerDocumentForgetter(withholding'))
ed('find/src/facts.ts',('heldDocuments(given.capturing','heldDocuments(given.reviewing'),('newerDocuments(given.capturing','newerDocuments(given.reviewing'))
ed('find/src/declare.ts',('["acquisition", "capture", "file-safety"]','["acquisition", "capture", "file-safety", "review", "withholding"]'))
ed('find/contract.ts',
('import type { HeldDocument } from "@civicsmith/intake-review";','import type { HeldDocument, Reviewing } from "@civicsmith/intake-review";'),
('  readonly capturing: Capturing;\n','  readonly capturing: Capturing;\n  readonly reviewing: Reviewing;\n  readonly withholding: WithholdingActs;\n'),
('''the handles of capture, provenance, acquisition, content
 *  and entities; its holds on ops and the scheduler; the team's jurisdiction, in whose zone a day is read; the view of
 *  the active profiles, whose language's words "find in this" reads by; the clock; and the randomness its selections'
 *  ids are drawn from. */''','''the handles of capture, review (what is held of a
 *  document, and those newer), withholding (which tells of a document expunged), provenance, acquisition, content and
 *  entities; its holds on ops and the scheduler; the team's jurisdiction, in whose zone a day is read; the view of the
 *  active profiles, whose language's words "find in this" reads by; the clock; and the randomness its selections' ids
 *  are drawn from. */'''),
('''gives capture what forgets a
 *  removed document (`forgetFound`); registers its consumers; provides every op below; and returns the handle, or
 *  refuses. Called once by the composition root, at startup, after every dimension has registered; the root then fills
 *  the slots below.''','''gives withholding what
 *  forgets a removed document (`forgetFound`); registers its consumers; provides every op below; and returns the
 *  handle, or refuses. Called once by the composition root, at startup, after every dimension has registered; the root
 *  then fills the slots below.'''),
('A document a hit names, as `intake/capture` answers it','A document a hit names, as `intake/review` answers it'),
("It is given to capture's\n","It is given to withholding's\n"))
# ---- import
ed('import/src/filing.ts',(f'      {G},\n      ctx,\n      observed',f'      state.given.gathering,\n      ctx,\n      observed'),(f'documentsGone({G}',f'documentsGone({WH}'),("Reads on in capture's feed of documents expunged. This package lives in another scope than the act that removed one,\n *  so it hears of it here, and answers meanwhile that the document is removed.","Reads on in withholding's feed of documents expunged. This package lives in another scope than the act that removed\n *  one, so it hears of it here, and answers meanwhile that the document is removed."))
ed('import/src/acting.ts',('const { capturing, record }','const { record, reviewing }'),('heldDocuments(capturing','heldDocuments(reviewing'))
ed('import/src/declare.ts',('["fetch", "capture", "file-safety"]','["fetch", "capture", "file-safety", "gathering", "review", "withholding"]'))
ed('import/contract.ts',
('  readonly capturing: Capturing;\n','  readonly capturing: Capturing;\n  readonly gathering: Gathering;\n  readonly reviewing: Reviewing;\n  readonly withholding: WithholdingActs;\n'),
('KnownDemand, RestingReader }','KnownDemand, RestingReader, WithholdingActs }'),
('''the handles of fetch,
 *  capture, file safety, provenance, operations, inquiry, bias and the published record; the readers of the contribute
 *  capability, of active members, and of a caller's place in a project; the reader of this team's own slug, by which a
 *  case in its name is known; of the lawful demands its jurisdiction profiles list; and of the name of a bias
 *  statement's subject; the clock and the randomness. */''','''the handles of fetch,
 *  capture, gathering (which files a case's documents), review (a document the team holds), withholding (which tells
 *  what was expunged), file safety, provenance, operations, inquiry, bias and the published record; the readers of the
 *  contribute capability, of active members, and of a caller's place in a project; the reader of this team's own slug,
 *  by which a case in its name is known; of the lawful demands its jurisdiction profiles list; and of the name of a
 *  bias statement's subject; the clock and the randomness. */'''),
("from here, by capture's feed,","from here, by withholding's feed,"),
('expunged where it is filed (`intake/capture`)','expunged where it is filed (`intake/withholding`)'),
('the reader `intake/capture` asks','the reader `intake/withholding` asks'))
ed('import/CLAUDE.md',("(to capture's `registerRestingReader`)","(to withholding's `registerRestingReader`)"),("Once capture tells that it was expunged","Once withholding tells that it was expunged"))
ed('import/test/workers/filing.cases.ts',('w.capturing','w.reviewing'))
# ---- inquiry
ed('inquiry/src/consumers.ts',(f'newerDocuments({G})',f'newerDocuments({RV})'),('  const { capturing } = state.given;','  const { capturing, reviewing } = state.given;'),('newerDocuments(capturing)','newerDocuments(reviewing)'))
ed('inquiry/src/narrowing.ts',(f'newerDocuments({G})',f'newerDocuments({RV})'))
ed('inquiry/src/reads.ts',(f'asideActsOf({G}',f'asideActsOf({RV}'))
ed('inquiry/src/declare.ts',('["capture", "acquisition", "file-safety", "sources"]','["capture", "review", "acquisition", "file-safety", "sources"]'))
ed('inquiry/contract.ts',
('import type { AsideAct } from "@civicsmith/intake-review";','import type { AsideAct, Reviewing } from "@civicsmith/intake-review";'),
('  readonly capturing: Capturing;\n','  readonly capturing: Capturing;\n  readonly reviewing: Reviewing;\n'),
('''the handles of the packages whose records a
 *  leg rests on or is judged by; authority's readers, with whether a project is hidden and whether it is a member's own
 *  matter; the kinds of lawful demand; the team's jurisdiction, in whose zone a day is read; the clock and the
 *  randomness; and the scheduler's own context, admitted by the composition root once the whole Durable Object is
 *  started. That context sees the whole record, so that the letters of one question are the same whoever reads it;
 *  nothing is written under it, and what is read under it is shown to nobody who may not see it. Ties and
 *  organisations are reached through ops alone. */''','''the handles of the packages whose records a
 *  leg rests on or is judged by, review among them, by which it knows a newer document and one set aside; authority's
 *  readers, with whether a project is hidden and whether it is a member's own matter; the kinds of lawful demand; the
 *  team's jurisdiction, in whose zone a day is read; the clock and the randomness; and the scheduler's own context,
 *  admitted by the composition root once the whole Durable Object is started. That context sees the whole record, so
 *  that the letters of one question are the same whoever reads it; nothing is written under it, and what is read under
 *  it is shown to nobody who may not see it. Ties and organisations are reached through ops alone. */'''),
('the reader `intake/capture` asks','the reader `intake/withholding` asks'))
# ---- contradiction
ed('contradiction/src/expunge.ts',(f'documentsGone({G}',f'documentsGone({WH}'),("Reads on in capture's feed of documents expunged. This package lives in another scope than the act that removed one,\n *  so it hears of it here, and is asked meanwhile only what that document's absence already answers.","Reads on in withholding's feed of documents expunged. This package lives in another scope than the act that removed\n *  one, so it hears of it here, and is asked meanwhile only what that document's absence already answers."))
ed('contradiction/src/declare.ts',('["acquisition", "capture", "file-safety"]','["acquisition", "capture", "file-safety", "review", "withholding"]'))
ed('contradiction/contract.ts',
('import type { Capturing } from "@civicsmith/intake-capture";\n',''),
('import type { RestingReader } from "@civicsmith/intake-withholding";','import type { RestingReader, WithholdingActs } from "@civicsmith/intake-withholding";'),
('  readonly capturing: Capturing;\n','  readonly withholding: WithholdingActs;\n'),
('''the handles of the packages whose records a side is; authority's readers,
 *  with whether a project is hidden and whether it is a member's own matter; the kinds of lawful demand; the
 *  scheduler's own context, admitted by the composition root once the whole Durable Object is started; the clock and the
 *  randomness. That context sees the whole record, so that where a conflict stands is the same whoever is told of it;
 *  nothing is written under it, and what is read under it is shown to nobody who may not see it. What a document is
 *  called and the dates it states are read through ops alone. */''','''the handles of the packages whose records a side is, and of withholding,
 *  which tells of a document expunged; authority's readers, with whether a project is hidden and whether it is a
 *  member's own matter; the kinds of lawful demand; the scheduler's own context, admitted by the composition root once
 *  the whole Durable Object is started; the clock and the randomness. That context sees the whole record, so that where
 *  a conflict stands is the same whoever is told of it; nothing is written under it, and what is read under it is shown
 *  to nobody who may not see it. What a document is called and the dates it states are read through ops alone. */'''),
('''then gives `contestedReader` and `restingReader` to `intake/capture`. Every op that looks admits a
 *  member's session and the assistant, but for `unseenConflicts` and `conflictResponses`, which a session alone may
 *  call; both that propose admit the two; every authored op admits a session of a member who holds contribute; and none
 *  admits a caller with no credential.''','''then gives `contestedReader` to `intake/review` and `restingReader` to
 *  `intake/withholding`. Every op that looks admits a member's session and the assistant, but for `unseenConflicts` and
 *  `conflictResponses`, which a session alone may call; both that propose admit the two; every authored op admits a
 *  session of a member who holds contribute; and none admits a caller with no credential.'''),
("(`intake/capture`'s `documentsGone`)","(`intake/withholding`'s `documentsGone`)"),
('the reader `intake/capture` asks whether','the reader `intake/review` asks whether'),
('the reader `intake/capture` asks what','the reader `intake/withholding` asks what'))
ed('contradiction/CLAUDE.md',("heard of by capture's feed","heard of by withholding's feed"),("`intake/capture` (its handle)","`intake/capture` (a type)"),("`intake/withholding` (which were expunged)","`intake/withholding` (its handle: which were expunged)"))
# ---- worlds
pk={'docket':'world','find':'support','import':'world','inquiry':'world','contradiction':'world'}
for p,w in pk.items():
    f=f'{S}{p}/test/workers/{w}.ts'; t=open(f).read()
    def one(a,b,n=1):
        global t
        assert t.count(a)==n,(p,a,t.count(a)); t=t.replace(a,b)
    t,c=re.subn(r'import \{ CAPTURE_PACKAGE, INFORMATION, [^}]*\} from "@civicsmith/intake-capture"','import { CAPTURE_PACKAGE, INFORMATION } from "@civicsmith/intake-capture"',t); assert c==1
    one('import { CAPTURE_ITEMS, ','import { ')
    e='import type { CasesEnv } from "@civicsmith/workers-test/cases";\n'
    one(e,e+'import { CAPTURE_FAMILY, startCaptureFamily } from "@civicsmith/world-capture";\n')
    if p=='find': one('ACQUISITION_PACKAGE, CAPTURE_PACKAGE, FILE','ACQUISITION_PACKAGE, ...CAPTURE_FAMILY, FILE')
    else: one('    CAPTURE_PACKAGE,\n','    ...CAPTURE_FAMILY,\n')
    m=re.search(r'  const \[captureStore, captureRecord\].*?\n  const capturing = value\(\n    startCapture\(\{\n(.*?)\n    \}\),\n  \);\n',t,re.S)
    body='\n'.join(l[2:] for l in m[1].split('\n'))
    i=body.index('    provenance,\n'); body=body[i:]
    assert body.count('    redactor: null,\n')==1
    body=body.replace('    redactor: null,\n','    redactor: null,\n    largeArchives: null,\n')
    line=t[m.start():t.index('\n',m.start())+1]
    names='capturing, gathering, reviewing, withholding, rawFiles, waitingFiles'
    if p=='find': names='capturing, reviewing, withholding, rawFiles'
    new='  // The cases limit a document by the record alone, through capture\'s own holds.\n'+line+f'''  const {{ {names} }} = startCaptureFamily({{
    holds: (of) => ({{
      store: of === CAPTURE_PACKAGE ? captureStore : bound(of),
      ops: holdOf(of),
      scheduler: schedulerOf(of),
    }}),
    recordOf: (of, types) => (of === CAPTURE_PACKAGE ? captureRecord : corpus(of, types)),
    itemsOf: (of, kinds) => value(bindItemPackage(catalog, of.name, kinds)),
    derivedOf: (of) => value(openFiles(bucket, filesOf, "derived", of.name)),
    captured: value(openFiles(bucket, filesOf, "captured")),
{body}
  }});
'''
    t=t[:m.start()]+new+t[m.end():]
    one('newerDocuments(capturing)','newerDocuments(reviewing)')
    for h in ('gathering','reviewing','withholding'): t=t.replace(f'{h}: capturing,',f'{h},')
    one('raw: rawFiles(capturing)','raw: rawFiles')
    if p!='find': one('waiting: waitingFiles(capturing)','waiting: waitingFiles')
    t=t.replace('registerRestingReader(capturing','registerRestingReader(withholding').replace('registerRestingReader(\n      capturing','registerRestingReader(\n      withholding').replace('registerContested(capturing','registerContested(reviewing')
    # starts of the slices themselves
    lines=t.split('\n'); ctx=None
    out=[]
    for l in lines:
        g=re.search(r'store: bound\((\w+)_PACKAGE\)',l)
        if g: ctx=g[1]
        if re.fullmatch(r' +return \{',l): ctx='RETURN'
        if l.strip()=='capturing,':
            ind=l[:len(l)-10]
            add={'DOCKET':['capturing','reviewing','withholding'],'FIND':['capturing','reviewing','withholding'],'IMPORT':['capturing','gathering','reviewing','withholding'],'INQUIRY':['capturing','reviewing'],'CONTRADICTION':['withholding']}.get(ctx)
            print(p,ctx,add)
            if add: out+= [f'{ind}{a},' for a in add]; continue
            if ctx=='RETURN' and p=='import': out.append(f'{ind}reviewing,'); continue
        out.append(l)
    open(f,'w').write('\n'.join(out))
    # manifests
    ed(f'{p}/package.json',('    "@civicsmith/workers-test": "workspace:*",\n','    "@civicsmith/workers-test": "workspace:*",\n    "@civicsmith/world-capture": "workspace:*",\n'))
    f=f'{S}{p}/test/workers/tsconfig.json'
    ref='    {\n      "path": "../../../../../tools/workers-test/test/workers"\n    }'
    t=open(f).read(); assert t.count(ref)==1
    open(f,'w').write(t.replace(ref,ref+',\n    {\n      "path": "../../../../../tools/world-capture"\n    }'))
    f=f'{S}{p}/turbo.json'
    if p=='find': open(f,'w').write(open(S+'standing/turbo.json').read())
    else:
        t=open(f).read(); n=' '*8+'"$TURBO_ROOT$/tools/world-norms/src/**",'
        assert n in t
        open(f,'w').write(t.replace(n,n.replace('norms','capture')+'\n'+n)); print(p,t.count(n),t.count('"inputs"'))
# ---- root and tools/world
p=R+'packages/app/plane/src/compose.ts'; t=open(p).read()
def rep(start,a,b):
    global t
    i=t.index(start+'({'); j=t.index(a,i); assert j-i<900,(start,j-i)
    t=t[:j]+b+t[j+len(a):]
c='      capturing,\n'
rep('    startInquiry',c,c+'      reviewing,\n')
rep('    startContradiction',c,'      withholding,\n')
rep('    startFind',c,c+'      reviewing,\n      withholding,\n')
rep('    startImport','      ...intake,\n','      ...intake,\n      gathering,\n      reviewing,\n      withholding,\n')
rep('    startDocket','      ...intake,\n','      ...intake,\n      reviewing,\n      withholding,\n')
open(p,'w').write(t)
ed('tools/world/src/slice-inquiry.ts',('import { capturingOf, withholdingOf }','import { capturingOf, reviewingOf, withholdingOf }'),('      capturing: capturingOf(w),\n','      capturing: capturingOf(w),\n      reviewing: reviewingOf(w),\n'))
ed('tools/world/src/slice-contradiction.ts',('import { capturingOf, reviewingOf, withholdingOf }','import { reviewingOf, withholdingOf }'),('      capturing: capturingOf(w),\n','      withholding: withholdingOf(w),\n'))
