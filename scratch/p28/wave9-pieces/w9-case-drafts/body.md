Wave 9 of the splits (harvest map §6 items 525, 528, 529 and 644): the family of `slice/case-drafts`, cut by its contracts on paper (pull request 602). It lands as one, since what goes up to `slice/review-copies` can't be passed on from beneath.

## What it does

- **`slice/case-drafts`** holds a draft's words, part by part, its findings, which edition it is for, the versions kept under a litigation hold, and what the assistant proposes. It knows no reader or link, and asks for its copy through one slot, `CopyKeeper`.
- **`slice/review-copies`** holds the copy: the evidence drawn into it and what is missing, the links, comments and acknowledgments, and `expungeFromDraft`, over both packages in one commit.
- **What a reader outside is shown** is judged as the link is opened or the file is saved. Covered are a telephone number or a street address that no member wrote among the draft's new part `offices`; a text that a court order withholds; and a sentence that cites what may not be shown now. Members are told what is covered and why. Nobody can acknowledge from outside a statement of which a sentence or an entry is covered whole.
- `readDraft` tells what was taken since from the edition that a draft would follow (`before`).
- `app/plane` starts both packages. `edge/words` has the codes of each. `ui/published` says what is covered, and which findings have changed since the evidence was drawn.

Flaws of `main` mended on the way, each beside a case:
- a decided proposal naming what the caller can't see could be expunged by them;
- a version kept under holds on two cases was kept for one only;
- a published draft that had been set aside could be taken up again;
- an expunging could keep evidence drawn over words that another member wrote meanwhile.

## How it was checked

- `pnpm check` of `slice/case-drafts`, `slice/review-copies`, `ui/published` and `edge/words` passed after the last change of code. `main` was then merged in without a conflict; `edge/words`, which both sides changed, passed again after that.
- `app/plane` passed before the last mends to the two packages, and wasn't run again: `ci` runs it.
- A check by other sessions found nine faults. All were real, and all are mended.
- The key lists are what the canon says. The reader's screen was not looked at in a browser.

## Contract changes, and who must act

`canon merged --dry-run`: the merge raises no contract notice.

- `slice/case-drafts` -> none. 72 of its 165 items went to `slice/review-copies`, and every package took them from there already. New: `CopyKeeper` and what it offers down (`draftReached`, `draftHeld`, `draftNaming`, `draftsStating`, `copyJoined`, `takeOutWords`, `textKept`), `offices`, `before`, and what each refusal tells.
- `slice/review-copies` -> none. It has the 72 as its own, with `WordsCovered`, `StatementCovered`, `COVER_MARK`, `DraftComposer.mayShow`, `not_publishable`, `copy_put_back`, `reviewCopiesRebuild` and `copiesResting`. `app/plane`, `edge/words` and `ui/published` are brought into step here. `slice/case-checks`, when it is built, reads the composer's slot in the contract.
- Changed from the papers: `before` also answers `{ deleted }`, for an edition deleted whole; `mayShow` is not asked of the edition before, which `slice/review-copies` judges by the published record.

## Technical decisions, as the text of a §6 item

**A draft's words and the copy its readers are given are two packages, and what a copy covers is judged at each opening** (25 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). In `slice/case-drafts` and `slice/review-copies`, for items 529 and 644. Two answers of Bob's govern: `qemvg2wn7` on `vkn739`, and `q8x8b8y9a` on `fef1ad`. (1) A text covered for several reasons tells one: a court order, then what may not be shown, then a number or an address. *Tradeoff:* whoever mends one may meet the next. (2) An office's number is shown only as it was written down. *Tradeoff:* another spelling is covered until it is added, and a line that is neither a number nor an address is kept. (3) *Reading* of `fef1ad`: a sentence with one cite that may not be shown has all its cites untold outside, and one citing an exclusion that is gone is covered. *Tradeoff:* harmless cites go untold. (4) A bound that hidden things count toward is told without the size. *Tradeoff:* the member learns less. (5) `not_publishable` is told to owners alone. *Tradeoff:* an editor sees only that there is more. (6) A drawing that fails dates the copy too, as before. *Tradeoff:* the date can move with nothing new to read. (7) The fields of a refusal are types in each package's source, not contract items. *Tradeoff:* the compiler doesn't hold `edge/words` to them. (8) The facts `place` and `cite` are told from 0 and said from 1. *Tradeoff:* a later op that tells either must count from 0.

## Left open

- Nothing fills the composer's slot yet: `slice/case-checks` does, in wave 13. Until then no evidence is drawn, and a sentence that cites anything only a composer can judge is covered.
- The comments of `coverReader` (`kernel/members`) and `ReviewLink` (`ui/shell`) name `slice/case-drafts` for what is `slice/review-copies`'. Each is put right when next opened (`docs/engineering/slices/port/owed/w9-case-drafts-contracts.md`).

**Known faults:** none.

**Questions raised for Bob:** none new. `qemvg2wn7` and `q8x8b8y9a` stand, and this is built as they recommend.

## Notices

Closed by this pull request:
- `slice/case-drafts`: n4wt9zenx, nk27zmq85 (flaws, mended); nbrzxnr8x (`before`), np65r1p8t, ny036h6wr, nbqknprqm (met); ndgrh5hw6, nhaf189te, n85qy7cwj (they ask nothing more of the code as it now is).
- `slice/review-copies`: n5t3mz6jr (met); n9m031w7p, nmx058bbq, nwws2gr4v (a link of the canon alone changed).

`canon notices --below` names NNN others, all on packages that the changed ones only use, and in which this branch changes nothing. Each was read; none bears on what the branch changes, and it lands past them (item 533).

