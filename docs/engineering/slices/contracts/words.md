# `edge/words`: notes on the contract

Written with the package, 23 December 2026. What it is and how a word is added: its `CLAUDE.md`. What was done: `../port/e-words-port.md`.

## Choices, with their tradeoffs

1. **A vocabulary for each package, and one more for each type in which a code means something else.** `codeWord("looks", code)`. *Against:* a screen must name the vocabulary. *Instead of:* one flat list by code, where `held` or `present` would have to mean one thing; or one for each of 1,200 types, most of a single code.
2. **A code of another package that stands in an answer has its words once,** in its own package's vocabulary; `ELSEWHERE` names it. A screen asks the vocabulary of the value it holds and needs no knowledge of this.
3. **Bound three ways.** The type-check, for refusals and the types a package's answers are made of. The ops and kinds of item themselves, read as they run, for acts and items, since their names are values. The contracts' text, for a type nobody told this package of. The third reads each type, exported or not, and each op's answer, with a small scanner of its own, and asks whose words its codes have: the vocabulary that names the type, the package's own ops (whose codes the compiler gives), its items, or a list a session read (`test/read.ts`, `test/unmet-types.ts`). *Against:* the lists have to be kept, some 1,300 names. *Instead of:* taking the same text anywhere as enough, by which a new code went unnoticed.
4. **Every package below the edges is a dependency, those with no code among the development ones.** So `ci` runs this test on the pull request that gives a package its code, and it fails until the words come with it. *Against:* every slice's pull request runs this package's type-check and tests, about 10 seconds here.
5. **An act's recommendation is held once where several acts share it.** `bectt8` has each act keep its own remedy. Every one of the 4,534 pairs of an act and a code has one; where the same thing is to be done whichever act was refused, the sentence is held with the condition, and an act it doesn't fit has its own (`remedies.ts`, 39 pairs in 32 acts). 445 of the 885 codes belong to one act, so theirs is that act's by itself; the others were read against every act that gives them, but for the 15 or so that more than 60 acts give, read by the code alone. *Against* a separate sentence for each pair: the same words thousands of times over, each to be translated and able to drift. A package that means something else by a code has its own pair.
6. **`nothingWritten` is one word**, shown with an act's refusal, where the old words ended each sentence with "Nothing was changed."
7. **`say` throws for a value that is missing.** A gap in a sentence is a defect a test meets. A translation can't cause it: one that names a placeholder the English lacks is passed over for the English.
8. **Keys are made of the packages' own codes.** A code renamed changes its key, and a translation of it is lost. No team has translations yet; once they do, a code that a person meets is renamed only with its key kept.
9. **What a published case says stays with `slice/case-document`** (`19f91f`), so a finding's heading in the case and on a screen may differ in words.
10. **A fixed term is one key.** A code for "Undetermined", "Withheld", "Machine work", a grade or a scale leads to the mark's key, so no translation can say it two ways. *Against:* a word spelled as a mark by chance has to be listed (`OTHER_MEANINGS`, five).
11. **The list is made as the module loads,** so nothing changes between requests (`kr2j97`). *Against:* a few milliseconds of start-up wherever it is loaded.
12. **The whole list is about 900 KB of text,** a third or less once compressed. It is one module. If the interface must load less, `src/list.ts` is the place to divide it, by the first part of the key.

## What others must do

| Who | What |
| --- | --- |
| Every unit that gives a package its code | Write its words in `packages/edge/words`, in the same change: its acts, items, refusals and types. `test/bound.test.ts` says which are missing. For `slice/action`, `import`, `determinations`, `projects` and `filings`, the codes that packages already built pass on are worded |
| Edge packages (`app/*`, `dist/*`, `e2e/*`, `ui/*`) | Nothing imports them, so their codes are not worded here: each binds its own to a sentence of `src/words/screens.ts`, by a map typed over its codes |
| `ui/*` (`e-ui`) | Fill `{holder}` and `{body}` in a norm's words, and say "criteria stated" or "no criteria stated" and "Not public" of a policy (`qczjb6`). Give the choices an op's arguments write themselves (which list, which order) words as the screen's own. Add each screen's sentences to `src/words/screens.ts`. Say a refusal with `refusalWords`, given the op's description; show the items it names, and `nothingWritten` for an act. Escape what `say` returns. The old list's 7,885 screen words, 486 of the installer and 359 of the wizards were not carried: each belongs to a screen to be built, and the old list is where to look first |
| `dist/bundler`, `dist/installer` | `CHECKER_WORDS` and `TEAM_COPY_WORDS` to the two programs |
| `app/plane` | `FEED_WORDS` to `writeFeed` |
| `app/browser-tool` | `BROWSER_TOOL_WORDS` to the tool's page, and its two manifest words to `_locales/en`; `{team}`, `{origin}` and `{size}` to fill, a team's name as text |
| Packages that raise items | State in the contract the values that come with each code. They are in the code alone today, so a sentence can't be checked against them; `test/say.test.ts` lists the seven used |
| `slice/action`, `slice/assistant` | Their pages of the old list hold wording to look at first (`action-*`, `agent-*`) |

## What a person would meet that the canon does not state

**Settled**
- A refusal of something held that the caller may not see reads as one of something that never was: "There is no such document that you can see" (`2bsz3c`).
- A starter letter says that it needs competent review before filing until a lawyer has reviewed it (`mnvwe4`; `q5epdvcbv` is open on when the label goes, and the words are in one place, `filings.starter`).
- "Machine work", never "AI", labels what the assistant made (`wjc65w`). "AI" is said only of an AI a member chooses, connects, tests or keeps material from.

**Decided by the session**
- A code this list has no words for is told by its code, with what to do. *Tradeoff:* a member reads a code; the alternative hides that anything was refused for a reason.
- The note for each grade is the same sentence, the old design's for all four. The canon has no words for a B or a C by itself.
- `Read by an AI` was wrong twice over: the chain's `ai` step is text put in order from another reading. Both steps are now said as machine work.
- The three tiers of risk are said in the canon's own words (`pnhs15`).

**Settled, though it looked open: the weights' names.** The old list's last names for them, "Asks for a reason", "Ends something" and "You sign this", were the design session's own detail (DEC-384, "response: none needed"), not Bob's. The canon has Reasoned, Terminal, Signed and Irreversible (`w872jp`, `21ce86`). Bob ruled that heavier acts alone show a mark (DEC-295, "A", 16 October); the names stand in that decision's design, and he wasn't asked about them. Built so in `WEIGHTS` (`src/words/marks.ts`).

**What Bob has approved of these words** is said in the unit's report, under "How many, and whose". No sentence here has been read by him; he may want to read `refusals.ts` and `acts.ts`.
