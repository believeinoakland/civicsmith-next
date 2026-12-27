The contracts of the three pieces that `slice/operations` is divided into, on paper, before any code moves (`docs/engineering/slices/splits/ORDER.md`, wave 7; harvest map §6 items 525, 528 and 529). Documents alone: nothing under `packages/` changes.

## What it does

- **Three papers**, made from the contract of `slice/operations` on `main` (005108284), with what #569 changed in it for capture's users:
  - `slice/standing-acts`: what every watch, request and sweep has in common. It alone writes them: state, history, turns, the pause, the closed addresses, and expunging;
  - `slice/operations`: watched addresses and named requests, their looks and what is news;
  - `slice/sweeps`: sweeps and their runs, what is proposed for any of the three, and the slate of what is due.
- **What is owed**, by whom, the order of the five jobs that move the code, and the words for the canon: `docs/engineering/slices/port/owed/w7-operations-contracts.md`.

Sizes in bytes, as the papers stand, and as a contract bound to its code:

| Paper | Formatted | Bound | Checkers |
|---|---|---|---|
| `slice-standing-acts.ts` | 78,139 | 81,061 | two |
| `slice-operations.ts` | 72,113 | 74,606 | one |
| `slice-sweeps.ts` | 37,098 | 38,772 | one |

All are under the 90,000 past which a contract is cut again.

## How it was checked

- By script, each of the 170 items of the source stands in exactly one paper, 127 with their words unchanged but for how a constant is declared (`RegistrationRefused` stands in all three, one for each start).
- A blind check read the papers. All fifteen of its findings were real and were mended. Nobody has read those mends blind.
- The papers were type-checked: no error in the three. That run finds 205 errors in other contracts stripped of their code, which were not looked into. `main` was merged in afterward without a conflict, and the type-check wasn't run again.
- No package's tests ran, since no package changed.

## Contract changes, and who must act

No contract on `main` changes. **Must act: none.** `canon merged --dry-run` raises no contract notice. What each user changes when the code lands is in the page under "Owed by others": `app/plane` and `edge/words` at each landing; the starts and tests' worlds of `slice/following`, `slice/import` and `slice/registers` ahead of them; `ui/intake` after them; `slice/projects` (a contract alone), `slice/action` and `slice/looks` at their own jobs.

## Technical decisions, as the text of a harvest map §6 item

> **`slice/operations` is divided into `slice/standing-acts`, `slice/operations` and `slice/sweeps`** (25 December 2026, decided by the session that wrote the contracts, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (1) `slice/standing-acts` owns the three types and makes every write of an act; each kind adds its part by one slot. *Tradeoff:* a kind can't write its own bundle. (2) A hold is given for each kind and judges every write again. *Tradeoff:* some judgments are made twice. (3) All of an act can be expunged, its address in the log of looks too (asked of Bob, `qnasf4bwr`). *Tradeoff:* one member can end what a project relies on. (4) A turn's outcome counts only for the standing it began in. *Tradeoff:* a look that outlasts its standing moves no turn. (5) A proposal is taken up only for the project it was made for. *Tradeoff:* a member who wants it elsewhere asks by their own act. (6) A new version whose text is missing is told as changed and undetermined, once for each. *Tradeoff:* more notices, by *a reading* of `vv9nz7` and `5etp4n`: when uncertain, be noisy. (7) The last day of a watch stays with `slice/operations`, and standing-acts keeps when it ends. *Tradeoff:* a derived instant on the row. (8) What an act is judged against is asked of its kind. *Tradeoff:* a list asks it for each act.

Smaller ones: no call opens a closed address, since `broughtByMember` of capture is asked at each use, for which standing-acts takes capture's handle; `slice/operations` passes nothing on for `slice/following`, whose code already names the right packages.

## Questions for Bob

- `qnasf4bwr` on `1hmeec`: may one member remove all of a watch, a request or a sweep for good, and who is told? Decided on paper while he is away: any contributing member who sees it, and nobody is sent a notice.

## Left open

- Before the family's code: wave 6 and capture's users, and #403, whose `forgetLookWords` expunging a whole act needs. The page has the order.
- That `deleteBundle` and `expungeHistory` of `kernel/record` go in one transaction was read in comments, not tried. The page has the code's job try it first.
- `ORDER.md`, `splits/README.md` and `splits/operations.md` don't have the new figures yet. What changes in each is in the page, for the coordinator. The words for the canon's entries are there for the architecture role.

## Known faults

None in the papers. Six flaws on `main`, in code this pull request doesn't change, were raised as five notices on `slice/operations`, each seen in the code and not run. The papers promise the mend of each:

- `n5ae0wmy8` (`StandingWordsItem`): an act can't be expunged whole, so its address stays.
- `npecr7ev7` (`standingWordsExpungedUnderHold`): the feed doesn't say whose hold it was.
- `nka9vbk56` (`ActEntry`): turns missed before a member's own look are told nowhere.
- `nhdkf31v4` (`acceptStanding`): taking up a proposal to watch what is watched already leaves no line; and one made to the whole team may be taken up for another project. The notice gives the first to the job of `slice/standing-acts`; it comes with that of `slice/operations`, as the page says.
- `naj2pg6qt` (`NotRunning`): a turn's outcome is written on an act that was stopped and set going again meanwhile.

## Notices

None is closed by this pull request. The papers meet these in their words, and the pull request that brings the code closes them: the five above, `n59vp8q4c`, `n3np5ve7y` and `nb9q994hh` on `slice/operations`, and `njh20b4hs` on `intake/capture`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
