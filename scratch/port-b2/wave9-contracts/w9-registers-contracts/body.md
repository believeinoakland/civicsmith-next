The contracts of the pieces that `slice/registers` is divided into, on paper, before any code moves (`docs/engineering/slices/splits/ORDER.md`, wave 9; harvest map §6 items 525, 528 and 529). Documents alone: nothing under `packages/` changes.

## What it does

- **Three papers**, made from the contract of `slice/registers` as `main` had it at `e0ffd3c28`; it hasn't changed since:
  - `found/register-files`: a public register's file, opened, unpacked, decoded and parted into rows, with telephone numbers and street addresses taken out. It keeps nothing.
  - `slice/registers`: which registers there are, those a member names, and the rows held of them: compared, kept, searched, cited and removed.
  - `slice/register-imports`: planning an import and its counts, reading it in, watching what a project brought in, and the services that send alerts.
- **What is owed**, by whom, the order of the work, and the words for the canon: `docs/engineering/slices/port/owed/w9-registers-contracts.md`.

Sizes in bytes, as the papers stand, and as a contract bound to its code (estimated):

| Paper | Formatted | Bound | Checkers |
|---|---|---|---|
| `found-register-files.ts` | 20,732 | about 21,655 | one |
| `slice-registers.ts` | 87,244 | about 89,605 | two |
| `slice-register-imports.ts` | 72,127 | about 75,009 | one |

All are under the 90,000 past which a contract is cut again. `slice/registers` is only some 400 bytes under it: nothing goes into it without a cut, and the page says where that would be.

## How it was checked

- By script, each of the 184 items that the drawing gave the family is accounted for: 106 unchanged, 75 changed, 2 passed on, and `rowsTakenFrom` gone. 75 are new.
- A blind check read the papers. All 22 of its findings were real and were mended. Nobody has read those mends blind.
- After the mends the papers were type-checked together with those of waves 4 to 8. `main` was merged in afterward without a conflict, and the type-check wasn't run again.
- No package's tests ran, since no package changed.

## Contract changes, and who must act

No contract on `main` changes. **Must act: none.** `canon merged --dry-run` raises no contract notice. The code comes in two pull requests, after waves 4 to 8 and #403: `found/register-files` with `found/row-changes`; then `slice/registers`, `slice/register-imports`, `app/plane`, `edge/words` and `ui/find` together. What each must change is in the page, under "Owed by others".

## Technical decisions, as the text of a harvest map §6 item

> **`slice/registers` is divided into `found/register-files`, `slice/registers` and `slice/register-imports`** (25 December 2026, decided by the session that wrote the contracts, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). Three points wait for Bob, and his answers govern: `q85w3kpdt`, `q7gmvh76n` and `qm0f8pp6d`. (1) What is pure stands in `found/register-files` and is passed on, so no user moves. *Tradeoff:* `slice/registers` is still near its limit. (2) A file older than what every member may know is refused beforehand; one older than a hidden reading is stopped only where a row held would move. *Tradeoff:* a document can be cut part way. (3) Where a view of an address changed, only what both views tell is compared. *Tradeoff:* a street changed for another in the same town isn't told, since no street is kept (`vkn739`). (4) Words of a register are covered by any hold in the team, and an import for a project by a hold on it or its project. *Reading* of `5qbxm3`; #403 has another rule. (5) The kept files of a register that a member named bear its id, since the name may be expunged. *Tradeoff:* a list of documents shows a code until a screen puts the name beside it. (6) Digests of lines that the filter drops are set aside until the file is compared. *Tradeoff:* a little more is held meanwhile.

Smaller ones: a row that the filter can't judge and nobody holds is counted and not kept; an alert's first answer after two weeks unread tells nothing (the figure is this unit's); a record is at most 8,000,000 characters, as in `found/row-changes`.

## Questions for Bob

Each is decided on paper as recommended while he is away (item 494):

- `q7gmvh76n` on `s2v2jc`, raised by this unit: an older document is stopped where it would turn a row back, even if only a hidden project had read the register since.
- `q85w3kpdt` on `12yhgm`, open already: an older file is refused after a newer one.
- `qm0f8pp6d` on `1hmeec`, open already: whether the address stays in the log of looks. The papers keep it there, as it stands until he answers.

## Left open

- `ORDER.md`, `splits/README.md` and `splits/registers.md` don't have the new figures yet. What changes in each is in the page, for the coordinator. The words for the canon's entries are there for the architecture role.
- Until the first pull request of code, `found/row-changes` says for itself where a record of a text ends; from then on it asks `found/register-files`.
- To be tried first by whoever writes `keepRows`: filing a file, being stopped before the last commit, and finding it again from capture by the same bytes.
- Checking with CourtListener's real answers, and a register of millions of rows on Cloudflare, stay owed as `OWED.md` has them.

## Known faults

None known in the papers. The flaws of the code on `main`, which this pull request doesn't change, stand as the notices below, and the papers promise the mend of each.

## Notices

None is closed by this pull request. The papers meet these thirteen on `slice/registers` in their words, and the pull request that brings the code closes them:

- flaws: `n5xgxk5p4`, `neef2n7at`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `n1h7danhm`, `nz270fskv`, `nxtynbw0y`, `ndq3mkvfv`;
- changes of the canon: `nnzb0y2g2`, `nwjcac1yq`, `nbaka9n47`, `ne3tezdp4`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
