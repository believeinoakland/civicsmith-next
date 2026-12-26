# w10-docket-family: left by writers 1 and 2 (points (a) to (e)) for writer 3

**Done, committed, pushed.** Merged in: docket-signing, docket-inbox, docket, pieces, orders-above, orders-beneath, and origin/main up to 836.
The old docket was opened nowhere, nor the old repository.

- (a), (b), (c), writer 1. app/plane: the three starts in src/compose.ts, own.ts; `restingReader(docket)`, `publishedLane(signing)`. `registerLateDisclosures`,
  the three `...ExpungedUnderHold` and `docketMovedAfter` are read by nobody until waves 11 to 14. slice/import-arrivals, slice/import-keeping,
  tools/world-imported, slice/case-checks (`CaseFault.by`), slice/publication (n1cpcbc4n), slice/case-document (nv96jkexf), intake/withholding.
- (d) edge/words: codes/slice-docket.ts, slice-docket-inbox.ts (the one an outside page is sent), slice-docket-signing.ts; vocabularies in codes/index.ts and
  outside/vocabularies.ts; acts.ts, items.ts (kinds published_citation_moved, removed_still_published, deleted_still_held), refusals.ts, remedies.ts,
  outside/refusals.ts, outside/screens.ts, screens.ts (`screen.deletion.*`), protected.ts, programs.ts; test/read.ts, unmet-types.ts, say.test.ts.
- (e) ui/published: `Partly`, `seen`, `each`, `told`, `withheldBy`, `isGiven` gone; facts are `CaseDocument`. What a sender is told in docket.ts.
  Also ui/entry (src/front.ts, its test), ui/subjects (src/timeline-lanes.ts). CLAUDE.md of ui/published, port/ui-drawings.md.
- Beside them: `fieldFact` of slice/docket names its owner (src/values.ts; PACKAGE_NAME moved there from declare.ts; acting.cases.ts), and
  slice/docket-signing tells `field` as a code (src/values.ts, prepare.ts). By `kernel/ops`, `RefusalFact`.

**What was run.** `pnpm typecheck`: everything passes (196 tasks). `pnpm check` of edge/words, ui/published, ui/entry, ui/subjects: passes, whole.
Alone after its change: slice/docket test/docket.test.ts (48), slice/docket-signing test/preparing.test.ts (9). Key lists of the four are in date.
ui/published was looked at in Chrome at 1280 and 390 wide: docket, answering, receipt, a case with a document destroyed; nothing overflows.
The design has no drawing of answering a case, and draw.mjs needs the old repository, which isn't to be opened: so no drawing stood beside it.
Not run whole yet, and changed since their own check: app/plane, slice/publication, slice/case-document, slice/docket (intake/capture moved
beneath it too), slice/docket-inbox, slice/docket-signing, slice/import-arrivals, slice/import-keeping. After the (f) cases, in one `pnpm check`.

**For writer 3** ((f), (g)):
- docs/engineering/slices/port/owed/w10-docket-family.md holds both parts' Met, Owed by others and Must act: take the other pages into it and delete them.
  Done, so none of them under "Must act": every line of w10-orders-above.md and w10-orders-beneath.md on app/plane, edge/words, ui/published, ui/entry,
  ui/subjects, slice/import, slice/import-keeping, intake/withholding; all of "Owed by others" for app/plane and edge/words of the three pieces' pages.
- `slice/docket-signing` has no key list until the fold; then `canon package-keys` for every changed package. n5rbt9 and 5c6yd3 (screens' entries that
  speak of an order) are in fold-734-court-orders-code-WAITS.json; nothing more to fold for (d) and (e).
- claude/ct-1 (njjmwtr9r) isn't merged in: `undisclosedOf`, `docketOwes` wait for it.
- Left alone by the pages' word: kernel/store and kernel/record (an order as a ground), slice/determinations and slice/case-preparation
  (contracts of the old form), slice/case-signing's comment of PUBLISHING_TRIED_HOURS (contract.ts:441).
- New codes were added to contracts, so the landing runs edge/words' tests: they passed here on this state; again only if a contract changes.

**Contract changes, with users:** app/plane `Told` (comment; none), intake/withholding `PublishedReader` (comment; none), slice/publication
`dropCarried` (comment; slice/docket-signing, nothing to do), slice/case-document `CarriedSide` (comment; slice/case-checks must act),
slice/case-checks `CaseFault` (case-preparation and case-signing name it, nothing to do), ui/published `publishedCase` (comment; none).

**Notices.** Met here: n1cpcbc4n, nv96jkexf, nssb445m6 (ui/published, vkn739). Confirmed met by 70e347f58: nk9v8h8fs, nkbsefffz, ns23mdbj0, nwygsmhfd.
edge/words, ui/entry, ui/subjects, app/plane and the import's four have no open notice.

**Technical decisions, each with its tradeoff:**
1. n1cpcbc4n: a failed drop ends a minute after a later one's answer. Tradeoff: an owner who signs again within that minute is refused once more.
2. slice/case-checks names the entry that deleted a document (`by`). Tradeoff: none.
3. The kinds an imported docket is judged by stay a list of their own, so a kind added later is refused until it is told of.
4. The three things any giver of a response is told speak of "whoever sent it", since members read them too (`subjectsOf`); the rest speaks to the sender.
   Tradeoff: two voices in one list.
5. `text_malformed` of slice/docket-inbox keeps the general sentence, which a stranger meets, and says of a web address only in the advice of
   `expunge_from_docket_inbox`. Tradeoff: there the condition itself is told by the advice.
6. Items ask for no value that may be `null` or is a code: `from`, `why`, `late` and the entry of `numbers_to_compare` are left to the screen.
7. A `field` fact of slice/docket is owned by it, so that packages above need no words of their own for it. Tradeoff: one more name in each refusal.
8. In ui/published an undrawn part of a review copy is left out of its facts, and told among what is missing.

Possible questions for Bob: none.
