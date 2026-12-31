# Joint 40, third reading (31 December 2026): bba4de19e4, ae58708410, 3e8e3c6af2
No test was run, `once` neither. Types (tsc -b) of the seven packages, biome on the changed ones and package-keys pass.

## Looked at
The three commits line by line, against left.md's rule, 5qbxm3, gkb9v6, item 1261 (readings 11 and 18), kernel/store's askHold and expunge, kernel/work's proposalsTold, slice/assistant's runReads and hadRead, and app/plane's holds; the listing, history and forgetter of each package; the changed cases, with callers, sights, holds and blind readers of each test world.

## Found and mended
1. **slice/case-drafts (weighs).** A blind member who removed a flag (their own reason), or a published account with its flags, under a hold elsewhere still found the flag in the list, without words; with no hold it was gone. So they learned that an AI had given a reason and that a hold kept it. Now what stays is told only to whoever may be told all of it (`decided = 'closed'` with `aside` kept, `Held.isLeft`; no new column). An open flag is closed, told to nobody. Reading on from its id answers as from one that went.
2. **slice/citing (weighs).** `hold_in_place` told that an account's row is kept though it was taken up without having been set aside. That is kept from everybody, since it tells that some project said something of it (`keptBy`). `isToldAll` now asks for that and for the sight of the account; else it stays in silence.
3. **slice/citing.** Whoever isn't told the AI's words saw an account without a name in the list after they removed its version under a hold. Now none.
4. **slice/steps, slice/following.** The refusal went by what the run had read alone; now by the sight of the proposal too, as elsewhere. In following a proposal that is shown to nobody no longer bars.

5. **slice/action-dates (of an earlier commit).** What stays of a named proposal was hidden from its remover alone; another member who isn't told it found it still, without words. Now hidden from all who may not be told all of it (`isRemoved`).

## Cases changed
- case-drafts free-words.cases.ts: "by an answer for the project alone ...": Bo is told [] afterwards, not [flagged, "", null]. One new case at the end: what an AI flagged on an account that goes by such an answer stays.
- citing free-words.cases.ts: one line added (Bo is told [] after "Taken").

## Right as they are
- Other grounds ask the whole team wherever such words go, and tell the placers (`over` null); app/plane passes null on.
- review-copies' new column `whole`: null in old rows reads as the project, which was asked then. Its migration is a second step of its own.
- No table is new, no feed is new; lists of tables and feeds are complete.
- steps: `gone` rows are read by no list; forgetStepWords and the next expunging take them.
- filings: what stays has no sentence of the latest version, so no list shows it.
- Contracts under 100,000 bytes: citing 99,999 (unchanged), filings 98,649, case-drafts 91,123, steps 89,776, review-copies 80,960, action-dates 79,437, following 66,057.

## Doubtful
- case-drafts: an open flag kept as its account went can be found by nobody; it goes only by its id or when something its run had read is expunged. Same family as notice-left-after-hold.md.
- case-drafts: whoever else had set a kept flag aside, and isn't told the AI's words, no longer reads their own reason; with no hold it would have gone.
- citing: a blind member's own earlier line "set aside" on such an account is hidden from them while the hold keeps the rest.
- A hold placed between two askings: as left.md has it.
