# P2, unit A: account (claude/br-p2-a, up to 9312f15c73, 2 January 2027)
No test was run. Type checks clean: ui/action, ui/home, edge/words with their tests; ui/shell, slice/litigation-holds and slice/plans with their tests; the source alone of steps, success-records, following, guides, wizard-scripts, standing-acts, import-lens. biome and the key lists of what I changed are clean. **After the merge of L3 (211628e23e) ui/action, ui/home, edge/words, ui/shell, slice/litigation-holds and slice/held-copies were checked again, with their tests, and not the other eight packages.**

## Decisions
1. **`unnamed` by construction.** `fileText` and what is left of a file (`leftOf`) name documents by `namedIn(approval, outside)` alone. No other place prints an approved file. The name and `unnamed` come by two readings, each asked again every 45 seconds: a document renamed between them could stand under its new name for that long. Not closed here; it would need the names in `readOutgoing`.
2. **The second asking is gone:** `approving` of `readOutgoing`; `OPS.beforeApproving` and `judging` went. `null` draws nothing to approve.
3. A detail in the words or a stake is a tick ("Leave it in"); one in a document's name a choice of two. All start empty; the act waits for each. "Nothing stands in the way" is said only where nothing is asked at all.
4. A list that may not be said to list nobody stands under its refusal with its headings and values, and no choice.
5. What was approved stands at the approval, not inside the file's fold: who said which exhibit lists nobody and why; which documents the file calls "a document".
6. **The passphrase:** 25 characters of 32 (digits and small letters without i, l, o, u), 125 bits, in the screen's memory until the act is done or the page left. Its end is typed again first. Only the lock is sent.
7. **How many parts there are is said nowhere,** as the contract has it: each part is offered up to the one after the last that was given whole.
8. The fingerprint's characters stand apart (no-break spaces), so that a screen reader says each; no item was added to ui/shell.
9. The two commands for Windows and Mac stand once, in `words/fingerprint-steps.ts`, for the lawyer's page and the screen both.
10. **Addresses:** a taking and a member's own file have ids of one kind, so both open at `/app/litigation-hold/LTAKE-...`, which looks in both. `opens` has `locked_copies_taking` and `own_lawyers_file`; ui/home got a noun for each, else the items would have led nowhere.
11. The act's words of L3 said "the passphrase that you choose": now "that your browser made".
12. **nr9vxjrzq, by the way the notice names:** the shell sends what the refusal names besides what the act names; plans, steps and success-records name the thing the hold was asked over; following, guides, wizard-scripts, standing-acts and import-lens the project, only where the call sees it. action-dates, escalation and plan-replies named it already.
    **One thing beyond the notice, in the contract of slice/litigation-holds:** an answer known by the project is heard for one minute, not ten. Without that a "no" about one proposal would have let everything else of that project go for good for ten minutes, unasked. An answer about a plan, step, action or record still holds ten minutes for its other parts.
13. Also: the constant sentence at a removal (removing.ts, acts.ts, screens.ts, items.ts); releasing says that nothing can be taken out afterwards; the language by name; "Keep these words or write your own first."

## The cases, each traced by reading against the contract of the call that gives the made-up answer
| File | Answer held against | Act held against |
|---|---|---|
| details-asked | `DetailTold`, `ListRead`, `BeforeApproving` | `PARSE.approveText`: text, seen, credit, stays, details {words, document or null, stays}, listsNobody {document, why} |
| names-left-out (rewritten) | `CalledOutside` (whole names), `Approval.unnamed` | none |
| hold-taking | `Taking`, `may` by the rule of who sees one | `PARSE.agree` {taking, lock}; lock "" until `first` |
| own-file | `OwnFile`, `may` by its state | {file, lock} |
| letter-owed, asked-again, rule-otherwise, send, cover-file | `readOutgoing`: `approving` beside the text. In letter-owed and rule-otherwise it is `null` for one sent; **send gives it also for a sent one, which the program doesn't** (nothing is asserted on it) | as before, with details and listsNobody `[]` |
| file-names, hold-says | `CalledOutside` without `leftOut` | none |
| action (misnamed) | slice/held-copies as an owner | |
| ui/shell bearing | the refusal has `items`; `of` is then the act's ids and these | `say_it_bears` |
| slice/litigation-holds locks | a "no" of the project: free at once, asked again after two minutes | |

The helpers of letter-owed stand in `test/letter.ts` now, for three files. `lockFrom` is run by no case here (600,000 rounds).
**Not traced by a case:** the removal of a reason, the page of every hold with own files, and the eight packages' new items, which are read only.
