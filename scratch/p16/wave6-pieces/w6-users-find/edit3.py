S='/home/user/w6-users-find/packages/slice/'
def sub(path,*pairs):
    s=open(S+path).read()
    for a,b,*n in pairs:
        assert s.count(a)==(n[0] if n else 1),(path,a,s.count(a)); s=s.replace(a,b)
    open(S+path,'w').write(s)
sub('import/test/workers/world.ts',('    safety,\n    acquiring,\n    provenance,\n    looks,\n    contribute,\n    position,\n    owners: active as never,\n    custody','    safety,\n    text: acquiring,\n    interpreting: acquiring,\n    provenance,\n    looks,\n    contribute,\n    position,\n    owners: active as never,\n    custody'))
sub('standing/test/workers/support.ts',('    withholding,\n    provenance,\n    acquiring,\n    contents,\n    entities,\n    ops: holdOf(FIND','    withholding,\n    provenance,\n    text: acquiring,\n    interpreting: acquiring,\n    acquiring,\n    contents,\n    entities,\n    ops: holdOf(FIND'))
sub('operations/contract.ts',('import type { Reviewing, WatchedReader } from "@civicsmith/intake-review";\n','import type { Interpreting } from "@civicsmith/intake-interpretation";\nimport type { Reviewing, WatchedReader } from "@civicsmith/intake-review";\nimport type { TextKeeping } from "@civicsmith/intake-text";\n'),
 ('file safety, acquisition, provenance and the log\n *  of looks;',"file safety, documents' text, what it\n *  means, provenance and the log of looks;"),
 ("`intake/acquisition`'s `compareCaptures`","`intake/interpretation`'s `compareCaptures`"))
sub('following/contract.ts',("`intake/acquisition`'s `compareCaptures`","`intake/interpretation`'s `compareCaptures`"),("by `intake/acquisition`'s\n","by `intake/interpretation`'s\n"))
sub('find/contract.ts',("provenance, acquisition, content and\n *  entities;","provenance, documents' text, what\n *  it means, acquisition (which tells where a text stands), content and entities;"),
 ('gives acquisition its text index','gives `intake/text` its text index'),
 ("`intake/acquisition`'s own words, for an agenda","`intake/interpretation`'s own words, for an agenda"),
 ("its text goes by acquisition's own act","its text goes by `intake/text`'s own act"))
sub('registers/CLAUDE.md',('`rowPlaces` (for `slice/content` and `intake/acquisition`)','`rowPlaces` (for `slice/content` and `intake/text`)'))
