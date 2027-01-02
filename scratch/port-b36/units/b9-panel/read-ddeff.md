# ddeffac20 read blind: the assistant's panel (`packages/ui/ai/src`)

Lines are at ddeffac20. "Newer" is `slice/assistant` on origin/claude/sm-b8-aide. "Shown" means that `probe/p.ts` beside this file (run from packages/ui/ai) gave it; the rest was read in the code.

## Faults, worst first

**F1. "Wait first, then switch" is offered where it is always refused, and no longer where it would work.** `stopped.ts:352-354` (`later`), `payerOf` 328. Made by this commit.
- For: work on the team's account A, whose provider is down, with the team's account B as the other. The form lists B; `moveAt` is refused `payer_not_agreed`, since `answerRunWait` (`slice/assistant/src/waiting.ts:118-121`, alike in both versions) takes only an account of the member's own, or of an owner in the run's `agreed`, which is `[]` for ordinary work. A project's accounts go the same way. The member's own account, which it takes, is left out while the team pays. Shown: team to team offered, team to own not.
- Breaks: `236385`, `vm0wjs` ("a move to another account of the same owner goes ahead"); contract, "each way on".
- Mend: list the member's own accounts, whoever pays now, beside those of the same payer; and have `waiting.ts` take an account of whoever pays the run now (a flaw notice on `answerRunWait`, if it isn't changed in the same work). Until it does, list the member's own alone. `wait-first-same` changes with it.

**F2. The interview forgets every answer but the last.** `conversation.ts:196` (`wordsAsked`), 202-223, used by `asking.ts:126-131`.
- For: the second answer and every later one. An interview's `asked` has no `words`; what the member answered stands only as the last of its `before`. So what is sent is Q1, Q2, A2, without A1. Shown. The AI asks again what was said, or gives the answers to check without it. What the member answered isn't drawn in the turn either (`askedShown`, 257).
- Breaks: `1kymdt` ("skips what has been said"); `interview-means`, which promises that.
- Mend: of an `interview`, `wordsAsked` answers the member's last turn in `asked.before`, placed before that run's question; `askedShown` shows it. Where `next.words` is `null`, `wordsOf` gives the interview's own question, or an answer goes without what it answers.

**F3. A reading of a standing question that gave nothing blocks the ones after it, which can then be lost.** `keeper.ts:202` (`mark !== null && result !== null`).
- For: a reading that ended at a limit, a bound or a silence: `runProgress` gives its `mark` with `result: null`, and gives the next reading only once that mark is taken. The panel never takes it (shown: four turns, nothing told). The next answer is seen only once the first is forgotten, a day after it ended, and is itself deleted a day after its own end.
- Breaks: `runProgress` ("`mark` and `result` are there … whatever it came to … the next is answered once that one is taken").
- Mend: take each mark, a result or none; keep the turn with what was asked and `result: null`, then `answerTaken`.

**F4. The last answers of a standing question that was closed are never taken, and are said to be gone.** `keeper.ts:175`; `conversation.ts:396`.
- For: a run that reads for a standing question, ended with a reading not taken yet. Its own words go as it closes (newer: "a standing question's own words | as its run closes"), so `own.asked` is `null` though the answer is there for a day. `#findWork` passes over it: shown, `runProgress` is never asked. The panel says "What it answered isn't kept here any more".
- Breaks: `7z23py`; CLAUDE.md rule 28.
- Mend: pass over an ended run only where `asked` and `forgottenAt` are both `null` and it isn't one of a standing question; else ask `runProgress` once for its mark.

**F5. The receipt or the refusal of one piece of work stands beside "Start" of the next.** `asking.ts:485, 493`: neither act has a `key`.
- For: every second thing asked in one visit. The shell keeps an act's standing by place, name and key, and the panel lives as long as the page. Shown: after one start, the next quote's "Start" has "Recorded by ana, …" beside it before it was pressed; after `runs_over`, the next has that refusal with "nothing was written". With a second request handed over, `answerRunWait` does the same.
- Breaks: contract, "begins it by the member's own act alone"; two runs mixed.
- Mend: `key` by what is asked: `start-${begun}` with a count that also rises at each new thing quoted, and the run's id for a wait. Not by `shown`, or the reason for a quote shown anew would vanish.

**F6. Work that never answered is told as an answer that was here and is gone.** `conversation.ts:392-401`, 294.
- For: work the member stopped, or that ended refused, too long, unreadable, silent or without its credential: read whole, `mark` there and `result: null`. It says "What it answered isn't kept here any more. It is on the device where you read it, if you kept it there." Shown for `stopped` and `refused`. What was asked is on no device either, and goes after a day.
- Breaks: rule 28; `9yzbj1`; "What was said is kept on the member's own device for 30 days".
- Mend: where `mark !== null` and `result === null`, say that it gave no answer; once the mark is gone too, say so for every `end.why` but `finished`, `nothing_new` and `bound`. F3's mend keeps the turn.

**F7. A provider's own limit is said to be an administrator's to change.** `stopped.ts:197-228` (`cannotBegin`), and without the caveat in `servesNone` 234 and `endedRefused` 555.
- For: `limit_reached` with `until` and no `limit`, which is a provider's own (`slice/ai-use/src/choose.ts:123`). Before it begins it says "Only an administrator can change this for your team's accounts: rosa. Ask them". Shown. While it waits (487) "Whoever sets the account that stopped it can change this" and "nobody here can change it" stand together.
- Breaks: contract, "who could change that"; newer `StoppedBy` ("With `limit_reached` no limit is the provider's own, which nobody here can change").
- Mend: with a detail and no `limit`, `limit_reached` says only `limit-providers` and when it ends; with no detail, add that line.

**F8. What only waits for the member to agree or be told is shown as a refusal, and every refusal is shown twice.** `asking.ts:416-426`.
- For: each quote with `cannot`: `estimate` judges the same choice, so `takes.notServed` has the same code (`choose.ts`, `estimate`). Beside "Another account would pay" stands "Some of its steps could not be done now: … you have not agreed to that yet", in a refusal's look; shown. For `limit_reached` the second telling has no payer, so it lists everybody who may pay under the one who was named.
- Breaks: `7h7gk4`, "one moment at a time"; ui-drawings ("but where the member has only to agree or to be told").
- Mend: leave out of `notServed` whatever has the code of `cannot`.

**F9. In a second tab, or after another tab took it, an answer that is on this device is said to be on another.** `keeper.ts:175, 204`.
- For: work begun and taken in tab 1 between two looks (45 s) of tab 2. Tab 2 never followed it, so it never reads the device again: "asked … isn't kept here", "answered … is on the device where you read it". Shown.
- Breaks: rule 28, "read without it".
- Mend: in `#findWork`, where an ended run of the member's with nothing asked is in no `kept`, `#readKept()` once for that run.

**F10. Older work that goes on is never found.** `keeper.ts:169`: one page of the 50 newest, `open: false`.
- For: a standing question whose run was opened more than 50 pieces of work ago, or work that waits behind as many. It shows nowhere but over its own thing, isn't attended, and its answers are never taken.
- Breaks: "takes each answer over"; `236385`, "told at once".
- Mend: ask `runs` with `open: true` too, and follow both.

**F11. Where which account serves can't be read, nothing says so.** `panel.ts:163` (`servedBy`): `null` unless read.
- For: a project the reader sees and hasn't joined (`my_ai` refuses), or a program not reached. The panel draws its field and acts with no word on the account. Shown.
- Breaks: "It says which account serves the member"; rule 28; `9yzbj1`.
- Mend: `state(ai, …)` for a refusal and for no answer.

**F12. Small.**
- `keeper.ts:225` and after: `notKept: "no_room"` is never cleared, so a standing question's run says "This device has no room" after a later answer was kept. Clear it as one is.
- `keeper.ts:225`, `not-kept-room`: `keep` also answers `false` where the browser keeps nothing (a private window), so "has no room" is a guess. Say that the device couldn't keep it.
- `conversation.ts:784-789`: "Kept … until <30 days>" is said of a project's too, though it goes as the project next publishes, and stays under a hold. Add that for work over a project.
- `stopped.ts:335`: two cost lines of one payer, after the member chose another AI, read as "payer not known", and waiting first is silently not offered. Take the one owner that all lines share.

## Where the newer contract differs (true of the new branch, not faults of this commit)

- **N1.** `RunWait.until.by` and `RunEnd.refused.by` say whose account, which code and which limit: `whoeverSets` is then for `by === null` alone, and the sentence in the contract, rule 25, the ui-drawings line and the owed line that "the program doesn't tell" are false. `by.payer === null` is a hidden project: name nobody and list nobody. `limit_reached` with `by.limit === null` is the provider's own (F7).
- **N2.** `until: null` with `by: null` is the keep-away setting that can't be read, not "taken by other work" (`until-room`): it needs words of its own.
- **N3.** `RunResult` `answer` has `determinations`: whoever shows the answer shows Civicsmith's own statement of each there. The panel shows none, and the contract doesn't say it.
- **N4.** `WebSearched.ownBrowser`: the way to search in one's own browser, beside the words of a search that brought nothing (`conversation.ts:632`). `askAgain` isn't said either.
- **N5.** `verdict_given` is a new reason to withhold; its words come by `codeWord("answer-check", …)`. See that they say what was left out and no more.

## Looked at and found right

- What is quoted is drawn and begun only over its own thing; a waiting run's quote goes by its run; a late quote never overtakes a newer one.
- Accepting a handed-over request after agreeing to another payer doesn't loop: `shown` carries the payer, and `accepts` takes it as agreed.
- `leavesOut` and `cut` count alike, one for each thing said; the room is counted in no fewer characters than the program counts.
- `answerTaken` only after the device has it; a shared device keeps nothing and says nothing; two at once keep one.
- Under a hold, or where that can't be told, nothing is deleted. `attendRun` only from a focused page.
- Kept answers are no work under way, and a reading's newest stands first. No teammate's asking, payer or refusal code is shown.
- `searchesItself` follows `AdapterSettings.search`, in which an AI passed over by its provider's words reads `none`.
- Nothing in the new words says that anybody followed or broke a rule. No act here commits the team; `agreeToRecipient` goes first.

## The 22 of the first check, opened only after the above stood

| Finding | Does the commit mend it |
|---|---|
| V1 quote stays over another thing | yes |
| V2 kept answers read as going on | yes |
| V3 still being read said to be gone | in part: waiting, unreached and an unread device are right; F4, F6 and F9 still say "gone" falsely |
| V4 waiting first offers other payers | **no**: other payers are gone from it, but what is offered instead is refused as well (team to team), and the one that worked, the member's own account, went with them (F1) |
| V5 "the team's administrators" whosever account it was | in part: each payer is listed; a provider's own limit is still somebody's to change (F7) |
| V6 false reason where all was withheld | yes |
| V7 nothing said where nothing was answered | yes, where there is a result; not where there is none (F6) |
| V8 proposals held back | yes |
| V9 endless asking after a failed `answerTaken` | yes |
| V10 which engine an AI's own search used | yes |
| V11 cut and unread lists | yes; the keeper's own list of 50 is cut in silence (F10) |
| V12 no account serves here | yes, where the program says so; not where it refuses or doesn't answer (F11) |
| V13 no step chosen | yes |
| V14 steps placed in a project | yes |
| V15 raw account ids | yes |
| V16 the conversation goes along unsaid | yes |
| V17 engine and what it keeps | yes |
| V18 bounds | yes |
| V19 an answer added twice | yes |
| V20 turns counted, room of the interview's answer | yes; the interview still loses what was answered before (F2) |
| V21 a second copy of the rule | yes |
| A1 a false statement given as a tradeoff | in part: two notices raised, and the newer contract answers both (N1); decision 6 of account.md still stands there as it was, and F7 is what is left of it |

## The tradeoffs in account.md

- Part 2: 1 (an estimate by a press), 2 (a move of one owner's is only shown: `vm0wjs`), 3 (no "Wait": it says that it waits), 5 (told and going on in one press, the telling first), 7 and 8 hold.
- Part 2, 4 doesn't hold: "only accounts whose recipient the member was told of" leaves out what the program also asks, whose account it is (F1).
- Part 2, 6 doesn't hold, and is no tradeoff: with `by` there the one who stopped it is named (N1).
- Part 1: 1 to 4, 6, 7, 9, 10 and 11 hold. 5 is another now: what was said goes along, with a press to ask without it; it holds. 8 holds by the contract (a run over none is under no hold).
- "Nobody must act" no longer holds: F1 needs `slice/assistant`'s `answerRunWait`, or a list of the member's own accounts alone.
