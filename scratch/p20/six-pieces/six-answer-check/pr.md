The second of the five pull requests of `six-assistant-contracts.md`: the package `slice/answer-check`, with its code. What it owes, and what others owe it, is on [its page](https://github.com/believeinoakland/civicsmith-next/blob/claude/six-answer-check/docs/engineering/slices/port/owed/six-answer-check.md).

## What it does

- Code judges each sentence of an AI's answer, note, draft, interview or proposal, from what the run read and from nothing else. A sentence that can't be borne out is left out, never reworded, and a code says why.
- `resultWithout` and `wordsWithout` give a finished run's result to a member who may no longer read all that it read.
- `guideRules` finds the words in a reading guide that address the assistant or loosen a rule. `app/plane` now fills `registerRulesCheck` of `slice/guides` with it; until now nobody did.
- `edge/words` has the words for each code.

It is pure: no table, no op. `slice/assistant` has no code yet, so no member sees anything judged by it today.

## How it was checked

- `pnpm check` of `slice/answer-check`, `app/plane` and `edge/words` passed. After that, only `slice/answer-check` changed, and its check was run again and passed. `pnpm typecheck` passed after main was merged in (one conflict, in the root `tsconfig.json`, both sides kept). `canon package-keys --check` is clean.
- A blind check of the first version found that a sentence stood on overlap of words. How a sentence is judged was then rewritten (da6c98754).
- **No separate session has read that rewrite, or the mends after it.** The session that landed it read the judging and tried it with about 300 new pairs of a source and a sentence, in seven rounds. Every round but the second, which was written with the mends of the first, let some false sentences through at first ("The appeal of the permit was denied" bore out "The permit was denied"). Each was mended by a rule of form or a listed word, and most are rows in `test/borne.test.ts`. The last round's four were mended, and no further round of new pairs was run after them.

## Contract changes and who must act

The contract is the paper word for word; `InterviewQuestion` comes from `slice/project-journal`, which is on main. `slice/answer-check` is new, so nobody must act; `canon merged --dry-run` raises no notice.

## Technical decisions (text of a harvest map §6 item)

**How a sentence of an AI's is borne out** (26 December 2026, decided by the session that built it, under Bob's delegation; readings, and none of it Bob's words). (1) One sentence of what was read must say all that the sentence says: the same words in any form, who did what to whom, the same denials, the same leave or duty, and whatever keeps it from being said outright ("if", "said", "refused to"). *Tradeoff:* a true paraphrase in other words, or one that leaves out more than is let, is withheld, and is mended by the document's words or a quote. (2) Words of the source may be left out only where they add when, where or whose. *Reading:* a sentence that gives less than its source and no other thing stands: "the mayor signed", of "the mayor of Berkeley signed". (3) A verdict is withheld in the assistant's own words even where a source gives it. *Tradeoff:* it has to be quoted. (4) A look bears out that a thing "was not found" at a level looked at, never that it doesn't exist. (5) Lists are written for English alone; in another language only a quote passes. *Tradeoff:* a sentence of rare words alone reads as no English. (6) A draft's framing and an interview's answer are kept whole or not at all.

## Left open

- English has more forms than lists hold. A form not tried may still turn a source round unseen; what is known to do so is mended.
- True sentences that are withheld today: "Acme Paving was paid $5,000 by the city", of "The city paid Acme Paving $5,000"; "The bridge is closed", of "The bridge, which was built in 1950, is closed"; "The park was closed", where the source closes the park and the library.
- A question back made only of common words ("Did the mayor take the money?") passes though nobody read or asked it. It states nothing.
- Question for Bob, on `cg7pwa`: `q0nrfxk5y`, whether the assistant may be given a guide in a language its check can't read. Until it is answered such a guide passes; no assistant is given a guide before `slice/assistant` has its code.

## Known faults

None is known to be open.

## Notices

None stands on the three packages this changes, and this closes none. `ndqvncn7g` and `n62nveayj` stay open for `slice/assistant`. Those below stand on packages that `app/plane` and `edge/words` only use; this branch adds one binding and one vocabulary there, and touches nothing they speak of:

- `slice/public-read` nkj0kn8ec; `slice/inquiry` nt8wx8g3m; `slice/publication` nh4r66rgp, nn0bvdwv0; `slice/contradiction` njjmwtr9r; `slice/network` nhznt452y; `slice/question-keeping` nhz76abt1; `substrate/datasets` ntrh36ef9; `tool/case-checker` nht6agymd; `slice/action` nrc1mh7ag; `slice/determinations` np71q4whx
- `slice/docket` nc2c5ew9c, nw64wzkr0, ng4vytzhb, ne7b6y98g, nmkxs8sep, nwmx1y059, nftkqxdkn
- `slice/registers` n5xgxk5p4, new10q472, nrn5g6s3d, n2363re3q, nz270fskv, n1h7danhm, nxtynbw0y, ndq3mkvfv, nkd028mj3, ns51gq5c6, ncfd20abg, nae866m3v
- `slice/case-facts` nk9v8h8fs, nkbsefffz, ns23mdbj0, nwygsmhfd; `slice/case-judging` n7aqs4ssz, n8jb54py3, ng7bjf55w, nhvjbqsyj; `slice/case-preparation` n6h98r47s, n1psj4xka
- `slice/filings` nycr84pmv, nn26qb5gn, nd769mwqm, npkrne1nr, n4n4mt5xs, nb42zqkk4, nhhkz177h, n5vtqatjy, n04wdshqh, nt6ptzn01, n0eydwcsg, ntgfk1rjj

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
