# w10-docket: slice/docket, whole (parts 1 to 3), on claude/w10-docket

Written anew from its contract. Nobody opened the old docket, a held branch or its pages. `src/later.ts` is gone; every item is bound. CLAUDE.md "How it is built" and the head of src/tables.ts say which place holds each fact; docs/engineering/slices/port/owed/w10-docket.md is the unit's page (notices by id, what the family needs, proposed words).

## Done
- Parts 1 and 2: tables, arrivals, withdrawal, standing, filing, judging, the reads, the acts, the bars.
- Part 3: src/publishing.ts (`weigh`, `mayPublish`), src/placing.ts (`filingFor`, `filingsOwed`, `entryMoved`, `registerPlacings`), src/expunging.ts (`expungeFromDocket`, `registerFilingExpunged`), src/feeds.ts (`docketMovedAfter`, `pressureOf`, `docketExpungedUnderHold`, `restingReader`). "The rebuild": the contract has no item for one, and none is needed: no row is derived, and the placing under way and the secret never travel.
- Tests: 8 files of cases in workerd (36 cases) and test/shapes.test.ts. The three tables are walked: how a filing stands in placing (every state by every act), withdrawal in publishing (every row but "can't be asked", which nothing beneath can bring about here), arrivals in arriving and foreseen.
- `pnpm check packages/slice/docket`: passed, the tests in 121 s, so turbo.json stays in one part. Biome is clean, and `canon package-keys --check` too (the list changes with the fold).
- Not run: the tests of packages/edge/words. This piece adds no code to the contract as the ground bound it; whoever lands the three runs them.

## Contract
No promise and no signature changed, so no user must act; items bound and comments wrapped; 85,332 bytes. For whoever may change it, each left as it reads:
1. `declineFiling` names no code for a cause that isn't so of a filing the docket doesn't owe. It answers `arguments_malformed`. Recommended: say so in its comment (`d5kpaf`, `cdnz03`).
2. `ExpungedPlace` lists the note of a mark as a place of its own; `expungeFromDocket` says that of a filing "every other word" goes. The second is kept: expunging a filing takes the notes too, and the mark, its kind, who and when stay (`d5kpaf`, `2ch1t7`). Recommended: name the notes in `ExpungedPlace`.
3. No bar says that nothing of a document was ever captured (a link alone, which an owner might bring for a disclosure). It is `copy_impossible`. Recommended: a few words in `PlacingBar` (`8z96g9`).

## Notices
Met in what this piece judges: naw8jef0m, nrfdfpwrn, nv5nq3h98, ng6t9m0y6, nw64wzkr0, nftkqxdkn, n5cqa3wqb, nwmx1y059, nc2c5ew9c, n0hpsbvde, nyfgf1s8y, ng4reptpa, n5e0wt0r1. Ask nothing here: nmkxs8sep, nc1h47c9t, nzbkxxm8v, n94a77hjq, nab5ntm9r, ne7b6y98g. Not this piece's: n74nm8zmk (inbox), ng4vytzhb and nj9dh2yzk (signing). None is closed: there is no pull request yet.

## Technical decisions, each with its tradeoff
1. What an expunging takes stands in one table (`words`), what stays in another. A filing is put together from two.
2. No state is stored: it is the newest act that moved the filing, and the placing. Some five small reads a filing.
3. Whether an arrival came through the inbox, and its local day, are kept for a withdrawal's day. That day outlives the document.
4. An arrival that a member names is taken even where one alone fits; "not told" gives way to the rule there. A member can name a wrong one.
5. What a sender withdrew may be filed again by another arrival though nobody said who gave that. The same person's older letter, uploaded twice, can be filed until somebody says so.
6. A document that is a link alone is `document_missing`. The member captures the page first.
7. Who is a case's subject is looked for in every text of the edition as a whole word. A name in another case of letters is refused.
8. "Watch" is said where the first arrival is a fetch no member stood behind. One a member brought first counts as the member's.
9. An outline of a reaction by the subject is `must_be_listed`, of a statement by anyone else `no_standing`: no code is their own.
10. A copy that takes a document's place is made from the one in force. To cover more, the copy is redacted again.
11. Taking a mark off where none stands writes nothing. The note given then isn't kept.
12. A position of `filings` is good for the filter it was given for. Another filter starts from the top.
13. `names_private_person` bars a reaction too. An article that a member says names one isn't listed.
14. The archive copy is the one the bytes were captured from, else the newest save. Of an address cut back the first isn't told.
15. Of a reaction the fingerprint is sealed where a copy would leave something out, where an address or number reads in the document, where it couldn't be looked through whole, or where it stands sealed in public already. `weigh` reads the file for it, and a reader can check fewer reactions by their fingerprint.
16. A document counts as signed in where any of its ways was, or can't be told. An owner is warned of some that hold no key.
17. The litigation hold is asked of the whole store, as the store asks of rows on several documents or on none. While any hold stands in the team, a confidential expunging waits, one the hold doesn't concern too; `over` is always `null`.
18. `since` of `filingsOwed` is when a filing began to wait: filed or restated to be public, or its entry taken back. One more read of its acts.
19. What the public docket has is kept though another placing is going on, and that other goes on. Signing has to stop it.
20. At the end a feed answers the last position again, so that a reader keeps its place; `filingsOwed`, a page, answers `null`.

## Questions for Bob
None.

- Committed on claude/w10-docket as 447e537d8 and not pushed: this task said to push only where it waits.

## Open point, added by the coordinator (26 December 2026, 02:32 UTC), to be judged and mended with the rest
`FilingExpunged` has no `hold: HoldAnswer`. slice/docket-inbox, written beside this package, removes its own words in the same transaction by the store's `expunge`, which needs the hold's answer; what is called there may not wait, so it can't ask for one itself (flaw notice `n8yhy393x`, open on this item; the exact need: /tmp/claude-0/s/095118760139/scratchpad/p18/wave10-pieces/w10-docket-inbox/left.md, V1). Without it the words go by a plain DELETE, with no tombstone. The mend: `expungeFromDocket` hands on the answer it already has, the contract's item gains the field, and the notice is closed by the family's landing. A checker who reads this adds it as a finding (A).
