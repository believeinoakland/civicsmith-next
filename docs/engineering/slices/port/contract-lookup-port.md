# Contract lookup

**Measured, for a builder of `slice/case-preparation`:** its 39 providers' contracts are 904,700 tokens read whole. By the lookup it reads about 154,100, or 17%: 117,000 for 333 items in full and 37,200 for 42 searches. The discussion session had estimated 50,000 to 90,000. Tokens are characters divided by 4, and 212 of the 333 items are the builder's own guess at what it would need ([how](#measured-once-what-a-builder-of-slicecase-preparation-reads)).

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
- **A head that names no rule is given whole,** about 240 tokens on average. *Tradeoff:* it repeats with each call. Leaving it out would hide rules such as what a caller who may not see something is told. What a head says before its first rule is given always (V4, below).
- **The types shown keep their whole comments,** since a refusal code's meaning stands there. *Tradeoff:* about half of what is read.
- **An item's citations are given as keys,** without titles, which saves about 11,000 tokens of the 333 items. *Tradeoff:* `canon show` tells the title.
- **A line is cut at 200 characters and a search at 20 lines;** what can be called comes before types. `--all` and `--json` give the rest. *Tradeoff:* a good match may be line 21; the count of the rest is told.
- **`contractItems` stays as it is** beside the new reading: it makes the text by which a contract change is noticed, and changing it would raise notices everywhere.

## For the coordinator

- **Question `qmrg61ske`** (what "short" means for a contract, item 132, on `pg6v0z`) is still open with Bob, raised by build-checks. Its text describes `canon outline` as it was before this change (types printed, about half a contract's length). Item 420 answers most of it, close to its option A: a contract is read by lookup, so its length costs a builder little. I left it for you to put to him or close.
- **Item 420's record** has Bob's words as my task gave them. I did not see the discussion session's own text, and the record says so: replace that part if you have it.
- **Technical, a recommendation:** fold into `xh1y8s` that an item's comment stands on its own or names the rule it depends on. It is in the building skill alone now.
- A new worktree needs `npm ci` in `tools/canon` before `outline` or `item`; without it they say so. The building skill says it too.

## Fixes

23 December 2026, from [the blind verification](contract-lookup-verify.md). Each finding was checked against the code and the contracts: 13 fixed, none rejected. Contract changes: none, and no package changed.

| Finding | | Why, and what is so now |
|---|---|---|
| V1 | fixed | Real. A section's prose that says it covers "the next section", or "this section and the next two", comes with those sections' items: `beginRestoration`, `writePage` and `makeManifest` now show `class_refused`. Earlier sections whose prose isn't given are named, so other wordings aren't lost silently |
| V2 | fixed | Real. A pointer is read from every comment inside a declaration, and only from comments, since `(rule: Name)` can be a parameter |
| V3 | fixed | Real. A rule goes on until the next one, its text may begin on the next line, and the rules it points to come too |
| V4 | fixed | Real. What the head says before its first rule always comes, as nothing can point to it |
| V5 | fixed | Real. The prose of a shown type's section comes with it: `readAgain` shows the table of states |
| V6 | fixed | Real. A one-letter word and an acronym are parts of a name; all 61 `…A<Word>` names are now found by name on that word |
| V7 | fixed | Real. Call signatures, and the contract's own aliases and interfaces, are followed: `fileKey`, `openFiles` and `cutAfterTag` are functions. An alias from another contract isn't followed; none of today's names a function |
| V8 | fixed | Real. The name is checked unless a use of the item itself is found: `uses kernel/store Nonsense` is refused |
| V9 | fixed | Real. The binding is left out and the line says that the contract declares no type for it. A name that only the package's own files declare is told apart from other contracts', without its file |
| V10 | fixed | Real. A value that the contract gives stands; only what binds an item to code is left out |
| V11 | fixed | Real. A renamed re-export is named as the other contract names it, and a type reached through `import * as` is named |
| V12 | fixed | Real. Any package of the call can be named by its key |
| V13 | fixed | Eight tests are new, and two are extended (a second package by its key; a wrong name beside a `*` use) |

- **Found while fixing:** a comment that ended a section, just before the next section's line, was taken as the next section's. Mended, with a test.
- **Two assertions changed,** both to expect more: V4 brings the head's opening paragraph with an item.
- **The README and the building skill** say how a rule ends, that general paragraphs go before the first rule, and how a section's prose says that it covers later ones.
- **For the measured figures above:** answers grow a little where a section has prose (10 sections in all contracts). I did not measure the 333 items again.
- **For the owner of `kernel/store` and `found/jurisdictions`,** when next changed: `FILE_PART_MIN` and 18 lists of `found/jurisdictions` are exported without a type, so the lookup can't tell theirs.
- **Tests:** `tools/canon`'s, once each after the last change: all pass.
- **Questions for Bob:** none.

## Landing

23 December 2026.

- **After `claude/build-checks`** (pull request 325), on which this stands. Its own fixes to `canon outline` came meanwhile: that a first sentence ends at neither a colon nor an abbreviation is taken over, with its cases; its print of each item's type is replaced, since `canon item` gives the type, and so are its two tests of that print.
- **Checked:** `main` merged in, the tree type-checks, and `tools/canon`'s 91 tests pass, run once since both sides had changed it.
- **Decided:** what an item's comment must say stays in the building skill, and its fold into `xh1y8s` is left to the architecture role. The lists of `kernel/store` and `found/jurisdictions` exported without a type wait until those packages are next changed, as neither is wrong today.
- **Questions for Bob:** none new. `qmrg61ske`, above, was already raised.
- **Contract notices:** none met. No contract changed, and the lookup answers no open notice.

### Text for harvest map §6 (its number comes from the discussion session)

**How the contract lookup reads a contract** (decided by the session that built it, 23 December 2026, under Bob's delegation, item 208; it carries out item 420). (1) `canon outline` and `canon item` read the contract file in the builder's own checkout, without the network, so an unmerged change shows; `canon uses` asks the canon, so it shows `main` as last synced. (2) `canon item` gives an item with its whole comment, the declarations of the same contract it refers to, one level deep, and names the rest. (3) A rule many items share is a paragraph of the file's head that begins `// Rule: <name>. `, and a comment depends on it by `(rule: <name>)`. A head that names no rule is given whole, and so is what stands before the first rule. (4) The prose of a section comes with its items, and covers later sections only where it says so, by "this section and the next two". (5) A search shows 20 lines and tells how many are left. *Main tradeoff:* a builder can miss an item or a rule it didn't think to look for, against reading 904,700 tokens of contracts whole where the lookup gives about 154,100 (`slice/case-preparation`, 39 providers, measured once). *Reading, for Bob to overturn:* the types shown keep their whole comments, about half of what is read, since a refusal's meaning stands there. Reasoning: [`contract-lookup-port.md`](../../engineering/slices/port/contract-lookup-port.md).
