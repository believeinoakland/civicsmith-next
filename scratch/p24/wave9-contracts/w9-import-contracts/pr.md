The contracts of the pieces that `slice/import` is divided into, on paper, before any code moves (`docs/engineering/slices/splits/ORDER.md`, wave 9; harvest map §6 items 525, 528 and 529). Documents alone: nothing under `packages/` changes.

## What it does

- **Four papers**, made from the contract of `slice/import` as `main` had it at `e0ffd3c28`; `main` hasn't changed that package since.
  - `slice/import-keeping`: an edition of another team's case as it is held. Its files, its check, how its key stands, what its publisher did since, and the one way to keep one.
  - `slice/import`: that case as this team stands to it. Acceptances, flags, the history, the feeds, and what is removed.
  - `slice/import-arrivals`: bringing a case in, the files being sent, the watch on a publisher's docket, and what members are told.
  - `slice/import-lens`: an edition weighed under this team's own view, and a project's own redoing of the work.
- **What is met and owed**, by whom, the order of the work, and the words for the canon: `docs/engineering/slices/port/owed/w9-import-contracts.md`.

The drawing had three pieces. `slice/import` came to 109,161 bytes so drawn, so `slice/import-keeping` was cut out beneath it.

Sizes in bytes, as the papers stand, and as a contract bound to its code (estimated):

| Paper | Formatted | Bound | Checkers |
|---|---|---|---|
| `slice-import-keeping.ts` | 78,393 | 80,907 | two |
| `slice-import.ts` | 54,194 | 55,879 | one |
| `slice-import-arrivals.ts` | 47,357 | 49,227 | one |
| `slice-import-lens.ts` | 26,456 | 27,403 | one |

All are under the 90,000 past which a contract is cut again.

## How it was checked

- By script, each of the 190 items of the source stands in exactly one paper (52, 50, 56 and 32). 138 are unchanged but for how a constant is declared, where lines break, and one canon title; 52 are changed and 94 are new, as the page says.
- A blind check read the papers. Fourteen of its fifteen findings were mended, and two more points found beside it. The fifteenth asked for changes to the plan's own documents, whose words stand in the page for the coordinator. No blind check of the mends is recorded.
- The papers were type-checked with those of waves 4 to 8 after the mends: no error in the four. `main` was merged in afterward without a conflict, and the type-check wasn't run again.
- No package's tests ran, since no package changed.

## Contract changes, and who must act

No contract on `main` changes. **Must act: none.** `canon merged --dry-run` raises no contract notice. The code will land as three pull requests: `slice/import-keeping` with `slice/import`, `app/plane`, `edge/words` and `tools/world-imported`; then `slice/import-lens` and `slice/import-arrivals`, in either order, each with `slice/import`, `app/plane` and `edge/words`. No other package's code has to change for the division. What others may take up at their own jobs is in the page, under "Owed by others".

## Technical decisions, as the text of a harvest map §6 item

> **`slice/import` is divided into four, not three: `slice/import-keeping`, `slice/import`, `slice/import-arrivals` and `slice/import-lens`** (25 December 2026, decided by the session that wrote the contracts, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). One point waits for Bob, and his answer governs: `qb8436jb9` on `pvj60k` (point 3). (1) The edition as held lies beneath the other three, which alone are given its handles; `slice/import` passes on what others use, so no user moves. *Tradeoff:* a fourth package, and a slot by which import is told of each change. (2) What a publisher took out of an edition is read from its page too, not from signed entries alone, and is shown as which of the two it is; the page moves nothing. *Tradeoff:* members are told something unsigned. (3) A document deleted there is told to those whose work rests on the edition, and sets off no cascade, since the edition stands; one that an order withholds is shown and told to nobody. *Session's choice* under item 494. (4) A hold on expunging a project's applied statement is asked of that project alone. *Reading* of `5qbxm3`. (5) How a key stands is worked out as it is read, and written on no entry. *Tradeoff:* a little more work at each reading. (6) A bringing in is done when its check is, read each time by its turn.

Smaller ones: `keepEdition` takes the signer from its caller, and the check judges the signature again; expunging is three acts (an edition, a docket entry, the words of an applied statement), each asking for the password; `BringInto` stands in `slice/import-keeping`, and `NotAPublicPage` and `NotPublishedThere` in `slice/import-arrivals`, against the drawing.

## Question for Bob

- `qb8436jb9` on `pvj60k`: are members whose work rests on another team's case told when a document is deleted from it, and when an order only hides one? Decided on paper while he is away (item 494): yes to the first, no to the second. `qd8st048v`, still open, asks the first part and says the other option holds until he answers; the new question tells him that the papers went the way it recommends.

## Left open

- Before the family's code: capture's pieces, `StandingActs`, the handle of `slice/question-reading`, and the second landing of `slice/publication`, for `document_deletion`.
- `ORDER.md`, `splits/README.md` and `splits/import.md` don't have the fourth piece or the new figures yet. The words for each are in the page, for the coordinator, and those for the canon's entries are there for the architecture role.
- A file that a member sent and nobody has opened yet can't be known to hold an expunged document. It goes as it is opened, before anything is taken out of it, or with its bringing in.

## Known faults

None known in the papers.

## Notices

None is closed by this pull request. The papers meet `npf3wx2xw`, `nwyam7e8z` and `nz2svs4qt` in their words, and the pull request that brings the code closes them.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
