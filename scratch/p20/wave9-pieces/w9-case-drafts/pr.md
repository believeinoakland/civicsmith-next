Wave 9 of the splits (harvest map §6 items 525, 528, 529 and 644): the family of `slice/case-drafts`, cut by its contracts on paper (pull request 602). It lands as one, since what goes up to `slice/review-copies` can't be passed on from beneath.

## What it does

- **`slice/case-drafts`** holds a draft's words, part by part, its findings, which edition it is for, the versions kept under a litigation hold, and what the assistant proposes. It knows no reader or link, and asks for its copy through one slot, `CopyKeeper`.
- **`slice/review-copies`** holds the copy: the evidence drawn into it and what is missing, the links, comments and acknowledgments, and `expungeFromDraft`, over both packages in one commit.
- **What a reader outside is shown** is judged as the link is opened or the file is saved. Covered are a telephone number or a street address that no member wrote among the draft's new part `offices`; a text that a court order withholds; and a sentence that cites what may not be shown now. Members are told what is covered and why. Nobody can acknowledge from outside a statement of which a sentence or an entry is covered whole.
- `readDraft` tells what was taken since from the edition that a draft would follow (`before`).
- `app/plane` starts both packages. `edge/words` has the codes of each. `ui/published` says what is covered, and which findings have changed since the evidence was drawn.

Flaws of `main` mended on the way:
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

`canon notices --below` names 105 others, all on packages that the changed ones only use, and in which this branch changes nothing. I read what each asks; none bears on what the branch changes, and it lands past them (item 533).

- Item 556 and 712, a team's copy of two kinds, which the jobs of `slice/export` build: `slice/export` n3f7kadte, ng9whkjat, nmdz5sztv; `slice/restore` n049b2t3n, neqnpx95g; `slice/bias` n3nphjad9; `slice/public-read` nkj0kn8ec; `kernel/provenance` nc81j0dzq, nzc2vycb5.
- Items 713 to 715, public registers, figures and documents less final, and flaws of sums, tables and workbooks: no draft or copy adds, compares or imports any: `substrate/money` nzc6x7mf5, n14t40wmy, n1t7s6dg0, n30564cdd, nge3j8k0e, nk8rfxazz; `substrate/datasets` nxshjf5ht, n09de5ydk, n2ra7kejd, nznx2jrak; `substrate/analysis` n0p5n3k54, n3g0cjzyg; `intake/capture` n21ezc6dk, nshqa39fs; `kernel/provenance` ng5b8q78a.
- The reading of documents, which waits for wave 6: `intake/acquisition` nr3kac6vw, nnht6tt7j, n0zwtcdgs, n1n934d00, n3cx6qkb4, n7zyr13hm, na52qc09t, njvvn30w9, nnhw9c918, nt0sv4cvt, nt7g2rpeq, nz97qgqbb, nzg5cefm2.
- Making a copy's source parts, and a covered copy of a document; both are made within their own packages: `intake/source-parts` nbewfkkmk; `slice/content` nnvqx8dy3.
- Families that later waves write anew or cut, each flaw in that package's own acts and screens: `slice/contradiction` n0febwv3y, np4yqcjs2, nvjy63jwf, n8r6sp0a0, n0fcppb25, nc85fdcgd, nqn2wz9ev; `slice/registers` n5xgxk5p4, new10q472, nrn5g6s3d, n2363re3q, nz270fskv, n1h7danhm, nxtynbw0y, ndq3mkvfv, nkd028mj3, ns51gq5c6; `slice/import` nwyam7e8z; `slice/following` n115fsra4, n78qx3m7p, nakhwgshs, nvxazjeqv, npsqh258p, nm7bt8c7x, ncayvgnvg; `slice/operations` n5ae0wmy8, npecr7ev7, nka9vbk56, nhdkf31v4, naj2pg6qt; `slice/inquiry` nwzbapbnm, nwn652cc4, n0x4kyta4, nsebscrpg, nh6bnf90p, nc31fb0qs, nb2csc3hn, nv84d3xgn, nhcsqv9qm, n67v3w6ae, np5jffa8d; `slice/docket` nc2c5ew9c, nw64wzkr0, ng4vytzhb, ne7b6y98g, nmkxs8sep; `slice/filings` nycr84pmv, nn26qb5gn, nd769mwqm, npkrne1nr, n4n4mt5xs, nb42zqkk4, nhhkz177h, n5vtqatjy; `slice/action` nrc1mh7ag, nneeqyyyj; `slice/projects` njmekaycm, ndqwb1yt1.
- Court orders, home addresses and escalation as reworded (items 559, 596, 606 and 686): what they ask of a draft and its copy is met here, and the rest is each package's own: `slice/case-document` nacsc5zn1, npm2gc6pc; `slice/case-facts` njmxs004w, nce1g47p3; `slice/case-judging` ntq7z3j2m; `slice/network` nhznt452y; `substrate/entities` nxztk9rnq; `tool/case-checker` nq2hqr0zk.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
