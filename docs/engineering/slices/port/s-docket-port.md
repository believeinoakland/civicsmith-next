# `slice/docket`: report on the code

23 December 2026, branch `claude/s-docket`. Written to the contract as merged, over the real packages below it. How it is built is in the package's `CLAUDE.md`; the choices of the contract are in `../contracts/docket.md`.

**Done.** Every item of the contract is bound: 27 ops, the handle's reads, the slot, six kinds of item, the kind of work, three consumers, the lane, the act that expunges. No table is made from others, so no `OwnerRebuild` is offered; `restingReader` is, for `registerRestingReader`. No telephone number, house number or street is taken in any text written here (items 399, 400); a copy is placed as its sender wrote it.

## Contract changes

**`slice/docket`.** `slice/action`, `case-preparation` and `understanding` import `Docket`, `FilingId` and `PressureKind`, which are as they were.

| Item | Change | Why |
|---|---|---|
| `DocketStart` | `hidden`, `record`, `team`, `jurisdiction` new | a run over a hidden project; sight of a document that is gone; the team an entry names; the lane's zone |
| `restateFiling`, `PrepareRefused` | `filed_already`; `team_differs` | both can happen |
| reasons, `Pressure.note` | may be `null` | an expunging removes them |
| `DeletedWhat`, `DeletionTold.whole` | one edition, or the copy of one entry; `host` new | an entry deletes one edition (`mtb4xp`) |
| `FilingStated` | outcome and disclosure gain `origin` | their document's copy states one |
| `TextMalformed`, `SUBMISSION_BOUNDS`, `source_protected`, `publishedLane` | comments; 60 an hour are for one case | `vkn739`; a flood on one case closes no other; a response is its sender's own; how items are named |
| `restingReader` | new | limiting a document a filing rests on |

**`slice/publication`:** `EntryBody` kind `copy_deletion`; `PublishedEntry.copyDeleted`; a `FilePlace` whose copy an order had deleted; `foreseeEntry`, `placesCarrying`, `destroyedAt`. `mtb4xp` calls for deleting an entry's copy, and nothing did it. Used by `slice/public-read` (done here), `slice/import` (below) and the packages that import other items of it, which type-check.

## Tests

**At first, 67 here:** 63 cases in workerd over the real packages, 3 on what is declared, 1 on the shapes a model is told; 2 more in `slice/publication`.

*Old tests:* 94 in 11 files, triaged by title, none copied, since they call the old door. *Dropped (45):* `declared-ops`, `fixtures`, `formats`, `words`, `t47` (20); of `reads`, the public answers, feed, refusal tables and addresses (12); of `t45`, migrations, stamps, paging of marks and the unreadable table (8); of `lane`, `court` and `file`, what other packages now do (5). *Changed,* as the contract rules: a member files without joining the project; a counsel matter still files, and lists nothing more. *The other 49* are proved anew.

*Not tested:* `words_not_kept` of a citation; a placing that fails 50 times; thousands of cases of one owner.

## Notices taken

All 15, to close with the pull request: `n6x208d22` `na2f5f59s` `nfbwdh694` `nrm3qr26y` `nj6fc433m` `ng3wv6e82` `ngwfvgjfy` `ntk3v8qtd` `nzsad34ph` `n5vsrc3db` `nfprsvqtz` `n49yzvywp` `ntaeckcjg` `n8nykykd8` `n2w2hq9y2`. `slice/publication` and `slice/public-read` have none.

## Decided here, each with its tradeoff

1. **An entry's day may be yesterday's, never older.** *Against:* one signed two days ago is signed again.
2. **A copy up to 8 MiB goes in the call; a larger one goes on alone,** and nothing of its entry is public before all of it. An order's is refused as `copy_would_wait`, so it is entered without. *Against:* readers of that order see no copy.
3. **What never waits stops the other placings on its docket,** and their signers sign again. *Against:* a large copy starts anew.
4. **What fails by itself is tried 50 times over two days;** anything else stops at once and asks for a signature.
5. **A conflict is owed only if it changed since its edition was published, and isn't among those it disclosed,** matched by its words. *Against:* one disclosed in other words is owed.
6. **Conflicts whose other side the owner can't see are one for each finding,** and say nothing more.
7. **A newer copy still unscanned or unread is compared again for two days, then told as undetermined.** *Against:* late news of a copy that never clears.
8. **Why an expunging was made is kept, and is nothing to expunge.** *Against:* a member who repeats the words there can't remove them; the screen must say so.
9. **An item whose filing was taken back is filed again from its document.**
10. **What is owed and each citation is worked out at every reading.** *Against:* slow for an owner of many cases.
11. **Dropping a claim made by a sender is allowed though its document was made;** the document stays in the record.

## Questions

`qnjk2s07v` (on `vkn739`) was answered while this was being written: item 417, option C. It speaks of the documents a case carries. What it leaves open for a response is raised as **`qn2ajv2jk`**, on `yq4kcs`: "On landing" below.

## Left for others

- **`slice/import`:** met on landing, below.
- **`slice/case-preparation`:** `registerLateDisclosures`; until then every answer says `other_disclosures` is untold. **`slice/action`:** `fileFor`, `docketMovedAfter`, `docketExpungedUnderHold`. **`slice/understanding`:** `docketMovedAfter`.
- **The composition root:** the four fields above; `restingReader` and the name in `CaptureStart.resting`; `publishedLane` as `published`; `DOCKET_ITEMS`, `RESPONSE_WORK`, `DOCKET_READINGS`.
- **`edge/words`:** met on landing, below. **The screens:** the dialogs of `placeEntry`, `withdrawEditions`, `enterCourtOrder` and `deleteForCause`, and point 8.

## Fixes

23 December 2026, after the blind verifier's report (`s-docket-verify.md`). All 14 findings are real: **14 fixed, none rejected.**

| Finding | | Why, and what was done |
|---|---|---|
| V1 | fixed | `stop` asks first whether the public docket took the entry, and leaves such a placing to be marked. Every stop goes through it |
| V2 | fixed | The same signed text is looked for again where a call is refused, and just before it is kept. A call forgets a placing only where nobody has done it |
| V3 | fixed | The item goes only to who sees the filing, as `placings` does (`seesPlacing`). *Against:* a signer who may no longer see the document isn't told; they could sign nothing |
| V4 | fixed | `PLACED.ends` keeps which grant an entry ended. The sealed entry's number, kind and day are public already |
| V5 | fixed | Conflicts are marked for the newest edition unless it is withdrawn or deleted, both for good. `docket-cited` had the same defect and is fixed too |
| V6 | fixed | Each is known by an id drawn at random (kind `DSTL`), in its place on a page too |
| V7 | fixed | `same` is a digest |
| V8 | fixed | A position the call may not see, or of another case, is refused as one that names nothing. `openSuggestedResponses` had it too: fixed |
| V9 | fixed | The words are in a table of their own, `claim_reason`, and `{ at: "claim", item }` expunges them. The claim stays set aside |
| V10 | fixed | Expunging a filing takes the words of the suggestion it came from; how it was taken up is kept |
| V11 | fixed | `stop` leaves the parts in `parts_left`, and `docket-placing` drops them, asking again until the bucket answers |
| V12 | fixed | A digest of what was asked is kept and compared: another ask of the same text is `entry_differs`. Which files a deletion calls unlawful is left out of it, since it changes nothing of the text and only members are told |
| V13 | fixed | A case limits the document and asks who may not see it, going on and stopped |
| V14 | fixed | Each code named has a case, and so have a placing stopped with parts put, and two calls at once |

**Contract changes,** all in `slice/docket`. No package's contract uses the items; `slice/action`, `case-preparation` and `understanding` import only `Docket`, `FilingId` and `PressureKind`.

| Item | Change | Why |
|---|---|---|
| `ExpungedPlace` | `{ at: "claim", item }` new; its comment names the suggestion | V9, V10 |
| `docketExpungedUnderHold` | `what` may be `{ claim }` | a hold is recorded on that expunging too |
| `standingOf` | comment: standing ended by a withheld entry is ended | V4 |

**Tests.** 78 here, 11 of them new cases.

**Seen beside, not changed.** *A grant of standing whose own entry is sealed* is left out, as the contract says, so a later response of that holder's is refused as `no_standing` and can be filed only as somebody else's. `ta9082` gives the holder the subject's rights whatever is sealed. *Recommend:* leave it; the entry naming them would be refused as `words_under_order`. A technical reading, for the coordinator. *A large file made whole just before its entry is refused* stays in the published bucket, where no entry names it and nobody is served it: `slice/publication` offers nothing that removes a file never published, and would have to.

**Questions for Bob:** none from the fixes; one since, `qn2ajv2jk`, below.

## On landing

23 December 2026. `main` was merged in without conflict, and the whole tree type-checks. `main` then moved: `edge/words` landed, which holds the words of every package with code. The docket's came with this pull request, and and after it `slice/import`. The tests of `edge/words` and `slice/import` were run, since no other package's result was unknown; `ci` runs the rest.

**`slice/import`.** Met here, its code having landed with a list of the kinds of entry that lacked `copy_deletion`, so that such an entry would have raised an item with a code nothing declares. It is told of now, moves no edition and is never taken back, with a case; and the list no longer compiles if `slice/publication` adds a kind that import doesn't tell of. Its stand-in publisher states `copyDeleted`, which a public page now has to.

**Words (`edge/words`).** Its 16 acts, 6 kinds of item, 41 refusals with 4 more it means otherwise, and the codes in its answers, and the entry kind `copy_deletion`. Who sends a response is told that an address or phone number in it is published with it, and an owner is told, before an entry is published, to look for a home address in the document it carries; both follow Bob's answer to `qn2ajv2jk`. Corrected there: a `statement` entry was called the team's, and is the subject's; a grant of standing was said to let somebody add to the docket, which anyone may ask to, and is the right to have responses listed (`t3mrhk`).

**Home addresses (item 417), ruled the same day.** In a published case an address printed in a document is covered, unless a member leaves it visible and gives a reason. The docket's copies are of two sorts.

- *A response, or a statement of the subject's.* Three rules of Bob's meet: a home address is never published (`vkn739`), only the submitter redacts its own material (`yq4kcs`), and an entry is public whole or not at all (`yz1ber`). He was asked of documents alone. Raised as **`qn2ajv2jk`**; recommended: the sender's own address as they sent it, once they were told, and anyone else's listed as received. Until he answers, the copy goes as sent; a member who marks the filing as naming a private person has it listed without its text. Nothing can be published yet.
- *A document the team adds itself:* an order, a disclosure, an outcome. Read here as under item 417, since `vkn739` allows no other exception. A member can file a redacted copy made in `intake/capture`, and an order may go without its copy. What is missing is that the docket asks whether a member looked, and keeps the reason where an address is left. *Not built:* item 417 leaves to the contract of the case what readers are told of it, and the docket should say it in the same form. *Against:* until then only the words before the act remind an owner.

The citations of `vkn739` carry its new title.

**What others can now rely on.**

- **`slice/understanding`:** `docketMovedAfter(docket, after, limit)` tells, in order, that a filing contests an edition or no longer does (`stands`), with the case, the edition, the project and the filing. It applies no sight. Its positions leave gaps, so they count nothing. A withdrawal is in the feed of `slice/publication`, not here.
- **`slice/case-preparation`:** `registerLateDisclosures` takes one reader. `docketOwes` asks it at each reading, in the owner's own call, for the newest standing edition; `null` is told as untold, never as nothing owed. Conflicts are left out of it: the docket asks `slice/contradiction` itself. An entry that answers one is known by the `key` given, so a key must stay the same for the same thing.
- **`slice/action`:** `fileFor` files a reply or an outcome in the transaction that records it, under the caller's own capability, and refuses the same document filed twice (`filed_already`). `docketMovedAfter` tells what was marked as pressure, and of what kind, `null` once unmarked. `docketExpungedUnderHold` tells what was expunged or deleted while a hold stood or could not be asked: a filing, a suggestion, a claim, or what was deleted in public.
- **All three:** `Docket`, `FilingId` and `PressureKind` are as they were. Nothing filed is evidence, and nothing here is public until an owner has signed it.

**Notices.** The 15 were read and are met: they close with this pull request. Three newer ones of item 417 stay open, since no contract covers an address yet: `n1pzg5rsf` and `nxb1amczf` (`slice/publication`), `nqjtpj0nn` (`slice/public-read`).

**Settled here, of what the fixes left:** a grant of standing whose own entry is sealed stays left out, as recommended above. A technical reading.

## Text for harvest map §6

> **A case's docket, as built** (23 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../../engineering/slices/port/s-docket-port.md`, which holds every other point with its tradeoff). (a) *A copy over 8 MiB goes on alone, and nothing of its entry is public before all of it.* An order's goes at once or not at all: the entry is then made without it. *Tradeoff:* readers of that order see no copy. (b) *A withdrawal, an order and a deletion stop whatever else is being placed on that docket.* *Tradeoff:* its signer signs again. (c) *A conflict is owed only if it changed since the edition was published and isn't among those disclosed, matched by its words.* *Tradeoff:* one disclosed in other words is owed. (d) *A copy that an entry carries can be deleted for cause; the entry stays and says so* (`mtb4xp`). (e) *Why an expunging was made is kept.* *Tradeoff:* a member who repeats the words there can't remove them. (f) *Read by the session:* a holder whose own grant of standing is sealed is not offered as one. *Tradeoff:* their later response is filed as somebody else's. (g) *Read by the session: item 417 reaches a document the team itself adds to a docket;* the docket doesn't ask about it yet. For a response it is open with Bob (`qn2ajv2jk`).
