The contracts of the two pieces that `slice/case-drafts` is divided into, on paper, before any code moves (`docs/engineering/slices/splits/ORDER.md`, wave 9; harvest map §6 items 525, 528 and 529). Documents alone: nothing under `packages/` changes.

## What it does

- **Two papers**, made from the contract of `slice/case-drafts` as `main` had it at `b3c9136ff`:
  - `slice/case-drafts`: the draft of a case. Its words, who wrote each, its findings, its kept versions, and what the assistant proposes for it. It knows no reader, link, comment or evidence of the copy, and asks for them by one slot (`CopyKeeper`).
  - `slice/review-copies`: the copy that readers are given. The evidence drawn into it, who outside the team may read it, what they are shown, what they say, and removing what a draft may not hold. It fills that slot.
- **What is owed**, by whom, the order of the work, and the words for the canon: `docs/engineering/slices/port/owed/w9-case-drafts-contracts.md`.

Sizes in bytes, as the papers stand, and as a contract bound to its code (estimated):

| Paper | Formatted | Bound | Checkers |
|---|---|---|---|
| `slice-case-drafts.ts` | 72,779 | about 74,810 | one; two if the binding comes out some 190 bytes longer |
| `slice-review-copies.ts` | 72,341 | about 74,015 | one |

Both are under the 90,000 past which a contract is cut again.

## How it was checked

- By script, each of the 165 items of the source stands in exactly one paper (93 and 72). 117 are unchanged but for how a constant is declared; 48 are changed, as the page says.
- A blind check read the papers. All twelve of its findings were real and were mended. Nobody has read those mends blind.
- The papers were type-checked after the mends: no error in the two. That run finds 170 errors in other files, the same as before the mends, which were not looked into. `main` was merged in afterward without a conflict, and the type-check wasn't run again.
- No package's tests ran, since no package changed.

## Contract changes, and who must act

No contract on `main` changes. **Must act: none.** `canon merged --dry-run` raises no contract notice. The code will land as one pull request over five packages: `slice/case-drafts`, `slice/review-copies`, `app/plane`, `edge/words` and `ui/published`. The pieces of `slice/case-preparation` (wave 13) and `slice/litigation-holds` (wave 14) act at their own jobs. The page has it under "Owed by others".

## Technical decisions, as the text of a harvest map §6 item

> **`slice/case-drafts` is divided into `slice/case-drafts` and `slice/review-copies`** (25 December 2026, decided by the session that wrote the contracts, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). Two points wait for Bob, and his answers govern: `qemvg2wn7` on `vkn739` (point 3) and `q8x8b8y9a` on `fef1ad` (point 4). (1) The draft asks for its copy by one slot, and until it is filled whatever would ask it throws and changes nothing. *Tradeoff:* neither piece can land alone. (2) What a reader outside is shown is judged as the link is opened or the file saved, not as the evidence was drawn. *Tradeoff:* more is asked at each opening. (3) A telephone number or a street address in a draft's words is covered outside, unless a member wrote it down as an office's, an organization's or a place's. *Reading* of `vkn739`. *Tradeoff:* a member may be wrong about whose it is. (4) A sentence that rests on what may be shown no more, or of which that can't be told, is covered whole, and members are told which. *Tradeoff:* harmless ones are covered too. (5) Nobody acknowledges from outside a statement so covered. *Tradeoff:* a member rewords it first. (6) In a copy put back every link that was live has ended, since no digest of a secret travels. *Tradeoff:* an owner makes new ones.

Smaller ones: `NothingThere` and `ChangedFirst` go to `slice/case-drafts`, against the drawing, since it refuses by them; `draftNaming` and `draftsStating` are offered down, which the drawing lacked, so the reader's door runs three statements in turn in place of two; writing `offices` dates the copy and draws the evidence again, as any part does; `takeOutWords` leaves taking the evidence away to its caller; `over` in `draftsExpungedUnderHold` is always the project, since `kernel/store` asks of one bundle.

## Questions for Bob

Each is decided on paper as recommended while he is away (item 494):

- `qemvg2wn7` on `vkn739`: what does a reader outside see of a telephone number or a street address in a draft's sentence?
- `q8x8b8y9a` on `fef1ad`: what does a reader see of the sentences that rest on something that may be shown no more?

## Left open

- Before the family's code: wave 5's publication family (`removedFrom`, `barsOver`), `intake/inbox`, `intake/withholding`, and the jobs of waves 5 to 8 on the tests' worlds.
- `ORDER.md`, `splits/README.md` and `splits/case-drafts.md` don't have the new figures yet. What changes in each is in the page, for the coordinator. The words for the canon's entries are there for the architecture role.

## Known faults

None known in the papers. Two flaws on `main`, in code this pull request doesn't change, were raised as notices on `slice/case-drafts`, each seen in the code and not run. The papers promise the mend of each:

- `n4wt9zenx` (`grants`): after a team's copy is put back, a link that opens nothing is shown as live.
- `nk27zmq85` (`draftsWorkedAfter`): recording a reader's acknowledgment of an earlier statement isn't told as work on the draft.

## Notices

None is closed by this pull request. The papers meet these in their words, and the pull request that brings the code closes them: the two above, `np65r1p8t`, `ny036h6wr` and `ndgrh5hw6`. Two more, `n85qy7cwj` and `nhaf189te`, ask nothing new of the family, for the reasons in the page, and are closed with them.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
