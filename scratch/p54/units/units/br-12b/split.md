# Dividing `slice/case-document` before notices unit 12b

By docs/engineering/slices/contracts/DESIGN-BRIEF.md, for item 528. Read on `origin/claude/br-joint-36` at 19b59ca0f, 30 December 2026. No code; nothing was run. Sizes are bytes of `contract.ts`; who uses which item was read from the import statements of every package.

## In short

1. **The format's fixed words and the text of the grading method leave** for a new package beneath, `slice/case-words`: 21,985 bytes. `slice/case-document` falls from 97,369 to about **75,000**; the new one has about **24,500**.
2. **One package outside changes:** `tool/case-checker`, which 12b opens anyway. Nobody else uses those items.
3. **`slice/case-facts` isn't divided now.** It is at 97,952 and gains about 450 with 12b and 200 to 300 with 15; 13 A and B add nothing. That fits, and a few comments shortened as it is opened make room. The line for later is drawn in §5.
4. **It is the first commit of 12b, and no pull request of its own.** Then it costs one small suite more, and nothing runs twice.

## 1. Would shorter comments do instead?

For `slice/case-document` 2,631 bytes are free.

| Unit | Adds, about |
|---|---|
| 12b: `events`, `ends`, five words | 640 |
| 13 A and B: words of the marking, two or three | 300 |
| 13 C: `OpenWords` on a rule, with its words | 1,300 |
| 15: words for a timestamp over an archive | 100 |
| **Together** | **2,340** |
| 6c: the act undone, in the form of a case | not designed; surely more than the 290 left |

**For 12b and 13 together, yes, just:** even without shortening. With 40,156 bytes of comments, two or three thousand could still be cut. **But it is the wrong way:** 6c would force the division right after, in a package that by then can't take a sentence more; and each writer until then spends time on finding bytes. The division costs less now, while 12b opens both packages it touches, than later in a unit that doesn't.

## 2. The three lines that were looked at

| Line | Moves | Packages outside that change | Verdict |
|---|---|---|---|
| **A. The format's words:** `FixedLabel`, `FixedWordKey`, `fixedWords`, `gradingMethodText` | 21,985 | **1:** tool/case-checker | **Recommended** |
| B. What was determined, and what came of it (lines 234 to 535: `CaseRule`, `CaseDetermination`, `CaseOutcome`, `LeftOutOfCase` and what reads them) | 21,173 | 11: case-checks, case-judging, case-check-forms, review-copies, success-records, publication, public-read, import-keeping, tool/case-checker, ui/case, ui/published | Changes most of what 12b opens, and more. `Cite`, on which it stands, would have to go beneath with it |
| C. The complete edition and the page, above the types | under 6,000 | 5 or more | Too little. Both are written by one body of code (`src/content.ts`), so the line would cut through it |

A is the cleanest: the words are a table that nothing in the case turns on, and each is asked for by its key alone.

## 3. What `slice/case-words` is

It holds what a published case says in the format's own voice, version by version, and nothing of any case.

| Item | From | Note |
|---|---|---|
| `FixedLabel`, `FixedWordKey` | lines 1131 to 1715 | |
| `fixedWords` | 1717 to 1724 | src/words.ts, 68,828 bytes, moves whole |
| `gradingMethodText` | 1726 to 1731 | src/method-text.ts, 5,751 bytes, moves whole |
| `Say`, `sayIn` | src/words.ts, promised by nobody today | become part of the contract, since five files of slice/case-document speak through them |

**Beneath it,** as far as its keys need them: slice/case-facts, slice/basis, found/calc, found/civil-time, found/passages, found/rule-questions, kernel/grammar: all pure and all beneath slice/case-document today. **Above it:** slice/case-document and tool/case-checker. It never imports slice/case-document.

**The one thing that isn't clean.** `FixedWordKey` is built today from about 18 closed lists that stay in slice/case-document (`StatementKind`, `FindingRole`, `EditionSection`, `ContradictionStanding`, `CaseOutcome["is"]`, `NamedPerson["basis"]` and the like). Beneath, it can't name those types, so it writes their words out: about 1,200 bytes. *What keeps the two alike:* slice/case-document asks for a word by a key made of its own type, as ``say(`statement.${kind}`)``, so a kind added there without its word doesn't compile. *What nothing notices:* a word left over after its kind is gone, which is harmless.

`EditionSection` and `EDITION_SECTIONS` stay: the order of the page is the page's. `CaseFormat` stays too, with `CASE_FORMAT`; slice/case-words names the version it takes by its own word, `"civicsmith-case/1"`, and a second format wouldn't compile in slice/case-document until its words are there.

## 4. What changes, package by package

| Package | Change |
|---|---|
| slice/case-words | New: package.json, the two tsconfig.json, CLAUDE.md, contract.ts, the two files moved, and one small test: every word has a text, and no `{place}` is malformed |
| slice/case-document | The items go; src/content.ts, rules.ts, edition.ts, page.ts and evidence.ts import from the new package; one dependency and one reference; in its tests seven files take `fixedWords` from there. Its imports of types used by the keys alone go |
| tool/case-checker | `fixedWords` in src/program.ts and test/program.test.ts, `gradingMethodText` in src/specification.ts and test/specification.test.ts; one dependency and reference. Line 83 of the specification names `fixedWords` and `writeCaseDocument` as published "with the format's source": still true |
| tsconfig.json at the root, pnpm-lock.yaml | One entry each. The lockfile's is written by hand, on the pattern of the one of `packages/slice/use-counts`; then `pnpm install --frozen-lockfile` alone |
| Everybody else | Nothing. app/plane, slice/publication and slice/docket-signing take `writeCompleteEdition`, `listsOf` and the like, which stay |

**Cost in runs.** The record counts the items a package uses, not the package. Moving these two changes nobody's items but the checker's. So: one new suite, slice/case-words, a second or two; slice/case-document and tool/case-checker once, as 12b runs them anyway. As a pull request of its own both would run twice, for nothing.

**Cost in work:** about 25,000 tokens, most of it moving text. **The canon needs** an entry for the package, and `f2amss` says no longer that the fixed words are slice/case-document's: for Arch, in the pull request's description. `canon package-keys` is run for both.

**Room afterwards:** 25,000 bytes in slice/case-document and 75,000 in slice/case-words, enough for 12b, 13, 15 and 6c. Should slice/case-document fill up again, line B is next.

## 5. `slice/case-facts`

97,952 now; about 98,400 with 12b, 98,700 with 15. By design-13 neither its facts nor `OpenWords` go there. So it isn't divided for these units. Whoever opens it may shorten comments, of which it has 49,399 bytes, should the two units need more than this.

**The line for later: the calculations** (lines 1022 to 1413, 23,920 bytes) leave for `slice/case-calculations`, *above* slice/case-facts, since they use `Credit` and `CaseMoment` and nothing there uses them but `DATA_NESTING`, which stays. Outside, seven packages change their imports: slice/case-document, case-checks, case-judging, case-evidence, publication (its tests), import-keeping and tool/case-checker. slice/case-facts would have about 74,000. It is due with the first unit that would bring it past 99,000: by today's papers 6c. It is worth doing in 12b only if 6c is to be written straight after.

## 6. The other points of the brief

- **Facts asked for in more than one place:** the wording of a published case. One holder after the split: slice/case-words, but for `civicsmithSays` and `actCalled` of slice/case-facts, which make sentences out of facts and stay. ui/published keeps words of its own in edge/words that repeat the fixed ones ("Each fixed sentence here is the one the signed text has", src/left-out.ts): nothing holds the two alike today, and this split neither mends nor worsens it.
- **States, spellings, two acts that meet:** none. The package is pure and holds a table.
- **What the contract contradicts:** nothing found that must be settled before code. Two slips in packages that 12b opens, to mend there: in slice/case-checks the comment of `CasePins` has a sentence that breaks off ("which reads nothing in its evidence stands beside it"); in slice/case-drafts `NameStands` has one canon line twice.
- **Bob's to decide:** nothing. No member sees any of it.
- **Test first:** the one of slice/case-words. That the page is byte for byte the same is held by the tests of slice/case-document that write a page and read it back.
- **Where a piece would be split again:** neither comes near being compacted.

## 7. Order

Part 1 of 12b (design.md §8) begins with it: the split alone, typechecked, committed; then the new fields and words, in the packages where they then belong.
