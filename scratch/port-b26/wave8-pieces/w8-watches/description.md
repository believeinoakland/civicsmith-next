# From w8-watches, for the pull request of w8-following-family

Title of this part: slice/watches: watching an item until a date, and the plans behind it, written anew. Branch claude/w8-watches, which stands on claude/w8-following (ba163936b) and changes nothing beyond it but its own package, its page of what is owed and the lockfile. `origin/main` wasn't merged in.

## What it does

- `slice/watches` is written from its contract; `src/later.ts` is gone and every item is bound. It links a follow, a watched address, a duty or a standing question to the plan that set it running, and asks once, when the plan ends, whether to keep it until a day or stop it. It holds members' private marks, the team's flags for a second look with the act that takes a note out, and whose meetings a document is about.
- It fills `registerReliers` of `slice/following` and the clock of meetings of `slice/operations`, forgets a document expunged, and has one consumer, `watched-meetings`, once a day.
- What is due, who is asked and what changed are worked out at each reading and kept nowhere.

`contract.ts`: 42,666 bytes.

## How it was checked

- `pnpm check packages/slice/watches` passes on the last code; types and Biome are clean.
- A blind check read the code against the contract first: nine findings, all mended but for half of one, rejected (an address hidden from whoever linked it: `watchDocument` refuses a limited document, fetched material is never limited, and a running watch bars limiting its document to other projects). Two suspicions more were confirmed by running, and are faults of packages beneath. Nobody but their writer has checked the mends blind; the landing worker read `src/marked.ts`, `src/links.ts`, `src/acts.ts` and `src/answers.ts` over and found nothing to add. The largest new parts are `turnsOf` and `servingsOf` (src/marked.ts) and `maySee` and `dutySeen` (src/links.ts).
- The tradeoffs and open points were held against the contract: none but the faults below lets a promise fail.
- `merged --dry-run`: no notice that who must act isn't stated. The one contract notice it would raise is that of `slice/follow-readings` on `slice/register-imports`.
- Not run: `app/plane`, `tools/world-following`, `edge/words` and the users, which are the landing's.
- No case shows: that the consumer wants no wake while nothing is named; the sealing of an item's key; a return where two addresses serve the same bytes.

## Known faults, open until their owners are mended

Each lets a promise here fail in some cases, and this package can't mend it. So nothing of the family merges before they are met (BUILDERS.md, rules 6 and 7).
1. `nsqcq09ne`, `intake/capture` `SourceStatus`: `at` moves as the same status is told again. One removal that two confirm on two days is told on the first, and again on the second in its place. Breaks "once for each day on which it changed" (`MARKED_CHANGED`) and `m3nb22`. Run.
2. `ndh0dt9nk`, `substrate/entities` `Resolution`: a mention made firmer in place loses its first instant, so the member is told again of a document that names the entity. Run.
3. `nkc4a04tp`, `slice/standing-acts` `StandingActsConsumer`: once a body is named or a meeting moves, a look due before the next daily upkeep is made late, or after the meeting (`v4vvtc`, `n3n7eb`). Run. Its mend gives `slice/operations` a function that `slice/watches` then calls, in `nameMeetings` and its consumer.
4. `nmjqcv8ad`, `substrate/time` `TeamEvent`: a moved meeting's old day is still told as expected, with a look before it (`MeetingsNamed`, `0sqc31`). Run. `slice/watches` then leaves that day out.
5. `n4nxwwng6`, `intake/review` `AddressVersion`: where two addresses serve the same bytes, a return to an earlier version may be told on the wrong day. Read from the contracts, not run.

After 3 and 4, and wherever 1, 2 or 5 is met by a new field or read, a small change follows in `slice/watches`.

## Contract changes, and who must act

- `WatchesStart` alone, with three readers more: `hidden`, `everyProject` and `whole`. By them the member a question is put to is judged, whoever reads. **Must act:** none; nobody calls `startWatches` yet, and `app/plane` gives them in the landing.
- What changed against `main` is the family's to state: `edge/words`, `ui/find`, `app/plane`, `slice/plans`, `slice/standing`.

## What the landing must do for it

All on docs/engineering/slices/port/owed/w8-watches.md. In short:
- `app/plane`: `startWatches` after `startFollowing`, with its holds, its readers, its name among `WithholdingStart.forgetters`; `marksReader(watches)` to `registerMarks` of `slice/find` as it is, in place of the function around it (item 676); `watchesRebuild` after `followingRebuild`.
- `edge/words`: most words stand already and move from `slice/following`. New: those of `expunge_second_look_notes`; and `plan_unknown`, `link_unknown` and `not_asked` need a scope of `slice/watches`.
- `slice/plans`, once it is written, offers the kind `plan` to `registerMarkable`, else a to-do names its plan with no title.

## Decisions, for harvest map section 6

**How `slice/watches` does what its contract says** (25 December 2026, a session, under Bob's delegation, items 208 and 243; all readings). (1) A plan and a watch have one link; where it serves only matters hidden from the caller they aren't told of it, and theirs is a second. (2) Who relies on a watch is judged by each reader's own sight, `asked` included (item 750). *Tradeoff:* two readers may be told differently whether it is asked. (3) An answer that the watch's owner carries out in its own transaction stands under a claim of two minutes. One left half done counts as given if the watch ended, or if that member's act stands in its history. (4) A plan both closed and met says what came first. (5) Meetings are looked ahead 24 months, the next 8 looks kept, and a look is due when the notice must be out, on the jurisdiction's calendar; a body's own closures count only where the rule names them. (6) Changes of a marked thing are worked out from what its owners tell now. *Tradeoff:* a change its owner no longer tells, as a removal once the source is back, leaves the list, and no item says that it is back. (7) A document that repeats the version served just before is no change; a source `modified` with no other copy held is `source_changed`; a removal written on several versions is one until another version comes. (8) An entity's flags are told only to who may see a document naming it, where any does (`jkjtqp`), since a flag says that somebody looked into it. *Tradeoff:* who sees the entity alone isn't told that its flag is hidden. (9) Of an item of no project any hold in the team stops the confidential ground, and `over` is `null`. (10) The hold feed's positions are instants, so they are no count. (11) Marks on an expunged document leave no tombstone, which would say that somebody watched it. (12) A duty ends by withdrawal alone. (13) A name nobody resolved isn't told. (14) A to-do is known by the first link that its answer settles, and names the project only where the reader sees it.

## Notices

Each was read. Met by this piece, to be closed by the landing's number:
- `nqenbwt6n` (`mwn6jz`): only what the reader may see counts as relying on a watch.
- `n1yetrjn6`, `n2cqqkmyz`, `n6ye68s5c`, `n9n5ws9v6`, `napd3hvmw`, `nj5sqk8gd`, `nmpe6kn04`, `ntmzfetv0`, `nxvk2hj9z`: from the fold that divided the keys; they ask nothing of the code.
- On `slice/following`: `nakhwgshs` (`SecondLook` and `MarksTold` say by whom, when and on what ground a note was expunged), and the half of `n78qx3m7p` about notes (`over` in `notesExpungedUnderHold`).

Left, and why:
- `nsqcq09ne`, `ndh0dt9nk`, `nkc4a04tp`, `nmjqcv8ad`, `n4nxwwng6`: the faults above, in packages beneath.
- `ndjebgje8` (`intake/capture`, `recordSourceStatus`): pull request 791, open, closes it. `nek537473` (`slice/operations`, `Look`): one change told more than once by two acts; its owner's.
- `nm7bt8c7x` and `n3kk52dev` (`slice/following`): met by that piece.

`canon notices --below slice/watches` named these and no other on 25 December; it is asked anew before the landing.

## Left open

- No question for Bob was raised: none was met.
