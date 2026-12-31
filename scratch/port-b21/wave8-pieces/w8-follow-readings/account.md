# slice/follow-readings: account (4 writers; branch claude/w8-follow-readings, not pushed)

**Done.** The whole contract is bound and `src/later.ts` is gone. `pnpm check packages/slice/follow-readings` passed (102 s, so the tests aren't divided): turns 11, readings 18, rows 5, bodies 5, settled 5, interests 4, enduring 2, shapes 1. biome clean; `package-keys --check` up to date. Part 4: `settled.ts`, `interests.ts`, `watched.ts`, `forgetting.ts`, `routes.ts`, the rebuild in `readings.ts`, `toRead` and `registerFollowOrder` in `consumers.ts`. CLAUDE.md says how each goes and which place answers each fact.

**Never opened:** the old slice/following, its contract, or any page of its port.

**Contract changes: none** (bindings alone). Users that must act: none. New workspace dependencies of part 3: found/formats-container, found/recognisers.
**Notices:** taken nkz9ndhs7, nvbagbdt2 (requirement, both met), nvxazjeqv (F; the feed now tells it). Raised: nd4abbn9w on substrate/organisations SourceLineRow. None closed yet: the landing does it by the pull request's number.

**Mended on the way, of earlier parts** (the first and the last are shown by tests, the two between by none of their own): a list of a body's that was held back and asked again never counted as read (`listsOf` took the first look); a waiting look's "since" moved on at each judging where the scanner didn't know the file yet, and its row was written anew each time; a first listing page released late from a hold got no entry in the feed; `for (const of of [` in `turns.ts` failed to parse in plain Node.

**Gap in the contract, left as it is (technical, 3gq50j):** `InterestSource.rowsOf` is given here and no item gives it on, so `FOLLOW_CHANGED` can't offer it. Recommended: slice/following takes that act at its start, or this contract gets a reader of it. On the unit's page.

**For the checker: where the contract leaves a point open (built as said; none is Bob's)**
1. `FollowJudged`, "a page that does no more than list records": the lists of meetings and of matters. A meeting moved on the list alone is `routine`; one cancelled shows in the counts alone. Say in the contract which lists (e7asd4, vv9nz7).
2. Same item, "the status of its enactment": counts once the matter has an enactment number or date.
3. `HandedOn.written`: a call stopped between the import and the look's mark counts too few, though each event is written once; it needs a read in substrate/time (page).
4. A body's "matters" are handed on as an `enactment` event, from the matter's own record.
5. `readingsSettledAfter` of a document: each reading with a look that met it, before or after, with all that the reading found.
6. `watchedReader`: `false` also where the first look of the span found the change, as slice/operations words it; a copy a member gave makes the span untold.
7. `followsResting`: where the slot throws or is empty though something met the document, it can't be told, so the limit is refused; `FollowedSource` says of a reader that such a thing counts as not held.
8. A closed address is asked for no stated interest, though `InterestNotRead` has no word for it.
9. "Its address is asked again" in a copy put back: by the same reading where it is still under way, else by a turn that comes at once.
10. `NOBODY` (`subjects.ts`): the context by which the registry is asked for a body's number where no call asks.

**Decisions of part 4, each with its tradeoff**
1. An interest whose reading goes on is asked of again after a minute, by its claim. Tradeoff: a register of many stretches takes a minute for each; without it the alarm would never rest.
2. An interest's week counts from when its reading began, `cut` and `unchanged` too. Tradeoff: one changed in the middle waits a week, since nothing tells of it.
3. An interest that throws is tried again after ten minutes, and nothing records the error. Tradeoff: seen only by its turn staying due.
4. What a reading serves is asked only where more is due than a firing takes (10).
5. An entry of the feed is worked out at each asking. Tradeoff: a call that reads the feed from its start costs a look at every reading that found something.
6. `publisherRoutes` names the other hosts of the one entry of the profile's `systems` whose hosts and pattern the address fits. Tradeoff: two entries of one origin are never joined, so no other-host form of Legistar is guessed.

**Decisions of parts 1 to 3 that stand:** a register no reader knows is judged by its text, with `rows: { why }`; rows keyed only by their order are told by date and words (one corrected reads as gone and added); a register silent on its pages counts as whole, one page of several is `not_the_same_list`; a body asks 5 captures at once, 50 a firing, 10 in a member's own call; a whole reading reads again every document with a row left out; an hour that can't be read leaves the meeting on its day; after an outage the next version is compared with the outage's, so undetermined twice.

**For the landing (app/plane, edge/words):** what app/plane does stands on the unit's page. Consumers `following`, `policy-watch` (phase 6), `following-findings` (7).
- Words of `compare_followed_versions` (not_of_that_kind, versions_unknown, no_rows, over_limit with size and bound, words_lacking, not_readable, not_the_same_list), `rows_left_out` (not_of_that_kind; `LeftOut`), `portal_entries` (not_of_that_kind), `read_follow_now` (not_a_session, capability_missing, follow_unknown, act_ended, policy_over, act_required, address_closed, body_unread), `give_reading` (the same first five, and not_one_document, document_unknown, not_a_reading, not_later, document_limited, not_joined), `follow_looks` (reading_unknown); in answers `NotRead`, `WhyNothingRead`, `BodyProgress.at`, `RowChanged.became` and `why`.
- Met by nobody: `slot_filled`, `registration_refused`, `came` of `InterestRead`, `found` of `ReadingFound` (told between packages).
- `pnpm check packages/edge/words` has not been run: this unit adds no code to a contract.

**Possible questions for Bob:** none.
