w10-orders-above: done, committed on claude/w10-orders-above (7afaa7066, cce5c5263, b31989fe2), not pushed. 54 files, 696 lines in, 2,339 out, of which two test files whole.
`pnpm check` passes for the six packages changed; biome is clean on them. Page: docs/engineering/slices/port/owed/w10-orders-above.md. Nobody opened the old slice/docket.

DONE
- slice/public-read (a): orders, the deleted edition and what stood in their places are out of pages, files, seals, feed and `readPulledPage`. src/shown.ts reads the signed text plainly; src/pages.ts pages a finding's editions by the common `fill`. test/orders.test.ts and orders.cases.ts are gone. A destroyed document, a withdrawal and a later edition are shown as before.
- slice/case-drafts, slice/review-copies (b): `by_order`, `orderedOf`, `isBeforeShown`, the stamp of an edition deleted whole; `docket` of `ReviewCopiesStart`, which nothing used any more. (f): the comment of `compose`, in the page's words.
- slice/question-keeping (c): `became` is `superseded` or `withdrawn`. slice/network: `names` asks no order; its case is gone.
- tool/case-checker (c, f): the specification on `previous`, `leftVisible`, `cover_unexplained`, `hour_told` and a deleted edition; three comments of the contract.
- (d): nothing left for wave 8; slice/import left alone (claude/w9-import-keeping). (e): the last `git grep` is on the page, by package and line, for claude/w10-docket-family.

CONTRACT CHANGES, users under "Must act" on the page
- public-read: gone `Withheld`, `Deleted`, `BarShown`, `StrengthShown`, `WithheldPath`, `PulledStanding`, `someWithheld`, `found: "withheld"`, three feed words; `EditionShown.document` is `{ text }`; `against` and `signature` never null; the detail of `file_deleted` is `by`, not `order`, as in slice/publication; `PUBLIC_CASE_LIMITS.depth` is 32. Users: ui/published, ui/entry, app/plane, edge/words, slice/import.
- review-copies: `ReviewCopiesStart` (app/plane), `WordsCovered` (edge/words, ui/published). case-drafts `readDraft`, question-keeping `HeldFlagEvent`: nobody has to act. network, case-checker: comments, and the specification's text.
- Until the family lands, app/plane, edge/words, ui/published, ui/entry and slice/import don't type-check, as planned.

FOR WHOEVER LANDS
- w10-orders-beneath.md, "Must act", still names the six packages of this unit. They have acted: take their names out there, or the merge raises notices for done work (`canon merged --dry-run` shows them).
- `PUBLIC_FORMAT` stays "civicsmith-public/1", changed in place: nothing is installed and no case is signed.

NOTICES TAKEN
- Met: slice/network nhznt452y; slice/review-copies nzp6r9we3 (with the title of `vkn739`, in slice/case-drafts too); tool/case-checker nc4b9vc1x, nht6agymd.
- At a glance, asking nothing: slice/public-read nkj0kn8ec and nh6h7r14v (`k8jkfx`: the logo's code and tests are as it says).

TECHNICAL DECISIONS
1. Column `records` of public-read's `openings` is gone: it served orders alone. Tradeoff: a later wish to find openings by record reads their texts.
2. The depth of a case's page is every page's 32: the 37 was for facts shown beside a withheld value. Tradeoff: a page nested 33 to 37 deep is now too large to read; none given here nests nearly so deep.
3. `edition before` of a draft is shown outside wherever the draft follows one, by its number, with no read of the published record: an edition is never taken away. Tradeoff: none found; the number is the draft's own.
4. A next edition's draft begins from the typed facts, and an edition that can't be read is a thrown fault, where it was silently nothing. Tradeoff: a broken published record stops `startDraft` instead of starting an empty draft.
5. Tests that reached something else by an order: "one that stands flags nothing" (question-keeping), `before` (case-drafts) and the pulled pages (public-read) reach it by a document deleted as unlawful to hold; `statement_covered` (review-copies) by a cite that may not be shown. Two small ones were kept out of the file that went: the first finding relied on in the list of cases, and the name of a finding's file (reads.cases.ts).
6. `@civicsmith/found-calc` left public-read's devDependencies and the lockfile with the test helper that used it.

QUESTIONS FOR BOB: none.
