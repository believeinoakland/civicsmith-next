# `fl25-a`: a to-do that names no act is marked done, an invitation reaches the queue, and a question's page reads its own suggestions alone

Mends the flaw notices `nvz918v73`, `nbh710tqp`, `nsrcm8z9f`, `n8rfyvhqh`, `naym66txk`, `nm9665gwp` and `nrqgnx3d7`.

## Met

- `ui/home`, "Owed by others", of `ui/feed`: an act that ends a to-do whose door is the general "resolve", and an item that tells a member of an invitation.
- `ui/question`, "Owed by others": asking for the open suggestions of one question; an imported edition read by its own id; that a package of screens may import the types of `ui/feed`'s ops.

## Owed by others

- `slice/assistant`, not on `main` yet: its tools in `app/plane` (`src/tools.ts`) list `openSuggestedVersions` and `openStepProposals`, which now take `question` too. It gives the proposal's own `question` for the first, as it does for `openHypothesisProposals`, and `null` or the step's one question for the second.

## Must act

- `ui/feed` `markItemsDone`, `takeBackDone`, `ResolvedShown`, `NotMarkedDone`, `ItemDone`, `ItemAnothers`, `ItemWith` -> none: new, and a new `item` on what was lately resolved; `ui/home` offers "Mark it done", "Mark them done" and "Bring back" here, and `edge/words` has their words.
- `ui/feed` `FEED_ITEMS` -> none: `projectInvited` is new; `ui/home` has "Join" on it here, and draws it on the home from the projects, and from the item where these don't give it.
- `ui/feed` `FeedWaiting` -> none: `invitations` is new, and `app/plane` gives it in this change.
- `ui/feed` * -> none: comments say what is marked done, and what a package of screens may import.
- `kernel/authority` `InvitationWaiting`, `InvitationsWaitingReader`, `invitationsWaitingReader` -> none: new; `ui/feed` reads them here.
- `slice/citing` `openSuggestedVersions` -> none: it takes `question`, or `null` for any; `ui/question` gives it here.
- `slice/citing` `expungeFromQuestion` -> none: its comment says what the code did already where no place is named.
- `slice/steps` `openStepProposals` -> none: it takes `question`, or `null` for any; `ui/question` gives it here.
- `slice/import` `editionNamed`, `EditionNamed` -> none: new; `ui/question` and `app/plane` use it here.
