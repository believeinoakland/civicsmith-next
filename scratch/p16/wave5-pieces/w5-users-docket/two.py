import re,json
R='/home/user/w5-users-docket/packages/slice/'
rd=lambda f:open(R+f).read()
def wr(f,t): open(R+f,'w').write(t)
def one(t,a,b,n=1):
    assert t.count(a)==n,(a,t.count(a)); return t.replace(a,b)
def rx(t,a,b,n=1):
    t,c=re.subn(a,b,t,flags=re.S); assert c==n,(a,c); return t
# pages
t=rd('public-read/src/pages.ts')
t=one(t,'''  const { publication } = kernel.start;
  const position = positionIn({ of: "editionsOfFinding"''','''  const { docket, publication } = kernel.start;
  const position = positionIn({ of: "editionsOfFinding"''')
wr('public-read/src/pages.ts',t)
t=rd('public-read/src/tables.ts')
t=one(t,'dependsOn: Object.freeze([PUBLICATION_PACKAGE.name])','dependsOn: Object.freeze([PUBLIC_DOCKET_PACKAGE.name, PUBLICATION_PACKAGE.name])')
t=one(t,'import { PUBLICATION_PACKAGE } from "@civicsmith/slice-publication";','import { PUBLIC_DOCKET_PACKAGE } from "@civicsmith/slice-public-docket";\nimport { PUBLICATION_PACKAGE } from "@civicsmith/slice-publication";')
wr('public-read/src/tables.ts',t)
# contracts
t=rd('public-read/contract.ts')
t=one(t,'  readonly publication: Publication;\n  readonly network','  readonly publication: Publication;\n  readonly docket: PublicDocket;\n  readonly network')
t=one(t,'  PositionUnknown,\n  PublishedEntry,\n} from "@civicsmith/slice-public-docket"','  PositionUnknown,\n  PublicDocket,\n  PublishedEntry,\n} from "@civicsmith/slice-public-docket"')
t=one(t,'''`PUBLIC_READ_ITEMS`. `fetching`''','''`PUBLIC_READ_ITEMS`. `publication` is the handle of the editions, and `docket` that of the public docket of each
 *  case. `fetching`''')
wr('public-read/contract.ts',t)
t=rd('docket/contract.ts')
t=one(t,'  readonly sources: Sources;\n','  readonly inbox: Inbox;\n  readonly sources: Sources;\n')
t=one(t,'  readonly publication: Publication;\n  readonly contribute','  readonly publication: Publication;\n  readonly docket: PublicDocket;\n  readonly contribute')
t=one(t,'  Handed,\n  InboxId,','  Handed,\n  Inbox,\n  InboxId,')
t=one(t,'  KeyNotAccepted,\n  SignatureRefused,\n  TeamDiffers,\n} from "@civicsmith/slice-public-docket"','  KeyNotAccepted,\n  PublicDocket,\n  SignatureRefused,\n  TeamDiffers,\n} from "@civicsmith/slice-public-docket"')
t=one(t,'''the handles of the inbox, of capture, of attestations, which
 *  knows a capture's archive copy, of file safety, through which alone it reads a file, of content, which compares a
 *  cited part with a newer copy, of inquiry, contradiction and the published record; authority's readers; the kinds of lawful
 *  demand;''','''the handles of the inbox, of sources, which knows
 *  who gave a document, of capture, of attestations, which knows a capture's archive copy, of file safety, through
 *  which alone it reads a file, of content, which compares a cited part with a newer copy, of inquiry, contradiction,
 *  the published editions and the public docket; authority's readers; the kinds of lawful demand;''')
wr('docket/contract.ts',t)
t=rd('case-drafts/contract.ts')
t=one(t,'  readonly sources: Sources;\n','  readonly inbox: Inbox;\n  readonly sources: Sources;\n')
t=one(t,'import type { ArrivalBounds, InboxId, Removed }','import type { ArrivalBounds, Inbox, InboxId, Removed }')
t=one(t,'''the handles of capture, of sources,
 *  whose inbox holds what a reader sends, of inquiry,''','''the handles of capture, of the
 *  inbox, which holds what a reader sends, of sources, of inquiry,''')
wr('case-drafts/contract.ts',t)
# worlds
for p in ('docket','case-drafts','contradiction'):
    f=p+'/test/workers/world.ts'; t=rd(f)
    t=one(t,'import { SOURCES_ITEMS } from "@civicsmith/intake-inbox";\n','')
    t=one(t,'import { SOURCES_PACKAGE, startSources } from "@civicsmith/intake-sources";\n','')
    t=rx(t,r'import \{\n  ANALYSIS_PACKAGE,\n  ANALYSIS_WORK_KINDS,\n  registerHypothesisTest as registerAnalysisHypothesisTest,\n  startAnalysis,\n\} from "@civicsmith/substrate-analysis";\n','')
    t=rx(t,r'(import \{[^}]*?)PUBLICATION_PACKAGE, startPublication( \} from "@civicsmith/slice-publication";\n)', (lambda m:m.group(1)+'PUBLICATION_PACKAGE'+m.group(2)))
    t=one(t,'import { NORMS_FAMILY, startNormsFamily } from "@civicsmith/world-norms";\n','import { ANALYSIS_FAMILY, startAnalysisFamily } from "@civicsmith/world-analysis";\nimport { NORMS_FAMILY, startNormsFamily } from "@civicsmith/world-norms";\nimport { PUBLISHED_FAMILY, startPublishedFamily } from "@civicsmith/world-published";\nimport { SOURCES_FAMILY, startSourcesFamily } from "@civicsmith/world-sources";\n')
    i=t.index('dependsOn: ['); j=t.index(']',i); d=t[i:j]
    d=one(d,'    ANALYSIS_PACKAGE,','    ...ANALYSIS_FAMILY,'); d=one(d,'    PUBLICATION_PACKAGE,','    ...PUBLISHED_FAMILY,'); d=one(d,'    SOURCES_PACKAGE,','    ...SOURCES_FAMILY,')
    t=t[:i]+d+t[j:]
    HOLDS='      holds,\n'
    t=rx(t,r'  const sources = value\(\n    startSources\(\{\n.*?      provenance,\n      capturing,\n(.*?)    \}\),\n  \);\n',
      lambda m:'''  const { %ssources } = startSourcesFamily({
    holds,
    recordOf: corpus,
    itemsOf: (of, kinds) => value(bindItemPackage(catalog, of.name, [...kinds])),
    capture: { capturing, gathering: capturing, withholding: capturing, waitingFiles: waitingFiles(capturing) },
    forgetWaiting: () => undefined,
    provenance,
%s  });
'''%('' if p=='contradiction' else 'inbox, ',re.sub(r'^  ','',m.group(1),flags=re.M)))
    t=rx(t,r'  const analysis = value\(\n    startAnalysis\(\{\n.*?ANALYSIS_WORK_KINDS\),\n(.*?)    \}\),\n  \);\n  value\(registerAnalysisHypothesisTest\(analysis, never\)\);\n',
      lambda m:'''  const { analysis } = startAnalysisFamily({
    holds,
    recordOf: meaning,
    dimensionOf,
    workOf,
%s  });
'''%re.sub(r'^  ','',m.group(1),flags=re.M))
    names={'docket':'docket: publicDocket, publication','case-drafts':'docket: publicDocket, publication','contradiction':'publication'}[p]
    t=rx(t,r'  const publication = value\(\n    startPublication\(\{\n.*?      files: publishedFiles,\n(.*?)    \}\),\n  \);\n',
      lambda m:'''  const { %s } = startPublishedFamily({
    holds,
    recordOf: (of, types) => value(bindRecordPackage(record, scopes.published, of, types)),
    files: publishedFiles,
%s  });
'''%(names,re.sub(r'^  ','',m.group(1),flags=re.M)))
    t=rx(t,r'(  const schedulerOf = [^\n]*\n)',lambda m:m.group(1)+'  /** What each starter of a family binds for a package of it. */\n  const holds = (of: PackageDeclaration) => ({ store: bound(of), ops: holdOf(of), scheduler: schedulerOf(of) });\n')
    wr(f,t)
f='docket/test/workers/world.ts'; t=rd(f)
t=one(t,'''DOCKET_ITEMS])),
    sources,''','''DOCKET_ITEMS])),
    inbox,
    sources,''')
t=one(t,'''    contradictions,
    publication,
    contribute,''','''    contradictions,
    publication,
    docket: publicDocket,
    contribute,''')
t=one(t,'''    docket,
    publication,
    sources,''','''    docket,
    publicDocket,
    publication,
    sources,''')
wr(f,t)
# configs
for p in ('docket','case-drafts','contradiction'):
    f=p+'/turbo.json'; t=rd(f)
    L='        "$TURBO_ROOT$/tools/world-norms/src/**",\n'
    n=t.count(L); assert n==5
    t=t.replace(L,''.join(L.replace('norms',x) for x in('analysis','norms','published','sources'))); wr(f,t)
    f=p+'/test/workers/tsconfig.json'; t=rd(f)
    L='    {\n      "path": "../../../../../tools/world-norms"\n    }'
    t=one(t,L,',\n'.join(L.replace('norms',x) for x in('analysis','norms','published','sources'))); wr(f,t)
    f=p+'/package.json'; t=rd(f)
    L='    "@civicsmith/world-norms": "workspace:*",\n'
    t=one(t,L,''.join(L.replace('norms',x) for x in('analysis','norms','published','sources'))); wr(f,t)
p='public-read'
wr(p+'/turbo.json',rd('../substrate/policies/turbo.json').replace('world-norms','world-published'))
t=rd(p+'/test/workers/tsconfig.json'); t=one(t,'''tools/workers-test/test/workers"
    }''','''tools/workers-test/test/workers"
    },
    {
      "path": "../../../../../tools/world-published"
    }'''); wr(p+'/test/workers/tsconfig.json',t)
t=rd(p+'/package.json'); t=one(t,'    "@civicsmith/workers-test": "workspace:*",\n','    "@civicsmith/workers-test": "workspace:*",\n    "@civicsmith/world-published": "workspace:*",\n'); wr(p+'/package.json',t)
for p in ('docket',):
    for f,nm in (('going-on','4'),('orders','x'),('placing','x')):
        g=f'{p}/test/workers/{f}.cases.ts'; t=rd(g)
        t=re.sub(r'\b(docketEntryAt|docketOf)\(w\.publication,',r'\1(w.publicDocket,',t); wr(g,t)
