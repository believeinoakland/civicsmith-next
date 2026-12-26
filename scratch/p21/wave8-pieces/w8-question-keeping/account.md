# w8-question-keeping: account of all three writers

**Done.** `slice/question-keeping` is written whole from its paper and every item is bound; nothing is left declared. It is committed on claude/w8-question-keeping in /home/user/w8-question-keeping, with origin/main merged in up to 7ade0ebed. The last commits are not pushed (origin has the branch as writer 2 left it, b75922efd), and there is no pull request: my task asked for neither. Landing it needs a push, a pull request and `ci`. It waits for no other branch; the canon's fold (`hsvq7f`) is done.

**Checks.** `pnpm check packages/slice/question-keeping packages/edge/words tools/template`: 160 tasks, 0 failed. Biome is clean on the three folders. After that run only the unit's page changed. Key lists of question-keeping and edge/words match the canon.

**What part 3 added**
- `src/reads.ts` (heldQuestion, hunchOwed, circleThrough, legsNaming, questionsFrom, heldChangesAfter, actsHeld), `src/flag.ts` (heldFlag, settleHeldFlag), `src/consumer.ts` (`inquiry-cascades`), questionKeepingRebuild in `src/readings.ts`.
- `edge/words`: a vocabulary `question-keeping` for the texts and places that refusals tell as facts; names of the facts version, wait, leg, ground, place; the package's types listed in `test/read.ts` and `test/unmet-types.ts`. Its refusals already had their sentences.
- `tools/template`: its world binds the opener by `openerOf`. The link to the paper that moved is mended.
- Tests: the walk of ACTS (every act, two ways where it can differ, in 7 states), the walk of versions with their edges, cascades, editions moved, a copy really put back, legs named, questions found, history and feed.

**Contract.** Word for word the paper (compared by script); only the binding differs. No user yet, so "Must act" is none; `canon merged --dry-run` raises no notice. Changes to storage since writer 2 (nothing is on main): `edition_moved` has other columns, `act` one more index. Refused facts `field` and `place` now name slice/question-keeping as owner of the code.

**Notices taken:** none were open on the package. `nsebscrpg`, `n0x4kyta4` and `n67v3w6ae` stay with claude/w8-question-family.

**Technical decisions, with the tradeoff**
- Cause of an edition's cascade: superseded, withdrawn, deleted are `upstream_retraction`; withheld whole by an order is `source_status`, since the edition stands. The contract names none.
- An edition is taken as withheld where an order withholds it whole, by naming the edition or the file `case.md`. That name is written in our code; no contract gives it as an item.
- Which edition moved is found by the case and the instant that the record gave the cascade. Two moves of one case at one instant are told apart by their order.
- Cascades of this scope set off by other packages have flagged already, so the consumer finds the questions by `leg_names` and tells only of those whose flag still holds the event. One settled before the consumer's turn is never told of as flagged. In a copy put back such a question may be told of once more.
- Its own cascades are passed over with the next of another's: the position lags up to 50, and a few rows are read again at a wake.
- The day's turn over what was purged goes 1,000 rows a firing, legs first and then the history. It asks the record of every target, not only of those gone: one look each, for simpler code.
- The rebuild draws no stamp key: starting a new copy does, and the key never travels.
- Writer 1: `held.json` beside `bundle.md`; numbers in the document and names in one cell; the digest over real names; a limit untold counts as limited; `personsHeld` tries 6,000 runs at most.
- Writer 2: the record's own history gets the act's name and not the member's sentence, since it can't be expunged there (cost: the bundle's history alone doesn't say why); a new question's document is planned twice; parts get their edge to the parent after the division's flags (one version more each); a retirement is an event of the record's own, with a second where only a severed edge rests there; raised again in the same words joins only what no package opened; an expunging of a version writes the question's leg rows back (one tombstone a table); the call gives an entry its author and instant.

**Gaps, on the unit's page with recommendations** (docs/engineering/slices/port/owed/w8-question-keeping.md)
- `targetLimit` answers `null` for an event or another row at an end of a derived connection: no handle here tells its limit. Recommended: the start takes `standsOutside` and `limitedTo` of substrate/time. This is a promise not fully kept, to be settled before the family lands.
- In a copy put back the project a question was asked in is unknown, so a hold on that project doesn't cover the question there.
- An act on a document of the types `focus` or `problem`, or held as `published`, throws.
- `targetLimit` of a calculation has run in no test. That of an obligation ran once, in a throwaway case over tools/world that isn't in the repository, and was right.

**For whoever lands it, and claude/w8-question-family:** how it is started, with what and in which order, is on the unit's page.

**Possible questions for Bob:** none. `q0pxqcr2b` and `qx8tc345z` stay as the papers have them.

**Slips to tell**
- Writer 1 ran a count over slice/inquiry's src. Writer 2 saw two lines of slice/inquiry/test/workers/world.ts in a search, and used nothing of it.
- Writer 2's `pkill -f workerd` about 15:20 UTC may have ended another unit's test runtime: a "runtime lost" there at that minute is that.
- Writer 3: a search over the packages printed file names and one line with a phase number of slice/inquiry/src/consumers.ts, and a search for users of `declareObligation` printed one test file's name. Neither file was opened. The phase is 5 here too; it follows from standing after the cascades' owners (up to 4) and before those who read the feed (6). To set up the throwaway case I also read some lines of slice/following's test support.
