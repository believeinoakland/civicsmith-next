p='docs/engineering/slices/splits/contracts/slice-sweeps.ts'
s=open(p).read()
def r(s,a,b):
    assert s.count(a)==1,(s.count(a),a); return s.replace(a,b)
i=s.index('export type ProposalUnknown = "proposal_unknown";\n'); j=s.index('export declare const acceptStanding'); k=s.index('"',s.index('  | ReasonMalformed',j)) if '  | ReasonMalformed' in s[j:] else len(s)
t=s[i:]
t=r(t,'export type ProposalUnknown = "proposal_unknown";\n','''export type ProposalUnknown = "proposal_unknown";

/** What is taken up names another project than the proposal's, or one where the proposal names none. It says nothing of
 *  whether that project is held. */
export type OtherProject = "other_project";
''')
t=r(t,''' *  for none as it was: another project is refused `project_unknown`, and another kind `arguments_malformed`. Else a
 *  proposal that everybody sees could leave their list for an act they may not see. For another project the member
 *  asks by an act of their own. */''',''' *  for none as it was: any other project, held or not, is refused `other_project`, and another kind
 *  `arguments_malformed`. Else a proposal that everybody sees could leave their list for an act they may not see. For
 *  another project the member asks by an act of their own. */''')
a=t.index('export declare const acceptStanding'); 
t=t[:a]+t[a:].replace('  | ProjectUnknown\n','  | OtherProject\n',1)
open(p,'w').write(s[:i]+t)
p='docs/engineering/slices/port/owed/w8-following-contracts.md'
s=open(p).read()
s=r(s,'''- `slice/sweeps`, as its code is written: `acceptStanding` refuses another project `project_unknown`, which says something false of one the caller sees. It takes a code of its own, as `acceptFollow` has (`other_project`).''','''- `slice/sweeps`: its paper refused another project `project_unknown` at `acceptStanding`, which says something false of one the caller sees. The paper now has `other_project`, as `acceptFollow` has. The words of the code come into `edge/words` as the package lands.''')
s=r(s,'''They don't wait for 403.''','''They don't wait for 403. On `main` a confidential expunging of a team-wide follow passes a hold (`nzpr2d8jd`, of `slice/action`); since that package has no code, nothing can be held yet. No hold may be placed in a team before `holdCheck` answers of what belongs to no project.''')
a=s.index('- **To be asked of Bob,** by whoever'); b=s.index('\n',a)
s=s[:a]+'''- **Asked of Bob:** `qe65e259h` on `mwn6jz`: whether somebody is told that a project they can't see relies on a watch. Decided meanwhile: only what the reader may see counts. This departs from item 340, by which a session had left it as `main` has it. It is one rule in `slice/watches`; the question has the options and their costs.'''+s[b:]
open(p,'w').write(s)
