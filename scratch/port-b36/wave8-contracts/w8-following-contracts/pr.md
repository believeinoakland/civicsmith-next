The contracts of the three pieces that `slice/following` is divided into, on paper, before any code moves (`docs/engineering/slices/splits/ORDER.md`, wave 8; harvest map §6 items 525, 528 and 529). Documents alone: nothing under `packages/` changes.

## What it does

- **Four papers**, made from the contract of `slice/following` on `main` (e3f7cae96):
  - `slice/follow-readings`: when a follow's turn comes, what was asked, what came and what differed;
  - `slice/following`: what is followed, for whom and until when, its history, proposals, and expunging;
  - `slice/watches`: watches linked to plans, private marks, flags for a second look, and whose meetings a document is about;
  - `found/row-changes`, beneath them: the rows of a text, and how two versions differ. **It is not in the plan of the splits.**
- **One small mend of a paper already on `main`:** in `slice/sweeps`, `acceptStanding` refuses another project `other_project` in place of `project_unknown`, which was false of a project the caller sees.
- **What is owed**, by whom, the order of the four pull requests that move the code, and the words for the canon: `docs/engineering/slices/port/owed/w8-following-contracts.md`.

Sizes in bytes, as the papers stand, and as a contract bound to its code (all under 90,000):

| Paper | Formatted | Bound | Checkers |
|---|---|---|---|
| `slice-follow-readings.ts` | 79,585 | 81,431 | two |
| `slice-following.ts` | 62,125 | 64,482 | one |
| `slice-watches.ts` | 40,864 | 42,572 | one |
| `found-row-changes.ts` | 6,975 | 7,404 | one |

## How it was checked

- By script, each of the 175 items of the source stands in exactly one paper: 108 read as on `main` but for the handle, 67 differ (two only in line breaks). 67 items are new.
- A blind check read the papers. Of its findings, all but one were mended; the one rejected is that `found/row-changes` isn't in the plan, which the page now says plainly. Nobody has read those mends blind.
- The papers were type-checked with those of waves 4 to 7 after the mends, `intake-file-safety.ts` left out: no error in any paper. The later mend of `slice-sweeps.ts` was not type-checked. `main` was merged in without a conflict.
- No package's tests ran, since no package changed.

## Contract changes, and who must act

No contract on `main` changes. **Must act: none.** `canon merged --dry-run` raises no contract notice. What each user changes when the code lands is in the page under "Owed by others": `slice/find` and `ui/find` before the landing; `app/plane` and `edge/words` with it; `slice/plans` (a contract alone) and `slice/standing` at their own jobs.

## Technical decisions, as the text of a harvest map §6 item

> **`slice/following` is divided into `slice/follow-readings`, `slice/following` and `slice/watches`, over `found/row-changes`** (25 December 2026, decided by the session that wrote the contracts, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (1) Readings ask what stands by one slot and keep only the instant of the next turn. *Tradeoff:* a derived instant on a row, and a thing read while a list is paged may be told twice, never left out. (2) Comparing rows is a package of its own. *Tradeoff:* one package, canon entry and pull request more, against a builder being compacted. (3) A follow can be expunged whole (`qny0exanm`); the log of looks stays, by item 624. (4) Only what a member may see counts as relying on a watch, a *reading* of `m3nb22` over `mwn6jz` that departs from item 340 (`qe65e259h`). *Tradeoff:* a watch that a hidden project relies on may be stopped unknowingly. (5) A reading under way when its follow changes is cut for a body; any other goes on by what the follow now says. (6) An archive's copy confirms no removal and undoes none, a *reading* of `9jg1bq`. *Tradeoff:* a page back only in an archive reads as gone until the source answers. (7) A proposal is taken up only for its own project. *Tradeoff:* a member who wants it elsewhere follows it by their own act.

Smaller ones: a turn that passed is written into the follow's history by the slot, the one write upward; what was expunged whole and is followed again gets another id; a link that serves only matters the call can't see is shown to it nowhere; watching or flagging several items at once isn't written, since `yjtmcf` and `2aj7dr` speak of one item.

## Questions for Bob

- `qe65e259h` on `mwn6jz`, raised by this unit: is somebody told that a project they can't see relies on a watch? Decided on paper while he is away: no.
- `qny0exanm` on `331bs0`, open already: who may expunge a follow whole, and who is told. If he wants its addresses gone from the log of looks too, `forgetReadings` gets one call more, once #403 is on `main`.

## Left open

- `found/row-changes` needs a canon entry, which Bob approves in the viewer. If it isn't wanted, it folds back into `slice-follow-readings.ts`, which then binds at about 89,000 bytes; no promise changes.
- Before the family's code: the landings of capture, norms, acquisition and standing acts.
- The comment of `forgetRequestsUnder` of `intake/gathering`, on `claude/w4-gathering` and `claude/w4-capture-pieces`, contradicts item 624. The page has the sentence it should read.
- `ORDER.md`, `splits/README.md` and `splits/following.md` don't have the new figures and the fourth package yet. What changes in each is in the page, for the coordinator.

## Known faults

None known in the papers. On `main`, in code or contracts this pull request doesn't change:

- `n115fsra4` (`expungeFollowWords`): what a follow reads can't be expunged.
- `n78qx3m7p` (`followWordsExpungedUnderHold`): the feed doesn't say what the hold was asked of.
- `nakhwgshs` (`SecondLook`): a note removed for good reads as an empty one.
- `nvxazjeqv` (`FollowReading`): a change served in a file that was held from use, and later released, is never told.
- `npsqh258p` (`acceptFollow`): a proposal to the whole team can leave everybody's list for a follow they can't see.
- `nzpr2d8jd` (`holdCheck` of `slice/action`): a confidential expunging of a thing of no project passes every hold. That package has no code, so nothing can be held yet; no hold may be placed before it is mended.

The papers promise the mend of the first five.

## Notices

None is closed by this pull request. The one that brings the code closes the first five.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
