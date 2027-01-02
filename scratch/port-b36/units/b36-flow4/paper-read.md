# Blind reading of pieces 4a, 4b and 4c
2 January 2027, a worker of Arch #49, who didn't draw them. Held against `arch-answers.md`, `ai-flow.md`, items 1433, 1429, 1437, pieces 2 and 3 with their answers, and the code at origin/claude/arch48-ai (e22e2ae5ec) and origin/claude/sm-b35-s (531c4d79a6). Nothing was run, built or asked of an AI. An asterisk marks a guess. Examples are invented. **Mended** means: the replacement stands in `paper.md` or `for-arch.md` already. Files without a folder are in `packages/slice/assistant/src`.

## 1. Findings, the worst first
| | Place | What is wrong, with a case | Replacement |
|---|---|---|---|
| 1 | §4, points 2 and 3, `stood.left` | **The stronger AI's own words would almost never be asked for.** The paper asks for them "only where `left` isn't `null`". But `looksFurther` (`exchange.ts`) writes `left: null` at stage `more`, and the whole question mostly comes after that stage. So the stronger AI would read mostly the same pages, silently, and a missing page was the commonest cause of an open part | `Further` gets a `left` (unread pages with titles, keys of what was read, `copies`, `named`, `ends`), and stage `more` keeps it. Nothing else asks for `left` there. 20 lines*. **Mended** |
| 2 | ruling 4 | **The dear call can be made and paid up to four times in one step.** "Three at most, for a busy provider" isn't what the worker does: `#failed` tries three times *more*, also after `down` and after `#cutOff`, a call that had been sent when the program stopped. Case: the connection breaks while the reply comes, and the same 40,000 tokens are read again. `ai-flow.md` §4: "A call without an answer isn't made again" | `leave` gives no second call for `ask_whole` and `ask_lines`; the look ends with `no_answer`. *Tradeoff:* a provider busy for a moment loses the look. **Mended** |
| 3 | §6, rows c and g | **F knew that the old fee was replaced, and it is folded away.** F: "The contract was ended on May 3" answers, with the old fee as `replaced` beneath it. S names only the old fee and calls it whole. The new line has no amount, so "no clash": into the fold, and the mark falls since the old line answers | A line that F says replaces one of S's stands beside it, why "replaces". **Mended** |
| 4 | §6, row g | **S calls whole what F left open, by the same sentences.** Nothing was found, only judged otherwise, yet the screen says "A stronger AI found a sentence for each part" | Whole, and `isDisputed`: "The two AIs don't agree whether this is all of it". **Mended**; question A |
| 5 | §6, the clash | **F's "$90,000" is folded since S's line has no amount at all.** Asked: how much. S: "The fee is as set in Exhibit B", whole. The paper asks that *both* have amounts | F's line stands, why `null`. **Mended** |
| 6 | §6, the clash | `amountsOf` is `null` for every line with "some", "several", "about" or "half" (`UNSURE`, `differ-by.ts`), money or none. So in a question on money each such line of F's would stand with "nobody can tell" | Only where the line has a sign or word of money. And an unread amount in one of *S's* lines counts alike. **Mended** |
| 7 | ruling 7, §4 | **Near a limit the reading is paid for a reply that must break off.** `choose` is asked with `reads` 0, and `fits` cuts what may be written down to what is left: 600 tokens, say. Cut, so `unusable` | `reads` by the message's size; under 16,000 tokens to write it isn't asked: `little_left`. **Mended** |
| 8 | §8 | **While the stronger AI is still looking, the member would read "it couldn't be reached or didn't answer in time":** the result that stands has `no_answer` in it from the start | None of these sentences before the run has ended. **Mended** |
| 9 | §6, parts (1) | **One part on each side "match" though they are two things.** Asked: how much and when. F told apart only "how much" (open), S only "when" (whole): all is whole | Not where the words of both are known and don't overlap. **Mended** |
| 10 | §6, parts (2) | "How much was paid to Ridge and to Vale": both parts begin with the same words, so each overlaps each, and Ridge's amount "gives another amount" than Vale's | By the words that no other part of the same side has, if there are any. **Mended** |
| 11 | ruling 10 | The part "to Vale" has no word of money, so another amount in it would fold | Where the part's own words ask for neither, the question's count. **Mended** |
| 12 | §6, row d, §8 | **The clash is told at F's line only.** Whoever reads the stronger one's sentence learns nothing, and F's line may be behind the fold past eight (`SHOWN`) | F's line right behind the one it clashes with, and there: "Read sentence 5 with this. Only the first AI picked it." **Mended** |
| 13 | §4, point 2 | `cuts` isn't put back. If the first AI's reply was cut, `askedOtherwise` has the stronger one asked with less effort | `state: null, sent: null, cuts: 0`. **Mended** |
| 14 | §4, point 1 | A paper is limited before the whole question went out. The run begins anew, and the stronger AI is never asked, though nothing dear was paid | Only `given` "question" or "lines" ends it. **Mended** |
| 15 | §8, `unusable` | "Its answer couldn't be used" isn't true where none had come before the run began anew | "No stronger AI helped with this: it gave no answer that could be used." True in each case, and tells of no paper. **Mended** |
| 16 | §4, point 4 | The short call for words is interrupted, and the whole look is lost | It leads on without words. **Mended** |
| 17 | §3, `only` | "`decideAmong` with `only`" comes too late: `decide` goes `along` all accounts first and answers `no_account` or a refusal of another one. And `judge` takes the AI that the member prefers | `decide` branches before `along`, and `judge` is told which AI. **Mended** |
| 18 | §3, `most` | `null` for "none would" and for "nobody can tell": the screen then says "A stronger AI may have to read it too" on an account that has none | `null`: none would be asked. Not known: `Estimate`'s own form for that. **Mended** |
| 19 | §8, the fold for whoever sees less | It falls back to "before the AI had seen all the pages", which isn't true of a joined answer | "Sentences picked at first alone: 3". **Mended** |
| 20 | §6, F unsettled (`null`) | Its parts' "whole" would count, and "the two don't agree" be told of a reply that was faulty | None counts as whole, nothing is disputed. **Mended** |
| 21 | §6, S names no line | If the parts don't match, F's stay "as F has them", and nobody is told that S took none for an answer | Each is case e, however they match. **Mended** |
| 22 | §8, `only-first-said` | The label of `differ` stands on the same two lines: told twice | Only where no label tells it. **Mended** |
| 23 | §7 | Arch, 2: no label goes; the paper had it go for 2 and 3 | Both words. **Mended** (answer 2 was asked of 4 and 5 alone: question B) |
| 24 | §4, point 3 | With no first answer handed in, `pagesBeside` still spends up to eight looks on pages between, and drops them, as their paper has no title | Passed over there. **Mended** |
| 25 | small | `stronger-new` counted all sentences where F had none; a paper in both of F's messages would come in twice, which the job refuses ("two papers have one id"); `ABOUT_MONEY` and `ABOUT_TIME` aren't exported; the contract is 94,258 bytes (S moved) | **Mended** |

## 2. What was checked and holds
The loop of steps; the account chosen anew for each; the result written after each whole reply and shown at the end (`progresses` asks for `gave`); `leave` asks `lostSome`; each call's AI in `CALLED` and in `costOf`; three places that answer "done"; the kinds that `lostSome` and both expunging paths name one by one, so that a new kind stays, while `letGo` takes it; no list of kinds in the table, so no migration; `looksTested`; late replies counted and dropped; the sizes of the other contracts.

## 3. The ways through the run, after the mends
| Way | First answer | Paid twice | Hangs | Untrue or leaking |
|---|---|---|---|---|
| no open part | as today | no | no | no |
| open, nothing found, faulty first replies | stands, then joined | no | no | no (8, 20) |
| no stronger AI, refused, over a limit | stands, with why | no (7) | no: each wait becomes an end | no |
| late | stands; the alarm ends the run | the late one is counted | no | no |
| cut, unsound | stands | no second call | no | no |
| Stop before the look | nothing is shown, as today | no | no | no |
| Stop during it | stands | no | no | no |
| Stop after it | the run is closed | no | no | no |
| crash between writing down and sending | stands, `no_answer` | no | no | "didn't answer in time" is true |
| a paper limited or expunged | gone until the first AI has answered anew | the first AI's, as today | no | the reason is that of any bad reply (15) |
| a member who sees part | the sentences they may see | no | no | `onlyFirst` by place alone. It lets one guess that another line clashed*; `withheld` stands there anyway |

## 4. The joining: rows that the table lacked
One line for two parts; F's `replaced`; S without an amount; an unmatched part where S names nothing; two lines that F marked and S passed over (both fold, as `takenAlong` does today); one sentence in two papers (one line, both places); a line with an amount only F named beside one only S named (row d, program's word; `twoAmounts` is silent). All stand in §6 now. A line beneath another that itself answers stays an answer, and a cycle can't come about, since entries are cut to lines that answer.

## 5. The words of the small question
Changed in `for-arch.md` §2, with eight cases more (21 to 28):
- **2 and 3:** "B says that *it changes* A" misses the commonest form: a report that tells of a change which another paper made. Now: "that what A gives is or was changed". *Left:* a change told of an earlier value (case 26) may be read as 2.
- **5** had no place for a part, a limit, an exception, a step (approved, paid), a draft, or a motion that failed.
- **"Go by these lines alone" shut out the titles,** by which cases 9 and 23 are to be told.
- **"Both can't be right"** can be read as "neither is".

## 6. What could be cut
1. **4c,** if it holds anything up (Arch, 3). It finds no wrong answer.
2. **`oneSays`** and its sentence, 20 lines*: "The AI says ..." is true of one AI too. The page's table has it, so it is left in.
3. **`question_spent`** could be told as `little_left`: "too little was left for it". One sentence less.
Not to be cut: the stronger AI's own words, the time limit, `onlyFirst`, the reasons.

## 7. For Arch
- **A. Row g:** whole and told as disputed (as mended), or left open where S found no new sentence? *Recommended:* as mended. In the trial most answers with that sign were right, and left open the dear call would bring nothing there. *Tradeoff:* a wrong "whole" on the same sentences closes the part, with one line that says so.
- **B. Small question, answers 2 and 3:** both words too? *Recommended:* yes, as your answer 2 reads.
- **C. One call and no more for the dear step,** also at a provider that is busy for a moment? *Recommended:* yes. The other way needs the worker to tell "sent and broke off" from "turned away", and `fleet/agent` stays shut.
