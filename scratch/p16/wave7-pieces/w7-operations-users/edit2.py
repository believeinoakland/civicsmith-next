import re
R='/home/user/w7-operations-users/packages/slice/'
def go(p,prs):
    s=open(R+p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,a[:90],s.count(a)); s=s.replace(a,b)
    # start
    m=re.search(r'  const operations: OperationsStart = \{\n.*?\n  \};\n  const operating = value\(startOperations\(operations\)\);\n',s,re.S)
    b=m.group(0)
    keep=b[b.index('    provenance,\n'):b.index('  };\n')]
    new='''  const { acts, operating } = startStandingActsFamily({
    holds: (of) => ({ store: bound(of), ops: holdOf(of), scheduler: schedulerOf(of) }),
    recordOf: corpus,
    workOf: (of, kinds) => value(bindWorkPackage(work, of.name, [...kinds] as never)),
    itemsOf: (of, kinds) => value(bindItemPackage(catalog, of.name, [...kinds])),
    capture: { capturing, gathering, reviewing, withholding },
    acquisition: { text, interpreting },
    fetching,
    safety,
'''+keep+'  });\n'
    s=s.replace(b,new)
    open(R+p,'w').write(s)
imp='''import {
  OPERATIONS_ITEMS,
  OPERATIONS_PACKAGE,
  type OperationsStart,
  startOperations,
} from "@civicsmith/slice-operations";
import { OPERATIONS_BUNDLES } from "@civicsmith/slice-standing-acts";
import { STANDING_WORK } from "@civicsmith/slice-sweeps";
'''
SI='import {\n  STANDING_ACTS_FAMILY,\n  STANDING_ACTS_FAMILY_FORGETTERS,\n  startStandingActsFamily,\n} from "@civicsmith/world-standing-acts";\n'
F='following/test/workers/support.ts';G='registers/test/workers/support.ts';I='import/test/workers/world.ts'
ti='import { keepTime, MINUTE, START, timeless, WEEK } from "./time.ts";\n'
te='export * from "./time.ts";'
norm='import { NORMS_FAMILY, startNormsFamily } from "@civicsmith/world-norms";\n'
common=[(imp,''),(norm,norm+SI),
 ('    OPERATIONS_PACKAGE.name,\n    ...NORMS','    ...STANDING_ACTS_FAMILY.map(({ name }) => name),\n    ...NORMS'),
 ('      OPERATIONS_PACKAGE.name,\n      FOLLOWING','      ...STANDING_ACTS_FAMILY_FORGETTERS,\n      FOLLOWING'),
 (ti,''),(te,'export * from "@civicsmith/clock";')]
go(F,common+[('    looks,\n    operating,\n    entities,\n','    looks,\n    acts,\n    operating,\n    entities,\n')])
go(G,common+[('    looks,\n    operating,\n    entities,\n','    looks,\n    acts,\n    operating,\n    entities,\n'),('    looks,\n    operating,\n    contents,\n','    looks,\n    acts,\n    contents,\n')])
go(I,[(imp,''),(norm,norm+SI),('    OPERATIONS_PACKAGE,\n','    ...STANDING_ACTS_FAMILY,\n'),('      OPERATIONS_PACKAGE.name,\n','      ...STANDING_ACTS_FAMILY_FORGETTERS,\n'),
 ('    provenance,\n    operating,\n    reading,','    provenance,\n    acts,\n    reading,'),('const { acts, operating }','const { acts }')][:-1])
s=open(R+I).read(); s=s.replace('const { acts, operating } = startSt','const { acts } = startSt'); open(R+I,'w').write(s)
CI='import { keepTime, MINUTE, START, timeless, WEEK } from "@civicsmith/clock";\n'
for p in (F,G):
    s=open(R+p).read(); i=s.index('import '); s=s[:i]+CI+s[i:]; open(R+p,'w').write(s)
P='/home/user/w7-operations-users/packages/app/plane/src/compose.ts'
s=open(P).read()
for a,b in [('      items: itemsOf(FOLLOWING_PACKAGE, FOLLOWING_ITEMS),\n      operating,','      items: itemsOf(FOLLOWING_PACKAGE, FOLLOWING_ITEMS),\n      acts: operating,\n      operating,'),
 ('[ALERT_KEY])),\n      operating,','[ALERT_KEY])),\n      acts: operating,'),
 ('      items: itemsOf(IMPORT_PACKAGE, IMPORT_ITEMS),\n      operating,','      items: itemsOf(IMPORT_PACKAGE, IMPORT_ITEMS),\n      acts: operating,')]:
    assert s.count(a)==1,a; s=s.replace(a,b)
open(P,'w').write(s)
for p,o in ((R+'registers/CLAUDE.md','`slice/operations`'),(R+'import/CLAUDE.md','`slice/operations`')):
    s=open(p).read(); print(p,s.count(o),[l for l in s.splitlines() if o in l])
c=R+'following/contract.ts'; s=open(c).read(); s=s.replace('  ReasonMalformed,\n  TakenUp,\n} from "@civicsmith/slice-standing-acts"','  ReasonMalformed,\n  StandingActs,\n  TakenUp,\n} from "@civicsmith/slice-standing-acts"'); open(c,'w').write(s)
c=R+'registers/contract.ts'; s=open(c).read(); s=s.replace('  SlotFilled,\n} from "@civicsmith/slice-standing-acts"','  SlotFilled,\n  StandingActs,\n} from "@civicsmith/slice-standing-acts"'); open(c,'w').write(s)
