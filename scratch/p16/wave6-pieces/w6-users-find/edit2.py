S='/home/user/w6-users-find/packages/slice/'
def sub(path,*pairs):
    s=open(S+path).read()
    for a,b,*n in pairs:
        assert s.count(a)==(n[0] if n else 1),(path,a,s.count(a)); s=s.replace(a,b)
    open(S+path,'w').write(s)
sub('find/test/workers/support.ts',('''import {
  ACQUISITION_ITEMS,
  ACQUISITION_PACKAGE,
  type AcquisitionStart,
  readAgain,
  rereadCost,
  startAcquisition,
} from "@civicsmith/intake-acquisition";
''','import { readAgain, rereadCost } from "@civicsmith/intake-acquisition";\n'),
 ('    contents,\n    acquiring,\n    provenance,','    contents,\n    provenance,'))
sub('import/test/workers/world.ts',)
sub('standing/test/workers/support.ts',)
sub('following/contract.ts',
 ('import type { WithholdingActs','import type { WithholdingActs') if False else ('import type { Reviewing, WatchedReader } from "@civicsmith/intake-review";\n','import type { Reviewing, WatchedReader } from "@civicsmith/intake-review";\nimport type { TextKeeping } from "@civicsmith/intake-text";\n'),
 ('file safety, acquisition, provenance, the log of\n *  looks,','file safety, documents\' text, provenance, the log\n *  of looks,'))
s=open(S+'operations/contract.ts').read()
import re
print([l for l in s.split('\n')[:60] if 'intake-' in l])
