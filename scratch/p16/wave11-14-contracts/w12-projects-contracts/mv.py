import re
s=open('s.mjs').read(); j=open('j.mjs').read(); p=open('p.mjs').read(); b=open('build.mjs').read()
def r(t,a,c,cnt=1):
    assert t.count(a)==cnt,(t.count(a),a[:90]); return t.replace(a,c)
# ---- S loses the selection
s=r(s,'''conclude for the project alone, and look again when something moved; they
// set the project's bar, and select the material that bears on its work. And here alone''','''conclude for the project alone, and look again when something moved; and its
// owners set its bar. And here alone''')
s=r(s,'''Milestones, reports and what members recall are
// \\`slice/project-journal\\`'s;''','''What it selected, its milestones, its reports and
// what its members recall are \\`slice/project-journal\\`'s;''')
s=r(s,"(a question\n// drawn on, a thing selected)","(a question\n// drawn on, what one rests on)")
s=r(s,'''is \\`moved\\`, while two on two stances never meet; two changes of the
// selection both land, the second over what the first left.''','''is \\`moved\\`, while two on two stances never meet.''')
s=r(s,'''The id kinds of its three bundle types: \\`PBAR\\`, a project's bar; \\`PSEL\\`, its selection; \\`STANCE\\`, its relationship
 *  with one question. Each''','''The id kinds of its two bundle types: \\`PBAR\\`, a project's bar; \\`STANCE\\`, its relationship with one question. Each''')
s=re.sub(r'E\.PROJECT_SELECTION_ID=.*\n','',s)
s=r(s,''' *  - \\`project_selection\\`, one for each project, with no states but the one: it cites each thing selected.\n''','')
s=r(s,'''// canon:emc1p6 — A project holds its selection of what bears on its objective by reference, never by copy
// canon:sbm7k6''','''// canon:sbm7k6''')
s=r(s,'''  readonly contents: Contents;\n  readonly finding: Finding;\n''','')
s=r(s,'''live until the project leaves it and severed after; \\`selects\\`,
 *  from a selection to each thing in it. Neither is a leg or evidence.''','''live until the project leaves it and severed after. It is
 *  neither a leg nor evidence.''')
s=r(s,'''**Edges.** \\`draws_on\\`''','''**The edge** \\`draws_on\\`''')
s=r(s,"registers with the record the kinds of edge below;","registers with the record the kind of edge below;")
s=r(s,"It opens here the bar, the stances with their record, and the selection; in `slice/project-journal` the milestones,","It opens here the bar and the stances with their record; in `slice/project-journal` the selection, the milestones,")
i=s.index('n("selectedNow"'); k=s.index('// ---- joining'); sel=s[i:k]; s=s[:i]+s[k:]
s=r(s,'"stanceNow","readingOf","selectedNow"'.replace('stanceNow','stancesNow'),'"stancesNow","readingOf"')
s=r(s,'''flags on what this package keeps: on the selection, and on each stance that does not stand concluded, one that does
 *  being \\`LookAgain\\`'s.''','''flags on what this package keeps: on each stance that does not stand concluded, one that does being
 *  \\`LookAgain\\`'s.''')
s=r(s,'readonly on: "selection" | StanceId })','readonly on: StanceId })')
s=r(s,'  on: "selection" | StanceId,\n','  on: StanceId,\n')
s=r(s,'"bar" | "stance" | "conclusion" | "selection" | "flag"','"bar" | "stance" | "conclusion" | "flag"')
s=r(s,'''second into the first its bar, its selection and the questions it draws on, each with the version it stands on, all
 *  as the caller's own acts and for their reason;''','''second into the first its bar and the questions it draws on, each with the version it stands on, all as the caller's
 *  own acts and for their reason;''')
s=r(s,'''The bar, the selection and each stance are written one after another. Given again it passes over a bar that anybody
 *  declared or withdrew since, a selection that was brought, and a question already drawn on,''','''The bar and each stance are written one after another. Given again it passes over a bar that anybody declared or
 *  withdrew since, and a question already drawn on or left since,''')
s=r(s,'''    | "milestone_changed"
    | "account_kept"''','''    | "selection_changed"
    | "milestone_changed"
    | "account_kept"''')
s=r(s,"What was done with its milestones and accounts,","What was done with its selection, milestones and accounts,")
s=r(s,'"PROJECT_BAR_ID","PROJECT_SELECTION_ID","STANCE_ID"','"PROJECT_BAR_ID","STANCE_ID"')
s=r(s,' sec("the selection","*the selection"),\n','')
s=r(s,'''  /** Reads what moved on questions and findings (\\`questionsChangedAfter\\`, \\`reevaluationChangedAfter\\`), and keeps for each
   *  stance only since when it needs a second look.''','''  /** Reads what moved on questions and findings (\\`questionsChangedAfter\\`, \\`reevaluationChangedAfter\\`), and keeps for
   *  each stance only since when it needs a second look.''')
s=r(s,'''One on a conclusion shows in \\`LookAgain\\`, and any other
   *  in \\`flagsOn\\` of''','''One on a conclusion shows in \\`LookAgain\\`, and any
   *  other in \\`flagsOn\\` of''')
# ---- J gains it
j=r(j,'''what a project's members write down for it, and the dates they set. A
// milestone waits''','''what a project's members gather and write down for it, and the dates they
// set. Its selection holds by reference the material that bears on its work; a milestone waits''')
j=r(j,'''What a milestone, a report, an interview or a claim
// names and the call''','''What the selection holds, or a milestone, a report,
// an interview or a claim names, and the call''')
j=r(j,'''while two on two milestones both land, though one document holds both.''','''while two on two milestones both land, though one document holds both, and so
// do two changes of the selection, the second over what the first left.''')
j=r(j,'"milestones left the work\'s bundle, so they are one of their own",`/** The id kinds of its two bundle types: \\`PMILE\\`, a project\'s milestones; \\`PACCT\\`, an account a member gave. Each is\n *  opaque, and neither is a kind a leg may name. */','"milestones left the work\'s bundle, so they are one of their own",`/** The id kinds of its three bundle types: \\`PMILE\\`, a project\'s milestones; \\`PSEL\\`, its selection; \\`PACCT\\`, an\n *  account a member gave. Each is opaque, and none is a kind a leg may name. */')
j=r(j,'E.ACCOUNT_ID={','E.PROJECT_SELECTION_ID={why:"names the item that says it now",doc:[["As `PROJECT_WORK_ID` says.","As `PROJECT_MILESTONES_ID` says."]]};\nE.ACCOUNT_ID={')
j=r(j,''' *  - \\`project_milestones\\`,''',''' *  - \\`project_selection\\`, one for each project, with no states but the one: it cites each thing selected.
 *  - \\`project_milestones\\`,''')
j=r(j,'''// canon:97q32s — A member authors every transition that binds
export declare const PROJECT_JOURNAL_TYPES''','''// canon:97q32s — A member authors every transition that binds
// canon:emc1p6 — A project holds its selection of what bears on its objective by reference, never by copy
export declare const PROJECT_JOURNAL_TYPES''')
j=r(j,'''  readonly contents: Contents;\n''','''  readonly contents: Contents;\n  readonly finding: Finding;\n''')
j=r(j,'''**Edges.** \\`milestones_name\\`,''','''**Edges.** \\`selects\\`, from the selection to each thing in it; \\`milestones_name\\`,''')
sel=sel.replace('E.','E.').replace('  stances: ProjectStances,','  journal: ProjectJournal,')
j=r(j,'// ---- slots\n','// ---- slots\n'+sel)
j=r(j,'on the milestones, and on each account.','on the selection, on the milestones, and on each account.')
j=r(j,'"milestones" | AccountId })','"selection" | "milestones" | AccountId })')
j=r(j,'  on: "milestones" | AccountId,','  on: "selection" | "milestones" | AccountId,')
j=r(j,'KeptWords<"milestone" |','KeptWords<"selection" | "milestone" |')
i=j.index('n("bringMilestones"'); k=j.index('// ---- below')
j=j[:i]+'''n("bringJournal",null,"this package's part of startFrom (C16, nyj7mze7j); the drawing's `bringMilestones`, with the selection",`/** Takes the hold, the context of an owner's own act, a project, another they have joined, and why, and brings from the
 *  second into the first, each in one commit, its selection, and the milestones that stand there, with their names and
 *  days, each waiting for what it waited for of the questions the first draws on by now and of the steps; and answers
 *  what was not brought. It is a part of \\`startFrom\\` of \\`slice/projects\\`, which says what is brought and what isn't, and
 *  what was brought once it doesn't bring again. */
// canon:8q1yq0 — A fork does not disclose the original
// canon:apz22m — A milestone is set by one project and never shared, and a question is done for it only when this project has concluded on it
export declare const bringJournal: (
  joining: JournalForProjects,
  ctx: CallContext,
  project: Id<string>,
  from: Id<string>,
  reason: string,
) => Promise<Outcome<NotBrought, NotForYou | NotAnOwner | NotASession, OffendingItems>>;`);
'''+j[k:]
j=r(j,'"bringMilestones"','"bringJournal"')
j=r(j,'''    | "milestone_changed"
    | "account_kept"''','''    | "selection_changed"
    | "milestone_changed"
    | "account_kept"''')
j=r(j,'"PROJECT_MILESTONES_ID","ACCOUNT_ID"','"PROJECT_MILESTONES_ID","PROJECT_SELECTION_ID","ACCOUNT_ID"')
j=r(j,' sec("milestones","*milestones"),',' sec("the selection","*the selection"),\n sec("milestones","*milestones"),')
j=r(j,' sec("one act and one page',' sec("for `slice/projects`","selectedNow"),\n sec("one act and one page') if False else j
j=r(j,'"milestonesNow","lastReport"','"selectedNow","milestonesNow","lastReport"')
j=r(j,'  journal: ProjectJournal,\n  ctx: CallContext,\n  project: Id<string>,\n  after: string | null,\n  limit: number,\n) => { readonly selected','  joining: JournalForProjects,\n  ctx: CallContext,\n  project: Id<string>,\n  after: string | null,\n  limit: number,\n) => { readonly selected')
j=r(j,'/** Takes the handle, the call\'s context, a project the caller may read, a position (or \\`null\\`) and a limit, and returns\n *  what the project selected','/** Takes the hold, the call\'s context, a project the caller may read, a position (or \\`null\\`) and a limit, and returns\n *  what the project selected')
# ---- P
p=r(p,"thinking, how it stands on a question, its bar and its selection are \\`slice/project-stances\\`'; its milestones, its\n// reports and what its members recall","thinking, how it stands on a question and its bar are \\`slice/project-stances\\`'; its selection, its milestones, its\n// reports and what its members recall")
p=r(p,"(\\`bringMilestones\\`)","(\\`bringJournal\\`)")
p=r(p,'''skipped without such a document   lacking, unless a records request was answered that
//                                                                    no such record exists, and then held (\\`noneExists\\`)
//   undetermined                                                     undetermined, with the same exception''','''skipped without such a document   lacking, or held once a records request was
//                                                                    answered that there is none (\\`noneExists\\`)
//   undetermined                                                     undetermined, or held by the same answer''')
open('s.mjs','w').write(s);open('j.mjs','w').write(j);open('p.mjs','w').write(p)
b=r(b,'''const cm=P.comments[sn]; if(cm)''','''const cm=P.comments[sn]&&P.comments[sn].split("\\n//\\n").map(x=>/^\\/\\/   /m.test(x)?x:wrapLines(x)).join("\\n//\\n"); if(cm)''')
open('build.mjs','w').write(b)
