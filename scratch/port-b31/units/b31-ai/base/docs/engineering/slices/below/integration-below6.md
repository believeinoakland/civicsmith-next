# The kernel, the readers, intake's contracts, the substrate and the published case after 22 December: integration

22 December 2026. `claude/below6` starts from `main` with pull request 160 and merges, in order, `claude/s-b6-kernel`, `claude/s-b6-found`, `claude/s-b6-intake`. No merge had a conflict, and neither the root references nor the lockfile changed. The last stage, below, merges `claude/s-b6-sub` and `main`. Reports: `b6-kernel-port.md`, `b6-found-port.md`, `b6-intake-port.md`, `b6-sub-port.md`, each with its verification beside it.

## Checked, first stage

The whole tree type-checks (67 of 67), Biome is clean on the packages changed, and no citation in them has an old title. No package was changed by two of the branches, and what was changed here has no code, so no test was owed and none stands to be run: each unit's own run holds, and `ci` runs the rest. One run was made, of `substrate/norms`, for a change since taken back ("In no unit yet", 1).

## Made here in the first stage, as the reports ask

- **`intake/acquisition`, contract only:** a page whose pictures could not be listed is said so (`UnreadItem`, `page_in_part.picturesUndetermined`). It counts among the pictures of `picturesUnread` and `onlyPictures`.
- **`intake/capture`, contract only:** an information id once written with a sequence and a slug still reads. `../contracts/capture.md` tells the implementation how to declare it, and that a document made from another held one names it in `capturedFrom`.
- **`../BELOW.md`, `../contracts/integration-contracts-intake.md`, `../contracts/acquisition.md`:** the rows that are done say so.

## Last stage: `claude/s-b6-sub` and `main`

Neither merge had a conflict in the text. Five packages did not fit together, and were made to:

- **`tool/case-checker`:** where a source is withheld, a timestamp's token is held to the day stated, by UTC; the published specification states what such a document has (`bas156`, `ndm7nh`).
- **`slice/network`:** a team-wide record that belongs to several projects counts in the week of each (`focusOf`). A gathered line keeps the list of its projects in place of one: table step 2, tested on rows of the shape before.
- **`slice/bias`:** a set's focus is answered as a list. **`slice/publication`:** the four new fields that hold a day are not words an order reaches. **`slice/case-document`:** an import that `main` had moved away.
- **`slice/ai-accounts`,** words only: a project's "no AI" covers what is limited to it beside others.

**Checked:** the tree type-checks (67 of 67) and Biome is clean on what changed. Run, since both sides or this stage changed them, all passing: `case-document` 145, `case-checker` 113, `network` 61, `bias` 96, `publication` 72. `kernel/provenance` and `kernel/store`, which `main` changed too, and the rest are `ci`'s. Added: one case in the checker, two in network. `bias`' two assertions of a focus now expect a list.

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
10. **A put-off meeting owes nothing on its old date until a new day is held,** whatever its status says; the member who sets `rescheduled` cites the notice of the new day (`0sqc31`). *Tradeoff:* one more thing to cite, else it reads undetermined.
11. **Everything the document of a withheld source states of when is a day** (`bas156`). *Tradeoff:* a reader can't order two events of one day.
12. **A record of several projects counts in the sealed week of each** (`t3ek38`). *Tradeoff:* the work of one project's member raises the count of another that the record is limited to.

For Bob to know, not to answer: 4, 5, 7, 8 and 10 change what members see. No question here is only his, so there is no page of questions for him.

**For the coordinator:** may a case carry a timestamp's token on a withheld source's document? `bas156` says "never the time", which the token file tells; `pzvs1j` says that co-attestations travel. Built: allowed, the document stating the day alone, and whoever prepares the case leaves out a token that could tell when the material came in. *Recommended:* keep it so, and say it in `bas156`. **Decided otherwise by harvest map §6 item 343:** a second timestamp is asked after the day has ended, and is the only one such a case carries (`../contracts/unnamed-source-time.md`).

## In no unit yet

1. **`substrate/norms`: the opaque id of decision 1.** Tried here and taken back: it is one line, and 15 of the package's 172 tests then failed. The one read in full expected the order of making, and the package's lists and its search go by id. It needs an order of its own for the lists and the search, whose pages now go by "after this id", and then a look at the packages that show norms (`law`, `judgments`, `policies`, `standards`, `obligations`). To do before anything is installed.
2. *Done, `b7-homes-port.md`.* **`kernel/provenance`: telling another home's readers of a removal** (`3d7khy`). A row for each digest, naming no document, with the ground and the date. Until then `intake/capture` can't answer `documentsGone` as its contract says.
3. *Done, `b7-homes-port.md`.* **`kernel/provenance` and `slice/looks`: an address cut back** (`pv4be6`), in the caller's transaction, taking the hold's answer. With `intake/fetch`'s `cutAddress` (`claude/s-fetch`), `cutPaidAddress` rests on all three.
4. **Reading a picture beside a page's text** (`x48v7a`, `jnzxdh`). Nothing can: the OCR tier takes only a page with no text. *Recommended:* a request that reads one picture by its rectangle, its text a unit of its own. It changes `found/reading`, and `intake/acquisition`'s contract. Until then every document with a picture stays "in part".
5. **Seven guides are owed** (`vh1bas`): State Controller referral, litigation support, party participation, assessment challenge, taxpayer action, consent decree motion, constitutional claim.

## For units under way

- **`claude/s-structure`** changes the same files of `found/formats`. Its stored cursor is form 3 here; whoever merges second makes it 4. It also takes the notices `n6b10r2em` and `njb25z609` (`8gthb9`).
- **`slice/guides`,** which shows them: a kind with no guide is answered by its `guide` in the view, so that "missing" and "none needed" read apart.
- **`slice/case-preparation`:** cuts attestations, custody and an undetermined author's `asOf` to the day by UTC where the source is withheld, fills `receipts`, and weighs which tokens to leave out.
- **`slice/assistant`, with acquisition's transcriber:** ask `materialForAi` with every project of the document, read in the scheduler's call. A file read with no receipt means that its origin is kept from the run.
- **`slice/find`, `slice/content`, any projector:** apply `restrictedTo` with `Sight.keptAway`.
- **The composition root:** `materialForAi`, `registerWaitingFiles`, `forgetWaiting`.
- **`fleet/archive-worker`:** its client joins `CaptureStart` once its contract merges.

## Notices this pull request meets

Those each report lists as ready to close, and no others open on these packages but:

- `kernel/credentials`: `nwdqaaj8p`, which came after the reports (`1yvbjm`, item 333: a member's AI sign-in stays with the provider's own program or the keyholder, never with the main program). The package seals such a secret today, so it needs work, with `claude/s-keyholder` and `claude/s-ai-accounts`.
- `found/formats` `n6b10r2em` and `found/formats-pdf` `njb25z609`, for `claude/s-structure`.
