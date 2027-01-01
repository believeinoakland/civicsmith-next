# br-6b2 fast: left
- HEAD 082683d71, pushed, tree clean. Not merged with origin/main or with claude/br-6b2-read. Read by nobody but its writer. First to read: `onceGoing` (success-records/src/once.ts), `callOf`/`onceIn` (norm-answers/src/once.ts), `readFor` and `apartWhole` (determinations).
- Passed (pnpm check): norm-answers, determinations, success-records with whole, case-evidence, case-checks. case-preparation (its code unchanged) and app/plane: typecheck alone. biome and the key lists pass.
- "Must act": nobody; every new argument is optional.
- Not done, outside the task: the store judges each statement's text anew at each read (`judgeText`, `tokensOf`, `write` of kernel/store), a fifth of what computing is left. It is beneath everything, so ci would run all.
- The rest of a check is what a case reads of each document and each finding's chain in each of its three rounds, rules or not.
- About 1.6 MB is kept with 5 rules; past 8 MiB (some 25 rules) all is let go and worked out again: slower, never wrong.
- No measurement stays in the repository. The hand tools: zz/, run.sh, tree.py, prof.mjs here.
