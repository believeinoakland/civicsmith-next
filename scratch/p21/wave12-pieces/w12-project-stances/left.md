# w12-project-stances: landing (written 26 December, about 03:45 UTC)

Pushed on claude/w12-project-stances at 7224587e3. No pull request is open, since the branch holds claude/w11-reevaluation (merged in to dbe5b4599), which isn't on main. origin/main is merged in to 833; 834 to 836 are not.

## Done in this round
- nt8wx8g3m mended: `Question.concludedBy` in slice/inquiry, and `conclude` refuses `concluded_elsewhere` (`concludedNotHere` in src/acts.ts), with a new case in stances.cases.ts.
- `sourceWithheld` in `journalFlags` and `journalWords` of slice/project-journal (contract alone).
- edge/words: the fact `act` had two wordings, one from each branch; slice/reevaluation's stays.
- `pnpm check` of inquiry, project-stances, app/plane and edge/words passed; after the last contract change the whole tree typechecks; the key lists are right; `canon merged --dry-run` raises nothing.

## Left, once claude/w11-reevaluation is on main
1. Merge origin/main in; `pnpm install`; check only what both sides changed; `canon package-keys --check --since origin/main`; push.
2. `canon notices --below slice/project-stances,slice/project-journal,slice/inquiry,app/plane,edge/words`: about 50, listed in below.txt here. Read here were those on contradiction, content, publication and question-keeping alone; the others (docket, registers, filings, case-*, determinations, network, public-read, case-checker) are to be read and named in pr.md.
3. Open the pull request with pr.md (this folder) as its description; mend its NEXT WORKER line, DATE and the QUESTIONS line. Unsubscribe from its notices.

## The coordinator must decide
nhz76abt1 (slice/question-keeping) lets a promise of this package fail (`LookAgain`: a flag tells of nothing the caller may not see), so by step f it holds the landing unless it is mended or he says otherwise. The notice's recommendation isn't a small change: with no cascade, those who may see the leg get no flag, and slice/reevaluation has no cause for a live basis that gained a leg. claude/w10-docket* changes contract.ts, consumer.ts, flag.ts and state.ts of that package.
