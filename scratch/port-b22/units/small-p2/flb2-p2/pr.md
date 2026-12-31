# What pull request 935's description must say of `flb2-p2`

For whoever writes the description: this stands beside `small-k/flb2-k/pr.md` and `small-p1/flb2-p1/pr.md`. Branch `claude/sm-b4-p2` at 2b7b4b04e, which holds `claude/sm-b3-p1`, `claude/sm-b3-k` and `main` at 3d75da316 (with 966). What it changes in those two texts:

- K: strike `norms` and `time` from every "Must act", from the list of packages that state `files: false`, and from "Known faults". The ten of 940 stay there.
- P1: strike from "Known faults" the one on `substrate/time`, and from "Must act" `startCalendar` -> `substrate/time`: time gives nothing of an old file now, and calendar rests on `seenOrGone` and `attestationSeen`.

## What norms and time read in a letter's old file is hidden at once and goes, once a passage of the letter went (`flb2-p2`)

- `substrate/norms` and `substrate/time` follow a letter whose file gave way (`files: true`). What each read in the old file is hidden from that moment, in every read and act, and removed by the act it followed, or once a hold lets it; what is read in the copy stays. A norm's bundle is written anew and its earlier versions go. In `time`, a date that moved by it is told once.
- Whoever may see the letter is told that something read there was removed, and the day, by `removedNotes` alone: on a norm, on a bound of its period, on an event, on who took part in it, and on the letter for its dates (`datesRemoved`). Who took part is noted as on a person: what went as confidential is told only to whoever could also see the removed document. Nobody else is told anything.
- What rested on an event that the letter alone attested (a bound, a basis, a relation, an override, a part of a detail, a larger event) is told too, to whoever could see that event.
- An in-force answer goes by what is left and says, in the answer itself, that something which bore on it went. It covers all that the answer is read from: the version's own bounds, basis, copy, relations and overrides; the overriding norm; the later revisions; the portion asked of; and an event among them.
- `app/plane` registers time's new feed of what went under a hold (`timeExpungedUnderHold`).
- An act of time that waits while a passage is judged compares the version judged with the live one as it writes, and judges again where that moved.
- Mended on the way, in `norms`: a portion's path or a provision whose passage went is free again, also where the whole document was expunged. Before, `holdPortion` and `recordForce` were refused for a row nobody saw.
- Mended on the way, in `time`: `sequence` no longer answers by a "precedes" that rests on a document the caller may not see; and an import holds anew whoever a limited, expunged or old document alone stated in an event, so that a member who can't see that document reads of them.

## Known faults

None can happen on `main` while `removePassage` refuses every document, which it does until `app/plane` calls `registerSentLetters`. No code enforces that order. By items 481 and 525 they are faults all the same.

- **`substrate/calendar`:** `InForceResolver` has no room for `removed`, which norms' `inForceResolver` now answers. A stage or a deadline may rest on "in force" with nobody told (`tnxf4b`).
- **The readers of the in-force answer** (`substrate/norm-binding`, `law`, `analysis`, `obligations`, `slice/determinations`, `following`, `success-records`): none hands `removed` on yet, so what is judged by the answer may be built on "in force" untold. `InForceAnswer.removed` is optional until `obligations` and `determinations`, which make answers of their own, hand it on; the compiler tells nobody who forgets it.
- **`substrate/obligations`:** an obligation adopted from a portion that went (`portion_unknown`) may vanish, or lose the document that limits who sees it and so be shown to somebody who may not see the letter.
- **`slice/determinations`:** it says that a document in `NormChanged.expunged` or `eventMovesGone` was removed, though a letter stays and only something read in it went.
- **`ui/subjects`:** no page shows the notes of norms and time yet, so a member finds a field empty and isn't told why.

## How it was checked

- `pnpm check` passed for `substrate/norms`, `substrate/time`, `app/plane` and `edge/words` at 2b7b4b04e, with `main` merged in (95 tasks ran, 0 failed). The merge had no conflict. The key lists are what the canon says.
- The packages that use these were type-checked before that merge; their tests are left to `ci`.
- One blind reader read the unit and found six gaps and one departure from the contracts' shape. All are mended (503fcfebc), but that `InForceAnswer.removed` stays optional, and that calendar drops what it is given; both stand above. One case in time and two in norms cover five of the gaps. **No blind reader has seen these mends.**
- With no test: the comparing of versions at the write in `time`, and the two faults mended there on the way (`sequence`, and the import).

## Contract changes, and who must act

In full in `docs/engineering/slices/port/owed/flb2-p2.md`, under "Must act". `canon merged --dry-run` raises these, and none that says who must act is not stated.

- `substrate/time` `Event`, `whoWasSent`, `datesRemoved`; `substrate/norms` `Norm`, `PeriodBound`. Must act: `ui/subjects`. Show `removed`, `participantsRemoved` and the letter's `datesRemoved`.
- `substrate/time` `eventMovesGone`; `substrate/norms` `NormChanged`, `normsChangedAfter`. Must act: `slice/determinations`. Of a document still held, say that something read in it was removed.
- `substrate/norms` `InForceAnswer`, `inForce`, `versionInForce`. Must act: `substrate/norm-binding`, `law`, `analysis`, `obligations`, `slice/determinations`, `following`, `success-records`. Hand `removed` on beside whatever is judged by the answer, in its reader's sight. `obligations` and `determinations` also give it in the answers they make, and make the field required with it.
- `substrate/norms` `portionOf`, `Norm`. Must act: `substrate/obligations`, before `registerSentLetters` is called. Keep an obligation as adopted where the portion went and the norm's `removed` isn't empty, and never count it as resting on no document.
- `substrate/norms` `inForceResolver`. Must act: `substrate/calendar`. Take `removed` into `InForceResolver` and hand it on.
- `substrate/time` `timeExpungedUnderHold`, `TimeUnderHoldPosition`, `TimeExpungedDespiteHold` (new). Must act: nobody; `app/plane` is done here.
- `substrate/norms` `DeclarationGiven`, and comments in both. Must act: nobody.

## Technical decisions, for harvest map §6 (the number comes from the discussion session)

> **What norms and time read in a letter's old file goes, and an in-force answer says that something bearing on it went** (`flb2-p2`; `tnxf4b`, `xr88q9`, `3d7khy`). (1) A version reads as in force by what is left, and the answer itself says so (decided by the discussion session). *Tradeoff:* a law may read as in force that the team once knew to be repealed. (2) One note stands on a norm for all of it, a relation and an override on both norms, and one on an event but for who took part. *Tradeoff:* the reader isn't told which part went. (3) An answer takes an event's own note whatever of the event went. *Tradeoff:* it is told too where only the place went. (4) An event that the letter alone attested reads as unknown, and `datesRemoved` of the letter tells it; as on every list, that note stays though a date is read again. *Tradeoff:* a letter read again whole still has it. (5) Who took part is noted apart, as on a person. *Tradeoff:* two notes on one event. (6) A date read again in the copy is another dated fact. *Tradeoff:* what cites the old id doesn't find it. (7) A kept standard's passage in a file that gave way counts as the whole document until it is declared again from the copy. *Tradeoff:* such a letter is kept from the assistant whole till then. (8) A search, the whole team's sight and an undecided proposal tell nothing.

Smaller tradeoffs, on the page under "Decided": one time tells the old file from the copy for an attestation and its dated fact, which rests on no act citing a fact of a file that was gone.

## Left open

- No question for Bob from this unit. `qqwqxsgwr` (K's) is answered: item 930.

## Notices

None was closed.

- Met: `n2mvhpshq` (`substrate/time`, `9nx9n3`). It asks nothing of time, which counts no due date and holds the day of receipt as stated; `substrate/calendar` gives the rule (`src/due.ts:237`). K's text lists it as taken by nobody: strike it there.
- Met with K and P1 together: `nyvvgkc2t` (these are the last two of its five packages) and `ndy655zg6` (norms' part).
- Open on a package this changes, and not met: `n7wwzdh0k` (`app/plane`, `src/program.ts`: `form-action 'none'` stops every form to the keyholder). It was raised during this unit and has nothing to do with it; the branch claude/six-assistant changes that line of the policy (seen in its diff, not tried).
- Open beneath, and not taken: `nedtcxjvg` (`kernel/passages`), `nzxggwxxq` (`kernel/provenance`), `nydta7erw` (`intake/capture`), `nzyzy66w2` (`intake/text`), `nfrv3a7h8`, `ndtz921bd`, `n0djzesdy`, `nz0rwrx20` (`5871np`), `n4v1a2xx0` (`vkn739`), `nnnrew9xp`, `n59dfs6yy`, `n1rd8y401`, `nr5373ct1`. `below` beside this file has the list as it was at the landing.
