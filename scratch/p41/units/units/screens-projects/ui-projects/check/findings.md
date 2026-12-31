V1 · defect · packages/ui/projects/src/project-people.ts:187-196
An owner's "Stand down as owner" sends `leave_as_owner` at one press with nothing weighed first. That op takes the owner out of the project altogether (contract: "Takes a project the caller owns, and leaves it"; kernel/authority participation.ts:495 `takeOut` deletes their row). So they lose the project, and confidential material only they can open is left behind, without `ifTheyLeave` being shown, as it is to a member who asks to leave. The label says only that ownership ends, and the act's own word (edge/words acts.ts:199, older than this branch) says "You stay in the project as a member", which is false. Say that they leave, show what the project is left with first, and correct or give notice of the word.
Breaks: zfxwwe; vykhy2; contract of leaveAsOwner; CLAUDE.md rule 9

V2 · defect · packages/ui/projects/src/objective-measure.ts:352
Every act on the measure of success sends `acknowledged: []`. `setCondition` refuses `person_unacknowledged` whenever a flow need follows a person in no public role (slice/projects objective.ts:177-179). The screen never asks who is meant, so with such a need no need can be added, and none taken out while that one stays, ever: the remedy it prints ("Say that you mean to name them") has no control.
Breaks: q7x94s; contract of setCondition

V3 · defect · packages/ui/projects/src/objective-measure.ts:134-185 (stating); objective-aims.ts:29-41, 137, 510
Changing an objective, an aspiration or a goal: who is named is looked for only once a field is typed in (`paused` never fires on `starts`), but the ops judge the whole text again at every revision. A member who changes only the days, the aims or the limits of one that names a private person is refused `person_unacknowledged` with nobody listed to tick, until they happen to type in the statement.
Breaks: q7x94s; contracts of stateObjective, reviseAspiration, reviseGoal

V4 · defect · packages/ui/projects/src/objective-aims.ts:398, 137; objective-noticed.ts:65; objective-seen.ts (asks, persons)
`declareAspiration`/`reviseAspiration` judge the entities aimed at, and `askOfNoticed` the subjects in `about`, as persons named. The read of persons is given the text and the objective's `about` in memory alone, never the ticked aims or the finding's subjects. Aiming at, or asking about, a person in no public role is refused with no way to say that they are meant.
Breaks: q7x94s; contracts of declareAspiration and askOfNoticed

V5 · defect · packages/ui/projects/src/project-questions.ts:213; dashboard-steps.ts:246
Taking up a suggested question always sends `acknowledged: []`; where it names a person in no public role it is refused with no way on here. In a hidden project every suggested question is refused `opens_to_team` too (takeUpQuestion's contract), so the button drawn there can never succeed, and nothing says that taking it up would show it to the team.
Breaks: q7x94s; contract of takeUpQuestion

V6 · defect · packages/ui/projects/src/objective-measure.ts:88
`memory.naming?.each.statement` is read without looking at `naming.of`. Aspirations and goals keep their words under `statement` too, so after typing in one of those forms, adding or taking off somebody the objective is about looks for persons in the aspiration's or the goal's words, and lists those under the objective.
Breaks: q7x94s

V7 · defect · packages/ui/projects/src/project-work.ts:240 (selectedRows)
"Take it out" (`change_selection`) stands on every selected thing with no `isIn`. The op has no target, so the shell can't judge it. Probe: an administrator who takes no part in a listed project (whom `readProject` and `selection` admit) is offered it. The same for whoever a published case lets read a project's thinking.
Breaks: e7r034 (never show an administrator acts inside a project they do not participate in); CLAUDE.md rule 8

V8 · defect · packages/ui/projects/src/objective-aims.ts:174 (deadEnd), and meets, everyText and aspirationRow there
On Objective, an administrator who takes no part is offered acts inside the project on the project's own aspiration: recording a dead end (sent with `project: null`, refused for their position), judging a contact, removing its words for good. Probe confirms all three are drawn with position `uninvited`.
Breaks: e7r034; 3b7er9; CLAUDE.md rules 8 and 11

V9 · defect · packages/ui/projects/src/objective-aims.ts:323
Another member's own aspiration, met by one shown here, is labeled "Your own": `WHOSE.member` is said of every member's, and `contacts` answers those of every member. The line then reads "Your own · By rosa".
Breaks: h0msnz; rjpqyc

V10 · defect · packages/ui/projects/src/project-questions.ts:57 (questionRow)
The project's page never says what supports a question's claim and what cuts against it. `whereEvidenceStands` gives `supports` and `cutsAgainst` for this page and nothing in the package reads either. The entry is cited (objective.ts:23) and not met.
Breaks: 2dqpv4 (where the evidence stands: for it, against it, and the gaps); contract of whereEvidenceStands

V11 · defect · packages/ui/projects/src/dashboard-steps.ts:307-325
"Nothing waits for you in this project" is said when it isn't known. Probes: (a) while `heldCaptures` is still coming; (b) with a class that reads `more` and no next page, though only `read` says there are none; (c) on the last page of the feed when what waits stood on an earlier page; (d) when the project's items are there and the member put them off (`isHere` drops snoozed ones silently).
Breaks: b0c12k; 9yzbj1; ClassReading of kernel/notice; CLAUDE.md rule 15

V12 · defect · packages/ui/projects/src/dashboard-steps.ts:117
A newer copy that couldn't be read is told as none: when every `newerCopiesNoticed` was refused or unanswered, the step says "Nothing can be moved here"; when only some were, those legs are left out unsaid. Probe confirms.
Breaks: 9yzbj1; b0c12k

V13 · defect · packages/ui/projects/src/dashboard-steps.ts:49
Where no photo may go in a batch, the step offers vouching for the first with `seen: null`. For a crucial or contested one, or one that can't be told, `releaseDocuments` refuses exactly that (`attestations_unverified`) every time. The step stays first and can't be done here. It should lead to the document. Also `count: all.length` is of one page alone (`next` is ignored).
Breaks: contract of releaseDocuments (AttestationsUnverified); e74h97; 1h6m8e

V14 · defect · packages/ui/projects/src/dashboard.ts:36 (pressing), and glance after it
The numbers say nothing of what was left out. Questions, cases and documents are counted though the reads answer `withheld`, and no word says so. A document held no longer (`gone`) counts as chosen. The strip counts the first 200 milestones and questions whatever `next` says, leaves out `lookAgain: null`, and is empty with no word where a read was refused.
Breaks: 9yzbj1; 97p86s; CLAUDE.md rules 4 and 15

V15 · gap · packages/ui/projects/src/dashboard.ts:89; projects.ts:139
The two screens count a project's questions differently by sums of their own: the dashboard adds open and concluded, the list all four states. One project reads "Questions 2" on one and "Questions: 4" on the other.
Breaks: rv0aqz; CLAUDE.md rule 1

V16 · gap · packages/ui/projects/src/dashboard-steps.ts:280, and wordsOf above it
A step never says whose move it is, though each item gives it (`whose`: mine, shared, nobody's yet). A to-do meant for a role or for nobody yet reads as this member's own.
Breaks: zmnsc2 (Every action item says whose move it is)

V17 · gap · packages/ui/projects/src/objective-noticed.ts:43, and findingRow
A proposal doesn't give its grade, though `NoticedFinding.grade` holds one, nor what it was worked out from (`instances.rests`). The drawing has the grade on the row ("grade C").
Breaks: a3vyxk (arrives with its grade and its basis)

V18 · gap · packages/ui/projects/src/projects.ts:292
An administrator or the founder sees every listed project in full, and Projects shows them its owners alone, with "You see its name": neither its questions nor its stage, which `readProject` answers them. "You see its name" is untrue for them. Those listed can't be searched either, while the drawing's search is over all the member can see.
Breaks: tg81jp (every project the member may see, with its owner, questions and stage); cpep47

V19 · gap · packages/ui/projects/src/projects.ts:145
"No active owner" is said only where a project has no owner at all, which can't be (the last may not leave). One whose owners are all inactive, for which the words are meant, reads "Owned by dev". The tag is never shown when it is true.
Breaks: wpe044; vabm8t; participants' contract

V20 · gap · packages/ui/projects/src/project-questions.ts:123
A question asked in the project isn't the project's: it stands under "Asked here, and not drawn on yet" until a second act. `drawOn`'s contract says that a question asked within a project is drawn on by this act too, "which the screen makes with the asking". The shell's `SendStep` refuses an op with a rung, so the two contracts disagree. It needs a mend or a notice, not a second press.
Breaks: contract of drawOn (slice/project-stances); e7r034 (Open a question)

V21 · gap · packages/ui/projects/src/project-accounts.ts:480
Beside an answer in which a member says what they saw or heard themselves nothing offers to record it as testimony. `Interview`'s contract says a screen offers `recordObservation` beside such an answer; it is neither offered nor linked, nor said to be owed on the screen's page of drawings.
Breaks: 9xnnhg; contract of Interview (slice/project-journal)

V22 · gap · packages/ui/projects/src/project-accounts.ts:405
A passage the project selected can't be tied to a claim as what was found: choices with `piece` are dropped, though `tieToClaim` takes one. Where passages alone were chosen it says that the project has "chosen nothing yet", which is untrue.
Breaks: 4395sy; contract of tieToClaim

V23 · gap · packages/ui/projects/src/project-rerun.ts:134
A withdrawal or a newer edition that the publisher's pages only list, unverified (`listed`, `unverified`), is stated flatly as "That team has withdrawn this edition" and "has published a newer edition since". Where the publisher's docket was never read (`readAt: null`) nothing is said, which reads as no change.
Breaks: PublisherStanding's contract; 72gswq; 8ghvb1

V24 · gap · packages/ui/projects/src/project-cases.ts:88 (metSince)
A contradiction or late disclosure with `mayBeDisclosed` is told as one "which the case doesn't say", with no word that an entry may say it already.
Breaks: ar00xf; contract of Owed (slice/docket-signing)

V25 · gap · packages/ui/projects/src/project-life.ts:414
A history read in part looks whole: when `project_marks` is refused or unanswered its entries (counsel matter, kinds of work) are left out unsaid, and when `project_life` has a next page that is not said.
Breaks: 9yzbj1

V26 · gap · packages/ui/projects/src/project-people.ts:187, 252
An administrator invited to a listed project (`participants` answers them whole) sees "Leave this project" on their own row; pressing it opens a comment "Why (optional)" and "Take the invitation back", an owner's act (`remove_participant`), while `ifTheyLeave` is asked and refused. Probe confirms.
Breaks: s2acrc; r8gy5z; contract of askToLeave (joined members)

V27 · gap · packages/ui/projects/src/project-life.ts:300
A project deactivated by `kernel/authority` alone, or whose closing was cut off, can't be made good here: `closeProject` given again keeps its gaps and ends its watches, but a closed project offers only opening again, and `watchWork` off isn't offered either. Nothing says that its watches still stand (`work.fetches`).
Breaks: contract of closeProject (slice/projects); c8ww8a

V28 · gap · packages/ui/projects/src/project-ground.ts (stake), joining.ts (askingToJoin), project-dates.ts (flags), project-life.ts (closing), objective-aims.ts (revising, meets) and others
The court notice stands before some acts that aren't public and not before others of the same kind in which a member writes: declaring a stake, asking to join, saying one looked at a flag, a reason for a bar, a departure, closing, judging a contact, revising. A member whose first act of such a kind is here isn't told.
Breaks: 6skcb0 (once at the first non-public act of each kind); the task's rule 12; CLAUDE.md rule 6

V29 · gap · packages/ui/projects/src/themes.ts:249
What was taken out of a theme, with the reasons, isn't shown, nor does the screen say that something is not shown. The drawings page names a notice (`n59dfs6yy`), since `readTheme` doesn't answer it; until that is settled the entry isn't met.
Breaks: s58h2s

V30 · standard · packages/edge/words/src/words/screens.ts (screen.projects.*, screen.project.*, screen.objective.*)
The same sentence is written twice under two keys: "Choose the question first." (project.rerun-which-needed, objective.question-needed), "No active owner" (projects.no-owner, project.ownerless), "Who can find it" (projects.sight, project.sight), "This project's own" and "Your whole team's" (lens-*, aspiration-*), "Take it out" (themes.take-out, objective.need-out), "What it is about" (projects.name, project.report-of, objective.about).
Breaks: the task (a sentence written twice); 7e3qd3's reason

V31 · standard · packages/ui/projects/src/dashboard-seen.ts:15, 59
The dashboard asks `project_stances` (`drawn`), up to 200, at every opening, and nothing on the screen reads it.
Breaks: athkpj's reason; CLAUDE.md of the package

A1 · gap · packages/ui/projects/src/dashboard.ts (story, PLAIN)
The story leaves out every happening whose time is an instant, and tells the member that "only those whose day is settled" are here. An instant is settled; the sentence is untrue, and the team's own acts, dated by instant, are what it loses.
Breaks: 27nnqt; rv0aqz

A2 · defect · packages/ui/projects/src/project-dates.ts (offered, setting); project-accounts.ts:405 (tying)
Choices come from reads of 200 with nothing said of more, and a read refused or still coming counts as none: "Ask a question first" stands though the project has questions, and "has taken no step and chosen nothing yet" though it has.
Breaks: 9yzbj1

A3 · gap · docs/engineering/slices/port/owed/ui-projects.md; packages/ui/projects/src/project-people.ts (decided)
A change of owners half done is shown nowhere on the page once it is opened anew; put down as "Nobody's", with no notice, though kernel/authority has readers of both ballots.
Breaks: BUILDERS.md rules 6 and 7; pe4434; bwh1tx

A4 · standard · docs/engineering/slices/port/owed/ui-projects.md ("What an op offers that the canon gives to no screen")
Untrue: noticedFindings with a project and deciding on one are listed as on no screen, and Objective has both; setCondition's `acknowledged` is said not to be needed "since no name is typed there" (see V2).
Breaks: the task's rule 13
