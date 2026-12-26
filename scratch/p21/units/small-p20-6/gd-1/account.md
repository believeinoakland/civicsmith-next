# gd-1: account

Branch claude/gd-1, worktree /home/user/gd-1; holds main up to 843. Not pushed.

## Done
- `slice/guides` (837): `RulesCheck` may answer `language_unlisted` beside a list of places. A guide it says so of is withheld from the assistant's class with that why (`WithheldFromAssistant`), in every read, since all ask `withheld` in src/judge.ts. No fault in `checkGuide`, no refusal of writing, adopting or taking in; members see the reason beside the guide.
- `slice/answer-check`: `guideRules` gives places first, else `language_unlisted` where the guide isn't told to be in English (src/guide.ts; `inEnglish`, `CHECKLIST`, `BORROWED` in src/lists/guide-english.ts). `ELSEWHERE` of src/lists/english.ts is exported within the package. Nothing of how sentences are judged changed.
- `edge/words`: the words of the third reason, as the page has them. `slice/assistant`: the comment of `guideRules` alone.
- `slice/renditions` (`nt5r6xn71`): the three groups are looked for anywhere in what was found, parted by a point, a stroke or one blank, in any mix; a line may end once within. Likes mended in the same file: "510 555.0100", a number with a no-break space, and one broken over two lines were passed over; and what was covered was remembered with what was joined to it, so `tellsCovered` didn't know "(510) 555-0100" where "1 510 555 0100" or "2.510.555.0100" was covered.

## Contract changes, and who uses them
- `slice/guides`: `GuideLanguageUnlisted` new; `WithheldFromAssistant`, `RulesCheck` gain it; the comment of `Given`. Users brought into step here; none must act.
- `slice/answer-check`, `slice/assistant`: the comment of `guideRules`. None must act.

## Notices to close at the merge
`nbz7kvd21`, `nfedkhy7s` (cg7pwa), `nt5r6xn71`. For the paper of `slice/assistant`, `bob-25-dec-late.md` names `n9em5y4f9`.

## Decisions, technical
- A guide's language is told by its own words: nothing names it to the check. Each text of two words or more tells it alone (half its words known; a quarter in a citation; no more than four unknown in a row; no function word of another language but in a name; no letters set apart; no other script). So one Spanish line in an English guide withholds it. Tradeoff: a short text of rare words, or "Los Angeles contracts", withholds an English guide until reworded; the checklist words keep that rare.
- One word alone is told by the whole guide: it gives no order, and "Kickbacks" or "Quorum" as a label shouldn't withhold a guide. Tradeoff: a single foreign word in an otherwise English guide passes.
- A title-case foreign title in a citation passes where more than half its words are also English ("Aprueba El Total General"), as "El Cerrito Municipal Code" must.
- `action` isn't asked for its language: it is a key that a profile gives, and an unknown one is refused.
- `slice/renditions`: seven digits parted by a point alone ("555.0100") are still taken for a decimal, as before.

## Tests
One case in slice/guides (text.cases), one in slice/renditions (covering.cases), two in slice/answer-check (guides.test: what is unread and what passes; every held profile's guide). `pnpm check` of the five packages passed on main at 843, and slice/renditions again after one more row in its case; one run in between was killed by the machine for memory, and told nothing.

## Possible questions for Bob
None: 837 settles the product question.

## For the blind checker
`slice/answer-check` beyond `guideRules` wasn't touched and is to be read whole, as the task says.
