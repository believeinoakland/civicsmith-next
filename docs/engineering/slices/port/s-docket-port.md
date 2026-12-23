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

None raised. `qnjk2s07v` (Bob's, open, on `vkn739`): whether an address in a published document is covered. A response is listed whole as its sender wrote it, by rule; `carry` in `src/placing.ts` is the one place that puts a copy out. Recommendation there: C.

## Left for others

- **`slice/import`:** its item `entry_copy_deletion`; read the kind `copy_deletion` and `copyDeleted`.
- **`slice/case-preparation`:** `registerLateDisclosures`; until then every answer says `other_disclosures` is untold. **`slice/action`:** `fileFor`, `docketMovedAfter`, `docketExpungedUnderHold`. **`slice/understanding`:** `docketMovedAfter`.
- **The composition root:** the four fields above; `restingReader` and the name in `CaptureStart.resting`; `publishedLane` as `published`; `DOCKET_ITEMS`, `RESPONSE_WORK`, `DOCKET_READINGS`.
- **`edge/words`:** `entry.copy_deletion`, the codes of the items, what a sender is told. **The screens:** the dialogs of `placeEntry`, `withdrawEditions`, `enterCourtOrder` and `deleteForCause`, and point 8.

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

**Questions for Bob:** none.
