# The kernel, the readers and intake's contracts after 22 December: integration, first stage

22 December 2026. `claude/below6` starts from `main` with pull request 160 and merges, in order, `claude/s-b6-kernel`, `claude/s-b6-found`, `claude/s-b6-intake`. No merge had a conflict, and neither the root references nor the lockfile changed. `main` has moved since; it is merged at the last stage, which opens the pull request. Reports: `b6-kernel-port.md`, `b6-found-port.md`, `b6-intake-port.md`, each with its verification beside it.

## Checked

The whole tree type-checks (67 of 67), Biome is clean on the packages changed, and no citation in them has an old title. No package was changed by two of the branches, and what was changed here has no code, so no test was owed and none stands to be run: each unit's own run holds, and `ci` runs the rest. One run was made, of `substrate/norms`, for a change since taken back ("In no unit yet", 1).

## Made here, as the reports ask

- **`intake/acquisition`, contract only:** a page whose pictures could not be listed is said so (`UnreadItem`, `page_in_part.picturesUndetermined`). It counts among the pictures of `picturesUnread` and `onlyPictures`.
- **`intake/capture`, contract only:** an information id once written with a sequence and a slug still reads. `../contracts/capture.md` tells the implementation how to declare it, and that a document made from another held one names it in `capturedFrom`.
- **`../BELOW.md`, `../contracts/integration-contracts-intake.md`, `../contracts/acquisition.md`:** the rows that are done say so.

## Decisions, as text for a harvest map §6 item

Those of each unit stand in its report. These are the ones a later reader is likeliest to meet, or that settle a unit's question.

1. **A norm's id becomes opaque, its earlier form still read** (`dcw5xt`; `a7ncz0` lets "some others" be opaque). A policy may be hidden, and a gap in a sequence tells that one was made. *Tradeoff:* lists ordered by id lose the order of making, so each needs another key; ids can't be read aloud.
2. **A policy captured from confidential material is limited to every project its documents are, those its maker can't see included; the maker is not told** (`zvg7vw`, `c93069`). *Tradeoff:* members of a project its maker can't see may see the policy and release it.
3. **What is limited to several projects is kept from AI if one of them says "no AI"** (`c93069`). *Tradeoff:* one project's choice binds the others for that document.
4. **A wrong one-time password at the founder's claim counts, by caller and on the claim itself** (`f1tz9m`). *Tradeoff:* until the claim is made, a stranger who keeps guessing can hold the founder off.
5. **Every picture beside text makes a reading partial, a logo too, and an encrypted PDF is always read in part** (`x48v7a`). *Tradeoff:* most office files with a letterhead read "in part"; the other way claims what nobody looked at.
6. **A web page's own pictures are documents of their own and do not make it partial; one whose bytes stand in the page does** (`x48v7a` with `1vxe1w`).
7. **A mark that a result was paid for cuts every arrival of that address that was the member's own or came signed in; another member's public capture keeps it, and the member is told** (`pv4be6`). *Tradeoff:* the words searched for can stand there.
8. **One request to read again takes 200 documents at most, and begins all it was shown or none** (`3j1kf7`). *Tradeoff:* one change shows the whole cost again.
9. **A capture's parts are checked against its whole digest once, when it is stored** (`kjq2q6`, still to be folded). *Tradeoff:* one more read of a large file, against naming as held what was altered on its way.

For Bob to know, not to answer: 4, 5, 7 and 8 change what members see. No question here is only his, so there is no page of questions for him.

## In no unit yet

1. **`substrate/norms`: the opaque id of decision 1.** Tried here and taken back: it is one line, and 15 of the package's 172 tests then failed. The one read in full expected the order of making, and the package's lists and its search go by id. It needs an order of its own for the lists and the search, whose pages now go by "after this id", and then a look at the packages that show norms (`law`, `judgments`, `policies`, `standards`, `obligations`). To do before anything is installed.
2. **`kernel/provenance`: telling another home's readers of a removal** (`3d7khy`). A row for each digest, naming no document, with the ground and the date. Until then `intake/capture` can't answer `documentsGone` as its contract says.
3. **`kernel/provenance` and `slice/looks`: an address cut back** (`pv4be6`), in the caller's transaction, taking the hold's answer. With `intake/fetch`'s `cutAddress` (`claude/s-fetch`), `cutPaidAddress` rests on all three.
4. **Reading a picture beside a page's text** (`x48v7a`, `jnzxdh`). Nothing can: the OCR tier takes only a page with no text. *Recommended:* a request that reads one picture by its rectangle, its text a unit of its own. It changes `found/reading`, and `intake/acquisition`'s contract. Until then every document with a picture stays "in part".
5. **Seven guides are owed** (`vh1bas`): State Controller referral, litigation support, party participation, assessment challenge, taxpayer action, consent decree motion, constitutional claim.

## For units under way

- **The next stage (`claude/s-b6-sub`), `substrate/time`:** every read and act answers a date to whoever sees the document, and what it was drawn for only to who sees that (`f49wsh`; `../contracts/acquisition.md`). `recordDatedFacts` must also accept a request to interpret a part, which has no edge to the document. `substrate/organisations`, `contracts`: a fact read from one passage earns C (`3h8fv8`).
- **`claude/s-structure`** changes the same files of `found/formats`. Its stored cursor is form 3 here; whoever merges second makes it 4. It also takes the notices `n6b10r2em` and `njb25z609` (`8gthb9`).
- **`claude/s-ai-accounts`:** `keepFromAi` and `ProjectKeptAway` should say that "no AI" covers what is limited to the project beside others.
- **`claude/s-guides`:** a kind with no guide is answered by its `guide` in the view, so that "missing" and "none needed" read apart.
- **`slice/network`:** the record's `focusOf` answers a list; a record belongs to a project's week where the list holds it.
- **`slice/assistant`, with acquisition's transcriber:** ask `materialForAi` with every project of the document, read in the scheduler's call. A file read with no receipt means that its origin is kept from the run.
- **`slice/find`, `slice/content`, any projector:** apply `restrictedTo` with `Sight.keptAway`. **`slice/case-document`:** an unnamed source's receipt by its day.
- **The composition root:** `materialForAi`, `registerWaitingFiles`, `forgetWaiting`.
- **`fleet/archive-worker`:** its client joins `CaptureStart` once its contract merges.

## Notices this pull request meets

Those each report lists as ready to close, and no others open on these packages but:

- `kernel/credentials`: `nwdqaaj8p`, which came after the reports (`1yvbjm`, item 333: a member's AI sign-in stays with the provider's own program or the keyholder, never with the main program). The package seals such a secret today, so it needs work, with `claude/s-keyholder` and `claude/s-ai-accounts`.
- `found/formats` `n6b10r2em` and `found/formats-pdf` `njb25z609`, for `claude/s-structure`.
