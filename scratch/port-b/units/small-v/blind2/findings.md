# Second blind check, fl22-v, commit 0f3aaf8db (HEAD 6575fb0cb)

B1 defect (run). packages/substrate/datasets/src/handle.ts:60-68 (rosterSource).
`members_only` is answered only where the kept roster has rows for the units asked, valid on the day (`rows.length === 0` and `valid === "out"` pass on in silence before it).
Input: roster `V-500,V-501,Deputy Clerk`, its file kept; the assistant asks for Town Clerk (V-500), then for Harbour Office.
Result: Town Clerk -> `[{table, entries: [], notRead: "members_only"}]`; Harbour Office -> `[]`. So by asking body after body and day after day the caller learns whom the kept text names, and for when. The branch's own rule for documentsNaming and narrowerParts is that this "would tell that the name stands there".
Mend: ask isTableKept right after tableSeen, and answer `members_only` for every kept roster the call sees, before units and vintage are looked at; say so in both contracts.

B2 defect (run). packages/substrate/datasets/src/datasets.ts:465-475 (isTableKept, isStandingKept), asked by readTable, tablesHeld, readDraw, tableWhole, rosterSource.
A whole table is withheld since the covering letter that says how settled it is, another document, is kept. Its own file is free.
Input: free roster, a letter's words stated as its standing, the letter kept. readTable by the assistant -> `not_a_session`; rosterSource -> `members_only`, entries []. Before the statement both gave the rows.
rosterSource, readDraw and the rows of tableWhole give no word of the standing at all, and RosterNotReadCode's contract says `members_only` is of a table that "lies in a text that only members may read", which this one doesn't. `intake/interpretation` nulls the same words and tells the rest: two ways for one thing. It is also asked of every declaration of the key, those the call doesn't see included (read, not run), though tableOf tells the standing of one alone.
Mend: isTableKept by the places it was declared from alone, as before; in tableOf give the standing with `words` and `passage` null where that passage is kept (TableStanding takes null).

B3 gap (read). packages/slice/determinations/src/comparisons.ts:126 with comparing.ts:226; contract.ts:935.
openComparisons drops a whole comparison for the assistant for one kept note, and says nothing. Contract: it answers the comparisons "that name nothing the call may not see"; this one names nothing such. An answer that looks whole though something is withheld; the determination's page nulls the note and says `withheld`.
Mend: give the comparison with that note `null` and a `withheld` mark; or, least, say it in the contract of openComparisons.

B4 gap, small (read). packages/intake/interpretation/src/saying.ts `told` in namingRun: `numbers.length === 0 ? null : "kept"`.
What is left of V5: a document with kept text, whose words asked for stand in several names, some of them kept, answers null and is counted in `passed`; 2,000 such make the answer stop short. Contract: what the call may not see never makes it stop short.
Mend: `numbers.length === 0 && isKept === null ? null : "kept"`.

## The nine
V1 met (words and place null, by keptAt with the call's context; sweeps and money have notices). V2 met (agenda by the stretch between numbers, others by the whole text). V3, V4 met (noted.ts, one rule; same bytes; readBy anyone). V5 met but for B4. V6 met (sort, part, not yet taken). V7 met by withholding too much (B2). V8 met but by a leak (B1). A1: notices n4v6swqf7, nbnvd8dr9 stand.
Contracts of slice/citing, intake/text: kept. Members, away or signed in, and the scheduler: unchanged in all that was read. Slot unfilled: all is kept.

## From the account, the description and left.md (read after the above was written)
B2 is named as decision (4) ("or the passage calling it settled"); it is still a fault: free rows are withheld, and its own decision (1) nulls such words elsewhere. B3 stands on the unit's page as a decision ("a comparison with such a note is none for the assistant"), but not in the contract. B1 and B4 are named nowhere.
Decision (2) (of minutes or a budget nothing found is given) is in the contract of contentOf and says membersOnly: no fault.
