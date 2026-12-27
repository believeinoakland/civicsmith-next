# `fl25-a`: a to-do that names no act is marked done, an invitation reaches the queue, and a question's page reads its own suggestions alone

Mends the flaw notices `nvz918v73`, `nbh710tqp`, `nsrcm8z9f`, `n8rfyvhqh`, `naym66txk`, `nm9665gwp` and `nrqgnx3d7`.

## Met

- `ui/question`, "Owed by others": asking for the open suggestions of one question; an imported edition read by its own id; that a package of screens may import the types of `ui/feed`'s ops.

## Owed by others

- `slice/assistant`, not on `main` yet: its tools in `app/plane` (`src/tools.ts`) list `openSuggestedVersions` and `openStepProposals`, which now take `question` too. It gives the proposal's own `question` for the first, as it does for `openHypothesisProposals`, and `null` or the step's one question for the second.

## For the canon

- `6mjkke` lists "Vouch for a capture" among the acts of Your queue, and `1zj258` says that nothing about the captures still held is ever notified, by Bob's answer to DEC-97. No item tells of them, so the queue has no such act: `6mjkke` would lose it (notice `ny08gx8nx`).

## Must act

- `ui/feed` `markItemsDone`, `takeBackDone`, `ResolvedShown` -> `ui/home`: new, and a new `item` on what was lately resolved. Offer "Mark it done" on an item whose `door` is `general_resolve`, and "Mark them done" where several are chosen; beside what was lately resolved, `takeBackDone` where `item` isn't `null`.
- `ui/feed` `FEED_ITEMS` -> `ui/home`: `projectInvited` is new, a to-do whose door is `join_project`: add the act's row to `src/acts.ts`.
- `ui/feed` `FeedWaiting` -> none: `invitations` is new, and `app/plane` gives it in this change.
- `ui/feed` * -> none: comments say what is marked done, and what a package of screens may import.
- `kernel/authority` `InvitationWaiting`, `InvitationsWaitingReader`, `invitationsWaitingReader` -> none: new; `ui/feed` reads them here.
- `slice/citing` `openSuggestedVersions` -> none: it takes `question`, or `null` for any; `ui/question` gives it here.
- `slice/citing` `expungeFromQuestion` -> none: its comment says what the code did already where no place is named.
- `slice/steps` `openStepProposals` -> none: it takes `question`, or `null` for any; `ui/question` gives it here.
- `slice/import` `editionNamed`, `EditionNamed` -> none: new; `ui/question` and `app/plane` use it here.
