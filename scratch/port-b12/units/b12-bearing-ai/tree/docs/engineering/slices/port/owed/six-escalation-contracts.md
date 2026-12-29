# `six-escalation-contracts`: the contract of `slice/escalation`, on paper

The paper is [`slice-escalation.ts`](../../../../../packages/slice/escalation/contract.ts), made from the package's contract as `main` had it at `4cdde6ff3`. No package has changed, and no other paper. Sizes in bytes, formatted, and as a contract bound to its code:

| | Formatted | Bound |
|---|---|---|
| `main`'s contract | 48,422 | 50,272 |
| `slice-escalation.ts` | 65,590 | 67,385 |

One package and one checker. No cut was needed, and none is drawn.

`main` has 78 items, 77 exported and `ActRefused`. 39 stand word for word; 24 are changed in their words or citations alone, and 14 in their code too, as said below; one is gone, `registerOpened`; three are new: `EscalationEnding`, `JudgedAnew`, `BreachNotCleared`. No op's name changed. It was type-checked, in a scratch copy, with every paper on `main`, with the package's own test of types, against the three slots it fills (`registerOutwardActSource`, `registerRemovedUnderHold`, `registerTimelineSource`), and with the contracts of `slice/plans` and `slice/filings`, whose imports were divided as [`w14-action-contracts.md`](w14-action-contracts.md) says: nothing else in them has to change to compile. One name was missing without this paper too: `TeamCopyKind`, which `kernel/store` is still to get.

## Met

On paper, for the unit that writes the code to make true. The notices are closed by the pull request that brings the code, not by this one.

- *Item 598 (b), Bob's own,* over C1 and C9 (`rulings-596-598.md`, line by line); `ncp3tfywf`, `ncvmgtagf`, `nda0r8wpa`, `ngbd0v77z`, `nkqygqs1w`, `nsmqwa96x`, `n71yx1faq`:
  - Two endings, `EscalationEnding`. `endEscalation` takes which is meant. `restored` asks for both conditions; `no_breach` asks that the last determination of the line is live and finds every norm pursued complied with (`BreachNotCleared`), and nothing of the consequences.
  - `EscalationListed` tells `ended` and, with "no breach", `judgedAnew`: which determination, who made it, when, and why, in the words that `slice/determinations` keeps, so that no copy is left when they are expunged.
  - `ExitShown` says for each norm how it reads now and what shows it complied with again: the new determination in the old one's place, or a cure that stands, one from before the opening too. `OpeningFacts.cures`.
  - It is never told as put right: `exit` is `null` once it ended so; its own word in the history, on the timeline and in `escalationActs`; the words of `escalationsOf`, for plans.
- *The design, `contracts/escalation-build.md`.* Its facts with one holder and its tables stand once each, as rules in the head: F1, F2, F3, T1, T2, F5, T3, F8 with the public part of T4, §3, §4. F4 is in "what is withheld", with what is told of an action attached to nothing, and of a cure: nothing; F6 in `EdgeShown`; F7 in `ExitShown`; F9 in `EscalationListed.with` and `ESCALATION_ITEMS`; F10 in `Written`, `ESCALATION_TYPES` and `escalationActs`; what moves `seen` at `EscalationSeen`.
  - C2, `n8hfsx3v3`: a reply waits until an evaluation judges it by name. **Stricter than the design,** which let one evaluation cover every reply its member was shown: by that the second of two would still have proposed nothing to anybody. So `evaluateResponse` takes `responses`, one or several, with `seen`; `unjudged` and `inForce` on the page. *Tradeoff:* a mere acknowledgment has to be named with some judgment, or it goes on waiting.
  - C3, `n8hfsx3v3`: in the rule "the stages".
  - C4 and C5, `n6gg5r8h0`: the rule "what is public". Closed with it.
  - C6: (a) `determinationOf`; (b) `courseOf`; (c) `jurisdiction`, `entities` and `time` in the start. `time` is for merged events; no two entities are ever made one, so `entities` is for the name of the office in a published record.
  - C7: `escalationActs` answers `{ read, movedAfter }`. It tells nothing beyond what could change what `read` gives, since what moves voids a held check for good. The office stands in a sentence by its label as the record read it when the escalation was opened, since no feed tells of an office corrected later; no act changes a label.
  - T3, **otherwise than the design,** which let a decline stand while any one of its facts still met the edge: whoever declined to go back on a mere acknowledgment would then have silenced the office's real denial for good, which is the fault of `n8hfsx3v3` once more. So a decline answers the facts it was made on and no other: `EdgeShown.declined` gives them (`of`), and the item asks of each fact that none answers.
  - F3, **otherwise than the design,** which let an attachment name only a norm that the last determination found broken: `8fq4m4` asks for "a norm the escalation pursues", and that is one rule here (`NormNotPursued`).
  - F6: `since` is never after today: what happened counts by the last day it may fall on, and never as later than the day it was recorded.
  - C8: the item asks who takes part in the action's project, and no other member's sight.
  - C10: at `ESCALATION_ITEMS`. A new evaluation can be made only at `response_evaluation`, so no To-do ever asks for `political_accountability` from `legal_tools`.
  - C11: at `startEscalation`. C12, `ne97yxsmq`: `Written.gone`, by the shape of `slice/determinations`, in place of `removed`; `OpeningFacts.act.event`; `OfficeStanding.by`, with `withheld` in what `beforeAttaching` answers; `EscalationAct.withheld`. **Not on each norm of `ExitShown`:** a cure by a determination the call may not see is as none to it (`six-determinations-contracts.md`, C5), so nothing tells of one, on the page of an escalation ended by it too; a norm kept from the call is left out, and the page says that something is.
  - C13: (a) `changePursuit` refuses `breach_ended`; (b) `whetherEscalated`; (c) `NotOfThisBreach`; (d) nothing here says that an actor's office may be unknown; (e) `expungeFromEscalation` and the feed; (f) `escalationTimeline`.
- *"For the research first":*
  - A decline's row may name another package's determination as its bundle. `askHold` is asked of any bundle by its id, and `expunge` compares the row's bundle column alone. So the hold is asked of the determination, and purging that one clears the decline with it.
  - The record keeps the reason of a transition as one sentence that nothing here can expunge. So it is given a fixed one.
  - Entities, events, seeded offices and lines are read at once (`entityOf`, `eventOf`, `seededOffice`, `linesConcerning`); the office read in a corrected one's place is not, yet: below.
- *How far a case opened a project:* `gate` and `tellsOfSource`; `position` leaves the start, and `registerOpened` goes. `tellsOfSource` is given no digest, as for any read. Neither `openToAll` nor `thinkingOf` is asked: nothing here is told outside the project but through a case, whose own checks judge its text.
- *Refusals* (`p16-refusal-facts.md`: `StageNotProposed`, `ConsequencesNotAddressed`): the rule "what a refusal tells", and the facts at the codes.
- `npaewvjgj` (`j69h1r`, item 556): `ESCALATION_PACKAGE`. What a hold's check answered of an expunging leaves with a copy, since the feed must still give it once the copy is put back. None of the tables is a source's, and none is sorted into the class of a complete copy alone (`qs50tj6m6`).
- *Expunging* asks for the password, is `terminal`, never undone, and repeated after a stop; `over` by the type of the feed. `endEscalation` is terminal too, and asks for none: nothing is destroyed. The history says that words were removed, by whom and why (`d5kpaf`).
- *Ending as restored where the last determination finds no breach.* `s0wwq3` says that such an escalation is ended "with 'no breach'" or stopped; `v2vz12`, folded with it, lets the same determination show compliance restored. Read by the ruling: the member says which. For the canon, below.

## Owed by others

**Beneath, before this code:**

- `substrate/organisations`: `officeReadAs`, asked already by [`six-determinations-contracts.md`](six-determinations-contracts.md), with its words. Here it is for `not_the_office`, for the lines of oversight and for the timeline. One job makes it for both.
- Nothing more is asked, and no paper lacks anything.

**Counted on, on paper:** of `slice/determinations` (as merged, #654) `determinationOf`, `breachStands`, `breachEnded` with the call's context, `consequencesOf`, `determinationsChangedAfter`; of `slice/action` `actionOf`, `sightOf`, `actionsHeld` by what an action rests on, `kindNow`, `mayGoOut`, `actionsChangedAfter`; of `slice/action-dates` `courseOf`, `ClockHeld`, `OutwardActSource`; of `slice/project-stances` `gate`, `tellsOfSource`, `DemandKindReader`, `WordsGone`; of `slice/litigation-holds` `RemovedUnderHoldSource`.

**Users:**

| Package | Uses today | What changes |
|---|---|---|
| `slice/plans`, contract | `Escalations`, `EscalationId`, `EscalationState`, `Stage` | nothing to compile. `MatterShown.escalation` (`contract.ts:421`), and the escalations of a plan's summary (`:1065`), add `ended`; `MatterStands` (`:360`) doesn't read `ended` for `no_breach`; its own paper has it (C14) |
| `slice/action-dates`, paper | takes `escalationActs` in its slot | nothing |
| `slice/litigation-holds`, paper | takes the feed | nothing: `over` is the escalation, and for a decline the determination |
| `edge/words`, its `package.json` alone | nothing yet | with the code: the acts, looks, items and refusals; new codes: `breach_not_cleared`, the two endings, `not_judged`, `expunged`, why words are gone, what showed a norm restored; the facts `state`, `stage`, `lacks`, `consequences`. The words for a new determination say that it "finds the rule complied with", never "put right" |
| `app/plane` | nothing | with the code: below |

- **The plan of the splits, for the coordinator:** `splits/README.md`, if it lists the six: `escalation` 66 (67 bound), one checker.

## Owes

**In what order, and in how many pull requests:** two, `main` whole after each.

1. *The contract,* as a contract alone, with `package.json`, `tsconfig.json`, `CLAUDE.md` and the test of types. One package. After the contracts of `slice/determinations`, of the four of the action family and of `slice/project-stances` are on `main`. The first pull request of the action family divides this package's imports and gives it `dates`; where that is open, this one takes its place.
2. *The code,* with `app/plane` and `edge/words`. Three. It needs the code of those packages and `officeReadAs`.

- *The package's own files:* `package.json` and `tsconfig.json` gain `found/civil-time`, `slice/action-dates`, `slice/litigation-holds` and `slice/project-stances`, and lose `slice/projects`. In `CLAUDE.md` the slot and rules 4 and 6 fall, and it points to the head of the contract in place of its rules. The test of types gives `endEscalation` its ending and takes `registerOutwardActSource` from the dates.
- *Writing, in three parts,* about 125 KB of source by the design's estimate, and 90 of tests:
  1. *The record,* 60: "binding", "opening one, or saying why not", "waiting, stopping, ending", "removing what may not be held", and of "reading" the lists and the history: the tables, who sees, one line, the norms pursued, the exit, words, the wrap of an act.
  2. *The stages,* 40: "attaching an action", "judging a response, and moving": what of an attached action the call sees, the replies that wait, the table of edges, declines of a stage.
  3. *What reads both,* 25: `readEscalation`, the items, `escalationsOf`, the public acts and `movedAfter`, the timeline, the feed, `app/plane`, `edge/words`.
- *Tables:* escalations, with the first determination of the line, the one opened on, the one ended on, the ending and what showed each norm restored; attachments, with norms and the office's standing; evaluations, with the replies each judged; declines of a stage, with each fact that met it as the member saw it; declines to escalate, whose bundle column names the determination declined, beside the first of its line; every act in its order, with who and when; the words, one row for each act. The office as read when an escalation was opened stands in its row, for the published record. An expunging keeps what the hold's check answered. Not exported: the salt of `seen` alone. An expunging is an act like the others and travels as one, so that the feed's positions go on past it in a copy put back.
- *For the shape:* one function each for whom the call reads as, a line, the norms pursued, an attached action as the call sees it, the replies that wait, an edge, the exit. The consequences on the page are `consequencesOf` of each determination from the one the escalation was opened on to the last, joined, so that they agree with `breachEnded`, which is given the one it was opened on: `not_addressed` if any is, else `undetermined` if any is, else `addressed` if any is, else `none_recorded`. Whether every norm pursued is found complied with is asked under `whole`, since a norm kept from the member counts too; so is what `movedAfter` asks. An act that waited for `consequencesOf` asks `breachEnded` in its transaction. A look at an escalation reads each attached action's course once.
- *`app/plane`:* `startEscalation` after `slice/action-dates` and `slice/litigation-holds`, with the scheduler's context as `whole`; in `src/own.ts` the package and its readings, and no rebuild; `ESCALATION_ITEMS`; `escalationActs` to `registerOutwardActSource`, `escalationTimeline` to `registerTimelineSource`, the feed to `registerRemovedUnderHold`. No `restingReader`: no row here names a document.
- *The world of tests* starts over `tools/world-actions`, which holds what stands beneath the actions, with the family of actions over it by one call. No starter of its own; that of `slice/plans` starts this package over the same.
- *Tests,* first those of the design's §7. T1 is walked with both endings; the line with a last determination that finds the same, more, fewer, compliance, `unclear`, or leaves a norm out, each tried with each ending; a cure from before the opening, one ended after the escalation ended, one in a project the member can't see, before and after the end; harm that only a determination before the opening found; two replies of which one is judged, then the other; one declined, then the other arriving.

**Decided, each with its tradeoff** (technical, or read from the canon):

- A decline of a stage answers the facts it was made on alone. *Tradeoff:* whoever declined is asked again at each further reply or sending, a mere acknowledgment too.
- An evaluation stays in force though its reply was taken back. *Tradeoff:* the next stage stays proposed until a member evaluates again; otherwise two readers could be told different things of one evaluation.
- What is dated less exactly counts by the last day it may fall on, or by the day it was recorded where that is earlier. *Tradeoff:* a stage may be proposed a little early, and a member decides.
- The attaching of an action of no project isn't published, as one of another project isn't. *Tradeoff:* the record of actions is short of a step.
- A published record names the office as the record read it when the escalation was opened, though an administrator corrected it since. *Tradeoff:* the record of actions can give the office by an earlier label than the rest of the case. Otherwise a held check would stay good over a changed record, or `substrate/organisations` would have to tell each correction.
- A norm that the last determination finds complied with may still be named in an attachment at the last stage. *Tradeoff:* an office may be asked to act on a rule kept again, by a member who says why.
- Of an escalation ended by a cure that the call may not see, the page shows nothing as restoring that norm, as it does where the curing determination is held no more. *Tradeoff:* that reader learns from the ending's own reason alone what restored it.
- In a published record each act names the office, and no norm. *Tradeoff:* two escalations against one office in one project are told apart by their days alone.

### For Bob

In the viewer since 25 December 2026, each decided meanwhile as recommended. `q0qa8n273`, `qk0f223vx` and `q05mpyjet`, where harm stands after a new judgment, are answered "As recommended." (item 763), and so is `q4s27xpmw` (item 766 (a)). All are folded: the paper stands.

- **`q0qa8n273`, on `kx7enk`:** "When a published case tells that the team stopped pressing an office because there was no breach after all, how much does it tell?" *Context:* he ruled that this ending says who judged anew, when and why, and is never shown as something put right. The team's own pages do so. A published case lists the team's steps with their dates; when a team stopped pursuing something, the reason stays inside unless a member writes it into the case. *Options:* (1) that a member judged again and found no breach, with both dates; the name and the reason stay on the team's pages. Cost: a reader who wants to know why has to ask, or a member writes it into the case. (2) The name and the reason too. Cost: a member's working words are published without anybody having chosen it. (3) Only that it ended. Cost: a reader may think that the office put something right. *Chosen:* (1). "Do you agree, Bob?"
- **`qk0f223vx`, on `v2vz12`:** "One act was judged to break two rules. Later it turns out that one was never broken, and the other was put right. How does the escalation end?" *Context:* he ruled two endings, "restored" and "no breach", for the escalation as a whole. *Options:* (1) as "restored", since something was broken and was put right. The page says of each rule what shows it: a cure, or that a new judgment finds it complied with, and never that the office put that one right. Harm recorded for the rule that was never broken must still be settled, by saying that it measures zero. Cost: that one more step, and the ending's one word covers both. (2) The member says for each rule which it was. Cost: a third thing to explain, and lists, plans and published cases would need a word for the mixture. (3) It can only be stopped. Cost: something put right would read as given up. *Chosen:* (1). "Do you agree, Bob?"
- **`q4s27xpmw`, on `jd70fs`:** "When several answers from an office wait to be judged, does one judgment cover them all?" *Context:* he ruled that a member judges each response, with a reason. An office often sends a first letter that only says "we got your letter", and then the real answer. *Options:* (1) the member names the answers that a judgment covers, one or several; any not named goes on waiting and is shown so. Cost: a mere acknowledgment must be named too. (2) One judgment for each answer, always. Cost: the last one counts, so judging the acknowledgment last would put the wrong judgment in force. (3) A judgment covers every answer on the page when it was made. Cost: one that nobody read could be passed over for good. *Chosen:* (1). "Do you agree, Bob?"

## For the canon

By the architecture role, once this has merged and before the code lands. `ksjztj`'s counting was a session's own rule (item 372 (12)).

- `ksjztj` (C2, C3, C10, C13 (d)):
  - stage 1: the sentence "An actor whose office is not held still triggers, and the read says it is unresolved." goes: a determination always names an office that is held.
  - stage 5: "To 6: an attached action is sent, counting only what was sent since stage 5 was last entered. To 7: as from stage 4." *becomes* "To 6: something was sent under an action attached since stage 5 was last entered, whenever it was sent; or was sent since then under one attached at stage 5 earlier. To 7: as from stage 4, shown on the page; no To-do asks for it, since the member has just passed it over."
  - stage 6: "To 4: a reply on an attached action later than the latest evaluation." *becomes* "To 4: a reply on an attached action that no evaluation has judged."
- `jd70fs`: after "or none (nothing came back by the clock)." *add* "One evaluation may judge several responses, which it names; a response waits until an evaluation judges it."
- `s0wwq3`: "until a member ends it with "no breach" or stops it" *becomes* "until a member ends it, saying whether the norm is kept now or there was no breach, or stops it".
- `62dj9f`, settled, with C4 and C5: after "are the team's deliberation and are not." *add* "The attaching of an action is public only once something was sent under it and while it may be told outside the team; and nothing is public of an escalation whose determination rests on a finding not yet published. An end says which ending it was."
- `vgb53y`, settled as it is worded.
- `pwvwan` ("are not built") is retired with the code.
- `w4s90j`, `8zt2c6`, `8bxtem`, `pra5kr`, `v2vz12`, `kx7enk`, `vs0tsj`, `mdzrps` and `j69h1r` hold as they are. The package keeps its keys.

## Must act

- `slice/escalation` * -> none: no contract on `main` changes; the paper is a document.
