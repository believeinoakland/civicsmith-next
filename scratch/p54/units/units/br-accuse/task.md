**Newest, and it governs (06:50):** begin; branch claude/br-1392-e, worktree /home/user/br-1392-e, on commit 0 (61d0231c33) over the settled base 01d38abdf4; it joins 1392 and opens no pull request of its own. The new entry's key is `2acn4m`, title "A member's own words never call a person or an office corrupt, a liar or the like, in a conclusion or in what leaves the team". The question is now `qck0b90w8` (`qk89dhzkk` is closed): cite that one. Arch folds v0sc9r, c02xkd and 6pjqx3 with the landing. The assistant passes the same judge: let it be. Conclusions are in. Bias statements and docket entries are held to words on a broken rule by 990 and stay so if "blaming_words" is taken out. The refusal on a bias statement must send the member to what they can still declare. Row 61 stays. `edge/words`: claude/sm-b25-withdraw changes acts.ts, refusals.ts, twice-screens.ts; branches a to d don't touch screens.ts, acts.ts, refusals.ts; you may change existing sentences there (the design's §6), nothing else, and name every one in left.md for the join. found/rule-questions' silence.ts and contract are also branch b's: keep your lines in the contract apart from its rule on silence. New small test files run once by `pnpm -w once` after they are read line by line and types are green; no suite. Hand over in S/p19/units/br-1392/e/ (left.md, body.md, ids.txt), push, end.

# Task br-accuse: words that call somebody corrupt, a liar or the like are stopped

For a builder of Port #45. S = /tmp/claude-0/s/176718746820/scratchpad. Read first, whole: S/p18/runs/worker.md; the first paragraph of S/p18/runs/later.md; docs/engineering/substrate/workflows/BUILDERS.md; then S/p19/units/br-accuse/design.md, which governs this task. Skill: building.

**Begin only when the coordinator has given you:** the worktree and the branch; the key of the new canon entry (design §8, 2), written NEWKEY below; that claude/sm-b24-joint is on main; and that Port B doesn't hold `edge/words` or `slice/docket-signing` just then. No case may have been signed yet (design §7): if one has, stop and say so.

**No test runs but your own new files, by `pnpm -w once`, and only when the coordinator says so.** No `pnpm check`: whoever lands it runs that. Typecheck freely.

## What to build

1. **`found/jurisdictions`.** New `src/languages/en-blaming.ts`: the patterns of S/p19/units/br-accuse/draft/blaming.ts, tidied and commented in the manner of en-accusing.ts, its head saying what it finds, what it misses and what it stops though harmless (design §4, rows 61 to 68). Keep the form `(?=what)(?<=who\s+)(?:what)`: written subject first it is slower. Keep each pattern's `flags`: `"i"`, but `""` for names. Add `"blaming_words"` behind `"followed_words"` in `src/lists.ts`, and in `src/languages/en.ts` to `unmeasured` and `words`. In `contract.ts`, a paragraph behind that on `followed_words`: what the kind says, that it is found only of a person or an office, that a pattern's own `flags` count, that a language may lack it.
2. **`found/rule-questions/src/accuse.ts`.** `"blaming_words"` as the third of `KINDS`. `standing` matches by `gu` and the pattern's own `flags` (without `g`, `u`, `y`), or `i` where it has none. Nothing else of the judge changes. Cite NEWKEY at both functions. In `contract.ts` and `CLAUDE.md`, say that these words are found too, that a denial and a question are not, and that nobody keeps another list.
3. **`slice/bias`.** In `src/judge.ts` where `judgeWording` is asked: for a set past `draft` and a text without `verdict`, `accusingUnlessGiven(words, state.jurisdiction(), () => [])` over the text and over the justification; one find or more gives `wrong("words_accuse")`, once for a statement (`inOrder` keeps one). Outside the `phrases !== null` test: this list is another. `null` refuses nothing. `SetFindingCode` gains `"words_accuse"`, with its line; the lines on `checkBiasSet` and on `verdict_stated` say how the two stand to each other. Dependency in package.json and the tsconfig references.
4. **`slice/docket-signing/src/prepare.ts`.** In `compose`, right after the entry's `said` is made and before the entry is written: of `wordsIn(said.body)`, those at `says`, `reason` and `summary`, but of no `document_deletion` and no `copy_deletion`, each by `accusingUnlessGiven(words, state.given.jurisdiction(), () => [])`; the first that finds refuses `words_accuse` with `fieldFact(where)` and a fact `forbidden_word` for each such words. `WordsAccuse` in `PrepareRefused` and in every union that lists it by name. A paragraph in the contract's rules: what is judged, what isn't, and why deletions aren't. Dependency as above.
5. **`edge/words` and `slice/case-words`.** The sentences of design §6, and no others. No sentence may hold "corrupt", "fraud" or "illegal" (`test/say.test.ts`). A new sentence or kind that needs a placeholder also goes into the list there. The twin of `slice-case-document.ts:165` in `case-words/src/words.ts:981` stays word for word the same.
6. **`tool/case-checker/src/specification.ts:429`.** `words_accuse` also finds words that call a person or an office corrupt, a liar or the like, by `blaming_words`. `CHECKS_VERSION` stays.
7. **Citations of `v0sc9r`** take its new title, if it is folded (`canon stale`): slice/filings (contract.ts three times, src/approving.ts, src/pointing.ts, two case files, CLAUDE.md by `package-keys`), ui/action (src/text-sentences.ts twice, test/send.test.ts).

Lockfile: the new dependencies go in by hand as links in the importers' entries, in alphabetical order, and `pnpm install --frozen-lockfile` confirms them. Never a plain install.

## Cases, each in a small file of its own

- `found/rule-questions/test/blaming.test.ts`: the table of design §4, rows 1 to 68 as they stand there, 61 to 68 under a heading that says these verdicts are known and not wanted; row 26 with the audit's words given and 27 with none; `The clerk is a “crook”.` stopped with nothing given, its words `is a “crook`; and "THE MAYOR IS CORRUPT." stopped. Use `place` as test/list.test.ts does.
- `slice/bias/test/workers/accusing.cases.ts` with its runner: "Tobias Fenn is a crook who hides things on purpose." refused (`words_accuse@0`) at `proposed` and at `adopted`, taken at `draft`; the same in a justification; "The office violated the charter." the same; "The spokesman is a liar." gives `verdict_stated@0` alone; a set in force before the change can still be retired (make it in draft and judge the move by `standsAt`; if a set with such words can't be brought into force in a case, leave this one out and say so).
- `slice/docket-signing/test/workers/accusing.cases.ts` with its runner: a disclosure whose `says` holds "The clerk lied to the board." is refused with the field and the words; a withdrawal's `reason` the same; "It is unlawful to hold." as a deletion's reason goes through; "The clerk's minutes differ from the recording." goes through.

Read each line of a case against the op's parser before its first run.

## Before you end

- `canon notices --below` for the packages opened; `found/jurisdictions` has nef7ra074 (a requirement for later) and `slice/docket-signing` njz8zvetm (another flaw): neither is yours, say so.
- biome on the files you changed; `canon package-keys --check --since origin/main` after a fresh merge of main; the page for the merge names who must act on each contract change (design §9).
- Search once more for an older case that holds the opposite: whole answers compared by deepEqual of `PrepareRefused`, of bias findings, and of a list of every kind of word.
- Commit with the two lines of worker.md, push to your branch. No pull request unless told. No notice, no question.
- In S/p19/units/br-accuse/: account.md, left.md, body.md. Return at most 10 lines.

## Not yours

The assistant's files and what an AI is told; `found/ai-gate`'s own list; the team's name and stake on its public page; `verdict_phrases`; insults of another kind; any check, button or report beside this.
