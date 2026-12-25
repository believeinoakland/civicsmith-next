# w4-review: after part 1 of 2 (the ground, the start and what members do and say)

## Built, in packages/intake/review/src (its CLAUDE.md says what each file has; states and holders of facts: head of `state.ts`)
- Bound: all but `REVIEW_READINGS`, `reviewRebuild`, `companionOf`, `digestsOf`, `linksOf`, `linkVerdicts`, `classifyLink`, `registerWatchedReader`, `linkFrontier`, `adjacentFrontier`, `fitLinks`, `forgetReviewed`, `cutReviewed`. Those are yours; `src/later.ts` goes with the last.
- The slot `State.watched` waits for `registerWatchedReader` (as `registerContested` in `releasing.ts`).
- `start.ts` registers the edge kind and the wake, and provides 19 ops. You add: the consumer `capture-derive` (after gathering's, by phase), `registerFrontierSource(looks, "documents", "link" | "adjacency", …)`, and the three link ops with their parsers in `declare.ts` (`limit` as in `page`, the models' words as in `paged`).
- Nothing has merged, so change step 1 of `tables.ts` freely. Tables for you: `MAKING`, `DIGEST`, `COMPANION`, `DERIVED_FILE`, `LINK`, `FURNITURE`, `VERDICT`, `VERDICT_RESTS`, `FOLDER`, `BESIDE`; tables 3 to 5 of `state.ts` are my proposal for their states, untried: mend them before you code.
- Append-only tables: the store adds `write_order` itself; write with `add` (next `n` of the document) or `append`; remove with `expunge` by `{ document }`. Lists of ids go in one parameter: `IN (SELECT value FROM json_each(${among(ids)}))`.

## You must know
- `DIGEST.entered` is `documentFacts(...).entered`, copied since it never changes; repeats are ordered by it. What is no page has the method `bytes` and its own digest three times. Two methods never compare. A repeat is judged at reading (`Repeats`), so nothing is to be judged anew when one is opened, limited or expunged but that the row goes: `fitLinks` has nothing to do for repeats.
- Never write `links_to` to a retired document: `retireDocument` withdraws those the call sees first, and the consumer must not bring them back. `setDocumentEdge` works on a page that is retired or out of use, and throws for one the call can't see (docs/…/owed/w4-capture.md, `kernel/record`): `fitLinks` passes over such a page.
- `forgetReviewed` also expunges `ASIDE_ACT`, `RELEASED_TOGETHER`, `ORIGIN`, `ACCOUNT`, `ACCOUNT_WORDS`, `FURNITURE`, `SUGGESTION`. `ANSWERED` stays.
- `REVIEW_READINGS`: every table that travels says nothing a check follows. `ACCOUNT_WORDS` is `never` until `kernel/store` has the class for what goes in a complete copy alone (item 556 (f)).
- After a copy is put back `accountOf` answers `null` words and signature; a case for it goes with your rebuild.
- `newerDocuments` counts a copy as newer until both digests are made; then a copy like the serving just before it is none.
- `holdersOf` of `intake/capture` answers an archive or a page that holds the bytes among its files too: whoever wants the documents of those bytes compares `capture`.

## The tests
- `test/review.test.ts` (held 6, releasing 4, said 5 cases) and `test/shapes.test.ts`: all pass, over the real packages beneath, on origin/claude/w4-gathering at 42c8f0095 (its part 4 still `wip`; merge it again). `t.sh <cases> [lines]` beside this file runs one cases file.
- The world: `bring`, `fetched`, `question`, `citing`, `heldFor`, `contested`, `keys`, `sign`, `inOne`, `wait` (no firing). `settle` or `pass` after something was fetched took 10 s each time; why I did not trace (perhaps an attestation waiting for a service that never answers here). `settle` before fetching avoids it.
- `w.alike(...)` writes digest rows by hand in place of `capture-derive`. Once your consumer stands, make the pages of those two cases (held.cases.ts, "a document repeats…", "a copy that differs only…") by it and drop `alike` with the world's imports from `src/`.
- Not tried: a held timestamp or archive copy in `reviewForRelease` (`attestations`), since no service answers in the world.

## Contract changes: none. Gaps reported on the unit's page (corroborating a document out of use; no act takes a match back, perhaps Bob's; a batch's words are read by nothing).

## Notices of hcfqvy
- `nqc6qbts6` (ybn987, a package's name added): nothing asked; close with the pull request's number.
- `nvqsn9tdr`, `n0p1h86ra` (c3bj1m, 8fe7av): met by the contract's `VerdictBasis`; your verdicts must never rest on `archive`. Then close them.

## Decisions, each with its tradeoff
- Rungs: release and account attested, retire terminal, all three never undone and without a password (none destroys, admits or publishes); set aside, restore, declare, corroborate reasoned; answering a suggestion reversible; wanting them one's own setting. No op states a target or a dry run: `needs` tells nothing of them, and `reviewForRelease` does.
- Repeats are computed at each reading: a little work each time, never stale. A family is read once an answer.
- `newerDocuments` takes as "just before" the last serving that everybody who sees both copies sees, so a hidden version is never hinted at; a member who sees more may be told of a change that is none for others.
- The list reads the held in entry order and passes over what is no item, so the few that are set aside among many held cost a walk of all.
- `filesHeld` counts files inside an archive's archives too, and those of other captors than the list asks for.
- In hand: given, pulled, in person, or cut from an archive that was. Posted: fetched, or served with a page; not what came by a member's own browser.
- `corroborationOf` answers a match from either side.
- With several addresses that name two systems a document's origin is undetermined.
- An account is taken from whoever brought the document in, a second bringer too; the same signature given twice is held once.
- What a reviewer was shown is sealed over the grade note, weighing, cautions, attestations, matches and batch reasons, for that member alone: a change in any asks for a new review.
- A suggestion that stands is answered as it is, whatever more is named; only an answered one can be followed by another.

## By accident
- One search for two words in `intake/capture`'s own new `src/tables.ts` printed nothing. Nothing of the old capture was opened.
