S='/home/user/w6-users-find/packages/slice/'
def sub(path,*pairs):
    s=open(S+path).read()
    for a,b,*n in pairs:
        assert s.count(a)==(n[0] if n else 1),(path,a,s.count(a)); s=s.replace(a,b)
    open(S+path,'w').write(s)
sub('operations/contract.ts',('import type { Acquiring } from "@civicsmith/intake-acquisition";\n',''),
 ('  readonly acquiring: Acquiring;\n','  readonly text: TextKeeping;\n  readonly interpreting: Interpreting;\n'),
 ('import type { Reviewing, WatchedReader } from "@civicsmith/intake-review";\n','import type { Interpreting } from "@civicsmith/intake-interpretation";\nimport type { Reviewing, WatchedReader } from "@civicsmith/intake-review";\nimport type { TextKeeping } from "@civicsmith/intake-text";\n'),
 ('file safety, acquisition, provenance and the log\n *  of looks;',"file safety, the text of documents and what it\n *  means, provenance and the log of looks;"))
sub('following/contract.ts',('import type { Acquiring } from "@civicsmith/intake-acquisition";\n',''),
 ('  readonly acquiring: Acquiring;\n','  readonly text: TextKeeping;\n'),
 ('import type { Reviewing, WatchedReader } from "@civicsmith/intake-review";\n','import type { Reviewing, WatchedReader } from "@civicsmith/intake-review";\nimport type { TextKeeping } from "@civicsmith/intake-text";\n'),
 ('file safety, acquisition, provenance, the log of\n *  looks,',"file safety, the text of documents, provenance, the\n *  log of looks,"))
sub('find/contract.ts',('''provenance, documents' text, what
 *  it means, acquisition (which tells where a text stands), content and entities; its holds on ops and the scheduler; the team's jurisdiction, in whose zone a day is read; the view of the
 *  active profiles, whose language's words "find in this" reads by; the clock; and the randomness its selections' ids
 *  are drawn from. */''','''provenance, the text of
 *  documents, what it means, acquisition (where each text stands), content and entities; its holds on ops and the
 *  scheduler; the team's jurisdiction, in whose zone a day is read; the view of the active profiles, whose language's
 *  words "find in this" reads by; the clock; and the randomness its selections' ids are drawn from. */'''))
