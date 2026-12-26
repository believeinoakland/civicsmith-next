# six-determinations: landing (26 December, about 05:45 UTC, main at 845)

Pushed on claude/six-determinations at 0f972954c. No pull request is open. The account before this is in left-before-landing.md, the description to use in pr.md (mend its NEXT lines and DATE).

## What holds it back
1. claude/w12-project-stances and claude/w11-reevaluation, which this branch holds whole, aren't on main, and have no pull request; claude/w11-reevaluation itself waits for claude/w10-docket-family. No open pull request changes this branch's files.
2. Known faults of this package whose cause is beneath (step f). Nothing changes here once they are mended:
   - `n10tfk990`, substrate/time `setStatus`: a breach whose act was put off and set back between two rounds reads live again (`e2accy`).
   - `nsq30m5nw` and `n69amy59s`, substrate/norms `portionOf` and `inForce`: no determination can be made against a portion of a standard that is sold or read in a reading room (`portion_unknown`).
   Neither was mended here. `setStatus` has to be judged for every reader's sight, an import's status too, and what it answers of the reach isn't settled; `portionSeen` turns on who hands on what the scheduler reads. Both want a unit and a blind check of their own. No branch does either.

## Done in this round
- Found and mended: the text a row's `requires` must lie in was read in the scheduler's call, to which a kept text is empty, so every row on such a standard was refused as `portion_not_in_text`. It is read in the caller's own now (`normText`, src/judging.ts). Shown by a trial, kept in kept-text.cases.ts.txt: it needs a kind in tools/world whose text is kept (there, "court" was given `textKeptInTeam: () => true`). Whoever mends substrate/norms gives the world one and turns the trial into a case, whole and by a portion.
- `pnpm check packages/slice/determinations` passed on it. Key lists current; `canon merged --dry-run` raises nothing.
- origin/main (845) would merge in with no conflict. It was not merged: do it once, when the two branches are on main. Main changed app/plane, edge/words, slice/import, slice/question-keeping: check app/plane and edge/words after.
- Read of main since 839: `registerPublisherWordsCopied` of slice/import asks nothing here, since what a team says of itself is read anew at each read (`acceptedWork`) and never copied.

## At the landing
Merge main in; `pnpm install`; the key lists; pr.md; unsubscribe; `canon notices --below slice/determinations,app/plane,edge/words` (74 on 26 December, in below.txt; those read: substrate/norms, substrate/time, substrate/entities, kernel/authority, substrate/analysis, slice/inquiry and slice/case-preparation; but for the three above none bears on what this branch changes. `ntfsvcyv1` of slice/inquiry: a question that a determination asks or rests on, dismissed, throws there in place of refusing; its own package's).
