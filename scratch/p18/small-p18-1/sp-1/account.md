sp-1: the flaw nkdyj18w9 is mended. Branch claude/sp-1, commit 4bb20c328, on origin/main at 581d1af33. Not pushed, no pull request opened.

DONE
- packages/found/civil-time/src/recurrence.ts: new helper `yearOfBody`, asked by `fiscalPeriod`. It looks for the body's own entry, then for `*`. At each of the two, where there is no entry and the conflicts hold `fiscal_year[<that name>]` or the whole `fiscal_year`, it answers undetermined, `fact_withheld`, reason `fiscal_year_withheld`, with the place(s). Otherwise `fiscal_year_absent`.
- A conflict about another body withholds nothing and is no longer given as the reason. A withheld `*` still is the reason for a body with no entry of its own.
- src/calendar.ts: `missing` no longer has the subject `fiscal_year`; nothing else in it changed.
- test/recurrence.test.ts: one new case, the notice's own (two profiles that disagree on the Harbour District, beside `*`), with a body no profile names, which still has `*`'s.
- docs/engineering/slices/port/owed/sp-1.md written.

CONTRACT
- `fiscalPeriod`: its comment alone (the sentence on `*`), and a citation of 0qst79. No signature or code changed. Users: found/calc, substrate/analysis, substrate/datasets, substrate/money. "Must act": none. `canon merged --dry-run`: the merge would raise no contract notice.

(c) COULD A KEPT CALCULATION COME TO ANOTHER FIGURE? No, so no new method version; read in the code of the uses:
- A team's jurisdiction is made only by `jurisdictionOf` of app/plane, from held profile ids. I combined the two held profiles in both orders: the only fiscal-year conflict is `fiscal_year[*]`, which was withheld before and still is. So no body falls to `*` past a conflict of its own today.
- A published case replays under `evaluationOptions` of slice/case-facts, which puts an entry in the view for every body the case states, and the case must state each body its recipe names. The fall to `*` is never reached there.
- found/calc `place`: undetermined without candidates is "untold", the row is set aside. substrate/analysis `fiscalYearRead`: no trace gives `year: null`. substrate/datasets `unitOf` asks for `*` alone: same answers. substrate/money `placeLabel` gives its own `*` entry and no conflicts: same answers.
- The limit of this: given a jurisdiction with a conflict on a named body, `evaluate` of bio-calc/2 does now set aside rows it used to place. Held profiles make no such jurisdiction. If a later release ships a profile that disagrees with another on a named body, this code is already in place before any calculation is kept under it.

NOTICES
- To close with the pull request's number: `canon notices-done nkdyj18w9 --by <number>`. It is the only one open on found/civil-time. (faults-now.md, section 8, still lists it as having no job; the coordinator's page, not touched.)

CHECKS
- `pnpm check packages/found/civil-time`: passed, 0 failed, run once on the finished code. Biome clean. `canon package-keys --check`: up to date.
- No code added to a contract, so the tests of edge/words were not run.

TECHNICAL DECISIONS
- The lookup is a helper of its own and not a wider `missing`. Tradeoff: the reason of a withheld fiscal year is made in recurrence.ts, apart from the other subjects'; in return `missing` stays as it is for them.
- `missing` still lists every conflict of the section in `at` for a computation or a closure list. Read against found/jurisdictions' validator, a profile can't name a computation or list it doesn't hold, so "withheld" is right wherever it is reached; `at` may name further conflicts of the section beside its own. Left so, as the task limits the mend to the fiscal year.

QUESTIONS FOR BOB: none.
