# w10-docket-family: left by writer 1 (points (a) to (c)) for writers 2 and 3

**Done, committed, pushed.** Merged in: docket-signing, docket-inbox, docket, pieces, orders-above, orders-beneath, and origin/main up to 836
(two conflicts, both in slice/review-copies: this side's words, without an order). The old docket was opened nowhere.

- app/plane: startDocket, startDocketInbox, startDocketSigning in src/compose.ts, each with the holds of its own package; the three in
  PACKAGES and READINGS of src/own.ts; no rebuild, since none has one; restingReader(docket) to intake/withholding, publishedLane(signing) to
  substrate/time. `registerLateDisclosures`, the three `...ExpungedUnderHold` and `docketMovedAfter` are filled or read by nobody until waves 11
  to 14. Out: file_withheld (451), `docket` of startReviewCopies, orders in comments and citations (published.ts cites xxcn1b).
- slice/import-arrivals (src/docket.ts, src/bringing.ts), slice/import-keeping (src/saying.ts, two case files), tools/world-imported
  (case.ts, publisher.ts): order, whole deletion, leftVisible out. After 811 the lines the pages name in slice/import stand in import-arrivals.
- slice/case-checks (contract alone): `CaseFault`'s `order: OrderRef` is `by: EntryRef`, since OrderRef is gone.
- slice/docket-signing, tests alone: `flagCandidate` comes from slice/contradiction-acts since 809 to 811.
- slice/publication: n1cpcbc4n. slice/case-document: nv96jkexf (comment of CarriedSide). intake/withholding: comment of PublishedReader.
- edge/words/package.json names slice/docket-signing among its devDependencies.

**What was run.** `pnpm typecheck --continue=dependencies-successful` over everything: edge/words alone fails, by what (d) rewrites; 13 tasks
above it weren't reached (ui/* mostly). app/plane type-checks with its tests, and its `program` test passes (13), so the root starts whole.
Also passed, each alone: publication's `publish` cases (25, the mend of n1cpcbc4n among them), docket-signing `owed`, import-keeping `keeping`,
import-arrivals `docket` and `bringing`. Biome is clean on what changed.
Not run: any package whole by `pnpm check`. When all is done: app/plane, ui/published, edge/words, and once each the packages
whose code changed after their own check: slice/publication, slice/case-document, slice/docket (intake/capture moved beneath it),
slice/docket-inbox, slice/docket-signing, slice/import-arrivals, slice/import-keeping.

**For writer 2** ((d), (e)):
- The type errors of edge/words are in /tmp/claude-0/s/095118760139/scratchpad/p18/wave10-pieces/w10-docket-family/tc.log (this folder). What no error shows: ui/subjects src/timeline-lanes.ts:121, 122 with
  their two words in screens.ts; ui/entry src/front.ts:165 to 168 with its test (firstReliedOn), and `listedAs`, `standingOf`,
  `screen.front.case-deleted` (page w10-orders-beneath, "Must act", PublishedCase). Neither package is touched yet.
- Sentences proposed: pages w10-docket.md, w10-docket-inbox.md, w10-docket-signing.md, "Owed by others". `cause_not_so`,
  `copy_not_fitting`, `deletion_moved`, `not_refused`, `file_there` among them.
- `file_deleted` of a public address has status 410 and names its entry `by`.
- A changed-words run: `pnpm check packages/edge/words` once, at the end.

**For writer 3** ((f), (g)):
- docs/engineering/slices/port/owed/w10-docket-family.md is begun, with this part's Met, Owed by others and Must act: take the other pages into
  it and delete them. The lines of w10-orders-above.md that name app/plane (PublicFile, PublicRefusal, openPublic, ReviewCopiesStart,
  startReviewCopies), slice/import, slice/import-keeping (PulledStanding ...) and those of w10-orders-beneath.md that name app/plane and
  slice/import(-keeping) are done, so none of them goes under "Must act". merged.txt here is the last dry run of `canon merged`.
- `slice/docket-signing` has no key list until the fold; `canon package-keys` for every changed package after it.
- claude/ct-1 (njjmwtr9r) isn't merged in: two promises of slice/docket-signing wait for it (`undisclosedOf`, `docketOwes`).
- Left alone by the pages' word: kernel/store and kernel/record (an order as a ground), slice/determinations and slice/case-preparation
  (contracts of the old form), slice/case-signing's comment of PUBLISHING_TRIED_HOURS (contract.ts:441).

**Contract changes, with users:** app/plane `Told` (comment; none), intake/withholding `PublishedReader` (comment; none), slice/publication
`dropCarried` (comment; slice/docket-signing, nothing to do), slice/case-document `CarriedSide` (comment; slice/case-checks must act),
slice/case-checks `CaseFault` (case-preparation and case-signing name it, nothing to do).

**Notices.** Met here: n1cpcbc4n (slice/publication), nv96jkexf (slice/case-document). Confirmed met by 70e347f58, nothing of a home left
visible is in slice/case-facts any more: nk9v8h8fs, nkbsefffz, ns23mdbj0, nwygsmhfd. app/plane and
the four packages of the import have no open notice.

**Technical decisions, each with its tradeoff:**
1. n1cpcbc4n asked that an earlier failed drop end in the commit that follows a later one's answer. It ends a minute after, no longer a quarter
   of an hour: a removal that the store failed may still land, and would take a file a published edition had come to need by then.
   Tradeoff: an owner who signs again within that minute is refused once more (`file_being_destroyed`). A drop still waiting for its answer
   keeps the file back as before. The contract's comment says so.
2. slice/case-checks names the entry that deleted a document (`by`), the only entry left that can refuse a case. Tradeoff: none.
3. In what an imported docket is judged by, the kinds told of stay a list of their own, so a kind added later is refused until it is told of.

Possible questions for Bob: none.
