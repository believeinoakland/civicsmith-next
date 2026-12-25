# `six-assistant-contracts`: the contracts of `slice/answer-check`, `slice/run-web` and `slice/assistant`, on paper

The papers are [`slice-answer-check.ts`](../../splits/contracts/slice-answer-check.ts), [`slice-run-web.ts`](../../splits/contracts/slice-run-web.ts) and [`slice-assistant.ts`](../../splits/contracts/slice-assistant.ts), made from the contract of `slice/assistant` as `main` had it at `b0e4787e4`; the drawing of the cut is [`assistant.md`](../../splits/assistant.md). No package has changed, and no other paper. Sizes in bytes, formatted, and as a contract bound to its code (worked out by the calculation that gave the bound sizes of `slice/plans` to within 40 bytes):

| | Formatted | Bound |
|---|---|---|
| the contract on `main` | 95,479 | 97,770 |
| `slice-answer-check.ts` | 15,351 | 15,698 |
| `slice-run-web.ts` | 27,349 | 28,345 |
| `slice-assistant.ts` | 87,367 | 89,607 |

The last has two checkers: the halves part at "a run" (39 KB, 48 KB). **Three packages, not one:** with what is asked, one would be some 125,000 bound. The check goes beneath, by the line the design names, and so does the web in a run. The last stands at the line where a package is cut again: nothing is added to it without a cut first, and the next one would take out what runs with no member present. To stay there, a key that its section cites already is not cited again.

All 118 items of the source stand, 34 word for word, 12 but for such a citation, 16 but for a name; 56 are changed as said below. 38 are new. Fifteen are renamed, since another contract has the name for something else: `answerWait` is `answerRunWait`; `RunAsked`, `RunState`, `Shown`, `Verdict`, `Signal`, `NotRead`, `MarkUnknown`, `RequestAbsent`, `Rest`, `Sentence` and `Withheld` are `AssistantAsked`, `AssistantRunState`, `QuoteShown`, `AnswerVerdict`, `FindSignal`, `NewsNotRead`, `AnswerMarkUnknown`, `WorkRequestAbsent`, `SentenceRests`, `AnswerSentence` and `SentenceWithheld`; `CitedReader`, `CitedRegistered` and `registerCited` are `ProposalsCitedReader`, `ProposalsCitedRegistered` and `registerProposalsCited`. No code a member reads changes by it.

The three were type-checked with every paper on `main`, `slice/plans`' (pull request 665, `3081cb456`) among them, and against each slot they fill: `registerTranscriber`, `registerTranslator`, `registerRunReader`, `registerMandateReader`, `registerAuthority`, `registerFrontierSource`, `registerWorkProducts`, `registerMeasured`, `registerFalseAlarms`, `registerStandingReader`, `registerRulesCheck`, `registerAssistantGate`, `registerRoute`, `registerReplyRuns`, the instructions of `PlanRepliesStart` and `registerRemovedUnderHold`. No error is in any of the three. No contract imports `slice/assistant`.

## Met

On paper, for the units that write the code to make true; the notices are closed by the code of the piece named.

- *The design's facts and tables.* In the head of `slice/assistant`, once each: whose a run is, and its kinds (F1, F2), what its member may no longer see (F5, item 597), how a run stands (F3, T1), silence, what a refusal to choose becomes (T2), what counts to a bound (F8, T3, T4), proposing (F10, T5), what is held of a run's words (F6, F14, T7), acts that meet (§4), what a refusal tells. F4 is at `attendRun`, F9 at `assistantDesk`, F11 at `RunMade` and `act_claimed`, F13 at `AnswerMark`, T9 at `openRunLogin`, T10 at `finds`. In the head of `slice/run-web`: F7, T6, and how long the web is kept (T8 at its items). F12 is `slice/answer-check`.
- *The design's points.* `slice/assistant` but where another is named:
  - C1: `startAssistant` registers no forgetter; `assistant-forgetting` goes by `documentsGone`.
  - C2: `ToolGiven` with `reads` and `proposes`, `ProposedAs`, `RunMade.as`, `SaidBefore`. An op that keeps no list of what is proposed gives `null` for `open`.
  - C3 stands in `slice/plan-replies`; `replyRuns` and `assistantRoute` go by it.
  - C4, `nkvnce66w`: `runMandate`. C5, `nc8yv90eh`: `readWebPage`, `showDocument` and the rule of showings, `slice/run-web`; `reads` of `ToolGiven`.
  - C6, `ndqvncn7g`: `suggests`, `offers`, `address_apart` (`slice/answer-check`), `AssistantStart.offers`. C7, `n62nveayj`: `act_claimed`, `contact_given`, `checkProposed` (`slice/answer-check`).
  - C8, `n6ymnv4nf`: `expungeFromAssistant`. C9: `QuoteShown`, `ShownChanged`: what is kept is the random name alone, in the run's row.
  - C10: item 597, below. C11: `StartCode`, `NewsNotRead`, `PART_USES`. C12: `assistantGate`, and the rule of ends. C13: `runMandate`, `runMember`. C14: `ASSISTANT_LIMITS.days`, `RunWait`. C15: `answerRunWait`. C16: `AssistantStart` without `entities`, `attendRun`, `runProgress`, `RunOwn.asked`, `placesProposed` (`slice/run-web`), `setFindAside`.
- *Item 597 (`ehs7m7`).* The rule of what a member may no longer see, `resultWithout` and `wordsWithout`, the codes `left_project` and `no_longer_seen`, `withheld` for the bar. *How a sentence is judged to rest on the project's documents,* technical and decided here: it stays only where all it rests on may still be read by them and it passes the check against that alone, and where each of its words stands in what it rests on, in what they asked, or in a list of words that only join others. So a sentence that ties others together mostly goes. *Tradeoff:* an answer drawn from open documents alone loses its joining sentences too, once the run had read one document of the project's; judged by what a sentence cites alone, one could tell of a document that it doesn't name. It holds alike for a member still in the project who may no longer see a document the run read, since sight is never stale (`w62e6h`); the code then says so. That something was left out is said once, and no other code beside it, so that nobody can count (`m3nb22`).
- *`OWED.md`:* `accountsForWork` of `slice/ai-use` (`ntgwkbxrk`); `Chosen.adapter` handed on whole, `Adapter.search` (`searchBy`), `reply` at each step, `Chosen.falseAlarms` kept (`measuredFalseAlarms`); `covers` by the purpose, `variedFrom`, `whyNot`, `purpose: "read"` (`n6pdrxsvh`); `openSourceSignIn` of `intake/member-sign-ins`; a look for each search (`carryOwedLooks`); `standingReading` in four parts; `contactFinder`; `registerMeasured` of `slice/contradiction-acts`, with its `MACHINE_INSTRUCTIONS` as `WorkTaken.told`; the opaque id for each member (`Chosen.endUser`, which `slice/ai-use` draws and keeps).
- *The papers of waves 8 to 14:* `InterviewQuestion` of `slice/project-journal`; `standingReader` of `slice/projects`; `stances`; `ReplyRuns` of `slice/plan-replies`; `requestsEnded` of `intake/gathering`; what is proposed for actions and for plans is told apart by the tools given, so no type of those packages is named. How far a case opened a project is asked of `gate` and `tellsOfSource`, given no digest, as for any read; `openToAll` and `thinkingOf` aren't asked, since nothing here is told outside the team. It never had a slot `registerOpened`.
- *Of the 32 slots that `OWED.md` lists* it fills nine: `registerTranscriber`, `registerRunReader` (now `intake/gathering`), `registerAssistantGate`, `registerRoute`, `registerWorkProducts`, `registerTranslator` (now `slice/renditions`), `registerMeasured` (now `slice/contradiction-acts`), `registerRulesCheck` (by `slice/answer-check`) and `registerStandingReader`; and beside the list `registerReplyRuns`, `registerFalseAlarms`, `registerRemovedUnderHold`, `registerMandateReader`, `registerAuthority` and `registerFrontierSource` (by `slice/run-web`).
- `nny38n1pz` (`j69h1r`, item 556): each package's comment says which tables travel, in a copy of either kind; none is a source's; none is sorted into the class of a complete copy alone (`qs50tj6m6`). `slice/assistant` and `slice/run-web`.
- `nzmj9vjs0` (`fzfabr`): the head names `slice/ai-use` for who pays and `slice/ai-catalog` for which AIs. `slice/assistant`.
- *Refusals* (`p16-refusal-facts.md`): a rule in both heads with tables.
- *Expunging* asks for the password, is `terminal`, never undone, repeated after a stop; `assistantExpungedUnderHold` gives `over`, the run's project. A kind of demand that no profile lists is refused (`DemandKindUnlisted`, `9vk4q9`), which the contract lacked.
- *Silence.* What a call may last stands in the code of `fleet/agent` and not in its contract: ten minutes, and as long for the statement before it, by the same leave. So a call counts as under way for 25 minutes from its leave, and the ten minutes of silence are counted beside it. *Tradeoff:* a worker lost in the middle of a call is noticed 15 minutes later. A stretch changes between two steps where its bearer has under half its hour left, so that few steps are cut by the hour. *Tradeoff:* one step longer than half an hour can still be.
- *"To be settled before code":*
  - *A copy put back:* `kernel/credentials` lets its runs leave with a copy, and no credential and no bearer; `slice/ai-use` lets nothing of a call leave. So an open run there reads as ended, and what a run cost isn't known.
  - *Which ops give a document's own words:* four, `readText` and `besideText` (`intake/text`), `linksOf` (`intake/review`), `readContent` (`slice/content`).
  - *`restsOf`* answers a call of any class, the assistant's too, and refuses a document the call may not see, which counts as confidential.
  - *`questionOf` for a run* needs the run's own context, which a bearer makes. So the consumer doesn't ask; the desk judges it at the first request.
  - *The days of `mintAiCredential`* are 1 to 365, so a year is among them.
- **Decided besides:**
  - *What was cited* is asked of passages and questions too, and not of proposals alone (`ProposalsCitedReader`), since a run proposes those most.
  - *A reading* for a standing question also waits out `keep_away_unreadable`, as any run does.
  - *`slice/run-web` holds what a run was shown,* told from above, where the design expected a slot upward. *Tradeoff:* it is only as true as what it is told.

## Owed by others

**Beneath, before this code** (one job; none has a promise on `main` that is wrong, so none has a notice):

- `fleet/agent`, contract: `CALL_MINUTES: 10`: "The longest one call to an AI may take, in minutes, after which it is told of as failed. The statement before a call has as long of its own, by the same leave; so what leave was given for is over twice this long after it, whether or not it could be told of." The code has it already. It blocks the rule of silence.
- `kernel/credentials`, contract: the comment on `TermMalformed` states the bounds: "from 1 to 365". The code has them. It blocks nothing.
- `intake/review`: `suggestHeldCapture`, given again by one run for one document, question and what connects them, answers the suggestion held; or `heldSuggestions` admits the assistant. Without it a suggestion that a stop cut short is made twice.
- `intake/withholding`: `flagForRedaction`, given again by one run for the same place, flags it once. The same.

**Known, and in others' jobs:** `found/reading`, a letter for a page a model transcribed (`ne0rqxjts`), before `registerTranscriber` is filled. `found/ai-gate`, items that test judging pairs and proposing hypotheses: until then `measuredAtJudging` and `measuredFalseAlarms` answer `null`, and those two packages hold nothing of the assistant's. Each package that receives proposals, a reader for `registerProposalsCited`: until then its share reads as not known.

**Users.** None has a contract or code that imports it.

| Package | What changes |
|---|---|
| `slice/assistant`, its test of types | the names above; `guideRules` from `slice/answer-check`; `placesProposed`, `searchWeb`, `readWebPage`, `WebSearched`, `SearchedBy`, `SearchCame`, `AddressInConfidence` from `slice/run-web`, in a test of types of that package; `registerReplyRuns` from `slice/plan-replies` |
| `slice/plan-replies`, `slice/standing`, `slice/litigation-holds`, papers and contracts | nothing |
| `edge/words` | with each landing its acts, items, refusals and codes. New: `answer_run_wait`, `act_claimed`, `address_apart`, `contact_given`, `left_project`, `no_longer_seen`, the three whys of an address suggested, `withheld` of the bar |
| `ui/ai`, with the screens that `OWED.md` lists | "Help me write this", and the panel: as there |

- `app/plane`: `startRunWeb`, then `startAssistant`, last of the slices. `guideRules` to `registerRulesCheck`, `placesProposed` to `registerFrontierSource` at both levels, `assistantExpungedUnderHold` to `registerRemovedUnderHold`, the rest as `packages/app/plane/CLAUDE.md` says. In `src/own.ts` `slice/run-web` and `slice/assistant` with their readings. No rebuild and no resting reader. `answerDesk(assistantDesk(…), request)` as the entrypoint `AssistantDesk`, bound to the worker alone.
  - *The tools,* some hundred: for each op its use and `reads`, and for each that proposes `made` and `open`, by the list of open ones that each package has: `openReadingProposals`, `openSuggestedVersions`, `openDraftings`, `openComparisons`, `openRecommendations`, `openTheories`, `openFilingsProposals`, `openFollowProposals`, `openGuideProposals`, `openRegisterProposals`, `openStepProposals`, `openStandingProposals`, `openHypothesisProposals`, `openStatementProposals`, `openAnalysisProposals`, `openMoneyProposals`, `openObligationsProposals`, `openOrganisationsProposals`, `openTimeProposals`, `openActionProposals`, `openSuggestedResponses`, `optionProposals`, and `proposals` of `substrate/norm-binding`. `null` for `proposeCitable`, `surfaceQuestion`, `surfaceNoticed`, `proposeJudgment` and `proposeForTheme`, which hold one of a thing.
  - *The kinds of work,* each package's `…_WORK`, `THEORIES_WORK` beside `FILINGS_WORK` and `PLAN_WORK` among them; the fields a draft may be made for, the words of `prepareText`, `reviseText`, `writeTemplate`, `holdNotice` and `assemblePacket` among them; the acts it may offer.

**The plan of the splits, for the coordinator:** `splits/ORDER.md`, after `plan-replies`: "**W** `answer-check`, `run-web`, `assistant`". `splits/README.md`, a row: `assistant` | 95 | `answer-check` 15 (16 bound), `run-web` 27 (28 bound), `assistant` 87 (90 bound, two checkers), measured on the contracts; and its lines on `slice/assistant` as never built and as close to the limit go. A unit for `slice/run-web` joins `six-pieces-9` and `-10`.

## Owes

**In what order, and in how many pull requests:** four, `main` whole after each, since nothing uses them.

1. *The contracts, before any code,* as contracts alone, with their tests of types, `package.json`, `tsconfig.json` and `CLAUDE.md`. Three. Needs the contracts of wave 12, of `slice/plan-replies`, `slice/litigation-holds` and of the families of capture and sources on `main`, and the job beneath.
2. `slice/answer-check`, with `guideRules` in `app/plane`: guides are checked from then on, and the assistant isn't needed for it.
3. `slice/run-web`, with `app/plane` and `edge/words`. Nothing calls it yet.
4. `slice/assistant`, with `app/plane`, `edge/words` and the binding of the worker.

- *The packages' files.* `slice/assistant` gains `found/jurisdictions`, `intake/member-sign-ins`, `intake/withholding`, `slice/answer-check`, `slice/litigation-holds`, `slice/plan-replies`, `slice/project-stances` and `slice/run-web`, and loses `intake/sources`, `kernel/dimension`, `slice/plans`, `slice/web-search` and `substrate/entities`. In its `CLAUDE.md` the fourteen rules give way to the head of the contract, but for the test that rule 2 names, and rules 1 and 3.
- *Source of `slice/assistant`,* about 265 KB, in five parts, each one worker's: **(a)** the spine, 55: the tables, who sees a run, whether it may go on, the words, `move` with the table of states and the ends, the kinds, positions, readings; **(b)** "what a member asks for", "before it starts", the route, `replyRuns`, waits, what a refusal to choose becomes, who pays, 50; **(c)** the desk and the gate: `next`, `leave`, `told`, `use`, `toldLater`, what counts, proposing, what a run read, the mandate, logins, 60; **(d)** `readRun`, `runs`, `runProgress`, what a member may no longer see, marks, judged and cited, expunging, items, 45; **(e)** the consumers, standing readings, exploring, finds, translator, transcriber, `testConnection`, the other slots, 55. (a) first, with the signatures of what a run read and what was spent; then (b) and (c) side by side; then (d) and (e). *Of `slice/run-web`* about 55 KB, and *of `slice/answer-check`* about 50, its lists of words among them: one worker's each.
- *Tables.* `slice/assistant`: exported, a run with its conditions, bounds and end; a draft made; a find. Not exported: the words of an answer; each answer's number, part, AI, instructions and whether it was taken; a stretch; a wait; a call; a use of a tool; a proposal sent; a document read; a direction to use a sign-in; a verdict; a look owed; what is still to be told; positions; the key of the marks; the feed of expungings under a hold. `slice/run-web`: exported, a search with how it came out. Not exported: its words; an answer begun; a showing; a sending; an address tried; a place; a look owed.
- *For the shape:* the design's "Traps". An opening of a sign-in belongs to the handle, never to the module. `runFor` is the only door to a run, and `move` the only writer of its state. What anything beneath is told in the same commit goes through `joinTransaction`.
- *Worlds of tests.* `slice/answer-check` needs none: it is pure, and its tests are tables of sentences. `slice/run-web` starts over `tools/world-sources` and `tools/world-capture`, with a stand-in for the engines and one for the fetch. `slice/assistant` starts over `tools/world-actions` (wave 14), which holds what stands beneath the actions, with `slice/run-web` and `slice/plan-replies` over it; the worker is a stand-in for `Agent` that asks the desk in any order. No starter of their own: nobody stands above.
- *Tests,* first those of the design's §7: 1 to 5, 7 to 10 with `slice/assistant`, 6 with `slice/run-web`, 11 with `slice/answer-check`; and with 2 the member who left, by each kind of sentence.

### For Bob

To be raised by whoever lands this, each decided meanwhile as recommended (his word of 25 December 2026) and ending "Do you agree, Bob?". No open question asks any of them.

- **The cut,** on `fzfabr`: "The package that runs the assistant is full, before any of it is built. May it be divided in three, as drawn?" *Context:* his limit is 100,000 bytes a contract; with what his rulings and the design ask, it would be some 125,000. *Options:* (1) as drawn: the check of what an AI says goes beneath, 16,000; so does the web in a run (its searches, the pages it reads, and which addresses it found), 28,000; the rest stays, 90,000. Cost: two contracts more, and some fifteen functions written for the one above. (2) The check alone goes: about 110,000 is left, over the limit. (3) The check, and what runs with no member present: about 105,000 is left, and the two would have to open and end the same runs. (4) Nothing goes: it can't be built under the limit. *Chosen:* (1). Members see no difference.
- **Another language,** on `gzmswj`: "May the assistant answer in a language that its check can't read?" *Context:* an answer is shown only after code has checked it, by lists of words, for a verdict, a cause nobody established, or a claim that something was done. The lists are written language by language. *Options:* (1) in a language with no list, only what it quotes from a document is shown, and the rest is left out, with why. Cost: such an answer is a row of quotes. (2) It is shown with a note that it couldn't be checked whole. Cost: an unchecked answer reaches a member, which his rule forbids. (3) The assistant answers in a language that has lists, whatever it is asked in. Cost: a member who doesn't read that gets nothing. *Chosen:* (1). *Undone:* by writing the lists for a language, which opens it.
- **A week,** on `r5nsz0`: "How long may work of the assistant's wait for its member before it ends by itself?" *Context:* a run waits when it needs a member's word: who pays, a sign-in, another account. While it waits it costs nothing, but nothing said when it ends. *Options:* (1) seven days after it was started. Cost: one that waits for a monthly limit to begin again is lost, and is asked for anew; what it proposed stays. (2) A month: such a wait is met. Cost: work forgotten stays open for weeks, and counts among the ten a member may have. (3) A year, the longest there is. Cost: the same, and it might go on when nobody remembers why. *Chosen:* (1). *Undone:* it is one number.

## For the canon

By the architecture role, once this has merged and before a piece lands.

- `fzfabr`, body: *add* "Whether what an AI says may be shown is `slice/answer-check`'s to judge, and a run's searches, the pages it reads and the addresses it was shown are `slice/run-web`'s."
- New, in `5er059`, tier slices: "`slice/answer-check`: whether what the assistant says may be shown or proposed". Body: "The forms of an answer, a draft, a note and an interview; the check of each sentence against what the run read, and why one is left out; what is left of an answer for a member who may no longer see something it rests on; and the words by which a reading guide would address the assistant." Why: "The check is code and holds nothing, so it can be read and tested by itself; and together with the runs it would pass the size a package is held to."
- New, in `5er059`, tier slices: "`slice/run-web`: the open web in a run of the assistant's". Body: "A run's searches and how each came out, the pages it reads, and the one answer to whether an address was shown to it, by which a page read, a capture asked for and a fetch directed are judged alike." Why: "What a run may ask of the web rests on one record of what it was shown."
- The keys: `slice/assistant` keeps those it implements; `slice/answer-check` implements, of `kzdh9z` and `5rg9ka`, what the check does, and with the other `yn8pms`; `slice/run-web`, of `d6nrjb`, `e0k0v5`, `rf0e22` and `sepgak`.
- `ehs7m7` and `thntxt` hold as they are; `thntxt` goes with the code. `r5nsz0`, **only once he agrees to a week:** *add* "One that waits for its member ends seven days after it was started."

## Must act

- `slice/assistant` * -> none: no contract on `main` changes; the papers are documents.
