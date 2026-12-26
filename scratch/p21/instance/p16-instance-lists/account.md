# p16-instance-lists: account

Committed as 1a42a5e98 on claude/p16-instance-lists (worktree /home/user/p16-instance-lists). Not pushed, no pull request: my task asked for neither.

Done
- `kernel/instance`: two looks for a member's session, taking nothing, in a section after "where else to turn": `deadlineRules` (`deadline_rules`: `places`, `rules`) and `proceedingKinds` (`proceeding_kinds`: `places`, `kinds`). The code is src/place-lists.ts; `chosenPlaces` in src/places.ts is now shared with `placesToTurnTo`, whose answer is as it was.
- `edge/words`: the words of all their codes, in the vocabulary `instance`. The three start and direction words fit together ("after" + "it is received").
- Tests: two cases in workerd (what each list answers from the two shipped profiles, and no place chosen), three in plain Node (a fact differed on, a key given to rules for two things, a kind with two meanings), and the two ops in the list of looks for a session. The Node ones combine the test profile with an altered copy of it, since the shipped two differ on nothing here.
- `pnpm check` of the two packages: 136 tasks, 0 failed. Biome is clean. Both key lists are what the canon says.
- The unit's page: docs/engineering/slices/port/owed/p16-instance-lists.md.

Contract changes and users
- New: `deadlineRules`, `DeadlineRule`, `RuleAppliesTo`, `RuleFact`, `proceedingKinds`, `ProceedingKind`. No item that stood changed.
- `canon merged --dry-run`: two contract notices, both to `ui/subjects`, and no other.

Notices, still open: to be closed with the pull request's number
- `n7j9tkp30` (flaw, `placesToTurnTo`): mended here on the side of `kernel/instance`; `ui/subjects` acts on the two new notices.
- `n5e8gs514` (`j69h1r`, how a source's tables travel in an export): asks nothing of this code, since instance has no table of a source. Read, no change.
- `canon notices --below kernel/instance,edge/words` lists 94 open notices, nearly all because `edge/words` depends on every package. Beside the two above, one is on a package instance rests on: `nth26ce81` (`kernel/store`, `j69h1r`). This unit uses none of those items anew. The lander judges item 440.
- None raised. In the shipped profiles no key stands for two things, so there is no flaw of the calendar to tell.

Decisions, each with its tradeoff
- Two looks, not one: each screen asks for what it shows. A screen that wanted both would ask twice.
- What a rule applies to is a key and words: `kind` for programs and the action kind's own `label` for the reader, or `claim`, a closed code with a word.
- `time` (amount, units, count) and `countedFrom` are withheld whole when any part is differed on, so that a `null` part always means that the profile doesn't say. The parts still agreed on are not shown then.
- `withheld` is a closed list of eight. A differed fact that the list doesn't carry (roll, closures, extension and so on) is `else`: the reader knows that something differs, not what.
- Two facts beyond the task's list. `changes`: the text of `records_response` counts business days from 2027-01-01, so "10 calendar days" alone would mislead. `onlyOn`: the weekdays a rule is for, without which the Monday rule for special meetings looks like one for any day. Extension, tolling, roll and the hour are left out, and the comment says so.
- One key for two things: only the first rule is listed, as calendar and obligations take it. The second is not shown; the contract says so.
- A kind of proceeding that is differed on keeps its key and `bases`, and tells neither meaning: `register_proceeding` refuses it, so the screen doesn't offer it.

What the next worker must know
- `ui/subjects` was not opened. "Must act" in the page says what each choice shows, and what stands for no place, no rule, and a fact withheld.
- One run of `pnpm check` said that the shared cache answered too slowly once; nothing was lost.

Possible questions for Bob: none.
