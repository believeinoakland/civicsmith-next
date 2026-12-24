# What `s-action` leaves

## Met

- `slice/action`: "In its code: fill steps' slot (`registerActionReader`)".
- `slice/action`: "In its code: `registerDraftHolds` with `publicationHeld` as it starts, and `draftHoldReleased`".
- `slice/action`: "`slice/guides`' `guideWordsExpungedUnderHold` goes to `registerRemovedUnderHold`". Of the same row, what it gives `slice/docket`'s `fileFor` has no subject: a reply is filed by the member's own `fileToDocket`, as the contract says.
- `slice/action`: "In its code: `fileFor` in the commit that records a reply or an outcome; `docketMovedAfter`; `docketExpungedUnderHold`". Not `fileFor`, for the same reason.
- `slice/action`: "In its code: the check of holds answers when asked of a project's id as a bundle".
- The composition root, of the slots nothing filled: `kernel/store` `registerHoldCheck`; `slice/case-drafts` `registerDraftHolds`; `slice/steps` `registerActionReader`; `substrate/obligations` `registerTriggerSource`; and every feed that goes to `registerRemovedUnderHold` from a package that has code.
- Every unit that gives a package its code, its words: `slice/action`'s.

## Owed by others

- `slice/case-preparation`, with its code, in `app/plane`: `registerOutwardActs` by `outwardActs`; `preparedCaseSeen` beside `publishedCases` in the `cases` given to `startActions`, without which a case not yet published is held by its project alone; `preparationsExpungedUnderHold` to `registerRemovedUnderHold`, by `ofProjects` (`src/removals.ts`).
- `slice/understanding`, with its code, in `app/plane`: `registerPursuitSource` by `requestsPursued`; `understandingExpungedUnderHold` to `registerRemovedUnderHold`, by `ofTeam`.
- `slice/projects`, with its code, in `app/plane`: `registerNoneExists` by `noneExistsReader`; `projectsExpungedUnderHold` to `registerRemovedUnderHold`, by `ofProjects`.
- Whoever signs a case, with its code: asks `publicationHeld` and `openRequestsFor`, and fills `registerOpened`. Until then no project's actions are opened by a published case.
- `slice/escalation`, `slice/filings`, `slice/plans`, with their code: fill `registerOutwardActSource`, `registerBundleAction` and `registerReplyFollower`, and give their feeds of what was expunged under a hold.
- `slice/docket`: `fileFor` says that it is for `slice/action`, which has no use for it. Unless `slice/plans` takes it, it goes with that contract's next change.

## Must act

- `slice/action` `takeReminder` -> `slice/plans`: give the call's context after the transaction, since a reminder is its member's own and is written under their act.
- `slice/action` `ClockShown` -> `slice/escalation`, `slice/plans`: a document or an event the reader may not see stands in `basis` with an empty id: say that it is withheld, and lead nowhere from it.
- `slice/action` * -> none: `releaseHold` is `releaseLitigationHold`, and `markPressure` is `markActionPressure`, which nobody uses; `restingReader` is new; the other comments say more exactly what they said.
