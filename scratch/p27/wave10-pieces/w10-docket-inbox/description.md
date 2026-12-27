# slice/docket-inbox: what is sent to a published case's docket, and what waits to be filed, written anew

For the description of `claude/w10-docket-family`'s pull request. Branch `claude/w10-docket-inbox`, with `origin/claude/w10-docket` at `ffaa4802a` merged in.

## What it does

- **Who has standing**: `subjectsOf` and `standingOf` read it from the public docket at each call. It is kept nowhere.
- **From outside**: `docketDoor` tells a sender what posting means before they send, and `sendToDocket` keeps what they send in the inbox, within the bounds. These two alone admit a caller with no credential.
- **What becomes of it**: `fileSubmission` files it through `slice/docket` in three commits (the document, the filing, the item marked). A stop between any two is mended by the same call. `setClaimAside` is an owner's; `claimsSetAside` lists them. "What becomes of what somebody sent" stands as data once, and one test walks it.
- **Responses suggested**: a member asks for them, the assistant suggests, a member takes one up or sets it aside. Nothing suggested is filed without a member.
- **What members are told**: one To-do for each thing that waits, read from the inbox itself.
- **Removing for good**: `expungeFromDocketInbox`; the consumer `docket-expunged` for what was suggested of an expunged document, and for what a member's act began and was stopped in; and the suggestion that goes with an expunged filing, in the docket's own commit. Each leaves a tombstone. `docketInboxExpungedUnderHold` tells the package that will keep the holds.

`contract.ts` is 40,165 bytes.

## How it was checked

- `pnpm check packages/slice/docket-inbox` passed once over the docket's real code: 106 tasks, 103 of them passed before; this package's own suite ran.
- One blind check of the package, with 13 findings and 2 on the unit's account. All are mended. The last, V1 (a suggestion went with its filing by a plain deletion, with no tombstone), waited for `slice/docket` and was mended after it; a case asserts the tombstone. No blind check followed that mend; the coordinator reads it (`filingExpunged` in `src/expunging.ts`, `DECIDED_WORDS` in `src/tables.ts`, `decide` in `src/suggestions.ts`).
- Not checked here: `packages/edge/words`, which waits for all three pieces and is the family's.

## Contract changes, and who must act

`slice/docket-inbox` * -> none: nothing on `main` uses what changed, and the family brings `app/plane` and `edge/words` into step in the same pull request.

- `DocketInboxStart` has `record: RecordHold`, by which it is known who could see a document since removed.
- `suggestResponse` also refuses with `CopyNotFitting`, so nothing is held that no member could file.
- Comments: who sees a suggestion whose document is gone; an expunging of several things, once begun, is ended by the consumer.

`canon merged --dry-run` still says "who must act is not stated" of this contract. The one cause is the line on `slice/docket-signing` in `w10-docket-pieces.md`, a package with no entry in the canon yet: fold the entry before the merge.

What `app/plane` starts and what `edge/words` needs, with sentences, is in `docs/engineering/slices/port/owed/w10-docket-inbox.md`, "Owed by others".

## Notices (each read)

Met:

- `n8yhy393x` (FilingExpunged, a flaw on `slice/docket`): met by the two pieces together. `slice/docket` hands on `hold`, and this package expunges the suggestion's words by it, leaving a tombstone. **The family closes it.**
- `na5typa2r` (yq4kcs): a sender is told before sending that a response with a person's home address or telephone number is listed without its text (`home_details`).
- `nz2gdxf2h` (qvby4n): a sender is told how to take it back, by writing to the team in any way, and that it may be listed before a member has read that (`tell_us_to_take_back`).
- `n74nm8zmk` (qvby4n, on `slice/docket`): the same rule, and what a sender is told is this package's, so it is met here.

Ask nothing of this code, so the same pull request closes them:

- `nafjzt039` (399deg): the entry is retired.
- `nzyemasvp` (a74mwp): no act carries out a court's demand, and this package has none.

Left:

- `n9w9wk5np` (wp95fe): it asks nothing of this package. Lifting the refusal of a deleted document is `letMaterialIn` of `slice/docket-signing`, so the family closes it once that is there.
- `canon notices --below packages/slice/docket-inbox` also names those of `slice/docket` (`nc2c5ew9c`, `nw64wzkr0`, `nmkxs8sep`, `nwmx1y059`, `nftkqxdkn`), which that piece's description answers, and `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd` of `slice/case-facts` (a home address no member leaves visible, item 756), which the family confirms against that package before closing.

## Technical decisions, as a harvest map §6 item (number from the discussion session)

NNN. **How `slice/docket-inbox` keeps what is sent and suggested** (26 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). (1) How a suggestion stands is told by the table that holds it. *Tradeoff:* deciding moves a row. (2) Senders whose request told no address are counted as one. *Tradeoff:* they share a bound of 5. (3) An open suggestion that is expunged is gone, since nothing is left to take up; a decided one keeps what was done. (4) One taken up as proposed is kept as `edited` where kind, sender or summary differ. *Tradeoff:* the record overrules the call. (5) What a member suggested says `member` once filed, not `assistant`. (6) A suggestion whose document is gone is seen as that document last was, so that whoever finds its words unlawful to hold can remove them. (7) An expunging of several things is judged whole before anything goes, then goes one document after another, since a hold is asked of each alone. *Tradeoff:* what a stop or a later hold leaves goes later, by the consumer. (8) What a hold keeps is tried once a day. *Tradeoff:* up to a day's delay after the hold ends. (9) Why something was expunged is kept in a table that no purge clears, for administrators alone in a copy. *Tradeoff:* no read shows it. (10) A suggestion that goes with its filing goes by the hold's answer that the docket was given, and a refusal by the store undoes the whole act.

Smaller ones, for the description alone: what was filed is asked again after any refusal; a sent file is made a document for no question and no project, limited to nobody; `standingOf` reads the public docket 200 entries at a time; a filing's form is read here too, as `slice/docket` offers no parser, so a new field is added in both; an owner may set a claim aside as `file_stayed` though its file stayed for another reason; the assistant may read open suggestions; suggestions are ordered by time and id; a request for responses names its case and no bundle; the catalog id of the item is `docket-inbox-1`.

## Left open

- Nothing in `slice/docket-inbox`. `docketInboxExpungedUnderHold` waits for `slice/litigation-holds`, which isn't built.
- The canon's entry `txae3x` names a paper that is now the package's own contract; it is folded right before the landing.

## Known faults

- None known in `slice/docket-inbox`.
- `tools/template`, on `main` and not changed here: its consumer wants the present instant as its wake while a hold keeps it, so by the scheduler's contract the alarm fires again and again until the hold ends (`gcrkad`, `18xbfb`). Read, not run. It has no canon entry, so it takes no notice; the coordinator gives the mend to a unit. Packages that copied it may share it.

Questions for Bob: none raised.
