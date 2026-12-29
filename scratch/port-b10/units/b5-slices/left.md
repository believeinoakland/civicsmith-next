# b5-slices: state at a431a0184 (pushed, claude/sm-b5-slices), 27 December 2026

Done: the join and all seven points of the task; `pr.md` beside this stands. origin/main as of 4e546728a (935, 992, 994, 996) is merged in. No pull request is open, no notice closed.

Checks passed, all on a431a0184:
- `pnpm check`, by group: substrate/analysis, contradiction, contradiction-acts; determinations, following; docket-signing, question-reading, content; case-evidence, reevaluation, projects; case-checks, case-preparation, edge/words; escalation, action, action-keeping, action-dates; case-signing, app/plane (restoration among it). success-records failed once in its group by the 30 s storage limit (load) and passed alone.
- biome; package-keys `--since origin/main`. The whole `pnpm typecheck --concurrency=2` passed before main was merged in and before a431a0184; since then only by the packages checked above.

Still to do before the pull request:
1. Merge origin/main (it moved on after 4e546728a: 999, 1000, 1001, 1003 to 1005, 1007), then whole typecheck, package-keys, and `pnpm check` of what that merge touches of ours.
2. After pull request 1006 (claude/sm-b5-lastnotes) is in: its "Must act" (docs/engineering/slices/port/owed/b5-lastnotes.md), not begun:
   - slice/projects src/amounts.ts `amountRead`: `factsWent` of substrate/money, `{ concerning: [items placed] }`, in the reader's sight, joined to `removed`; not for the scheduler.
   - slice/question-reading src/gone.ts, case "occurrence": `matchRemoved` beside `triggerRemoved`.
   - slice/case-checks src/cited.ts: the same, wherever `triggerRemoved` is.
   - slice/understanding: `matchRemoved` beside `triggerRemoved` in a "Noticed", kept nowhere (that package isn't changed on this branch yet).
   Then pr.md: decision 4 of projects, and the paragraph on `registerSentLetters` (nghpmpx7h, n0rwsrgd4, nb5m4bbkk are met by 1006; ncxgxxaj9 and neg6msza3 are new and wait).
3. The merge raises contract notices to slice/action, action-dates, action-keeping, escalation: whoever is shown a breach to act on is told what went of its norm and day. Not built; the call of `registerSentLetters` waits for it.

Tight contracts (bytes, limit 100,000): substrate/analysis 99,986; case-checks 99,922; contradiction 99,920. n58n2vqn6 wanted room in case-checks: 78 bytes are left.

Worth knowing: the function that keeps one note for each letter stands in some 20 packages in its own copy (substrate and slices, from before this). One in kernel/passages would do; not made, since every package would be tested again.
The mention's note in question-reading has no case of its own in the suite: whenever the choice went, the connection's own note names the same letter. A throwaway run with that one switched off showed it.
