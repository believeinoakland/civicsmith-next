# Second blind check of sm-22-e at 94670b9c8 (94670b9c8, 41864eed6, 8cbef7aba)
Probed with one temporary test file in packages/slice/docket-signing/test, run alone, since removed. The diff of 94670b9c8 shows docs/.../owed/fl22-e.md, so I saw those lines before writing this.

## Faults
W1 defect packages/slice/docket-signing/src/unnamed.ts `lastUntold` (`says.entry.edition !== edition`), used at conflicts.ts:479-486 and owed.ts:147-151; contract.ts `Owed` ("an entry on the edition").
  What an entry answered counts for the whole case (`answeredOn`, conflicts.ts:416-436, asks case, finding and candidate, or case and key, never the edition). What an untold entry may have answered is asked of the newest edition's entries alone.
  Input (run): edition 1; a conflict raised; a disclosure on edition 1 that answers it by its candidate; edition 2; copy put back without the rows of `placed`/`answered`. Whole copy: the conflict isn't owed. Copy put back: owed on edition 2 with `mayBeDisclosed: false`, so `contradiction_found`: "neither the case nor its docket says so". The docket does. Should be `true`.
  In use: the conflict was resolved as edition 2 was signed, so edition 2 doesn't state it, and stood again later. The world of the tests doesn't make edition 2 disclose it, so my run shows the answer and not that whole path. By reading the same holds of a late disclosure's key. Breaks 8ghvb1; an owner signs it twice.
W2 gap packages/slice/docket-signing/src/owed.ts:147-151 with unnamed.ts `mayAnswer`. A late disclosure is judged by its present `since`, a conflict by when it was first raised (conflicts.ts:222-226 says why: "whenever it last came to stand"). The like was missed.
  Input (run): key `k` since t1; an entry answers it at t2; the reader then gives the same `k` since t3 > t2. Whole copy: not owed. Copy put back without the rows: owed, `mayBeDisclosed: false`, `late_disclosure`. It rests on whether a reader may give one key a later `since`: `LateDisclosure` (contract.ts) says "the same key each time" and doesn't say that `since` stays. Either say so there, or it can't be told.

## The first checker's findings
V1 met (what came after isn't unsure; run by the case in family.cases.ts, read here), but for W1 and W2, which its mend left. V2 met (`answered` is read too). V3 met (summary, and the origin where stated). A1 met (no disclosure is followed).
A2 NOT met in code: of an owed response that may be listed already, an owner who compared and knows it is has no act that says so; `declineFiling` still answers `must_be_listed` (docket/src/acts.ts:275) unless redacted or expunged. The only ways out are to take the public entry back and list again, or to list twice. To be judged with the account.

## nqc19yxcy: tried and right
- `documentBroughtBy` and the old row were given the same value (`composed.brings`), and it is in the entry's own commit. Run: file as it came, cleaned copy, photo's copy, archive's part (its archive is told too), a link by fingerprint alone, nothing, no such entry: each the right document or null.
- Run: copy deleted before a copy is put back (its To-do stays, once) and after (told, though no row says who placed it), for entries placed with no filing. With a filing the read is the same, by reading.
- Run: the document limited: neither `held` nor anything else that `beforeDeletion` answers has its id for an owner who may not see it, and its To-do goes only to those who may. Expunged: no id, no To-do. Purged: by reading alone.
- No id in what `docketEntryAt` answers (run). An export has the column as before; the readings name none.
- Under way as the copy is taken: not public, so dropped, and no document said (run); public already: the entry has it (by reading, and the family's own case).
- The table taken away: a store that has it starts and works (run). No step is owed: nothing is installed (items 531, 581). A copy made before with that table would be refused `table_unknown`; there is none.
## Matching after a copy is put back: run and right
- A response withdrawn, with its day recorded: followed as `withdrawal_listed`; also where its words were expunged since. Beside another letter waiting: neither followed, both `mayBeListedAs: [1]`. That is right, since withdrawals leave locked and a copy put back can't tell that there was none.
- Listed, then withdrawn since: followed as placed.
- Words expunged since: `as_far_as_held`, not followed, `mayBeListedAs: [1]`; it can be declined as expunged.
No test in the packages shows any of these.

## Added after reading the account and the description of pull request 876
- A2 is raised as `q3d2dba66` (open, for Bob), built as recommended there: raised, not mended, so it isn't counted as a fault left standing.
- Tradeoff (5) (a conflict lost from the copy and raised anew counts as new) is right: in a team that never lost anything an entry answers by the candidate too. But (5) speaks of "what was there when it was published", and W1 and W2 are two cases where what was there is told as new or as not disclosed. "Known faults: none" doesn't hold while they stand.
- The other decisions hold by the contract. The description's "No case shows how (a) treats a withdrawn response, or words that were expunged" is still true of the suite; my runs found both right.

# Third read: c55b0864e
W1 and W2 are met. Three cases were run in one temporary test file (removed); what is said to be by reading was not run.

T1 defect docket-signing/src/owed.ts `editionsUnquoted`: an entry that the copy lacks is not counted for a newer edition. Run: edition 2; entry 1 quotes it; copy put back without entry 1; numbers compared, `later_lost`. Answer: `new_edition` owed, To-do `edition_owed` ("the docket doesn't say yet what changed"), with nothing that says it may be quoted already; the same where `placed` still has the row of that very entry. A copy taken just after an edition is a likely place for this. The like of what the commit mends for filings and disclosures, missed. Breaks 8ghvb1 and `Owed` ("a later edition that no entry quotes"); it is quoted twice in public.
T2 defect, THE POINT LEFT BY THE MENDER: it is a fault, and those words don't cover it. Run: entry 1 discloses a conflict, entry 2 lists a response, lost entries 3 and 4 take both back; copy put back, numbers compared as `later_lost` (last entry 4). Before: both owed. After: `docketOwes` has no items, `untold` names only the reader the test world doesn't register, there is no To-do, and the filing stands `placed`.
  `NumbersStand` tells whoever holds the public docket that what a lost entry did isn't known, and has whoever shows such a case say so. `docketOwes` promises on its own "`untold`: what could not be looked for, never read as nothing owed", and `Owed` that what an entry taken back answered "is owed again". It is silent, so it reads as nothing owed: 8ghvb1, and 8p0q9n's "until done". It need not be owed: it is enough that it is said (in `untold` or a To-do) while entries of which nothing is known are missing, and that the contract says so. The owner can then take the held entry back again: that is accepted (run), and all is owed as before.
T3 defect docket-signing/src/unnamed.ts `lostOn`/`lastUntold`/`mayBeListed`: for every unknown lost entry the bound is when the copy was LAST put back. Entries are numbered in order, so a lost one was public before the next entry held. Run: entry 2 lost in a first copy; entry 3 placed after; then a letter filed and a conflict raised; a second copy that lacks nothing more. Before it: `mayBeListedAs: []`, `mayBeDisclosed: false`. After: `[2]` and `true`. A copy that lacks nothing new makes unsure what was known. The contract's text ("by the time the copy was put back") says the same and would go with it.
T4 defect docket-signing/src/owed.ts `entriesThatMayList` (prepare.ts `tell`): every preparation of a filing's entry now reads all pages of `filingsOwed` of the case before `mayBeListed` finds that no copy was ever put back. By reading. Every team pays; before this commit none did. Ask `putBackAt` first.
T5 gap docket-signing/src/unnamed.ts `LOST_NAMED`: past 100 the earlier entries are left out. The contract says so; neither the answer, the To-do ("these entries list: ...") nor `EntryTold` does, so an owner who compared the hundred takes the filing for not listed. By reading. A mistyped last number (5000 for 3) hides the true one likewise, until it is settled again.
T6 gap contract.ts `Owed` ("once such an entry is taken back it lists nothing, and is named no more"): an entry that isn't held here can't be taken back (run: `entry_unknown`). So for a lost entry that does list the filing, the only way out is to list it twice. Option 1 of `q3d2dba66` rests on taking back, so Bob is asked on a ground that doesn't hold for these.
T7 gap, narrow: `mayBeListed` goes by `FilingDue.since`, which restarts where a filing was kept to the record and then restated to be public (docket/src/placing.ts `waitsSince`). One listed by a lost entry, then restated so after the copy was put back, is told `[]`. By reading.

Asked, and right:
- A team never put back is told nothing new (`putBackAt` is null first); it pays, by T4.
- A copy that lacks nothing: until the numbers are compared, conflicts and late disclosures are "may be"; once `sure` they are certain again (the package's own case).
- "May be" ends for a conflict or a late disclosure once an entry answers it, and for a filing once it is listed. It stands for good, by the contract's own text, for every LATE disclosure that ever comes on a case with one disclosure of which nothing says what it answered, one signed with `answers: null` among them: each can be ended by answering it. That is the price of W2's mend; nothing keeps when a key was first given.
