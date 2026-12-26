The contracts of the three pieces that `slice/docket` is divided into, on paper, before any code moves (`docs/engineering/slices/splits/ORDER.md`, wave 10; harvest map §6 items 525, 528, 529 and 530). Documents alone: nothing under `packages/` changes.

## What it does

- **Three papers**, made from the contracts on the branches of pull requests 407 and 410, with what `main` had changed in `slice/docket`'s since, as it stood at `6292a6ffb`.
  - `slice/docket`: what members file about a published case, by which arrival each response came, whether its sender withdrew it, how each filing stands, and whether it may be published.
  - `slice/docket-inbox`: what people outside send in answer to a case and take back, and what the assistant takes for an answer, until a member acts on it.
  - `slice/docket-signing`: what an owner signs for the public docket, and what the docket still owes.
- **What is met and owed**, by whom, the order of the work and the words for the canon: `docs/engineering/slices/port/owed/w10-docket-contracts.md`.

Sizes in bytes, as the papers stand, and as a contract bound to its code (measured by a script on a stand-in for the code):

| Paper | Formatted | Bound | Checkers |
|---|---|---|---|
| `slice-docket.ts` | 87,500 | 89,427 | two |
| `slice-docket-inbox.ts` | 41,372 | 43,052 | one |
| `slice-docket-signing.ts` | 88,226 | 89,859 | two |

All are under the 90,000 past which a contract is cut again. `slice/docket` and `slice/docket-signing` are so near it that nothing is added to them without a cut first; the page names the first cut of the second.

## How it was checked

- A blind check read the papers: 17 findings and one from the page, all mended. No blind check has read the mends as a whole; whoever landed this read most of the changed text of the papers, and cleared up one sentence, on when a taking back can be settled.
- After `main` was merged in, without a conflict, the three were type-checked with every paper and contract on `main`, and with `slice/understanding`'s three papers, which use two of them. None of the six has an error. The check reports errors in six other packages' code, which this branch doesn't touch: papers stand there in place of contracts not yet landed, and the check's settings aren't the packages' own. They were not gone through one by one.
- No package's tests ran, since no package changed.

## Contract changes, and who must act

No contract on `main` changes. **Must act: none.** The code will land as two pull requests, after waves 5, 7, 8 and 9: first `slice/docket-inbox` passing on today's items, with its users; then the three pieces with `app/plane` and `edge/words`.

## Technical decisions, as the text of a harvest map §6 item

> **`slice/docket` is divided into three: `slice/docket`, `slice/docket-inbox` and `slice/docket-signing`** (25 December 2026, decided by the session that wrote the contracts, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (1) There is one way to file: `foreseeFiling`, which waits, then `fileFor` in the caller's transaction, which judges again what may have changed. *Tradeoff:* whoever files makes two calls. (2) A placing is two commits, since no transaction spans two scopes; every signed entry is kept first, and `docket-placing` finishes what a stopped call left. *Tradeoff:* for a moment an entry is public that members still read as going on. (3) A sender takes a response back by its receipt, which holds it until a member settles that (`jp8djv`; `qvhv3ar27`, open). *Tradeoff:* whoever has the receipt can hold it back. (4) A response withdrawn before it is listed stays owed until an owner places that one was withdrawn (item 546). *Tradeoff:* one more signature. (5) An arrival of which it can't be told whether a copy's original came by it is taken as the member names it. *Tradeoff:* it rests on their word. (6) `deleteForCause` is `attested`, no longer `irreversible`. *Reading* of `21ce86`: it is public and takes the member's key, and an act has one rung. (7) What was deleted under a litigation hold is told by `slice/publication`'s feed alone, to whoever placed any hold. *Tradeoff:* too many are told, never too few.

Smaller ones: who has standing, and what a sender is told, went to `slice/docket-inbox`, against the drawing, for room. The tests get a package of their own, `tools/world-docket`, for what stands beneath the docket. Two promises of today's `deleteForCause` are no longer in its paper, for room: that what rests on a deleted edition keeps naming it, and that a later edition may be published without the material and say why. The page keeps both for whoever writes the code.

## Questions for Bob

- **`qvhv3ar27`**, new, on `jp8djv`: how somebody who responded to a published case takes it back. Built on paper as option 1, by the receipt.
- `q7tgj9am9`, `q9v5vr4zg` and `qpbfggyy6` stand open, and are followed as decided there.

## Left open

- A sender who only writes that they take a response back, without the receipt, holds nothing until a member has read that and entered it. The contract says so, senders are told to keep the receipt, and `qvhv3ar27` puts it to Bob.
- `ORDER.md`, `splits/README.md` and `splits/docket.md` don't have the new figures yet. The words for each are in the page, for the coordinator, and those for the canon's entries are there for the architecture role, to be folded right before the code lands.

## Known faults

None known in the papers.

## Notices

None is closed by this pull request. The papers meet these in their words, and the pull requests that bring the code close them: `nrfdfpwrn`, `n74nm8zmk`, `naw8jef0m`, `nv5nq3h98`, `ng6t9m0y6`, `nw64wzkr0`, `nc2c5ew9c`, `nmkxs8sep`, `n0hpsbvde`, `nyfgf1s8y`, `ng4reptpa`, `n94a77hjq`, `ng4vytzhb`, `n6qvcnjc7`, `ngn8kckds`, `nk6kedcxf`, `ntsgh90b4`, `nc11kfe82`, `nvctm8q8h`, `n5cqa3wqb`, `nab5ntm9r`, `ne7b6y98g`, `nj9dh2yzk`, `n5e0wt0r1`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
