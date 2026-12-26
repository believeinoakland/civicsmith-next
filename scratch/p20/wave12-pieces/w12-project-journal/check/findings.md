# Blind check of slice/project-journal (paths under packages/slice/project-journal)

V1 defect. src/selection.ts:168-176 (unseen), src/reports.ts:120, src/accounts.ts:291. An entry of the registry can't be selected, rested on or tied: changeSelection with ENT-2026-0001 (held, visible) answers thing_unknown (probe). A set of find's with a subject in it is refused whole likewise. Cause: thingsSeen asks heldAndVisible, and substrate/entities registers no row kind (registerRowKind). Contract `Selected` ("an entry of the registry"), canon emc1p6 (entities).

V2 defect. src/documents.ts:209 (land), reached from selection.ts, reports.ts, accounts.ts. A thing thingsSeen answers `seen` whose edge can't resolve in this project's scope throws. Probe: an account of TIPS (PACCT id) given to changeSelection, keepReport.rests or tieToClaim.found in DUES throws TypeError "a write was refused ... edge_target_unresolved" in place of thing_unknown. Canon 19f91f, the ops' lists of codes.

V3 defect. src/words.ts:258-290, 307-334 (takeOut, expungeJournalWords). A claim quoted from an account between askJournalWords and the account's removal (each waits on the hold) isn't found again: probe ends with the account expunged and the claim's quotation still shown to all. Contract RecalledClaim ("whose words they then stay, gone when those go"), expungeJournalWords ("leaves no quotation of what is gone"), canon 2tmbhk.

V4 defect. packages/edge/words/src/words/items.ts:392-402. After a milestone's name is expunged the item's value `milestone` is null, as MilestoneCode promises; both sentences need {milestone}, and say() throws on null (edge/words/src/say.ts:25). No word stands for that case.

V5 gap. src/reminders.ts:69-93 (forgetEnded, remindersLeft). A member who set a reminder, left, came back and left again with no write between: remindersLeft gives the first stay's milestone again (probe). It is forgotten only when somebody writes. Contract remindersLeft / head of milestones ("ended once they left, though they were back before anybody looked"), canon fvhdxe (once).

V6 gap. src/words.ts:38 (textsTold). The reason for taking off a whole milestone all of whose things are withheld from the reader is given by journalWords with withheld:false (probe), while `milestones` leaves it out and says withheld. Contract head ("left out, and the answer says that something is"), Milestone.takenOff, s801ga.

V7 gap. src/selection.ts:284-288 (projectSkeleton). A question's place in the page is its index after those left were filtered out: when the project leaves an earlier question between two pages the next page skips one that is drawn on (probe: B two? never given). Contract projectSkeleton ("the questions it draws on ... each once").

V8 gap. src/told.ts:167 with src/bringing.ts:81. A milestone brought keeps its key, so the lane gives two items of one id and one source for two projects (probe). TimelineItem.id of substrate/time ("its id"), apz22m (never shared).

V9 standard. src/milestones.ts:301. The comment says that one taken off is reminded of no more; items.ts:92 still raises the reminder of one taken off (probe), as the contract's table has it (a reminder ends when its member sets another or none, or leaves). 253mer.

# From the account
A1 gap. src/accounts.ts:151-163 (unacknowledged). `truncated` of personsNamedIn is dropped: a long interview or note may name a private person with no warning, and nobody is told the look was cut. The account gives "no code for that" and raises no notice or question. 11mkkm, q7x94s.
A2 gap. src/selection.ts (writeChange). The selection's bound counts what is withheld from the caller, so a refusal at 5,000 tells a member who sees fewer how many are withheld. The account calls it a tradeoff and raises nothing. m3nb22 (every page limit and count through the member's own sight), contract head ("never what, how many").
