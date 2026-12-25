import json
exec(open('/tmp/claude-0/s/952222146101/scratchpad/wave5-pieces/w5-users-rest/one.py').read().split("for p in ['import'")[0])
f='restore/test/workers/whole.ts'; t=rd(f)
t=one(t,'XX','''  const published = bound(PUBLICATION_PACKAGE);
  const family = startPublishedFamily({
    holds: (of) => ({
      ...(of === PUBLICATION_PACKAGE ? published : bound(of)),
      scheduler: value(bindSchedulerPackage(scheduler, of)),
    }),
    recordOf: (of) => recordOf(of),
    files: files.published,
    clock,
    team: () => TEAM,
    displayName: () => null,
    projects: (project) => ownersOf(project),
  });
  const { docket, publication } = family;
''')
wr(f,t)
# import's kinds
f='import/src/items.ts'; t=rd(f)
t=cut(t,'/** Every kind of entry there is:','export const DOCKET_ENTRY')
t=one(t,'import type { EntryBody } from "@civicsmith/slice-public-docket";\n','')
t=one(t,'import { entryRead, lastRead } from "./docket.ts";','import { ENTRY_KINDS, entryRead, lastRead } from "./docket.ts";')
wr(f,t)
f='import/src/docket.ts'; t=rd(f)
t=one(t,'import { type DocketEntry, type PublishedEntry, readDocketEntry }','import { type DocketEntry, type EntryBody, type PublishedEntry, readDocketEntry }')
t=one(t,'/** Judges an entry by itself and by the one listed before it. */','''/** The kinds of entry this release tells of. One that `slice/public-docket` adds compiles before it is told of here, and
 *  is refused until then as an entry of a format not read here, as it is by a release that can't read it at all. */
export const ENTRY_KINDS = [
  "response",
  "statement",
  "reaction",
  "receipt",
  "new_edition",
  "disclosure",
  "outcome",
  "withdrawal",
  "deletion",
  "copy_deletion",
  "standing_granted",
  "standing_withdrawn",
  "take_back",
  "court_order",
] as const satisfies readonly EntryBody["kind"][];
const isToldOf = (kind: string): boolean => ENTRY_KINDS.some((one) => one === kind);

/** Judges an entry by itself and by the one listed before it. */''')
t=one(t,'  if (!isThis || entry.body.kind !== one.kind) return faulty("entry_other");\n','  if (!isThis || entry.body.kind !== one.kind) return faulty("entry_other");\n  if (!isToldOf(one.kind)) return faulty("entry_malformed");\n')
wr(f,t)
# manifests and references
W={'analysis','published','sources'}
use={'import':W,'inquiry':W,'steps':W,'network':{'published'},'restore':{'published'}}
import glob,os
for p,ws in use.items():
    f=p+'/package.json'; j=json.loads(rd(f)); dev=j['devDependencies']
    srcs=''.join(open(x).read() for x in glob.glob(R+p+'/test/**/*.ts',recursive=True))
    for w in ws: dev[f'@civicsmith/world-{w}']='workspace:*'
    if p=='restore':
        for w in('datasets','patterns'): dev['@civicsmith/substrate-'+w]='workspace:*'
    gone=[d for d in list(dev) if d.startswith('@civicsmith/') and f'"{d}"' not in srcs and f'"{d}/' not in srcs]
    print(p,'gone',gone)
    for d in gone: del dev[d]
    head=[k for k in dev if k.startswith('@civicsmith/')]
    j['devDependencies']={**{k:dev[k] for k in sorted(head)},**{k:v for k,v in dev.items() if k not in head}}
    wr(f,json.dumps(j,indent=2,ensure_ascii=False)+'\n')
    f=p+'/test/workers/tsconfig.json'; j=json.loads(rd(f)); refs=j['references']
    tier=lambda d:'../../../../'+d.split('/')[1].replace('-','/',1)
    alt=lambda d:'../../../'+d.split('/')[1].replace('slice-','',1)
    k=len(refs)
    refs=[r for r in refs if r['path'] not in [tier(d) for d in gone]+[alt(d) for d in gone]]
    if p=='restore': refs+=[{'path':'../../../../substrate/'+w} for w in('datasets','patterns')]
    for w in sorted(ws): refs.append({'path':f'../../../../../tools/world-{w}'})
    print(p,k,len(refs)); j['references']=refs; wr(f,json.dumps(j,indent=2)+'\n')
