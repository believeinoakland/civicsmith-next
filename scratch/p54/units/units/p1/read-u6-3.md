# U6, fourth reading (claude/br-p1, head dbf1b77738, pushed)
**No test was run.** Types: slice/norm-answers with its tests, slice/case-checks src; biome on the five files. All clean.
**Read by nobody but me: aff8864a1f (case-checks `src/seen.ts`) and dbf1b77738 (norm-answers `src/leaving.ts`, `src/handed.ts`, new case `joined-named`).** e0d47019de, eeb47a8159 and 06972fefe0 are now read. Notice raised: **nw8en5kxb**, substrate/time `eventKnownAs`, kind flaw (n-lost-kept-id.md).
**My slip:** I raised it first on `knownBy`, where nmmpxp948 stands open, and the canon added my text to that notice. nmmpxp948 may still be closed when 1418 lands: nw8en5kxb holds the matter by itself.

## 1. My table, drawn from the contracts and time's code before the accounts
One limit: the commit messages came with the diffs, and named the cases that the third reader had mended. A: what was known. B: what they see after the joining.
| What happened to A's papers, for the member or project | Joined before or after | What norm-answers tells on B | What a case makes of an id of A that a draft keeps |
|---|---|---|---|
| Removed, gave way, withdrawn by another or by the member | lost first, A's id gone | withheld, nothing of A's; A's id is unknown | says nothing of B |
| The same | lost first, A's id kept | the same; the id is B's | the same |
| The same | joined first, seen or hidden | told still | B, as the draft says |
| Limited away | either | as to who never knew A: withheld, nothing of A's | as one never known: it is B. Time tells the two apart nowhere, and the contract says "removed or withdrawn" alone |
| Purged | either | told as there still, since there is no instant | the same |
| Never known, by a limited paper | joined | withheld | it is B, whoever sees both may say it |
| **The same, that paper purged later** | joined | unchanged | must stay B. **It didn't: fault 1** |
| Withdrawal undone | | told again | B |
| **What the member did themselves for A, named by its own id on B's page** | lost first | must be nothing. **It was accepted: fault 2** | no such act |

## 2. Faults
1. **Weight 1, half mended (aff8864a1f).** `eventLost` asked `limitedTo` of a purged document, which says "open to all". The account of the third reading knew it for the kept id alone; it was so for the id that went too, which is the commoner joining. There time answers it itself: A's id names nothing to the sight. Now that is asked. For the kept id it stays, and is out of reach here (section 3). No code but tests calls `purge` today.
2. **Weight 3, mended (dbf1b77738).** `leaveOut` and `takeBackHanded` looked among ALL rows of the joined pair. Whoever had laid a paper or given a word for A, and lost A, could name it by its id before B's norm: accepted, where a word never given there answers `handed_changed`. So they learned that A and B are one, and that somebody sees A still. `lay`, `sayHanded`, `agreeHanded` and `sayOfSums` went by `rowsKnown` already; `ask` refuses while anything is withheld.

Nothing else found in the diffs. `knewPair` with its `as` line, `knowsAll`, `hadOf`, `tiesUntold`, `answersWrote` and `wasTold` agree with the table. `wasTold` with A's id kept and B seen would go by B's rows, but determinations doesn't ask then (`actToCall` is `unknown`).

**The merge:** `--remerge-diff` is empty, so it was git's own, with no conflict. substrate/time is byte for byte that of c3cede3f29, also at the head now.

## 3. Is there ONE place that judges a loss?
- **norm-answers: yes.** All goes through `knewPair`, which asks time's `knownBy` with `as`. It judges nothing itself.
- **determinations:** asks time by the event's own id (`knewEvent`, `actToCall`). No second judgment where A's id went. Where A's id is kept it goes wrong: `gone` or `withdrawn` becomes `unknown`, and `isActLost` turns to no. Read only, not touched.
- **case-checks: a second place, now for the kept id alone.** `eventLost` works it out from papers, since time answers a lost A and one never known alike.
- **How it becomes one:** time has both already (`keptBefore` and the sides apart, `sidesOf`), and should answer one internal question: was all that the call saw of this id's event gone or withdrawn as it was joined, whichever id was kept. `eventLost` is then that call, and determinations asks the same. That is Port B's package, so it is the notice, and nothing was built.

## 4. The cases that never ran, by hand
| Case | Traced | Verdict |
|---|---|---|
| norm-answers `joined-lost` 1 | note removed a second before; time `wentBy` (apart.ts:73), so A is apart; `knewPair` none for its rows | `[false,false,[own]]`, then `[true,true,[own]]`; ann `[own, theirs]` by `n` |
| `joined-lost` 2 | the lost id kept: `keptBefore`; his own act is kept after the joining (`keptAt`) under the id he knows | `[]`, `[theirs]`, then `[his]`, `[theirs, his]` |
| `joined-word` 1 | `holdEvent` (event-acts.ts:208, 247): member, codes, no concerns; testimony keys `basis`, `date` (events.ts:296). `lay` for an act that no paper dates yet: the list is found by the rule and the office, not the day (list.ts:182, 226), so no `nothing_asked` | as asserted |
| `joined-word` 2 | withdrawn first, removed after: `wentBy` takes the withdrawal | the same twice |
| `told-joined` 1, 2 | `limit` of a paper laid in TIPS: nothing is registered as resting in this world, as in `was-told`. Bo sees nothing of the twin, so A isn't `keptBefore`; the twin's rows are since the joining | `true`, `true` |
| case-checks `joined-gone` 1, 2; `joined-kept` 3 | A's id gone: unknown to the project, lost. Kept: `knownBy` none, since = the joining, the note or the bare word known by the whole record before it, lost | as asserted |
| `joined-kept`, the id `met` told to bo | `joiningOf` (pieces.ts:84) is `null`: what went by then isn't seen (`wentBy`) | `met`, right |
| `joined-kept`, ann's lane of 1 | her own paper governs and is no paper of the case, so the event is told by the project's own (`toldAs`) | 1 |

Acts common to all, with file:line:
- `mergeEvents` time event-acts.ts:718-727 (ann sees both, two events, a reason); `withdrawEvent` withdrawn.ts:47-59 (bo sees it, no source's row, a reason).
- `expungeDocument` withholding removing.ts:196-216 (ann sees it, ground complete, no hold); `limitToProjects` limiting.ts:54-141 (ann brought it, open until then, not captured).
- `attest` event-acts.ts:324-332; `askForDate` dated-facts.ts:257-269 (ann sees paper and event).
Ids: each event by `eventOn`, `holdEvent` or `meetingIn`, each paper by `bring` or `capture`; none is made up. Projects TIPS (ann, bo) and DUES (ann) are the world's.

**My own case, `joined-named`, never run:** bo lays and says a word for the twin; its open paper is removed; ann joins the twin into the first.
- `lay` laying.ts:209 (`judged`) and :135 (`isFormed`: keeper, `clerks_certificate`, no day, no votes); `sayHanded` handed.ts:217 (laid as the keeper's, brought and not fetched, no word before, no member's name, a day after the paper's own), as handed.cases does.
- Bo's `leaveOut` gives `nothing_to_leave_out` (leaving.ts:68-72), his `takeBackHanded` `handed_changed` (handed.ts:314-320).
- Ann's same `leaveOut` is taken: `another_act` is found `nothing` against, since that paper doesn't attest the event (`actFinds`).
Before dbf1b77738 both of bo's would have been accepted.

## 5. Against the two accounts
- **account-u6-1418.md:** its table, cases and list for determinations agree with mine, but for the purge (fault 1: wider than it says). It raised no notice for the kept id; the rule is that a flaw elsewhere gets one, so I raised it.
- **read-u6-2.md:** its `eventLost` had a line for the id that went, `knownBy(time, sight, id, null)`; the third reader folded both into one, and lost that. My line is the like of it.
- Neither looked at acts that name something by its own id.

## 6. Left
- First runs, at the coordinator's word, by `once`: norm-answers joined-lost, joined-word, told-joined, **joined-named**; case-checks joined-gone, joined-kept.
- No case for the purge: nothing in these worlds purges.
- A reader for aff8864a1f and dbf1b77738.
- origin/main wasn't merged in, and `package-keys --check` wasn't run.
