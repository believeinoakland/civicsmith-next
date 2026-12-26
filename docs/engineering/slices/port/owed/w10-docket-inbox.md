# `w10-docket-inbox`: the code of `slice/docket-inbox`

Every item of the contract is bound to its code. The cases run whole once `slice/docket` has `registerFilingExpunged`, which the start calls.

## Met

From [`w10-docket-contracts.md`](w10-docket-contracts.md) and [`w10-docket-pieces.md`](w10-docket-pieces.md), "Owes":

- `slice/docket-inbox`: `fileSubmission` has its three commits; a stop between any two is mended by the same call. A claim set aside and an item filed each look for the other in their own commit.
- `slice/docket-inbox`: "what becomes of what somebody sent" stands as data once, in `src/sent.ts`, and one test walks it.
- `slice/docket-inbox`: who sees an item is answered for a member who is away as in a session of theirs.
- `slice/docket-inbox`: the reason of `expungeFromDocketInbox` is refused where it begins with a web address (`pv4be6`).
- Notices: `na5typa2r` (`yq4kcs`: `home_details` is told before sending), `nz2gdxf2h` (`qvby4n`: `tell_us_to_take_back`); `nafjzt039`, `nzyemasvp` and `n9w9wk5np` ask nothing of this package.

## Owed by others

For `slice/docket`:

- `FilingExpunged` hands on no answer of the litigation hold's check, and `expunge` of `kernel/store` takes no row without one. So the words of a suggestion that go with a filing are deleted, and this package's own row says on what ground, by whom and when, with no tombstone of the store's (`2tmbhk`, `d5kpaf`). A flaw notice stands on `FilingExpunged` (raised by `w10-docket-inbox`), and it is mended before the three pieces land: `gone` also has `hold: HoldAnswer`, asked of the whole store or of the document, which is the bundle of a suggestion's rows. The deletion in `filingExpunged` of `src/expunging.ts` is then an `expunge`, and `suggestion_words` a table that is only added to.

For `claude/w10-docket-family`:

- `app/plane`: `startDocketInbox` is called after `startDocket`, with the holds bound for `DOCKET_INBOX_PACKAGE`: work with `[RESPONSE_WORK]`, items with `DOCKET_ITEMS`, and `record`, the record's hold bound for the package too. It registers `docket-expunged` with the scheduler, `docket_inbox` with the catalog, and `registerFilingExpunged` with the docket, so nothing else may register the last. `docketInboxExpungedUnderHold` waits for `slice/litigation-holds`.
- `edge/words`, acts: `file_submission`, "File what was sent"; `claims_set_aside`, a read; `open_suggested_responses`, a read; `expunge_from_docket_inbox`, "Remove these words for good", among those never undone.
- `edge/words`, refusals: `file_there`, "The file is here. Read it, then file it or say why it isn't a response."; `text_malformed` of an expunging says that a reason may not begin with a web address. `copy_not_fitting` of `suggest_response`, "The team's own redacted copy can't be filed as what somebody sent or said." `registration_refused` is met by nobody.
- `edge/words`, codes in answers: `file_stayed`, "Its file stayed behind when the team's copy was put back"; what a sender is told, `withdrawal_is_told`, `stays_listed` and `tell_us_to_take_back`.
- `edge/words`, the fact `field`: its codes here are `name`, `contact`, `reason`, `why`, `summary`, `case`, `edition`, `document`, and of an expunging's ground `order`, `demand` and `demand_kind`.
- The kind of item `docket_submission_waits` keeps its name and its two codes, which come with no values. Its catalog id is `docket-inbox-1`.

For `tools/template`:

- Its consumer asks for the present instant as its wake while a hold keeps it from going on. The scheduler releases a held consumer when its wake changes, and the present instant always does; so by the scheduler's contract the alarm fires again and again until the hold ends (`gcrkad`, `18xbfb`). Read, not measured. What stands after the kept document in the feed waits as well. Whoever copied that form has both. Here such a document is set apart and tried once a day. The canon has no entry for `tools/template`, so it takes no notice: the coordinator gives the mend to a unit.

## Must act

- `slice/docket-inbox` * -> none: nothing on `main` uses what changed. What did, and why:
  - `DocketInboxStart` has `record: RecordHold`, by which it is known who could see a document since removed. Without it a suggestion that a hold keeps after its document went could be removed by nobody (`25dvvb`, `etn4a5`).
  - `suggestResponse` also refuses with `CopyNotFitting`, so that nothing is held that no member could file (`yq4kcs`).
  - The comments of the head, `startDocketInbox` and `expungeFromDocketInbox` say who sees a suggestion whose document is gone, and that an expunging of several things, once begun, is ended by the consumer.
