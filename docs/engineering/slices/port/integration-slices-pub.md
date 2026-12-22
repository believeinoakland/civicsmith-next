# Integration: `slice/publication`, the implementation

22 December 2026, branch `claude/slices-pub`. `claude/s-publication` (`234579d`) merged without a conflict; `tsconfig.json` and `pnpm-lock.yaml` needed no change after `pnpm install`. The branch starts from pull request 155. `main` has since moved (pull requests 156 to 159: documents, canon folds and `fleet/file-scanner`) and is not merged in; a trial merge shows no conflict.

## How it was checked

- The whole tree type-checks (66 tasks), and Biome is clean on `slice/publication`.
- `slice/publication`'s tests were run, since it was changed here: they pass, with one case added. `kernel/store` was changed by this one branch alone, which reports its tests passing, so they were not run again. `ci` runs those, and the tests of every other package that uses it.

## Changed here

`slice/publication`: an order over a whole edition, or over its signed text, also withholds what the next edition, already published, says of it (V9 of `publication-verify.md`). `OrderedPart`'s comment says so. `slice/public-read` uses that type; its users get a notice when this merges.

## Technical questions decided

Text for a harvest map §6 item, "decided by the session under Bob's delegation, items 208 and 243":

1. **What the next edition says of one withheld whole** (`t5w5rx`; V9): its title, and each finding's claim, role and strength, are withheld there too, by the same order. They are the withheld edition's own words, and an edition published after the order already says them so. What the next edition says of its own stays. *Tradeoff:* a later edition that no order names is stamped and shown in part, against words that a court withheld being read one page on.
2. **How many files one request may ask the store for** (`m6fqwb`; V12): the composition root sets the Worker's `limits.subrequests` above 20,000, the most files a case may have, with room for the rest of the request. `readyEdition` stays one step. *Tradeoff:* a setting that every installation must carry, against a step resumed over sizes that something would have to keep before publication. **Not verified:** Cloudflare's current maximum, since its site can't be reached from this session. If it is lower, the step must be made resumable.
3. **An id drawn alone is recorded in the head** (`d6fmy1`, `m86wyg`; V4): `kernel/store` writes the record of such a commit beside the ledger of ids, and not in the caller's scope. *Tradeoff:* a caller's own scope no longer shows that it drew an id, against a public scope that tells how many cases were prepared.

The ten decisions in `publication-port.md` stand as listed there, each with its tradeoff, and belong in the same item. Decision 5 is as V6 changed it.

## Left for other packages

| Package | Change |
|---|---|
| The composition root | Sets the bound of point 2, after checking Cloudflare's maximum; registers `PUBLICATION_READINGS` |
| `slice/public-read` | Shows a `WithheldLink` in a link's place, and an edition whose account of the one before is withheld |

## For Bob

One question, in `FOR-BOB-slices-pub.md`. It joins the two that `publication-port.md` lists. It has not been raised in the canon viewer. The question on destroying a published file still waits for his answer.
