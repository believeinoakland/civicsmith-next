# H2: packages/substrate/datasets, packages/substrate/analysis (HEAD 0915254ba; read, not run)

H2-1 defect. packages/substrate/datasets/src/datasets.ts:472-477 (isTableKept, placeOf 463-468), with src/expunged.ts:388-391 (takeWords).
takeWords empties an old declaration's extent to {"whole":"file"} but leaves it under the table's key where another declaration (the copy's, or another document's) still stands. isTableKept asks keptFrom of every declaration of the key, and placeOf reads the emptied extent as the whole document. So where letter L has any kept part (sheet B) and the table was read from sheet A, which is not kept: before the removal, and after the file gave way, an assistant reads the table; once the consumer has run, readTable answers not_a_session, tablesHeld leaves it out with membersOnly, readDraw drops the rows, bindingResolver and rosterSource say members only. Nothing it was declared from lies in or touches a kept text. L stays held, so keptFrom still answers for it (with an expunged document it had nothing to ask). Leave out emptied (columns = '[]') or no longer standing declarations.
Source: contract.ts rule "what is kept inside the team"; 5cajqx; the task (what was read from the copy, or stands by another document, answers as before; nothing changes as the consumer runs).

H2-2 defect. packages/substrate/analysis/src/workbooks.ts:547-630 (addWorkbookRun; made_at at 589).
The act waits for readCapture and readEnvelope, then asks only sight and use of the document; it never asks isFile nor whether a file gave way meanwhile. If the file gives way during the wait, it writes the OLD file's cells, formulas and lint (HELD_JSON envelope, lint) with a made_at after `until`, and answers success. calculationRow then hides it at once (isFile, inputs.ts:587), so the id answered is unknown; and expunged.ts goesWith (66-67) says it was made after `until`, so restingOn and workbooksOf leave it out and nothing removes it, unless the document gives way again or is expunged. The old file's words stay, in the store and in a team's copy. datasets' declaring refuses capture_unknown in the same place (datasets.ts:974).
Source: startAnalysis in contract.ts ("what was read there goes"); xr88q9; analysis CLAUDE.md ("An act that waits judges again where a file gave way meanwhile, and dates what it writes by nowOf").

H2-3 defect. packages/substrate/analysis/src/removed.ts:33-46 (wentRemoved), used at calculations.ts:808-810.
It names the letter by any document behind the calculation with readBefore(L, made_at), and doesn't ask whether that is what the calculation went with. Case 1: table T is declared from L (old) and from D; calculation C is over T. L's file gives way on day 1: T stays seen by D and C stays. On day 9 D is expunged and C goes. staleSince then says a passage of L was removed, day 1. Case 2: workbook W, made before L's file gave way, is bound afterward to a figure in L's copy, then goes with an expunged D: L is behind it, readBefore(L, W.made_at) is true, and L is named though nothing of W was ever read in its old file.
Source: contract.ts, Staled: "Of one that went with a letter's old file, removed names the letter ...; it is empty for any other".

H2-4 defect (narrow). packages/substrate/datasets/src/state.ts:173-178 (nowOf).
It answers now + 1 ms where readBefore(now). kernel/record says that a file that gives way in the millisecond of the last, or before it by the clock, is given the next instant, so `until` can be now + 1 or later. Then what is declared, said or frozen from the copy is dated at or before `until`: hidden at once, and removed by the consumer. analysis' nowOf (state.ts:195-198) takes the last instant + 1 and is right.
Source: contract.ts rule "what the call may not see": what is declared or said from the copy counts as any other; readBefore, OriginalsOf.

H2-5 defect (narrow). packages/substrate/analysis/src/workbooks.ts:589, 726.
The made_at of a workbook and of a binding to a figure is state.now(), not nowOf the document read. Made from the copy in the millisecond in which the file gave way (or while `until` lies ahead of the clock), they count as read in the old file: the workbook, with a binding the whole of it, is hidden and expunged.
Source: startAnalysis ("what is made of the copy counts as any other"); analysis CLAUDE.md.

H2-6 gap. packages/substrate/datasets/src/removed.ts:54-70 with src/stated.ts:41-57 (lostOf).
A frozen table of uses is told of only while every act in it is still seen. Where the letter is the only document that attests an act, or a power went with it, the event or the duty is answered no more, lostOf gives [], and the table vanishes from tablesHeld with tablesRemoved(L) empty: the plainest case of a table "told by" the letter. The code's comment says other packages tell of the act; the contract makes no such exception, and nothing says that the table went.
Source: contract.ts, tablesRemoved ("or, of a frozen table of uses, was told by it ... It is empty where nothing went"); tnxf4b; Arch's yes to ASK 4.

## After reading account.md and flb2-q2.md

H2-A1 gap. packages/substrate/analysis/src/calculations.ts:127 and contract.ts TargetReading (614-630), Trial.
A calculation or trial of kind target takes the answer of `binds` as its premise. Made after the letter gave way, it may read "benchmark" or "undetermined" because an adoption read there went, and says nothing of it to whoever may see the letter. The account leaves it so because the reading is stored alike for all, and names it as an open point; it also says a live field would take about 250 bytes and that there is room.
Source: Arch's yes to ASK 2 ("Every package that takes such an answer as a premise gets the note"); tnxf4b. Against it stands ASK 4's "no further place" for a calculation, whose ground was want of room: for the coordinator to settle.

H2-2 and H2-5 are named in the account as owed once claude/sm-b4-heads is on main (after-heads.py). They stand as findings: on this branch the promise fails. H2-6 is named under "Decided"; it stands, since the contract states no such exception.
