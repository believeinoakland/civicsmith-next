fl22-e: done, committed on claude/sm-22-e (not pushed, no pull request). `pnpm check` of slice/docket, slice/docket-signing and edge/words passes; biome is clean. Unmerged main: none (branch is on 01001c3e). design.md is beside this file.

DONE
(a) `nf4ymd91k`. New `filingsFitting` of slice/docket (src/fitting.ts) says which filing says an entry lists it, or which it may list: `as_stated`, `as_far_as_held`, `stated_otherwise`. src/unnamed.ts of docket-signing has the entries nobody names (public before the put back, standing, no row in `placed`). `docket-placing` follows one, after `settleCopy` and `filingsFollowed`, ten cases a firing, where one filing alone fits as stated and it fits no other such entry. Any other is told: `Owed.mayBeListedAs`, `EntryTold.mayBeListedAs`, To-do code `listing_unsure`, the usual code in its detail.
The like: `new_edition` and `take_back` are read from the public docket alone, so neither is owed again. A `disclosure` is: which conflict or late disclosure it answered can't be told, so none is followed and `mayBeDisclosed` says so (new on `late`, code `late_unsure`).
(b) `withdrawnOnce` in `FilingShown`, `MayPublish`, `EntryTold`: another response on the same document and case, by another arrival, whose withdrawal stands or was listed.
Tests: family.cases.ts, the last case goes on (one filing that fits; two); publishing.cases.ts of slice/docket, lines in its first case. How (a) treats a disclosure, a withdrawn response and expunged words has no test: the task named none.

CONTRACT CHANGES (users: edge/words, brought into step here; the merge raises no notice)
- slice/docket (89,058 bytes): `FilingFits`, `filingsFitting` new; `EntryDid`: `placing` and `by` may be null for a placed entry; `FilingAct.by` may be null; `withdrawnOnce` in `FilingShown`, `MayPublish`.
- slice/docket-signing (82,303 bytes): `Owed`, `EntryTold`, `DocketOwesCode`; comments of `DOCKET_SIGNING_PACKAGE`, `startDocketSigning`, `DOCKET_SIGNING_ITEMS`.
- edge/words: `late_unsure`, `listing_unsure`; `contradiction_unsure` now speaks of the docket too. slice/public-docket is unchanged.

NOTICES
- `nf4ymd91k` is met here: whoever lands closes it (`canon notices-done nf4ymd91k --by <pr>`).
- `nqc19yxcy` RAISED by this unit, flaw on slice/docket-signing `DeletionTold`, still open: in a copy put back that lacks a row of `brought`, a deletion of the copy an owner's own disclosure carries doesn't name the document it was made from. The row is written again for entries that list a filing; the rest needs a new read of slice/public-docket. It was there before this unit. `canon notices --below` lists it, with 37 others on items these packages use of others: the coordinator judges whether it holds this landing.

DECISIONS
- Signer of a followed entry: null everywhere, an empty text in `act.by_actor` (the column is NOT NULL and the table only added to), and no row in `placed`. Tradeoff: `placings` doesn't list that entry; the public entry has its key and signature.
- Same document is judged by which one the public docket has for the entry (`whereStands`), not by digests. Tradeoff: none seen; seals and lost files don't matter.
- A filing is compared by what it stated when the entry was placed, and only if it waited for an owner then. Tradeoff: more reads, in a copy put back alone.
- `stated_otherwise` (same document or words, else different) warns and never decides. Tradeoff: with one letter of two people, the other's filing can be flagged while its entry isn't told apart.
- Two filings on one document that differ in origin alone count as both fitting. Tradeoff: a warning where the origin might have decided.
- An entry taken back since lists nothing and is not followed. Tradeoff: the filing's history lacks that it was once listed.
- `mayBeAnswered` counts every disclosure from before a put back with no kept answer, also one whose owner named none. Tradeoff: after a put back such a case says "can't be told" of conflicts that nothing discloses.
- `withdrawnOnce` doesn't count a withdrawal that ended because the sender agreed anew, and is false for all but responses.

POSSIBLE QUESTION FOR BOB (built as recommended; look for his newest answers first)
After a copy is put back, an owner may see for themselves that a response marked "may be listed already" is indeed the one on the docket. Nothing lets them say so: a response the docket owes can't be declined for that. Options: (1) as built: the mark stays, or the owner takes that public entry back with a reason and lists the response again, which costs two more public entries; (2) a new act by which an owner says "this is entry 4", kept in their name, which costs an act, a table and words for something very rare. Recommended: 1. Do you agree, Bob?
