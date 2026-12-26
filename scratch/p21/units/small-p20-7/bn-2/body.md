Five flaws found on main are mended (harvest map §6 items 531 and 533). What it changed, decided and is owed: [its page](https://github.com/believeinoakland/civicsmith-next/blob/claude/bn-2/docs/engineering/slices/port/owed/bn-2.md).

## What it does

- **Whichever act moves the date an event gives tells what rests on it** (`n10tfk990`, `substrate/time`). An event that is canceled, put off, set back or given a first day sets off the record's cascade `date_moved`, once, in the act's own transaction. This holds for `setStatus`, `attest`, `setWhere`, a proposal taken up, a choice, a merge, a split, an import and a purge. One function judges it, reader by reader (`movedSince`, `src/moved.ts`). An act that moves the date for nobody sets off none.
- **A purge of either document of an attestation is told of** (`n3tfbfaem`, `substrate/time`): that of its dated fact, as before, and now that of the passage stating the happening.
- **The cascade goes over every id absorbed into an event**, so that what cites an event merged away learns of its date too.
- **An act's answer tells of a move only by what its caller may see.** A move that only a hidden attestation makes still sets off the cascade, and the answer holds nothing of it.
- **The scheduler's call is told of portions, forces and known-through records of a text kept inside the team** (`nsq30m5nw`, `n69amy59s`, `substrate/norms`). A finding can rest on a portion of a standard that is sold, and a determination can be made against one. The text itself stays a member's.
- **The scheduler's call may ask whether amounts can be summed, and reconcile two** (`np4h1wrxp`, `substrate/money-sums`).

## How it was checked

- `pnpm check` passed for all three packages. `substrate/money-sums` hasn't changed since its run.
- Cases for each notice, and for each of the six findings of a blind check that touch behavior. The two migrations are tested from the earlier shape, and a copy put back is tested too.
- What was changed after the blind check (`3d8e6c42e`) was read through once more before this was opened; nothing was found.
- `origin/main` was merged in without a conflict, and it changed none of these packages, so nothing was run again. The tests of the packages that depend on these were not run here: `ci` runs them.
- **Not tested:** `determine` against a portion of a kept standard, since the tests' world has no such kind yet.

## Contract changes, and who must act

Nobody must act: `canon merged --dry-run` raises no notice.

- `substrate/time`: `setStatus`, `attest` and `setWhere` answer the event with `cascade` beside its fields; `acceptTimeProposal` answers `cascade` beside `made`. Comments alone: `CascadeReach`, `startTime`, `importSourceRows`, `mergeEvents`.
- `substrate/norms`, comments alone: `portionOf`, `portionsOf`, `forcesOf`, `knownThroughOf`, `inForce`, `versionInForce`.
- `substrate/money-sums`, comments alone: `summable`, `reconcile`, which admit one class more.
- Tables of `substrate/time`: `attested_passage`, new and derived; `attestation` gains `fact_from`, the id of its dated fact's document.

## Technical decisions (text of a harvest map §6 item)

**When an event's date has moved, and who is told** (26 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (1) *Reading* of `0sqc31` and `fn7snk`: a date moves where somebody reads another when, or where the event gives another date to what is dated by it; a first day counts. A day moved while the event is canceled counts too, since what cites the event may state it. (2) *Reading* of `8vc2p7`: an act's answer tells of a move only by what its caller may see, while the cascade is set off for whoever sees it. (3) A cascade goes over every id absorbed into the event. (4) An attestation goes with either of its documents. *Tradeoff:* it takes a table of its own, `attested_passage`, for asking the record at each waking would slow every act. (5) Who saw a purged document isn't known afterward, so each is taken as one that somebody saw without the others. *Tradeoff:* two open documents purged together may set off a cascade though nobody's date moved, as the contract says; the other way, a move could go untold. (6) *Reading* of `5cajqx`: the scheduler's call is told what is held beside a text kept in the team, and whoever asks in it keeps that from its own caller, as with `normDocuments`. (7) `reconcile` admits the scheduler beside `summable`, since `slice/contradiction` takes a refusal for no difference.

## Left open

- `tools/world` and `slice/determinations`: a kind of standard whose text is kept in the team, and with it a case of `determine`, whole and by a portion. `slice/case-checks` may now cite a portion of a standard that is sold. No code waits for either.
- Data from before this change: an attestation whose dated fact was purged already has no `fact_from`, and is told apart by itself. One whose passage's document was purged already is not found by the migration; nothing is installed that could hold one.

**Known faults of this change:** none. **Questions for Bob:** none.

## Notices

**Met here, to be closed by this pull request:** `n10tfk990`, `n3tfbfaem`, `nsq30m5nw`, `n69amy59s`, `np4h1wrxp`.

Landed past, by item 533, since this branch doesn't touch what they speak of:

- `ntw3924qd` (`substrate/time`, `eventDateHeld`): a flaw that stands on main already, found while `n3tfbfaem` was mended. An expunged document leaves what time read from it, and nobody is told that its date is gone. It can't be met here: time must be told of an expunging, which is a transaction in another scope, through `intake/withholding` and `app/plane`. The same words stand under `n3tfbfaem`, which closes, for `ntw3924qd` carries them.
- `n2qfkhbnv`, `ntzaj0qr3` (`kernel/store`): changed requirements on court orders and published editions. This branch changes nothing there.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs
