import re,json
R='/home/user/w5-users-rest/packages/slice/'
rd=lambda f:open(R+f).read()
def wr(f,t): open(R+f,'w').write(t)
def one(t,a,b,n=1):
    assert t.count(a)==n,(a,t.count(a)); return t.replace(a,b)
def cut(t,a,b,new=''):
    assert t.count(a)==1,(a,t.count(a)); i=t.index(a); j=t.index(b,i); return t[:i]+new+t[j:]
def body(t,start):  # the lines given to a start, less those the starter gives
    i=t.index(start); j=t.index('\n    }),\n  );\n',i)
    drop=('store:','ops:','record:','scheduler:','items:','waiting:','capturing,','dimension:','work:')
    ls=[l[2:] for l in t[i:j].split('\n')[1:] if not l.strip().startswith(drop)]
    return '\n'.join(ls), j+len('\n    }),\n  );\n')
for p in ['import','inquiry','steps']:
    f=p+'/test/workers/world.ts'; t=rd(f)
    t=one(t,'import { SOURCES_ITEMS } from "@civicsmith/intake-inbox";\n','')
    t=one(t,'import { SOURCES_PACKAGE, startSources } from "@civicsmith/intake-sources";\n','')
    t=one(t,'import { PUBLICATION_PACKAGE, startPublication } from "@civicsmith/slice-publication";\n','')
    t=cut(t,'import {\n  ANALYSIS_PACKAGE,','import {' if False else 'import { CALENDAR')
    t=one(t,'import { NORMS_FAMILY,','import { ANALYSIS_FAMILY, startAnalysisFamily } from "@civicsmith/world-analysis";\nimport { NORMS_FAMILY,')
    a='from "@civicsmith/world-norms";\n'
    t=one(t,a,a+'import { PUBLISHED_FAMILY, startPublishedFamily } from "@civicsmith/world-published";\nimport { SOURCES_FAMILY, startSourcesFamily } from "@civicsmith/world-sources";\n')
    for x,y in (('ANALYSIS_PACKAGE','ANALYSIS_FAMILY'),('PUBLICATION_PACKAGE','PUBLISHED_FAMILY'),('SOURCES_PACKAGE','SOURCES_FAMILY')):
        t=one(t,'\n    '+x+',\n','\n    ...'+y+',\n')
    a='  const schedulerOf = (declaration: PackageDeclaration) => value(bindSchedulerPackage(scheduler, declaration));\n'
    t=one(t,a,a+'  /** What each starter of a family binds for a package of it. */\n  const holds = (of: PackageDeclaration) => ({ store: bound(of), ops: holdOf(of), scheduler: schedulerOf(of) });\n')
    s='  const sources = value(\n    startSources({\n'; b,e=body(t,'    startSources({\n')
    i=t.index(s)
    t=t[:i]+'''  const { sources } = startSourcesFamily({
    holds,
    recordOf: corpus,
    itemsOf: (of, kinds) => value(bindItemPackage(catalog, of.name, [...kinds])),
    capture: { capturing, gathering: capturing, withholding: capturing, waitingFiles: waitingFiles(capturing) },
'''+b+'\n  });\n'+t[e:]
    s='  const analysis = value(\n    startAnalysis({\n'; b,e=body(t,'    startAnalysis({\n')
    i=t.index(s)
    t=t[:i]+'  const { analysis } = startAnalysisFamily({\n    holds,\n    recordOf: meaning,\n    dimensionOf,\n    workOf,\n'+b+'\n  });\n'+t[e:]
    t=one(t,'  value(registerAnalysisHypothesisTest(analysis, never));\n','')
    s='  const publication = value(\n    startPublication({\n'; b,e=body(t,'    startPublication({\n')
    i=t.index(s)
    t=t[:i]+('  const { docket, publication }' if p=='inquiry' else '  const { publication }')+''' = startPublishedFamily({
    holds,
    recordOf: (of, types) => value(bindRecordPackage(record, scopes.published, of, types)),
'''+b+'\n  });\n'+t[e:]
    if p=='inquiry':
        t=one(t,'import { newKey } from "./editions.ts";\n','')
        t=one(t,'from "@civicsmith/world-published";\n','from "@civicsmith/world-published";\nimport { newKey } from "@civicsmith/world-published/publishers";\n')
        t=one(t,'"oakland-team" as TeamSlug','TEAM',2)
        t=one(t,'/** A package above,','/** The team these cases are of. */\nexport const TEAM = "oakland-team" as TeamSlug;\n\n/** A package above,')
        i=t.rindex('    publication,\n    publishedFiles,'); t=t[:i]+'    docket,\n'+t[i:]
    wr(f,t)
    # turbo
    t=rd(p+'/turbo.json'); n=t.count('world-norms/src/**",\n')
    t=re.sub(r'( +)"\$TURBO_ROOT\$/tools/world-norms/src/\*\*",\n',lambda m:''.join(f'{m[1]}"$TURBO_ROOT$/tools/world-{x}/src/**",\n' for x in('analysis','norms','published','sources')),t)
    print(p,n); wr(p+'/turbo.json',t)
def base(p):
    e=rd('case-drafts/test/workers/editions.ts'); return e
# inquiry's publishers: as case-drafts', the same cases
e=rd('case-drafts/test/workers/editions.ts')
q=one(e,'import type { CaseDocument } from "@civicsmith/slice-case-document";\n','')
q=one(q,'const publishing = ({ publicDocket: docket, publication, clock }: World): Publishing => ({\n  docket,\n  publication,\n  clock,\n  team: TEAM,\n});','const publishing = ({ docket, publication, clock }: World): Publishing => ({ docket, publication, clock, team: TEAM });')
q=cut(q,'/** An id for a case not yet published. */','/** Publishes a case,')
q=one(q,'/** Publishes a case, or the next edition of the one given, with some of its facts put in place of the usual ones. */\nexport async function publish(w: World, about: About, of: Id<"CASE"> = newCase(w), over: Partial<CaseDocument> = {}) {','/** Publishes a case, or the next edition of the one given. */\nexport async function publish(w: World, about: About, of: Id<"CASE"> = value(drawCaseId(w.publication))) {')
q=one(q,'{ ...about, papers }, over);','{ ...about, papers });')
q=one(q,'const place = async','export const place = async')
q=one(q,'body: EntryBody, facts: EntryFacts):','body: EntryBody, facts: EntryFacts = { brings: null }):')
q=one(q,'its docket, and answers its number. */','its docket, which brings no document unless told, and answers its number. */')
q=one(q,'"listed", ground, reason }, { brings: null });','"listed", ground, reason });')
wr('inquiry/test/workers/editions.ts',q)
f='inquiry/test/workers/published.cases.ts'; t=rd(f)
t=one(t,'await place(w, deleted.of, { kind: "deletion", shelf: "listed", ground: { is: "unlawful_to_hold" }, reason });','await deleteEdition(w, deleted.of);')
t=one(t,'import { place, publish, seal }','import { deleteEdition, place, publish, seal }')
wr(f,t)
# network
n=cut(q,'/** Deletes a case','\0' ) if False else q[:q.index('/** Deletes a case')].rstrip()+'\n'
n=one(n,'; an order that withholds something of it; and its deletion.','; and an order that withholds something of it.')
n=cut(n,'const publishing =','/** Publishes a case,','''const publishing = ({ docket, publication, given }: World): Publishing => ({
  docket,
  publication,
  clock: given.clock,
  team: TEAM,
});
const ana = (w: World): Signer => ({ ctx: w.ctx.ana, member: actor("ana"), key: w.key });

''')
n=one(n,'await ann(w), doc','ana(w), doc')
n=cut(n,'/** Places an entry about','/** Places an order')
n=one(n,'await place(w, of, body, facts);','await placeEntry(publishing(w), ana(w), nextEntry(publishing(w), of, body), facts);')
n=one(n,'  type EntryFacts,\n',''); n=one(n,'EditionRef, EntryBody, OrderedPart','EditionRef, OrderedPart')
n=one(n,'import type { World } from "./support.ts";\nimport { actor, TEAM, value } from "./world.ts";','import { actor, TEAM, value, type World } from "./support.ts";')
wr('network/test/workers/editions.ts',n)
f='network/test/workers/support.ts'; t=rd(f)
t=one(t,'import { PUBLICATION_PACKAGE, type Publication, startPublication } from "@civicsmith/slice-publication";\nimport type { CasesEnv } from "@civicsmith/workers-test/cases";\n','import type { PublicDocket } from "@civicsmith/slice-public-docket";\nimport type { Publication } from "@civicsmith/slice-publication";\nimport type { CasesEnv } from "@civicsmith/workers-test/cases";\nimport { startPublishedFamily } from "@civicsmith/world-published";\nimport { type Key, newKey } from "@civicsmith/world-published/publishers";\n')
t=one(t,'import { type Key, newKey } from "./editions.ts";\n','')
t=cut(t,'  const publication = value(\n','  const given: NetworkStart','''  const { docket, publication } = startPublishedFamily({
    holds: (of) => ({
      store: value(bindPackage(store, of)) as PackageStore,
      ops: value(bindOpsPackage(ops, of)),
      scheduler: value(bindSchedulerPackage(scheduler, of)),
    }),
    recordOf: (of, types) => value(bindRecordPackage(record, stores.published, of, types)),
    files: value(openFiles(env.FILES, name, "published")),
    clock,
    team: () => TEAM,
    displayName: () => null,
    projects: () => ({ owners: [actor("ana")] }),
  });
''')
t=one(t,'"harbor-watch" as TeamSlug','TEAM',2)
t=one(t,'/** Two projects Ana works on','/** The team these cases are of. */\nexport const TEAM = "harbor-watch" as TeamSlug;\n/** Two projects Ana works on')
t=one(t,'  readonly publication: Publication;\n','  readonly docket: PublicDocket;\n  readonly publication: Publication;\n')
t=one(t,'      network,\n      publication,\n','      network,\n      docket,\n      publication,\n')
wr(f,t)
turbo=lambda x:'''{
  "$schema": "https://turbo.build/schema.json",
  "extends": ["//"],
  "tasks": {
    "test": { "inputs": ["$TURBO_EXTENDS$", "$TURBO_ROOT$/tools/world-published/src/**"] }
  }
}
'''
for p in('network','restore'): wr(p+'/turbo.json',turbo(p))
# restore
f='restore/test/workers/whole.ts'; t=rd(f)
t=cut(t,'import {\n  PUBLICATION_PACKAGE,','import { ANALYSIS','import { PUBLICATION_PACKAGE } from "@civicsmith/slice-publication";\n')
t=one(t,'from "@civicsmith/substrate-contracts";\n','from "@civicsmith/substrate-contracts";\nimport { DATASETS_PACKAGE, DATASETS_READINGS } from "@civicsmith/substrate-datasets";\n')
t=one(t,'import { TIES_PACKAGE','import { PATTERNS_PACKAGE, PATTERNS_READINGS } from "@civicsmith/substrate-patterns";\nimport { TIES_PACKAGE')
t=one(t,'import {\n  RESTORE_PACKAGE,','import {\n  PUBLISHED_FAMILY_READINGS,\n  publishedFamilyRebuilds,\n  startPublishedFamily,\n} from "@civicsmith/world-published";\nimport {\n  RESTORE_PACKAGE,')
t=one(t,'  [CONTRACTS_PACKAGE, CONTRACTS_READINGS],\n','  [DATASETS_PACKAGE, DATASETS_READINGS],\n  [PATTERNS_PACKAGE, PATTERNS_READINGS],\n  [CONTRACTS_PACKAGE, CONTRACTS_READINGS],\n')
t=cut(t,'  const published = bound(PUBLICATION_PACKAGE);','  const network =','XX')
t=one(t,'docket: publication,','docket,')
t=one(t,'    publicationRebuild(publication),\n','    ...publishedFamilyRebuilds(family),\n')
t=one(t,'    PUBLICATION_READINGS,\n','    ...PUBLISHED_FAMILY_READINGS,\n')
wr(f,t)
