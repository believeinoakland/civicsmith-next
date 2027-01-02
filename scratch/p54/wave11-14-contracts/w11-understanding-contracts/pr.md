The contracts of the pieces that `slice/understanding` is divided into, on paper, before any code moves (`docs/engineering/slices/splits/ORDER.md`, wave 11; harvest map §6 items 525, 528 and 529). Documents alone: nothing under `packages/` changes.

## What it does

- **Three papers**, made from the contract of `slice/understanding` as `main` had it at `6292a6ffb`; `main` hasn't changed that package since.
  - `slice/understanding`: hypotheses and what bears on them, those the system proposes, a member's private notes, and what the system noticed and nobody asked for.
  - `slice/reevaluation`: what moved under a finding, the re-evaluation by which a member closes a cause, and who is told.
  - `slice/aspirations`: aspirations, contacts and departures, goals, what pursuing one left, and what work serves one now.
- **What is met and owed**, by whom, the order of the work, and the words for the canon: `docs/engineering/slices/port/owed/w11-understanding-contracts.md`.
- **Five earlier papers, a little.** `slice/question-reading`: a `LegMove` is the same in a team's copy put back, without which every closed cause would stand again there, and `BasisHeld.legs` gives `at`. `slice/inquiry`, `slice/import`, `slice/import-arrivals`, `slice/contradiction`: comments that name `slice/reevaluation` for what is now its own.

Sizes in bytes, as the papers stand, and as a contract bound to its code (measured by a script on a stand-in for the code):

| Paper | Formatted | Bound | Checkers |
|---|---|---|---|
| `slice-understanding.ts` | 82,108 | 84,328 | two |
| `slice-reevaluation.ts` | 40,869 | 41,604 | one |
| `slice-aspirations.ts` | 39,285 | 40,600 | one |

All are under the 90,000 past which a contract is cut again. Three pieces, as drawn.

## How it was checked

- By script, each of the 180 items of the source stands in exactly one paper, but for `RegistrationRefused` and the private `ActRefused`, which each has, and the 13 that the drawing divides, each part under a name of its own.
- A blind check read the papers. All eight of its findings were real and are mended. No blind check of the mends is recorded.
- After `main` was merged in, without a conflict, the papers were type-checked with every paper on `main` and wave 10's three, which are still on their own branch: none has an error of its own. The check reports errors in other packages, put down in part to its scratch set-up, where packages of `main` meet papers of contracts not yet landed; they were not gone through one by one.
- No package's tests ran, since no package changed.

## Contract changes, and who must act

No contract on `main` changes. **Must act: none.** The code will land as five pull requests, in the order the page gives: what is owed beneath (`substrate/money`, `substrate/obligations`, `substrate/calendar`); the names, which `slice/projects` and `slice/action` then take from the new packages; `slice/understanding`; then `slice/aspirations` and `slice/reevaluation`, either first.

## Technical decisions, as the text of a harvest map §6 item

> **`slice/understanding` is divided into three: `slice/understanding`, `slice/reevaluation` and `slice/aspirations`** (25 December 2026, decided by the session that wrote the contracts, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (1) A document destroyed in an edition that stands is a cause of its own, for the team's editions and others'. It follows `slice/import`'s paper and the recommendation of `qd8st048v` and `qb8436jb9`, both open, whose answers govern. *Tradeoff:* one more thing to look at though the conclusion stands. (2) An act on something noticed whose source can't be read is refused `noticed_unread`, and never told as unknown. *Tradeoff:* the member waits. (3) That a finding rests on a weaker one is told only once no cause by which that one may have weakened stands on it unanswered. *Tradeoff:* the news may come while a conflict stands beneath. (4) A re-evaluation is shown only to who may be told of every cause it closed, since its note may speak of them all. *Tradeoff:* some see less of who looked. (5) Words that name something purged can be expunged by its id, and the answer is `not_said` whatever was done. *Reading* of `arfayn`. *Tradeoff:* the member can't know whether anything went, or that a hold kept it. (6) Deleting a private note asks for the password. *Reading* of `0ww3af`. (7) Each finding is looked at whole once a day, for what no feed tells; chosen, not measured.

Smaller ones: `ThingUnknown` goes to `slice/aspirations`, and `slice/reevaluation` asks `servesNow` of `slice/inquiry` in place of a reader at its start, both against the drawing; an expunging of named acts asks the hold of the project only where all of them were made in one, else of the whole team.

## Question for Bob

None new. `qd8st048v` and `qb8436jb9`, both on `pvj60k` and open, govern point (1): if he decides otherwise, one arm of `Cause` goes, and nothing else.

## Left open

- Before the family's code: waves 4 to 10; `slice/docket-signing` before the names job; and `progressionsHolding` of `substrate/calendar` before `slice/aspirations`, since what it promises of a document in a progression waits on it. The order in the page puts each first.
- Wave 10's papers aren't on `main` yet. They were read at `ec6d8db80`, and promise what is needed here.
- `ORDER.md`, `splits/README.md` and `splits/understanding.md` don't have the new figures yet. The words for each are in the page, for the coordinator, and those for the canon's entries are there for the architecture role.
- `text_cleared`, which `slice/inquiry` gained on `main` after its family's papers were written, is to be taken into `slice/question-reading` and `slice/citing` by whoever moves that code. It is no cause for a re-evaluation.

## Known faults

None known in the papers.

## Notices

None is closed by this pull request. The papers meet these in their words, and the pull requests that bring the code close them: `nx6xfn98f`, `ntz2fwgdq`, `nzqzsrf99`, `nsht4gy8k`, `n11w73vxx` with `slice/understanding`; `ndbpzm81t` and `nczwdz661` with `slice/reevaluation`; `n1y343d5k` with the last of the three.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
