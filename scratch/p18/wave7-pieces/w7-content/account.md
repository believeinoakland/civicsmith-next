# claude/w7-content: slice/content and slice/renditions divided (three writers; whole)

**State.** Committed and pushed on claude/w7-content, no pull request opened. origin/main merged in up to 729 (1238d6790); claude/w6-after is on main (723), so nothing is waited for. Papers out of splits/contracts; the unit's page is docs/engineering/slices/port/owed/w7-content.md. Sizes bound: slice/content 88,699 bytes, slice/renditions 51,667, slice/standing 32,543. Key lists match the canon.
**Checks.** `pnpm check` passed on slice/content, slice/renditions, slice/standing, app/plane, edge/words and ui/document, on the merged tree; `pnpm typecheck` whole; biome on every changed folder. slice/docket's tests run over tools/world-docket, which changed: they are `ci`'s, and type-check.

**Done.**
- slice/content by its paper: `placeInDocument`, `materialHeld`, `readInPart`, `not_read`, `earlierSince`, `readingChanged` with a text cleared, `observationsChangedAfter`, `registerObservationForgetter`, `ContentStart.forgetters`; one test walks its tables of states.
- slice/renditions by its paper, over the real slice/content: "After waiting" (`nnvqx8dy3`) with its one test, a register's kept file asked first in six reads, `copyOf` as the one place, `covered` with whom it was made for, `coveredText` by places, `machineRead`, a copy's table walked.
- slice/standing: `StandingStart.contents`; it registers with slice/content what forgets an expunged account, by the same code as a document's; one case for it. `dependsOn` named slice/following, which it doesn't use, for slice/watches: mended.
- app/plane: `startRenditions` after `startContent`; door's `picture` and `copy` by `renditions`; `RENDITIONS_PACKAGE` and `RENDITIONS_READINGS` in own.ts, and among a document's forgetters; content's `forgetters` names slice/standing. No translator is registered: slice/assistant has no code yet.
- edge/words: `codes/slice-renditions.ts` (vocabularies `renditions`, `renditions.carried.is`, `renditions.photo-copy-stands.is`); `read_in_part` worded; types nobody meets sorted by package.
- Outside the packages named, since they don't compile else: ui/document, four vocabulary names in src/keeping.ts; tools/world-docket starts slice/renditions.

**Where it differs from the papers, and why.**
1. `PlaceMalformed`, `PlaceWithoutText`, `ContentShown`, `AttestationShown` keep main's words, later and more exact.
2. `isUnreadPage` stays: `passageParts` says `not_read` also of an empty cell beside a picture nobody read, which fq1zhh has accepted.
3. renditions' test of "one letter different" changes the letters its own row keeps, since a page with a text layer is read alike each time.
4. `machineRead` asks as well that a machine read some of the place; so a picture with no words found still asks a member to look.

**Decisions, with their tradeoffs.**
- content: a withdrawal's position stands in its own row, so once the account is expunged the feed tells the expunging alone.
- renditions: what is left out of a covered text goes by units that may hold the same places together; costs a passage that cites one its text, and never shows an address.
- renditions: a call whose document went out of use while its copy was made throws that work away; the consumer makes it again.
- renditions: `tellsCovered` asks the rows, not `copyOf`: more is told, never less. A call sees documents anew at each asking: a few more reads.
- tools/world-docket gives `renditions` by `gives` alone: spread, slice/docket would have to depend on a package it doesn't use. A world that wants the handle reads `gives.renditions`.
- edge/words: the names `content.carried.is` and `content.photo-copy-stands.is` went rather than staying beside the new; only ui/document used one.

**Contract changes and who must act** (the page's "Must act"; `canon merged --dry-run` raises these four and no other): slice/inquiry, `Content.earlierSince`, wave 8; slice/contradiction, `observationsChangedAfter`, wave 9; ui/document, `useLimit` beside a translation and a picture; slice/case-preparation, `renditions` in its start. All else none.

**Notices to close with the pull request's number** (`canon notices-done <ids> --by <number>`).
- Met: `nnvqx8dy3` (flaw, coverDocument, by its test); `nnc71w5xb` (4s7mpn, item 747: Bob's "As recommended." on `q5n1hj04j`; built so already).
- Read, asking nothing of the code: on app/plane `ndfbs7y6r` (m99y27: intake/source-parts keeps it, not the composition root); on slice/renditions, fold c2zjx0jrk: `n2f3eaxjk n96btrkz8 nad84j5ae ncxb8e1dp nd8k721aw nfafq4zzx nfardqpwj ng8nan3r8 nnqaqqxfy ntey0m35a nw843f4dd`.
- Left open: ui/document's `nd2ht9d8p`, `nnak31929`, `nwyqa6qhe`: of contradictions and the figure rule, wave 9's and not this unit's.
- Of the task's list, `n0fy78zga nz4zhhww6 nef1zrp7e n1jxr3j7h n6hvpf8t4 nd6nyqjsr nxtgz9jy1` are no longer open. `ngt89ybk1` was met.

**Questions for Bob:** none. No question on a requirement is left.
