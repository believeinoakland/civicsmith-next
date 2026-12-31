# Integration: the published record, its public door and the weekly seal

Two stages on one branch. The first brought in `slice/publication`; the second is at the end.

## First stage: `slice/publication`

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

## Second stage: the public door, the weekly seal and the case format

22 December 2026. `claude/s-public-read` (`96c4aa4`), `claude/s-network` (`5a418ee`) and `claude/s-case-seals` (`b669514`) merged in that order without a conflict. `tsconfig.json` and `pnpm-lock.yaml` needed no change after `pnpm install`.

### How it was checked

- The whole tree type-checks (66 tasks), and Biome is clean on the four packages changed here.
- Tests were run once, for those four alone: `slice/publication` 72, `slice/public-read` 76, `slice/network` 59, `substrate/analysis` 111, all passing. No package was changed by two of the branches. `ci` runs the rest.

### Changed here

| Package | Change | From |
|---|---|---|
| `slice/publication` | A manifest is refused, and each archive that holds it, while an order withholds a finding's key or a document's digest that its paths state, or the whole edition | `public-read-port.md`, for `slice/publication` |
| `slice/publication` | `ShownDocument.signature` is `null` where an order withholds the signature's own file | the same |
| `slice/public-read` | Gives the case's signature as `slice/publication` answers it, and no longer judges it again | the same |
| `slice/network` | `sealsBehind` tells of a late week only from the first of the month after its 14 days ran out | V8 of `network-verify.md` |
| `substrate/analysis` | A calculation over another's figure carries that one's flag for transfers between funds and its count of withdrawn facts | `case-seals-port.md` |

`main` (pull request 160) gave `kernel/store` a third kind of file, the derived ones, where the first stage had added `fileKindOf`. One test conflicted; it now proves the kind of all three. That package's 158 tests pass, and the merged tree type-checks.

Each change in the table has a test. One test of `slice/publication` asserted the opposite of the first row, for an edition withheld whole: that its manifest is still served, since it "lists digests alone". It also lists paths, which are made with findings' keys, so the test now asserts that it is refused.

### Technical questions decided

Text for a harvest map §6 item, "decided by the session under Bob's delegation, items 208 and 243":

1. **When a manifest is withheld** (`t5w5rx`): while an order withholds a key or a digest that its paths state, or the whole edition. Its digest is still given. *Tradeoff:* a reader can't check the edition's other files against its list until the order ends, against the withheld key being read in a path.
2. **When administrators learn that a week is long without its proof** (`nvzqqy`, `m3nb22`; V8): as a month begins, and not on the day its 14 days run out. *Tradeoff:* they are told up to a month later. *Limit:* they still learn that somebody worked in one of about a month's weeks, which nothing short of silence would avoid. The operator's log is told at once, as before.
3. **Withdrawn facts of a calculation taken as an input** (`s0qr67`, `1mzf2x`): counted once for each input that has them, as money facts given twice already are. *Tradeoff:* one fact reached by two inputs counts twice, against zero being stated where there were some. A published case counts each once, which `slice/case-preparation` does when written.
4. **The checker doesn't compare several openings of one week** (`t3ek38`; question 2 of `case-seals-port.md`): it says that it did not. *Tradeoff:* two parts that contradict each other pass one by one, each with that said beside it.
5. **A case's own id is read in any form the grammar takes** (`a7ncz0`; question 3 there): *Tradeoff:* a case with an old form of id opens, though none is made so now.

The decisions listed in `public-read-port.md`, `network-port.md` and `case-seals-port.md` stand as written there, each with its tradeoff, and belong in the same item.

### Left for other packages

| Package | Change |
|---|---|
| `intake/fetch` | When it is written: one test in `slice/network` that starts with it and stamps a week, and one in `slice/public-read` that checks a domain. Until then, asking for a timestamp and claiming a domain throw, and the build warns of the missing items |
| `slice/public-read` | One test over the real `openingsAfter`. It needs a week that is stamped, so it waits for the same |
| The composition root | Registers `PUBLICATION_READINGS`, `PUBLIC_READ_READINGS` and `NETWORK_READINGS`, and logs `sealHealth` |
| `slice/case-preparation` | Judges `calculation_misstated`; gives `moneyFacts` through other calculations, each withdrawn fact counted once |
| `edge/words` | Words for the feed, for each `seal.limit.*` and `seal.line.*`, and for `not_judged.calculation_misstated` |
| `slice/case-document` | One home for the list of fields that name a record, which `slice/publication` (`namesOf`) and `tool/case-checker` (`recordsNamed`) each keep now |

### For the coordinator

**Should a published case also state a calculation's kind, its method note, and whether a second member checked its workbook?** (`pn8y9a`, `zwwx4j`, `9aeeeh`, `2cw2bn`.) The format is permanent once a first case is published, so this must be settled before then. *For:* `9aeeeh` calls the check "disclosed", and `2cw2bn` asks for the methodology. *Against:* no entry says that a member's note is published, and publishing it is a change that members would see. *Recommended:* state all three, the note shown to its author before it is signed. If the canon is not enough to settle it, it is Bob's.

### For Bob

Nothing new. The one question in `FOR-BOB-slices-pub.md` still waits, and has not been raised in the canon viewer.
