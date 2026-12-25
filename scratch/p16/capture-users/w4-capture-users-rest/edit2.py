R='/home/user/w4-capture-users-rest/packages/'
def sub(path, pairs):
    p=R+path; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(path,a,s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
sub('slice/case-drafts/contract.ts',[("""authority's readers; the reader of a member's cover, for the file they save; the team's jurisdiction, in whose
 *  zone a day is read, and by which a telephone number or a street address is told in a name; the kinds of lawful demand
 *  its profiles list; the clock and the randomness every secret is drawn from. */""","""authority's readers; the reader of a
 *  member's cover, for the file they save; the team's jurisdiction, in whose zone a day is read, and by which a
 *  telephone number or a street address is told in a name; the kinds of lawful demand its profiles list; the clock and
 *  the randomness every secret is drawn from. */""")])
sub('slice/steps/contract.ts',[("""authority's readers, with its fence, by which a project kept from the assistant is not named to it; the kinds of lawful demand;
 *  the team's jurisdiction, in whose zone a day is read; the clock and the randomness. */""","""authority's readers,
 *  with its fence, by which a project kept from the assistant is not named to it; the kinds of lawful demand; the team's
 *  jurisdiction, in whose zone a day is read; the clock and the randomness. */""")])
sub('app/plane/src/compose.ts',[("CASE_DRAFTS_ITEMS),\n      capturing,","CASE_DRAFTS_ITEMS),\n      withholding,")])
sub('slice/assistant/contract.ts',[("(`intake/capture`'s `requestsEnded`)","(`intake/gathering`'s `requestsEnded`)")])
W='slice/restore/test/workers/whole.ts'
p=R+W; s=open(p).read()
a=s.index('  const capturing = value(\n    startCapture({'); e='  value(registerNewerDocumentsReader(record, newerDocuments(capturing)));\n'; b=s.index(e)+len(e)
s=s[:a]+'''  const family = startCaptureFamily({
    holds: (of) => ({ ...bound(of), scheduler: value(bindSchedulerPackage(scheduler, of)) }),
    recordOf: (of, types) => recordOf(of, types as readonly never[]),
    itemsOf: (of, kinds) => value(bindItemPackage(items, of.name, kinds)),
    derivedOf: (of) => value(openFiles(env.FILES, name, "derived", of.name)),
    captured: files.captured,
    provenance,
    fetching,
    attesting,
    signIns,
    looks,
    linksTo: value(registerEdgeKind(recordOf(TIES_PACKAGE) as never, "links_to", "the source of one links to the other")),
    contribute,
    activeMember: active,
    joined: () => true,
    owners: (project) => ownersOf(project),
    everyProject: everyProjectReader(root),
    systemOf: () => null,
    systemKnown: () => true,
    demandKnown: () => false,
    redactor: null,
    largeArchives: null,
    forgetters: [],
    resting: [],
    clock,
    randomness,
  });
  const { reviewing } = family;
  value(family.registerFileUse(() => ({ use: "released" })));
  value(registerNewerDocumentsReader(record, newerDocuments(reviewing)));
'''+s[b:]
for x,y in [
 ('''import {
  CAPTURE_PACKAGE,
  CAPTURE_READINGS,
  type Capturing,
  captureRebuild,
  INFORMATION,
  registerFileUse,
  startCapture,
} from "@civicsmith/intake-capture";
''',''),
 ('import { newerDocuments } from "@civicsmith/intake-review";','import { newerDocuments, type Reviewing } from "@civicsmith/intake-review";'),
 ('import { CAPTURE_ITEMS } from "@civicsmith/intake-withholding";\n',''),
 ('  readonly capturing: Capturing;','  readonly reviewing: Reviewing;'),
 ('    captureRebuild(capturing),','    ...captureFamilyRebuilds(family),'),
 ('    CAPTURE_READINGS,\n    ENT','    ...CAPTURE_FAMILY_READINGS,\n    ENT'),
 ('        CAPTURE_PACKAGE,\n        EXPORT','        ...CAPTURE_FAMILY,\n        EXPORT'),
 ('    provenance,\n    capturing,\n  };','    provenance,\n    reviewing,\n  };'),
 ('Of intake, capture is started and holds a page','Of intake, capture and what shares its work are started and hold a page'),
]:
    assert s.count(x)==1,(x,s.count(x)); s=s.replace(x,y)
i=s.index('from "@civicsmith/workers-test')
i=s.rfind('\nimport',0,i)+1 if False else s.index('\n',i)+1
open(p,'w').write(s)
sub('slice/restore/test/workers/whole.cases.ts',[('companionOf(w.capturing,','companionOf(w.reviewing,'),('digestsOf(w.capturing,','digestsOf(w.reviewing,')])
sub('slice/restore/package.json',[('    "@civicsmith/intake-capture": "workspace:*",\n',''),('    "@civicsmith/intake-withholding": "workspace:*",\n',''),('    "@civicsmith/workers-test": "workspace:*",\n','    "@civicsmith/workers-test": "workspace:*",\n    "@civicsmith/world-capture": "workspace:*",\n')])
r=lambda x:'    {\n      "path": "../../../../intake/%s"\n    },\n'%x
sub('slice/restore/test/workers/tsconfig.json',[(r('capture'),''),(r('withholding'),''),('/tools/workers-test/test/workers"\n    },\n','/tools/workers-test/test/workers"\n    },\n    {\n      "path": "../../../../../tools/world-capture"\n    },\n')])
