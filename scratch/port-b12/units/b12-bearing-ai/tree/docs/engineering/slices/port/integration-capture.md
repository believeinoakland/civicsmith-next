# Intake's capture: integration, second stage

22 December 2026, `claude/capture`. The first stage is `../below/integration-capture.md`; the unit's reports are `capture-port.md` and `capture-verify.md`.

## Merged

`claude/s-capture`, then `origin/main` (at pull request 206), neither with a conflict. The root references and the lockfile came out right by themselves; `pnpm install` changed nothing.

## Made here

**Nobody but the member who brought limited material in opens it, once they have left too** (`72kdx3`, `zfxwwe`; Bob, item 357 (c)). The unit was finished before that ruling and let an owner of a named project step in. `openToTeam`, `approveRedaction` (a copy opened to the team), `LimitedDocument.mayOpen` and the judge given to `kernel/record` now ask only who brought it in. Both acts lose `projects_unreadable`, since no project is read to judge them; no other package's code uses either.

## Checked

The tree type-checks (86 of 86) with `main` in it; `intake/capture`, the one package changed here, again after its change. Biome is clean on it. Run: `intake/capture` alone, 145 passed. `kernel/record` and `slice/looks` were changed by `main` and by this branch, in different places (in looks, one comment); `ci` runs them with the rest.

## The hold on this merge

`../../../harvest/HANDOFF.md` holds the merge of `intake/capture` to three rulings of Bob's:

| Ruling | State |
|---|---|
| `8rmqvz`, item 351 (c): a redacted document's original stays as it is | met |
| `zfxwwe`, `72kdx3`, item 357 (c): nobody opens limited material once its member has left; before leaving, they hand it to another member of its projects | the first half met; **the handing on is not built** (a new act, and the count of what a member holds, for whoever removes them) |
| `72kdx3`, item 351 (e): material limited afterward | **not built.** It needs `kernel/record` to restrict a bundle it holds, and Bob's answer to `qqns9h8cy` |

So the pull request is opened without auto-merge. *Recommended to the coordinator:* let it merge as it is, and give the two acts to one unit after it. The contract on `main` promises neither, no copy is installed, and what is here does nothing that the three rulings forbid; `file-safety`, `sources`, `acquisition` and the five slices wait on it.

## Decisions, as text for a harvest map §6 item

Decided by the session under Bob's delegation (items 208 and 243). The unit's twelve stand in `capture-port.md`, the first stage's three in its report, two of them with folds still to be made (`5d3t3q`, `pv4be6`). To add:

1. **A page's link is no citation that stops a retirement** (`gse9ge`): retiring a document removes the links to it first. *Fold:* say so in `gse9ge`. *Tradeoff:* a page that links to a retired document no longer names it as held.
2. **No owner opens limited material, and none opens a redacted copy of it to the team,** from now on and not only once the handing on is built. *Tradeoff:* until then, material whose member has left stays with its projects for good.

Nothing here is only Bob's, so there is no `FOR-BOB-capture.md`.

## Left

- **`intake/capture`, next unit:** the two acts above (notice `n8hbkyrtj`); a site with only `http` (`n563rcrbp`), after `intake/fetch`; the rest of `../contracts/intake-next.md`, section 1, and the points of item 345. Of its point 17, whom to ask is now the member alone.
- **`intake/file-safety`'s contract:** `AskOf` still offers "an owner of one of these projects" once the member has left; item 357 (c) ends that.
- **The edge:** words for the codes the contract gained.
- **The composition root:** what `capture-port.md` lists.
- **Notices to close when this merges.** `intake/capture`: `nwyneesnx`, `ntkkahrfx`, `n8nf2vd9x`, `ndzcj3xan`, `njfa74pmr`, `n0m565jz4`, `n9e4rfk46`, `njdrzrhq5`, `n6f3b4ynw`, `nf8801v3d`, `n40zesrgg`, `nkmfmp6ba`. `kernel/provenance`: `nj0dj75my`, `nm5behf5p`, `njw8080hk`. `slice/looks`: `n2ggf4dbf`, `na6r19815`, `nmgnmj1w8`.
- **Opened since on `intake/capture`, read here:** `nf6yt7mbw` (who takes over a sweep), `ndhyegcr6` (a register's file), `nxmdvnenf` (what one part of a file may hold) and `n1b3pkzc4` (what hangs on the alarm) ask nothing of its code; close them with the others. `np6kmwc9j` (our own browser tool) belongs with that tool's unit.
