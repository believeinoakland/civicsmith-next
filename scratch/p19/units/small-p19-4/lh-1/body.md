Asking which later states the team holds of a list of documents cost the square of how many of them hold the same data: 40 documents of one count took 169,095 SQL statements and some 6 seconds, in which the whole store stood still. Now the documents are asked about together and each is read once. This closes flaw notice `nqykt2xjb`. It is the unit claude/lh-1.

## What it does

- `intake/interpretation`: new `statesOfDocuments` takes up to 200 documents and answers, of each, how settled it says its data is and which other documents hold the same data. Each document is seen, dated and has its words read once for all; who holds what is measured over the same days is looked up once; what is done for each pair runs no SQL. `statesOfData` goes the same way. New `laterAmong` picks the later states out of an answer.
- `intake/review`: `LaterHeldReader` takes the documents asked about, not one. So `whyBroughtIn`, which Held captures asks, reads them together too. `reasonsBroughtIn` takes later states that its caller has read already.
- `slice/find`: the bound of 400 other holders (`HOLDERS_LOOKED`) is gone, so the later states of every document of an answer are looked for. A page reads its documents' data once where it read them three times.
- `ui/find`: no longer says that a later state wasn't looked for, since that can't happen now.
- `app/plane`: passes the documents on; its own copy of `laterAmong` is gone.

What others owe: `docs/engineering/slices/port/owed/lh-1.md`.

## How it was checked

- Counted in workerd: 5,019, 10,079 and 20,199 rows read for 20, 40 and 80 documents, so it grows in line with them. New cases in `intake/interpretation` hold this, and that documents answered together get the same answers as each alone, for a member outside a project and for one inside it.
- Another worker read the unit blind against its contract, and compared its answers with the old code's on random data: they were the same. Its two findings within the unit are mended, and the comparison was made again after that. The mends had no second blind reading. The worker that opened this pull request read the diff, but not as a blind reading.
- `pnpm check` passed for `intake/interpretation`, `intake/review`, `slice/find` and `app/plane` after the last change of their code, and for `app/plane` and `ui/find` again once main (with 788) was merged in. In `intake/interpretation` the line breaks of one comment changed after its run.
- Not looked at in a browser. Neither a whole page of the extreme named below nor main's time for it was measured.
- The key lists are what the canon says.

## Contract changes, and who must act

`canon merged --dry-run` says that the merge raises no contract notice.

- `intake/interpretation` `statesOfDocuments`, `DataOfDocument`, `laterAmong`: nobody; new, and used here by `app/plane` and `slice/find`.
- `intake/interpretation` `statesOfData`: nobody; its comment names the new read, and it promises the same.
- `intake/review` `LaterHeldReader`: nobody; `app/plane` alone fills the slot, and does so here.
- `intake/review` `reasonsBroughtIn`: nobody; one more argument, which may be left out. `slice/find` alone calls it, and gives it here.
- `slice/find` `DataTold`: nobody; `brought` is never `null` now, and `ui/find` is in step here.
- `slice/find` `OrderTold`: nobody; its comment names the bound that holds now.

## Technical decisions, for harvest map §6

**The later states of a list are read together, each document once** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). For item 715 and flaw notice `nqykt2xjb`, in `intake/interpretation`, `intake/review`, `slice/find` and `app/plane`. (1) `LaterHeldReader` takes at most 200 documents and answers of each in their order; the bound of 400 holders for one answer of `slice/find` goes. *Tradeoff:* the largest page does all its reading in one pass, longer than a bounded one, in place of saying of some documents that nobody looked. (2) What an asked document holds is read whole, once, though another needs only part of it. *Tradeoff:* a small read more for a document whose data nobody else holds. (3) `reasonsBroughtIn` takes the later states from a caller that has them, and throws if they aren't one for each document. *Tradeoff:* it trusts that they were read in the same turn and for the same member, which its contract asks. (4) *Reading:* `StatesOfData` tells of at most 100 others, so of two documents one may list the other and not be listed by it; `slice/find` lets either's word hold for both. (5) `laterAmong` serves `intake/gathering` too, so a later state stands there once for each standing and its words, where it could stand twice. (6) Of a document that the call may not see no data is told at all, in place of data without a reason.

## Left open

- The most that one answer can be asked: 200 documents that each hold the same 50 things take 314,655 SQL statements in one pass, 13 to 18 seconds on the building machine. It grows in line with the documents, as the contract promises, and no call failed. By reading the code, main does more for that page. No page like it is known.
- `edge/words` keeps the sentence `screen.find.later-unlooked`, which nothing says any more: `nec9m2046`, to be taken once this is on main.

No fault of this unit is known. No question for Bob.

## Notices

Closes `nqykt2xjb`, and no other. `n8s80dmv4` (`app/plane`) was met by 788. It lands past these, none of which it touches:

- `n8069cb71`, `ny06faz37` (`ui/find`): the periods and states of register files, which the registers' screens meet in wave 9.
- `nsqcq09ne` (`intake/capture`), `ndh0dt9nk` (`substrate/entities`), `n4ekap81t` (`substrate/time`), `n9b2p9a74` (`substrate/norms`): reads that those packages lack; nothing here asks for them.
- `n49q578sx` (`intake/acquisition`): a file stored short is read again without end; reading files isn't touched.
- `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `nm7bt8c7x`, `ncayvgnvg`, `n3kk52dev`, `n40ecwjhq` (`slice/following`): follows and what they flag.
- `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`, `nae866m3v` (`slice/registers`): registers, wave 9.
- `np4yqcjs2`, `n0fcppb25`, `nc85fdcgd`, `nqn2wz9ev`, `nmvekp1jh` (`slice/contradiction`) and `n2wrjj1pq` (`substrate/analysis`): contradictions, and sums over periods.
- `nwyam7e8z` (`slice/import`), `nh4r66rgp`, `nn0bvdwv0` (`slice/publication`), `n7gkjtvqd` (`slice/export`), `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd` (`slice/case-facts`): what is published, covered, marked or deleted.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emo7ZpmN9Vde1ZVC14
