# `edge/words`: notes on the contract

Written with the package, 23 December 2026. What it is and how a word is added: its `CLAUDE.md`. What was done: `../port/e-words-port.md`.

## Choices, with their tradeoffs

1. **A vocabulary for each package, and one more for each type in which a code means something else.** `codeWord("looks", code)`. *Against:* a screen must name the vocabulary. *Instead of:* one flat list by code, where `held` or `present` would have to mean one thing; or one for each of 1,200 types, most of a single code.
2. **A code of another package that stands in an answer has its words once,** in its own package's vocabulary; `ELSEWHERE` names it. A screen asks the vocabulary of the value it holds and needs no knowledge of this.
3. **Bound three ways.** The type-check, for refusals and the types a package's answers are made of. The ops and kinds of item themselves, read as they run, for acts and items, since their names are values. The contracts' text, for a type nobody told this package of. *Against:* the third reads TypeScript with a small scanner of its own; it was compared once with the compiler's own reading over every contract, and differs only where a type's parameter names it.
4. **Every package is a dependency, those with no code among the development ones.** So `ci` runs this test on the pull request that gives a package its code, and it fails until the words come with it. *Against:* every slice's pull request runs this package's type-check and tests, about 10 seconds here.
5. **A refusal has one sentence and one recommendation, with two exceptions:** a package that means something else by the code has its own pair, and an act the general recommendation doesn't fit has its own (`remedies.ts`). *Against* writing one for each act and code, some 9,000 pairs: they would repeat each other, and each would have to be translated.
6. **`nothingWritten` is one word**, shown with an act's refusal, where the old words ended each sentence with "Nothing was changed."
7. **`say` throws for a value that is missing.** A gap in a sentence is a defect a test meets. A translation can't cause it: one that names a placeholder the English lacks is passed over for the English.
8. **Keys are made of the packages' own codes.** A code renamed changes its key, and a translation of it is lost. No team has translations yet; once they do, a code that a person meets is renamed only with its key kept.
9. **What a published case says stays with `slice/case-document`** (`19f91f`), so a finding's heading in the case and on a screen may differ in words.
10. **The whole list is about 900 KB of text,** a third or less once compressed. It is one module. If the interface must load less, `src/list.ts` is the place to divide it, by the first part of the key.

## What others must do

| Who | What |
| --- | --- |
| Every unit that gives a package its code | Write its words in `packages/edge/words`, in the same change: its acts, items, refusals and types. `test/bound.test.ts` says which are missing. For `slice/action`, `import`, `determinations`, `projects` and `filings`, the codes that packages already built pass on are worded |
| `ui/*` (`e-ui`) | Add each screen's sentences to `src/words/screens.ts`. Say a refusal with `refusalWords`, given the op's description; show the items it names, and `nothingWritten` for an act. Escape what `say` returns. The old list's 7,885 screen words, 486 of the installer and 359 of the wizards were not carried: each belongs to a screen to be built, and the old list is where to look first |
| `dist/bundler`, `dist/installer` | `CHECKER_WORDS` and `TEAM_COPY_WORDS` to the two programs |
| `app/plane` | `FEED_WORDS` to `writeFeed` |
| Packages that raise items | State in the contract the values that come with each code. They are in the code alone today, so a sentence can't be checked against them; `test/say.test.ts` lists the seven used |
| `slice/action`, `slice/assistant` | Their pages of the old list hold wording to look at first (`action-*`, `agent-*`) |

## What a person would meet that the canon does not state

**Settled**
- A refusal of something held that the caller may not see reads as one of something that never was: "There is no such document that you can see" (`2bsz3c`).
- A starter letter says that it needs competent review before filing until a lawyer has reviewed it (`mnvwe4`; `q5epdvcbv` is open on when the label goes, and the words are in one place, `filings.starter`).
- "Machine work", never "AI", labels what the assistant made (`wjc65w`). "AI" is said only of an AI a member chooses, connects, tests or keeps material from.

**Decided by the session**
- A code this list has no words for is told by its code, with what to do. *Tradeoff:* a member reads a code; the alternative hides that anything was refused for a reason.
- The note for each grade is the same sentence, the one approved for all four. The canon has no words for a B or a C by itself.
- The three tiers of risk are said in the canon's own words (`pnhs15`).

**Truly Bob's:** none found. No sentence here has been read by him but the fixed terms', carried from the wording he approved; he may want to read `refusals.ts` and `acts.ts`.
