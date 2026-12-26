# rs-listed: account of the whole unit (writers 1 and 2). Finished; ready for the blind check and the landing.
Branch claude/rs-listed in /home/user/rs-listed, origin/main merged in (up to pull request 776). All it starts from (739, 747, 765) is on main. My commits are NOT pushed; no pull request is open. No other branch is merged in.

## Done
- intake/interpretation: `statesOfData` by a title (`{ titled }`); `declineReading` refuses a blank or too long reason and one that begins with a web address.
- intake/gathering: `heldLater`, `registerHeldLater`; `requestCapture` with `words`, ending as `listed`; a reason in captureAddress, askForCapture, FileStated, Pulled, admitRegisterPart, handed on by `registerReasonKept`; `forgetRequestsUnder` gone.
- slice/sweeps: `later_held` in LinkSkipped, `held` in LinkPassed (null for every other reason, once the call may not see the document, and once it was removed). A link that would be fetched asks `heldLater` first, for the member behind the sweep, going only by documents the whole team may see. A listing page never asks; nothing of the budget is spent; the next run asks anew. Step 2 of `run_link` adds `words` and `later`.
- app/plane: both slots filled; the member behind an act is admitted away by the root; one who has left holds nothing back.
- edge/words: `sweeps.later_held`; `gathering.listed`; `gathering.held-later`, the list's sentence by standing, with `{words}`; `words_malformed` of gathering's acts; the act request_capture.
- Page: docs/engineering/slices/port/owed/rs-listed.md; `canon merged --dry-run` raises one notice, to ui/intake. Key lists are up to date.

## Checked
`pnpm typecheck` of the whole passed. `pnpm check` of the five packages passed (169 tasks). Biome clean. Later than that: the page alone.
Contract sizes: interpretation 92,942 bytes; gathering 87,501; sweeps 40,149.

## Contract changes of part 2, beyond the task's words
- gathering `HeldLaterReader` and `heldLater` answer by a Promise. A member who is away is admitted by `admitCaller`, which is asynchronous, so a reader that answers at once could not be written. Nobody used them yet. `requestCapture` therefore looks again, after the answer, for a request the run made meanwhile.
- sweeps `SWEEPS_PACKAGE`, comment: which words of documents its tables keep.

## Must act
ui/intake (claude/rs-shown): show `held` on the list of what a run passed over. All else: none (the page has each line).

## Notices to close with the pull request's number
nb0yq7cnb, ndvqh3gxg, nw7jrrhye, nrwahawp8 (gathering); n16etbncm (interpretation). nwedsjxc7 and n0h3cmvrc, which left.md lists too, are not among the open ones any more. Left to its own job: nwe6d16ph (j69h1r, on gathering).
Neither faults-now.md nor any notice was changed: its two rows (`forgetRequestsUnder`, `declineReading`) are mended by this pull request, and need its number.

## For the coordinator to decide
- kernel/credentials: the comments of `AwayCredentials` and `awayCredentials` say the credential is given to three packages "and no other", and that what is found is told to that member alone. The root now also uses it for a sweep's member, as the task asks, and what is found is told to the sweep's readers. The code is right and the comments fall short by this merge. The package isn't among this unit's, so I didn't edit it, and raised no flaw notice, since an open one on an item that app/plane uses would stand in the way of this very merge (item 440). Options: let this unit change the two comments before it lands (recommended: small, but it touches a kernel contract), or raise the flaw after the merge.

## Technical decisions, with the tradeoff
- The budget is asked before `heldLater`: a link the budget leaves reads `budget_spent`, though a better document may be held; a later run asks.
- A link's words are kept only until it is fetched or passed over, and go if its listing page is expunged. Of a link carried twice, the first one's words count, so an icon with no words hides the words beside it and the link is fetched.
- What the better document says of its standing is kept as it was when the run came to the link, not read again: the list stays true of that run, and may be older than the document's present reading. It goes when the document is expunged.
- A refused admission of the member holds nothing back: the link is fetched, as the rule has it where nothing can be told.
- Part 1: a title that also holds another number, a month, "quarter", "half", a share or "not" names nothing; two standing words that differ are undetermined; titles over 88 words and names over 12 aren't looked at; a run that already asked is answered its request and never `listed`; `listed` is said only where the order would have been allowed; a request whose address is cut back loses its reason. Known limit, told in the contract: "votes cast by mail" also names "votes cast".

## Questions for Bob: none.
