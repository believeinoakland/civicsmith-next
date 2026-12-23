# Contract lookup

Branch `claude/contract-lookup`, 23 December 2026, from `claude/build-checks` at `1252c21f`. Mode: a change to the repository's tools (harvest map §6 item 420).

## What was done

| Part | Now |
|---|---|
| Discover | `canon outline <package>`: the contract's head, and each item in a line (name, kind, first sentence). `canon outline --for <package> <words...>`: the items that hold the words, among the packages it declares, its tests' included |
| Understand | `canon item <package> <item>... [<package> <item>...]`: items in full, the declarations of the same contract they refer to one level deep, the rest named with the package it is in, the head's rules they depend on, and their section's prose |
| Use | `canon uses <package> <item>`. It asks the canon, so it shows `main` as last synced, and needs the network |
| Prompts | The building skill (looking up; writing comments that stand alone), the porting skill, `units.js`, and `level.js`, which holds the same three sentences |
| Record | Item 420, its index line, and `next free: 421` |

The code is `tools/canon/cli/contracts.mjs`. `outline` and `item` run before the canon's client is made, so they need no address, token or network. A package's key is found in the `CLAUDE.md` files. I ran the reading over all 102 contracts (10,698 items).

`canon outline` changed: it printed each item's whole type, and now prints its kind. The type is in `canon item`.

## Measured, once: what a builder of `slice/case-preparation` reads

Tokens are counted as characters divided by 4, as the figure of 16,000 a contract is. No tokenizer was used.

| | Tokens |
|---|---|
| Its 39 providers' contracts, whole | 904,700 |
| 333 items by `canon item`, one call | 117,000 |
| of which: the items; what they refer to; the heads | 52,400; 50,000; 10,400 |
| 42 searches, 20 lines each | 37,200 |
| **By the lookup, together** | **154,100: 17% of the whole** |
| For comparison: every provider's outline | 229,300 |

- **This is above the discussion session's estimate** of 50,000 to 90,000. I counted 333 items, and the task's average is 206 for a slice. At 351 tokens an item, 206 would be about 72,000, and 110,000 with the searches. `slice/case-document` alone takes about 25,000, since a case's whole form is needed there.
- **The 333 items are partly my choice.** 121 are the types its contract imports, which is exact. 212 are functions and ops I picked from the names in those contracts, since the package has no code yet.
- **Search is the weak part.** My 42 searches were plain guesses, and their first 20 lines showed 76 of the 212 functions. A builder who knows the entries will search better, but should expect to search again, or to outline the providers it uses most. Outlining all of them costs more than the rest together.

## Tests

None ported: the old repository had no such tool. `test/contracts.test.mjs` is new, with 12. One outline test and one assertion left `checks.test.mjs`: they asserted the old print, and the new file proves the new one. The canon tool's 74 were run at the end and passed. No package changed, so no package's type-check or tests were run. Biome's settings leave out `tools/canon`, so nothing checks its style.

## Contract changes

None. Notices taken: none, since no package changed.

## Decisions

- **A rule of the head has a name:** a paragraph beginning `// Rule: <name>. `, pointed to by `(rule: <name>)`. No contract names its rules today. *Tradeoff:* one more form to learn; prose can't be followed surely.
- **A head that names no rule is given whole,** about 240 tokens on average. *Tradeoff:* it repeats with each call. Leaving it out would hide rules such as what a caller who may not see something is told. Once a head names one rule, its unnamed paragraphs show only in the outline, so whoever names one should name all that matter.
- **The types shown keep their whole comments,** since a refusal code's meaning stands there. *Tradeoff:* about half of what is read.
- **An item's citations are given as keys,** without titles, which saves about 11,000 tokens of the 333 items. *Tradeoff:* `canon show` tells the title.
- **A line is cut at 200 characters and a search at 20 lines;** what can be called comes before types. `--all` and `--json` give the rest. *Tradeoff:* a good match may be line 21; the count of the rest is told.
- **`contractItems` stays as it is** beside the new reading: it makes the text by which a contract change is noticed, and changing it would raise notices everywhere.

## For the coordinator

- **Question `qmrg61ske`** (what "short" means for a contract, item 132, on `pg6v0z`) is still open with Bob, raised by build-checks. Item 420 answers most of it, close to its option A: a contract is read by lookup, so its length costs a builder little. I left it for you to put to him or close.
- **Item 420's record** has Bob's words as my task gave them. I did not see the discussion session's own text, and the record says so: replace that part if you have it.
- **Technical, a recommendation:** fold into `xh1y8s` that an item's comment stands on its own or names the rule it depends on. It is in the building skill alone now.
- **Before landing,** merge `main` in once `claude/build-checks` is there. Its own handoff edit and this one touch the same line (`next free`), and `claude/ci-once` and `claude/tests-fast` touch `units.js`: three sentences changed here.
- A new worktree needs `npm ci` in `tools/canon` before `outline` or `item`; without it they say so. The building skill says it too.
