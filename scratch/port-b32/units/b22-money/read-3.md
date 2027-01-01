# read-3: 1f0c643c32, a5c5f6a7b5, 1bd0714eaf, and the merge of claude/sm-b22-replies (1418)

SOUND with one small mend.

1. **A due day that can't be told was left unmarked in the list of a duty's times** where the time's reason is `due_day_not_found`. That reason is also given for the day of an event (Port's newer mark), and then it says nothing of the due day. MENDED (due-date.ts `rowOf`: left out only where the due day itself is the one not found), with a case in marks.test.ts.
2. **An old case was untrue since b8e4a1f299** ("which acts count and which don't stands before the number ..."): a share's step in the method says a percent now, so the page has it twice. MENDED in the case; the list behind the number still says none.
3. The page of a proceeding can't say either mark, nor why a time is undetermined, since `Arising` doesn't answer them. NOTICE drafted: notice-substrate-obligations.md. Each day there leads to the page that says it.

Looked at, and right:
- `clauseSaid`: nothing without a paper; the clause is never told as the source's own where it wasn't found, and who entered it stands beside it always.
- `workedOut`: whose day it is never stands without the doubt, in each of its shapes (nothing owed, undetermined, refused, stated, by rule).
- `dueDoubt`: the last version governs, as the occurrences do (versions come oldest first).
- "Overdue" with a day that isn't in its passage can't be: the record answers undetermined then.
- A reader who may not see the passage: the mark tells of the words cited only, and the duty is theirs to see or not as before.
- `heldTo`: one, several, none; held within, held elsewhere, not held, and beyond beside within.
- The merge of 1418: no conflict; no key of edge/words twice, none of the 5 texts of find-screens lost (r1-kept.py).
- The eight ids of pr.md, each found in the code. ids.txt was empty; it holds them now.

Runs: types (6 packages) once; marks.test.ts once, green; `pnpm check packages/ui/subjects packages/edge/words` once, one file red (finding 2), then that file alone. That second run of subjects.test.ts was avoidable: the old cases weren't searched for the percent in the method.
Gates: avoid.py no hit, biome ci 0 errors, package-keys right, merged --dry-run raises no contract notice.
