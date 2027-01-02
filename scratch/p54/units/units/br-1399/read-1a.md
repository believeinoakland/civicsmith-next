# Item 1399, part 1, read by somebody new (own findings first, then account-1 and left-1)
Read at f23988fd65; mends in 41e283cdf3; origin/main taken in by 2a80f26ad6.

## The table I drew, and what each owner reads
| Cause | Sees all | Sees the determination, not the paper | Doesn't see it | No owner |
|---|---|---|---|---|
| member's act (take back, say anew, leave out, lay) | To-do, which outcome and how it reads | `untold` on the docket page, no To-do | the same, always | nothing |
| a fact beneath (norm, binding, line, vote) | the same, after the next firing | the same | the same | nothing |
| a list corrected | the same | the same | the same | nothing |
| a finding fell (void, ended, withdrawn, source moved) | undetermined | the same where a cause isn't told | the same | nothing |
| paper or finding unread for a while | nothing | `untold` | `untold` | nothing |
| event withdrawn | of the act alone | by who could see it | `null` | nothing |
Whoever's act it was, where an owner, reads what the others read. An outcome whose history rests on a hidden paper is `withheld` by norm-answers, so a change that a hidden paper alone made stays `null` after as before it.

## Findings
| W | What | Mended |
|---|---|---|
| 2 | `rules_published` held an asked event against the whole record's: whoever saw the determination with its act withheld (an act joined since to an open event), or asked by an id that came by a hidden joining, was told that the act is that event. And a norm withheld inside a seen determination was named | yes: by the act and norms as the call sees them, and an id that the call knew; case |
| 2 | An entry that disclosed "undetermined" answered for good: "followed", disclosed undetermined, then shown broken, was told to nobody | yes: `carried` names why too; case |
| 2 | An outcome that turned twice: shown otherwise by a member's act, then left open by an unread paper alone, was told as `undetermined` by that earlier act | yes: `outcomeFell` asks how what stood last went; case |
| 2 | Same outcome, but the list now asks about the whole (followed), or a part of it (broken): told as undetermined though it bears the edition out | yes: `isBorneOut`. By reading; no case, as no case has a corrected list |
| 2 | An unread paper that gives the act's day was "moved", not "paper", where no question that changed waits for it | yes: `ActHeld.unread`. By reading; the case above passes through it or through the questions |
| 3 | With a finding that only can't be read, a rule that reads otherwise was told to nobody meanwhile, against the contract's own table | yes |
| 3 | A paper gone for good first, a later taking back never told | no, below |
| 3 | Shown otherwise and not yet disclosed, then a paper of it goes for good: the To-do leaves without an act | no: follows from "gone tells nobody" |
| 3 | A change beneath and a paper's loss for the same question in one firing: the paper wins; told once it is read, never where it is gone | no, the same limit |

## The limit: does it weigh?
Little. The breach is undetermined already and the later act changes nothing in how it reads; telling the act alone would need more than the history holds. What does weigh is beneath it: Arch's later words say that "only a paper that can't be READ FOR A WHILE tells nobody", and a paper gone for good isn't that, yet nobody is told (design, by 1394). **For Arch:** is an edition told of too, where its paper was removed for good? If yes the limit is gone with it: in `fellByPaper`, a part held by a document that is gone would count as moved (small).

## Traced without a finding
- Several editions: only the newest that stands is asked; the key names the edition. A withdrawn newest: nothing, in both.
- Another outcome of the same edition: each rule has its own key by determination, norm, portion, part.
- `null` makes no To-do by itself (`items.ts`, `isUnread`), and no count of them goes out.
- The assertions of `rules-over`, `outcome-fell`, `outcome-stated` and the changed `outcome-over`, held against the code as it is now with my mends: true as written. The last two give made-up values, so they show the handing on alone.
- Cost: an owner's queue works out each determination of each case's newest edition once whole and once in their sight, kept for the call; older editions cost nothing. `outcomeFell` runs only where the outcome moved. `rulesPublished` parses the newest edition of every published case at each look; fine now, and to be remembered with many cases.
- Not my part, seen: `breach_withheld` still has the old words (task.md, 14:57).

## Runs
`rules-over.test.ts` once, 5 of 5 (62 s); needed, its code and cases changed. None avoidable. Types clean: norm-answers, success-records, case-checks with tests. Above them no type changed (contract comments alone).
Due with the suites as left-1 says; `outcome-fell.test.ts` is due again, since `for-above.ts` and `act.ts` changed.
