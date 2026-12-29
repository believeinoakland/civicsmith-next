# ui/ai, the assistant's panel, over the newer assistant: what must change (27 December 2026)

Read at claude/sm-b9-panel (over claude/sm-b8-aide 0614f8dcd), claude/br-3b3 (`slice/determinations` anew) and claude/br-10 (`screens-answers.md`). Nothing is coded but the join. read-ddeff.md (the blind reading of ddeffac20) is taken into section E. Lines are of packages/ui/ai/src unless said.
Every package type-checks after the join. `tsc` finds none of what stands below: each is a new field that nobody reads yet, or a sentence.

## A. Changes in what the panel says

| # | What | Where | Why | Size |
|---|---|---|---|---|
| A1 | **Work that waits at a limit names the one account.** `wait.by` (`StoppedBy`): the account, whose it is, which limit, and who can change it (`whoSets(by.payer)`). By `by.code`: a limit, a free amount used, or `room_taken` (room alone: nobody is told to change anything). `payer: null`: "set by its owner", and the owner isn't named. `by: null` with `until: null` is the setting that keeps material away from AI, unread just then, and not other work's room (read-ddeff.md, N2): words of its own | stopped.ts:480-491 | `7h7gk4`, `avjdqm`, `m8v6tg`; nxv1js2ms | S |
| A2 | **Work that ended refused names the one account** (`end.by`), in the same way; `by: null` says the refusal's words alone | stopped.ts:555-561, called at conversation.ts:291 | nfmjy3d3j, same keys | S |
| A3 | **The provider's own limit.** `code: "limit_reached"` with `limit: null` (`StoppedBy`), or with no `limit` in `ChooseDetail`: "The provider sets this limit itself. It ends by itself, and nobody here can change it.", and no `whoSets`. **The like before work begins is a fault standing now:** `cannotBegin` (stopped.ts:223-228) gives `whoSets(detail.payer)` for every `limit_reached`, so it sends the member to an owner who can't change it | stopped.ts:151-170, 197-229 | contract of `StoppedBy`; comment of `ChooseDetail` ("the limit reached, or when the provider's own ... ends") | S |
| A4 | `whoeverSets` goes, but for `cannotBegin` with no payer told (`servesNone` gives `detail: null`): there it stays, since `myAi.serving` tells a code alone. Words `set-by-each`, `until-limit`, `limit-providers` are written anew or go | stopped.ts:122-133, 226; edge/words screens.ts | A1 to A3 | S |
| A5 | **Who sets it is asked for that owner.** `setters` asks the owners of `paying` and of the quote; it must also ask the `payer` of each `by` shown, a project not in `paying` among them; and `projectStanding` of it, for its name | panel.ts:109, 114-118, 142-150 | else "whoever sets these accounts" is said though it can be known | S |
| A6 | **A search that brought nothing can be made by the member.** `one.ownBrowser !== null`: a link beside the words, "Search for this in your own browser" (`linkBeside`), with what opening it does: the words go to Google, from their browser. Never opened by us, nor asked for beforehand | conversation.ts:626-652 (`lookedShown`) | `e0k0v5`, `4bcd76`; ne4qycd8t | S |
| A7 | **What Civicsmith states, under an answer.** For each of `result.determinations`: a block outside `machineWork`, headed "What Civicsmith states", with the act, the office, and each rule with what is stated of it. See B | conversation.ts:476-485, 446-470 | `RunResult` ("whoever shows the answer shows there what Civicsmith itself states, as each reads then"); `fzfabr`, `mc3h9x`, `7tkt9r`; items 990, 995, 1061 | M |
| A8 | **An answer kept from saying whether a rule was followed says how to go on.** Where `withheld` has `verdict_given`, one line beneath: "Whether a rule was followed is decided by the evidence, and Civicsmith states it. The assistant can show you the rule and what the documents say." No act, since no screen sets an act beside a rule until ui/matter | conversation.ts:435-442 | `fzfabr` with item 1061 (4), whose tradeoff leaves the member with no yes or no; `4p2ssf` | S |
| A9 | "It works for you alone. It finds, reads and checks. It never concludes, signs or sends." gains: "nor says whether a rule was followed" | words `screen.assistant.says` | `fzfabr` | S |
| A10 | `propose_comparison` reads "Propose what the rules require set beside what was done, and passages that may answer a rule's questions" | edge/words codes/slice-run-kinds.ts:20 | `ToolUse`'s new comment | S |
| A11 | **A duty can be asked about** where its page is open (`DUT`): `explain` with `what` its id, over the record; label "Ask what this duty means". `Beside.kind` gains `obligation`. Not money: no page has a single money fact (`MNY`) as its subject | beside.ts:107, 118-130; asking.ts:78-83, 122, 160 | nwf3867d3 is answered: `AskedFor.explain` says which ids; `vm8xj2` | S |
| A12 | What a sentence rests on may be a rule, an event or a determination: today each reads "something your team holds". `askNames` and `named` learn `STD` (`readNorm`), `EVT` (`readEvent`), which A7 needs anyway; a determination reads "what Civicsmith states of an act", without a way until ui/matter is there | beside.ts:26-96; ops.ts; package.json (`substrate-norm-binding`, `substrate-time`, `slice-norm-answers`, `slice-determinations`) and tsconfig references | `d6accz`; A7 | S |

Read and needing nothing: `offers` (their names alone, by `actWords`; what may be offered is `AssistantStart`'s); drafts and notes (`accuses` is asked before the panel sees them); finds (a signal says nothing of a rule); "was it right" and its causes (they are of the assistant's answer, and set no outcome); the reason for setting a find aside (inside the team, none of the texts that `c02xkd` names); `language_unlisted` (`gzmswj`, words there); `7z23py` as folded by `ct7qjdtjp` (30 days, or the project publishes: `KEPT_DAYS` and `#tidy` do exactly that; Bob's item 996); the plans' tools (the panel names no plan). **The panel has no control by which a member picks an outcome or words a breach.**
Items 1006, 1007, 1021, 1042 (what went is said): A7 alone reads answers that carry `removed` (the event's, the act's, the rule's force and binding): `removedSaid` of ui/shell once, under the block. The names elsewhere tell nothing of what went (1042 (4): a list of names doesn't).

## B. How A7 is built (decided, technical)

1. **Asked anew each time the answer is shown,** by id, so an answer kept on the device for 30 days says what is stated now, and nothing of it is kept there. `readDetermination` gives the act, the office, `standing` and each `norm` with its `portion`; then `readNormAnswers` for each gives `reads` and, where none, `shows.none`.
2. **Never `outcome`, `determined` or `disagrees`,** which on `main` today are what a member found (`slice/determinations` before 3b-3): shown under "What Civicsmith states" they would be a member's verdict in Civicsmith's name. This is why it goes by `readNormAnswers`, which is right before and after 3b-3 lands. _Cost:_ one look more for each rule, until job 4.
3. The short name of the outcome (edge/words `rule-questions`), all five drawn alike (`7kx8wp`; `screens-answers.md` §1, 8), beside the rule's title; "No outcome stated" with why (`norm-answers` codes) for `null`; `withheld` is the gap and nothing more. While `standing` is `undetermined` each reads "Undetermined"; `superseded` says that a later one took its place.
4. The whole sentences are `says` of `NormShown`, only on claude/br-3b3 so far. A short name alone is what `screens-answers.md` allows in a list. The sentences come with job 4.
5. One the reader may not see (`determination_unknown`) isn't there, and nothing says so: `resultWithout` drops them for a reader who left, and a count is a disclosure (`m3nb22`). One unreached says that it can't be read now.
6. The heading stands outside the machine's frame: it is Civicsmith's, and none of the assistant's (`0xnnfv`).
7. At most the first 10 are asked for, with "There are more than these."; an answer rarely has two.

## C. Contract words that change (packages/ui/ai/contract.ts, `assistant`)

1. "An answer is shown ... with what was left out and why;" gains "under it, what Civicsmith itself states of each determination that bears on it, as that reads then, and never a word of the assistant's on whether a rule was followed;".
2. "where it looked;" becomes "where it looked, with a way to make a search that brought nothing in one's own browser;".
3. "Where the program doesn't tell whose account stopped the work, it names who sets each that may pay there, and says no more." becomes "Of work that waits or ended it names the one account that stopped it, or that its owner can't be named to them; and of a limit that the provider sets itself, that nobody here can change it. Where no account serves the member's asking here at all, it names who sets each that may pay."
4. "a document or a rule being asked about" becomes "a document, a rule or a duty being asked about".
5. The head's "None keeps anything once its member has left it." is right for the screens and stands. Two comment lines are over length (`connectAi`; "Another owner's account ..."): refilled.
6. It cites besides: `fzfabr` stays the assistant's; add `mc3h9x`, `avjdqm`, `e0k0v5`.
No other contract changes: ui/shell, ui/interface and app/plane need nothing (F5 is mended by a `key` in ui/ai). ui/ai CLAUDE.md: rule 25 anew (A1 to A4), one new rule (B1, B2), the table's rows for beside.ts and the new file `stated.ts`. owed/ui-ai-panel.md: three of "Owed by others" go (`ownBrowserSearch`, `AskedFor`, `RunWait`/`RunEnd`), the question `qjkha8p9e` goes (answered, item 996). ui-drawings.md: "Of work that already waits, or ended so, the program doesn't tell whose account it was ..." goes; A6 and A7 are added.

**The canon.** All of C agrees with `fwe55q`, `7h7gk4`, `avjdqm`, `7z23py` as they stand. One fold to ask of Arch, on `jyarfw`, which says nothing of A7 though a member sees it; under "It must show", a bullet more, after "Refusals of rules in the system's words; ...":
> - Where an answer bears on an act already set beside a rule, what Civicsmith states of it, as it reads when it is shown, apart from the assistant's words.

and under "It must never show or do", after "Never appear to conclude, accept, attest or grade by assertion.":
> - Never say whether a rule was followed: the evidence decides that, and Civicsmith states it.

It follows from items 990, 995 and 1061 (4), so it holds nothing back: jobs 1 to 3 can be built before it.

## D. Notices

- n5p8nhefa, ncskeafaj, nm4b11g1f (ui/ai): each announces this unit; the joined code does what they ask. Closed by this unit's landing. No other notice is open on ui/ai, ui/shell, ui/interface or edge/words.
- nxv1js2ms, nfmjy3d3j, ne4qycd8t, nwf3867d3 are the assistant's to close; the panel's half is A1 to A3, A6, A11.
- Of the 187 that `--below` names, those on app/plane (ns4q2n2nb, n3127b7gv, nwx14fh45, naawrv7c0, nhq5zwacp) are not this unit's: it changes no line there but the import below. nfq7g9jyj, ndn6ddw25 (`7z23py` on slice/assistant and slice/run-kinds): each carries the same text already, for whoever lands the assistant.
- **A flaw found, for the coordinator** (slice/assistant `quoteRun`; not raised, since that contract isn't on main as it stands on the branch): `uses` of a quote are those of the part (`PART_USES`, src/quote.ts `uses: PART_USES[part]`), also where this copy has no tool for one. So a check says "Propose options for a plan" and a question "Propose a calculation, or what the columns of a table hold" under "What it may do", and it can do neither until the plans and `substrate/analysis-proposals` land. Mended there in one line: leave out a use for which no `ToolGiven` serves that part. The panel can't tell, and shouldn't guess.
- **A second one** (slice/assistant `answerRunWait`, `moveAt`): it refuses `payer_not_agreed` for another account of the very owner who pays the run now (section E, F1).
- Also mended here: app/plane src/tools.ts used `JsonValue` without importing it (a type error that claude/sm-b8-aide has too).

## E. Jobs

| Job | What | Waits for | Size |
|---|---|---|---|
| **1. What the blind reading found** | read-ddeff.md, F1 to F6 and F8 to F12, each with the test that shows it (its probe has the readings): keeper.ts, conversation.ts, asking.ts, stopped.ts (`payerOf`, `later`), panel.ts; words; the comment in the contract where F12 changes "30 days" for a project | nothing | one worker, some 250,000 tokens |
| **2. The one account, and one's own browser** | A1 to A6 (F7 is A3), A8 to A11, C2 to C6, with their words, tests (the wait and the end by account; the provider's own limit in all three places; a hidden payer), CLAUDE.md, the unit's page, ui-drawings.md | 1: the same files | one worker, some 200,000 |
| **3. What Civicsmith states** | A7, A12, B, C1; new file src/stated.ts, its asks in panel.ts | 2: the same files | one worker, some 150,000, or 2's own if it stands under 200,000 |
| **4. Its whole sentences** | `NormShown.says` in place of the short name alone, and `reads` from `readDetermination`, so that `readNormAnswers` goes; the way to `/app/matter/<id>`, `DETR` in `KINDS` | 3b-3 (claude/br-3b3) on main; the way: 10a (ui/matter). If 3b-3 lands before 3 is begun, 3 is built so at once and only the way is left. Neither holds the landing | small |
| **5. A blind check** | of what jobs 1 to 3 changed, by the contract, read-ddeff.md and this paper | 3 | one worker |
| **6. The landing** | main merged in; `pnpm check` of ui/ai, ui/shell, ui/interface, edge/words; `canon package-keys --check`, `merged --dry-run`; notices of D | claude/sm-b8-aide on main (with its J2); 5 | small |

**F1, decided.** The panel lists the member's own accounts for "Wait first, then switch", whoever pays now, and no other, since `answerRunWait` takes no other unless its owner was agreed to: that is right by the contract as it is. That an account of whoever pays the run now is refused there breaks `vm0wjs` ("a move to another account of the same owner goes ahead"), and is slice/assistant's: the check in src/waiting.ts:118-121 should take it. Once it does, the panel lists those too (one line in `later`). _Cost meanwhile:_ a member on the team's account can switch to the team's other one at once, but can't set it for later.

Nothing here is a question for Bob: each point follows from items 990, 991, 995, 996 and 1061 or is technical.
