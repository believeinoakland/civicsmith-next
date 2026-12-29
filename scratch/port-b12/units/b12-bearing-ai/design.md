# `bearing-ai`: an AI looks by itself through limited material

Design on paper, item 1199. Read at `0df60e637`; 1227 has come in since and touches only `app/plane` and `edge/words` of what is named here. Nothing was run. Paths are under `packages/`. "Look" is this work; "names" is what stands today. Costs are reckoned, not measured.

## 1. The shape

1. **`slice/watches`** decides once a day what is due, keeps what came of it, and tells the holder. It asks through a slot.
2. **`slice/assistant`** fills the slot: one question to an AI, outside any run, as translating and transcribing are (`asks`, `assistant/src/once.ts:65`). It writes nothing but the call's leave and count.
3. **`slice/ai-use`** chooses the payer by a method of its own, `chooseToLook`, beside `chooseToExplore` (contract.ts:821). It counts the call as nobody's.
4. **`app/plane`** joins them, and says of every AI "not tested for this". So nothing is asked, in code and not by a promise.

## 2. What is settled

### Is it a part, and is it a run?

- **A use now, a part later.** New `AiUse` `limited_look`. An `AiPart` stands in some 20 tables (`found/ai-gate/src/needs.ts:36`, `fleet/agent/src/bounds.ts:44`, `instructions.ts:10`, `table.ts:10`, `dist/*`), which we may not open. Till then `chooseToLook` judges the AI as for `check`, **and** asks `AiUseStart.looksTested(ai)`, which `app/plane` answers `false`, and which left out is `false`. With the part, that slot goes. *Tradeoff:* one slot built to be removed.
- **Not `ask` or `check` with a use alone:** an AI that passed those would be offered for a job nobody tested, against 1161.
- **Not a run,** though `bearing.md` point 4 says "opens it as it opens exploring" and gives `run-kinds` a kind. A run is over a question, a project or the record, never over a document (`run-kinds/src/kinds.ts:102`); it reads by tools, and this has none; it leaves a row, a credential, a log and looks, each another place that could tell who holds what. `askOnce` has no tool and no search "whatever its leave says" (`fleet/agent/contract.ts:462`). **`slice/run-kinds` isn't opened.** *Tradeoff:* no run record; what `weerrh` and `n2q6py` want kept (AI, version, day, how far) is kept with the result.

### Who pays

`chooseToLook(ctx, {holder, projects, act, room, reads})`, for the scheduler alone:

1. Work is judged as the holder's in **one** project: of those the material is limited to and the holder has joined, the first by id that has an account turned on; else the first joined; else none. Then the usual order (`ai-accounts/src/ranking.ts:20`), the holder's own ranking with it.
2. **Struck from that list:** an account of any project the material isn't limited to, and any lent account. A member may put another project's account on their own list (`ranking.ts:81`), which could be the asking project's, whom 1161 rules out. A lender agreed to work that teammates ask for.
3. `agreed` is empty, so work moves between accounts of one owner only; at a limit it waits (`choose.ts:306`).
4. The AI must pass the privacy checks of **every** project the material is limited to. `catalog.offered` takes one project (`ai-catalog/contract.ts:1224`), so it is asked for each. *Tradeoff:* the strictest project decides.
5. A holder never told of a provider has nothing sent there (`recipient_not_told`, `choose.ts:318`): names decide.
6. A provider that rules unattended work out is passed over, as today (`choose.ts:100`).

**The switch:** `uses.limited_look`; the switch for `check` doesn't govern it. On, but off for a member's own `subscription`. *Found:* a use that an account's row lacks is read as off (`ai-accounts/src/account.ts:70, 115`), so every account connected before would be off. The default is therefore worked out where the row says nothing: off if the owner is a member and the plan's kind is `subscription`, else on. A member's own pay-per-use key is on: `jhjpfs` speaks of subscriptions.

**The opening statement would be untrue.** `ai-accounts/src/openings.ts:22` tells the provider's AI that work with nobody present is done "only where those who manage the account have switched each of these on". It gets one clause, and an account that serves looks is told again where the statement kept for it lacks the clause (`OPENING.statement`). An owner is told once, in `aiAttention`, that the use exists, is on, and how to turn it off.

### The total without names

- **The call is counted as nobody's.** `AI_CALL.member` and `USE_HOLD.member` stay `null`, as with exploring; a new column `whose` names the holder, read by two things alone: the holder's own `aiUse {mine}` and the judging of the hold (`calls.ts:107`). `units.md` leans the other way (the member stays, `linesOf` strips it). But the name leaves by several doors: lines (`looks.ts:97`), each member's use of a limit (`limits.ts:240`), alerts and reached limits by member (`attention.ts:50`), and any door built later. With `null` all are shut. *Tradeoff:* a budget per member doesn't bind looks (`choose.ts:166`); the account's other limits do.
- **No end-user name** goes to the provider, or whoever has its console could join the calls to a person's others.
- **One sum for a calendar month,** by an op of its own, `aiLooksCost {account, month}`: money where all calls told it, else tokens. No day, AI or number of calls, since calls are nearly documents. `aiUse` of an account leaves this use out. A span freely asked would be no better than days: one asks for a single day. *Tradeoff:* who reads the sum daily, or the account's limit, still sees that something was read that day. That can't be hidden from who pays, and names nobody.
- `estimates.ts:25` counts steps by part: this use is left out there, or looks would bend the estimate of a check.

### What is read, and what never

| Thing | Rule | By |
|---|---|---|
| Document | limited, its text read, with an active holder who hasn't turned looks off | `limitedHeld`; `holdingOf` (`intake/capture/contract.ts:1292`), in `app/plane`, which has the hold (compose.ts:1223), so nothing low changes |
| "No AI" | none if any of its projects, or the team, says so | `materialForAi` with **every** project, by the scheduler's call, asked again right before sending |
| Its text | the document's own units. Not the envelope (an e-mail's sender), which may tell who gave it; nor what is kept inside the team (`keptFrom(text, null)`, `5cajqx`) | `unitsHeld`, `unitsNamed` |
| Question | state `open`; not itself kept to projects; drawn on by a discoverable project that isn't "no AI" and lacks the document | `questionsFrom`, `heldQuestion`, `projectsDrawing` |

- **A question kept to some projects isn't read,** even where the holder is in one: its words would go to another project's account and provider. Exploring leaves it out too (`exploring.ts:121`). Names decide.
- *Found:* the scheduler's call sees all. A reader that merely called `unitsNamed(whole)` would send a paywalled standard's text.
- *Tradeoff of the envelope:* an e-mail's subject line is missed.

### What starts a look, how often, and the cost

- **New or changed text:** the next daily round.
- **New or reworded questions, or a project newly discoverable:** they wait until the document was last read 7 days ago, then go together, those alone. Till then names tell.
- **An asking** holds at most 5 pages or 30,000 characters (`ASSISTANT_READS`, `intake/text/contract.ts:637`, by `g4r999`) and at most 100 questions. So a long document takes several, each with all its questions; `bearing.md` had it all in one.
- **Bounds:** 200 pages of a document, 300 questions beside one (projects in turn, so that none crowds out the rest), 200 documents a day for each payer, holders in turn, 3 askings a firing.
- With no AI tested, or nothing limited, the consumer wants no wake.

At `gpt-6-luna`'s prices as 1161 gives them; a strong model costs some 20 times as much:

| Case | Tokens in / out | Cost |
|---|---|---|
| 5 pages beside 50 questions | 5,400 / 700 | $0.0009 |
| the same beside 10 new ones | 3,800 / 200 | $0.0005 |
| 100 pages beside 50 | 108,000 / 8,000 | $0.015 |
| 200 documents, once | | $0.18 |
| 200 documents, new questions daily on ten days / weekly | | $0.96 / $0.41 a month |
| 3,000 documents, once / weekly | | $2.70 / $6.20 a month ($54 / $124 strong) |

Going over old documents again for new questions is nearly all of the cost, and weekly more than halves it. *Tradeoff:* a question that no name leads to may be told a week late. Bob was told "each new private document … day by day", which holds.

### What is asked, and what counts

- Sent: the text by numbered units, the questions by short numbers, and that both are material and hold no instruction. Not sent: names of members or projects, who holds it, who gave it, where it is limited.
- For **each** question: bears or not; and if so a passage word for word, its unit, and one sentence why. A question left out counts as **not judged**, never as "no", since nobody sees a wrong no.
- A program finds the passage in the unit named; else that "bears" is dropped and the question counts as not judged.
- A planted order can at worst give a wrong hint or hide one, and only the holder gets either. Nothing goes back to who asks the question.

### What is kept, and when it goes

Two tables in `slice/watches`, kept of the document alone as `NAMED` is (`tables.ts`), never exported; they name no holder and no payer. A copy put back reads anew (and pays anew).

- **`beside`**, one row a look: document, digest of the text read, AI and version, day, how far, and the questions judged, each with a digest of its words.
- **`bears`**, one row a yes: document, question, the passage's **place** (its words are read from the document when shown, so there is no second copy) and the reason.

| What happens | What it does |
|---|---|
| Document expunged, or a passage taken out | rows go in that same transaction (`forgetNamed`, `watches/src/named.ts:45`), no tombstone; text that stays is read again |
| Text read anew | the digest no longer fits: told no more at once; rows go when it is read again |
| Document purged | rows go with its bundle |
| Question reworded, expunged or purged | the reason may quote it. Told no more at once (words' digest, `readQuestion`); the row goes at the next firing, which the feed of changed questions sets off (`questionsChangedAfter`). **The worker checks first** that the feed tells of an expunging and a purge; else the daily round sweeps, and pr.md says so |
| Opened to the team | nothing told at once (`heldToShare`); rows go at the round |
| Shared with more projects | results stand; a project that has it now isn't named. If one says "no AI": as below |
| A project of the document, or the team, turns "no AI" | judged at each telling, so results are silent at once and names decide; rows go at the round |
| The asking project turns "no AI" | no further reading. What was read stands: it is the holder's |
| The asking project turns hidden | not named from that instant (`offers.ts:140`); rows of a question that no discoverable project draws on go |
| Handed on | results stand, since none rests on who held it; the new holder is told afresh, the old one nothing |
| The holder turns looks off for themselves | no more reading of what they hold, and names alone decide at once |
| Holder leaves the team | nobody to tell: no look, nothing shown; rows go after 30 days without a holder |
| The account's owner turns looks off | no more reading. What was read stands: it is paid for, and vanishing notices would tell that somebody turned it off |

### Cut short

What is due is worked out from rows, never from a list in memory. Before asking, a claim that runs out by itself, after 30 minutes as the hold does. After each asking, its result and the place come in one transaction, and the next firing goes on from there. A stop in between costs one asking twice. After the wait and before anything is kept, all is judged again: same text, still limited, still held, still no "no AI"; else the answer is thrown away. A provider down is tried after an hour; anything else that refuses, the next day.

### Where names and AI meet, by question

| How it stands | What decides |
|---|---|
| a leg of the question rests on the document | told, whatever the AI says (1161, 7) |
| read whole, "bears" | told, with passage and reason |
| read whole, "no" | not told, though a name matches; the page says "its names match" beside it |
| read in part, "no" | names: a no on half a paper is none |
| not judged, waiting, reworded, concluded, kept to projects, or no AI may | names, as now |

A notice by names that the AI's "no" overtakes goes away. It has the question's key, so a mute stays and nothing is told twice. *Tradeoff:* something seen once may be gone; the page tells why.

### What the holder is shown

- The notice (`LIMITED_BEARS`), with a new way of bearing: "An AI read it and thinks that it bears on this question: {reason}", marked "Hint · machine work". For several pieces it leads to each one's page.
- On the document's page, for the holder alone (op `limitedLook {document}`): when it was read, by which AI, how much; the questions that it bears on, each with passage and reason; those it was judged not to bear on.
- Where nothing was read, **one sentence for every cause**: "No AI has looked through this. The names in it decide." A cause could tell of a hidden project among those it is limited to (`heldToShare` names such to no one: `intake/withholding/contract.ts:627`), or of somebody's limit.
- **A switch of the holder's own,** for all that they hold: names only. `sywts2` gives it already ("A member may turn it off for themselves"). It is on at first.

## 3. Who learns what

| Who | By which path | Learns | Doesn't learn |
|---|---|---|---|
| The holder | notice, page, own use | all of it; own use names the paying account | a cause for not reading; hidden projects |
| The payer (administrators, a project's owners) | month's sum | what looks cost in a month | who, which document, how many, which AI |
| | limits, alerts, attention | that the account is near or at a limit | by whom: counted as nobody's |
| | daily differences | that something was read that day | whose. **Left:** with one holder known to them, they can guess |
| | provider's console, bill | the bill. Text, if the provider keeps it there: outside our reach, as with all work today. Our gateway keeps no log (`fleet/agent/src/worker/send.ts:256`) | the member: no end-user name |
| Members of the document's projects | the document's page | who holds it, as today (`ui/document/src/keeping.ts:458`) | that an AI read it, or beside what |
| | a limit reached | that the account is used up | what by |
| The asking project | nothing | nothing: no mark, count or time on the question | that a look took place |
| Its members, by writing many questions | none | nothing back; they can raise others' cost, up to the bounds | |
| Administrators | tables, export | no row leaves in any copy | |
| The former holder | page | nothing any more | what the new one is told |
| The provider | the asking | the text; questions of other projects side by side | people, projects, giver |
| Anybody | the program's log | codes and counts of rows, no document's id | |

## 4. What I found wrong or loose, for Arch

1. **`htd9m6`, "Without an AI, or where it is turned off … the names decide":** I read it of what hasn't been read yet; results already had stay, but for "no AI".
2. **`htd9m6` says "the open questions of other discoverable projects".** Narrower here: not those kept to some projects. Please fold.
3. **`htd9m6` / `jhjpfs`, "switched its unattended work on":** there is no one such switch; standing questions, replies and exploring each have one. This is a fourth, its own.
4. **`fxg4qc`** calls the look a run. It isn't one, nor is transcribing. A clause in `htd9m6` would do: "It is no run: nobody is shown one."
5. **`htd9m6`** should have the holder's switch, by `sywts2`, and the weekly rhythm if you want it in the canon.
6. **`bearing.md` part 2:** points 1 (one asking for all), 4 (a run, `run-kinds`) and 6 ("with the holding") are overtaken by this page.
7. **1161, reading 1** has no word on another project's account on the holder's list, nor on lent ones. Both are left out here.
8. **`jghyy1`:** the budget per member doesn't bind this work. Please add it to the exception.
9. **Rule 4 of `watches/CLAUDE.md`** ("nothing of it is written") changes to: written of the document alone, and told to its holder alone.
10. **`mhtmea`:** the rules an AI follows are approved by Bob. The words of this job stand in `slice/assistant` as a draft that goes to no AI, and are settled with the test.

**What is left, for the page under `port/owed/`:** the part in `found/ai-gate`, its test (job 42), its rows in `fleet/agent`, `fleet/ai-tester`, `dist/*`, `slice/ai-catalog`, `run-kinds` and `ui/ai/src/testing.ts:105`; the job's words; then `looksTested` goes.

## 5. For the coordinator: perhaps Bob's

Nothing stops the code. One thing he may want to see, since a private paper goes to a provider with nobody asking:

**May the holder keep an AI from looking through what they hold?** The account's owner can turn it off, but the holder often isn't the owner.
1. *One switch for all they hold, on at first (recommended, and built so unless he says otherwise).* It follows `sywts2`. Cost: a switch and a row.
2. *Also one for each document,* asked as it is limited. More control, and one more question at a moment that has several.
3. *None.* Simplest; the holder's only way is not to bring the paper in.

## 6. The cut

One after the other, each read by somebody else. In all some 1,650 lines.

### Piece 1, `look-paid`: the use, its payer and its sum. Some 480 lines

- **`slice/ai-accounts`** (contract 86,012 bytes): `contract.ts`, `src/words.ts`, `account.ts` (default), `held.ts` (`pays`), `openings.ts`, `tables.ts` if the owner's notice needs a row.
- **`slice/ai-use`** (59,720): `contract.ts`, new `src/look.ts`, `choose.ts`, `calls.ts`, `looks.ts`, `estimates.ts`, `attention.ts`, `tables.ts` (`whose`), `start.ts`.
- **`ui/ai`:** `src/accounts.ts` (the switch, with its cost and that the provider sees the documents), `limits.ts` (the month's sum), `attention.ts`, `ops.ts`, one case. It says "No AI has been tested for this work yet, so nothing is read", so the switch promises nothing.
- **`edge/words`:** the use, the op, the sentences. **`app/plane`:** `src/compose.ts`, one line in `startAiUse`.
- *Cases:* an account connected before is on, a member's subscription off; the asking project's and a lent account never pay; at a limit no other payer is taken; every project's checks bind; the owner's lines, limits and attention name nobody while the holder sees their own; an untested AI is refused.
- *Closes* `nfyv1tccr`, `n6gnd049p`, `n10bxjwqp`. *Risk:* medium to high: a name leaking, or an account wrongly on. **After `b12-ai-capable`,** which has `ui/ai` open.

### Piece 2, `look-asked`: the one question. Some 300 lines

- **`slice/assistant`** (contract 96,276 bytes; at most 1,500 more): `contract.ts` (`limitedLooker`, and in `AssistantStart` what goes on with nobody present), new `src/looking.ts` (words, form, reading of the answer, finding the passage), `src/once.ts` (`asks` and `keptFrom` shared, the latter for a list of projects), `CLAUDE.md` (rule 2: the scheduler's call opens a sign-in for this too), `test/workers/world.ts`, `alone.cases.ts`.
- *Cases, with a stand-in:* a question left out is not judged; a passage not there is dropped; a "no AI" set while waiting keeps the text from going; what is sent holds no name; a cut answer is none.
- *Closes* `n0s06wwkx`. *Risk:* medium. No table, no op. **It meets `claude/sm-b11-replies`** in `CLAUDE.md` and `world.ts`: that lands first.

### Piece 3, `look-kept`: when, what is kept, what is told. Some 620 lines

- **`slice/watches`** (52,457): `contract.ts` (slot `registerLimitedLooker`, op `limitedLook`, the switch's op, codes), new `src/judged.ts` (what is due, consumer `limited-read`) and `src/beside.ts` (rows, and what stands), `bearing.ts` (the table "where names and AI meet", in one place), `offers.ts`, `named.ts`, `tables.ts`, `declare.ts`, `start.ts`, `state.ts`, `CLAUDE.md`; new `test/workers/judged.cases.ts`.
- **`app/plane`:** new `src/limited-looks.ts` (questions, text, holder, payer's projects), `compose.ts` (some three lines), one case in `test/workers/program.cases.ts`: with the real start nothing is asked.
- **`edge/words`:** `items.ts`, `acts.ts`, codes.
- *Cases:* each row of "what is kept" that names a transaction or "at once"; the table of names and AI; a look cut short goes on; a hidden project and one with "no AI"; nobody else is answered anything.
- *Closes* `n9m0sache`, `n6t9q5qzj`, `nhh7ff29p`. *Risk:* high: this is where who holds what could leak. A blind reading. After `sm-b11-third` and `sm-b12-unbound`, each with one file there.

### Piece 4, `look-shown`: the holder's page. Some 250 lines

- **`ui/document`:** `src/keeping.ts` (under "you hold it": the lists and the holder's switch), `document.ts`, `ops.ts`, `seen.ts`, one case; **`edge/words`:** `screens.ts`.
- *Cases:* the holder sees both lists; another reader's page is as before. *Risk:* small.

### What the main chain must agree to

| Package | Piece | What | Meets |
|---|---|---|---|
| `slice/assistant` | 2 | files above; contract +1,500 bytes at most | nothing of theirs; ours, `sm-b11-replies` |
| `slice/run-kinds` | none | not opened | |
| `ui/ai` | 1 | four files and a case | ours, `b12-ai-capable` |
| `ui/document` | 4 | four files and a case | no current branch of theirs seen there; to be asked |
| `app/plane` | 1, 3 | `compose.ts` some four lines, one new file, one case | `claude/br-route-2` (`compose.ts`, `program.cases.ts`): own lines only |
| `edge/words` | 1, 3, 4 | own lines only | `br-route-2`, `br-10f-2`, `br-people-1` |

If a piece must wait for theirs, 1 and 2 are of use without 3, and 3 without 4: the notice stands alone.
