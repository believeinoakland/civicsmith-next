# Contract of `slice/assistant`

Written 22 December 2026 (harvest map §6 items 73, 83, 170, 200-202, 256, 309-366, 372-374, 380, 382, 383; survey F; `RULES.md`, `SURVEY.md`, `BELOW.md`; the notes that ask something of this package). Contract only, type-checked; no test run. `fleet/agent`'s notes are `agent.md`. "Old" is the read-only repository; K numbers are in its `build/rulings.md`.

**In short.** A member asks the assistant for something, sees what it would take, and starts it. A run is opened, bounded and recorded. Its AI looks and writes; code decides what comes next, checks what was written against what was read, and proposes what passed at the package that keeps such things. The member reads the answer, and decides on each proposal where it is held. Every AI call in Civicsmith passes here, but those of a test of an AI.

**Against the survey.** The canon's words "report a step" and "finish" are no ops here: the worker has a door of its own (`agent.md`, 1). Capture requests, standing questions and the first test gate are other packages'. OpenAI is first in what is built and tried (item 335), and every way of connecting is supported at once (item 313); neither shows in this contract, which names no provider (`ytmrs2`).

## A member's work while they are away, on their own subscription (item 353 (b))

A member's sign-in in a provider's program is sealed to that member. Three contexts open it, and a fourth never does:

| Work | Context | Why it opens |
|---|---|---|
| A run, the member present or not | the run's own: made by `kernel/ops`' `admitPackageCaller` from the bearer `RunBearers` issues | the run's credential was minted for that member in their own session, and `ai_program_sign_in` names the assistant's class |
| A translation | the member's session | their own call |
| A transcription they asked for | the scheduler's call | the purpose names that class, and this package answers for whose work it is (`UseAsked.for`) |
| **A member who is away** | `away` | **never.** It reads only; `openSecret` throws. The search of a standing question runs under it, with no AI |

So when a standing question's search finds something new, the assistant reads it in a run the member opened when they switched the reading on (`StandingReader.allow`), and not as a member away. That run only reads: its gate admits no op that proposes. It ends at the question's last day, or after a year, the longest an AI credential lasts; then the member is asked again. No change below is needed for this.

**The test the code must carry:** *"a member's unattended work on their own subscription opens its sign-in under the run's own credential, and none is opened for a member away"*. It opens a run by `allow`, ends the member's session, has it read, and finds the sign-in opened once for that member; then asks the same in an `away` context and finds that it throws; then deactivates the member and finds that nothing opens.

## What a member would meet

### Settled, with the source
1. Every run starts at a member's act, but for reading a standing question's news and exploring, both switched on first (`fxg4qc`).
2. An estimate comes before and the cost after (`qg3bg3`). A member is asked before another owner pays, and told before a new company receives anything (`vm0wjs`, `fystn8`).
3. When a provider is down they choose: wait, another account, a set wait and then a switch, or go on without AI (`236385`).
4. Only the member who started a run ends it (`r5nsz0`). Teammates see that it runs and where it looked, not what was asked (`dgrs2v`).
5. An answer is shown only after the check (`gzmswj`). A quote, a figure or a rule that was not read is left out; no cause, verdict or significance is stated (`mm1ddk`, `ba8n5t`, `8hbfjw`, `t52pyd`, `8xbhx6`).
6. Everything it would add is a proposal, labeled (`1jm62j`, `0xnnfv`). It drafts no reason (`4kb8pd`).
7. It reads any public site, and nothing it reads so enters the record (`sepgak`; Bob, K1880). It reads a page, or asks for its capture, only where the address stands word for word in the results a search handed over, in a page fetched in the run, or in a held document it read that isn't confidential, or differs from such a one only by a date or a short number (20), checked while the run holds them. Any other that stands only in the AI's own words never qualifies (`rf0e22`, `fz5105`, `3r3zkk`; Bob, items 170, 373, 374 and 461).
8. A part works only on an AI that passed for it (`nyh9e4`). Until Bob sets the pass marks no part of any AI passes, so the assistant answers nobody.
9. It uses a login only as its member directs, while they are signed in (`129dhy`, item 315).
10. A person is looked into as any other party is, within the member's question (`h4q6j7`, `qgp0q3`; item 461).
11. Conversations stay on the member's device (`7z23py`), and what the team's Civicsmith holds of a run goes once the device has the answer (13).
12. Words of a guide that would loosen its rules are found by code (`cg7pwa`). Which they are is written with the code, and listed for Bob then.

### Decided by the session, with the tradeoff
13. **What was asked, found and answered is held here only while the run needs it, and goes as soon as the member's device has taken the answer** (`answerTaken`). Where no device comes for it, a day after the run ends, or after each reading for a standing question, is the longest it stays. A litigation hold reaches a run over a project it covers and no other: even there the copy goes once the device has it, and where no device has taken it, it stays until one does. A document expunged is taken out of every run and every answer no device has taken, at once. With it go the words of every search such a run made, since no code can tell whether any came from it. *Against:* an answer whose member doesn't come back within a day is lost, though what the run proposed stays; and it is on the one device that took it. *Why:* a copy in the team's Cloudflare account can be demanded of Cloudflare without the team knowing (DEC-61, 6 August 2026: "They need to be protected from subpoenas"). The day at most, and what a hold keeps, are Bob's own ruling, 22 December 2026: "The team's account holds what a run needs only until the device has it, a day at most, unless a litigation hold covers that run's project and no device has collected it." DEC-113 has a hold stop deletion for the threatened action's project and others the member names, and a device that can't check for a hold deletes nothing. A run belongs to what it names as its context, so the last sentence of `5qbxm3`, on what belongs to nothing, doesn't apply to one; it does to a find.
14. **A conversation is a run,** with its conditions, bounds and log. The old code kept no row of one (K1450, a session's detail). `y9db2j` and `n2q6py` are later. *Against:* a trace that a member asked something. So 15.
15. **A conversation, a draft or a note is seen by its member alone;** a run that looks in order to raise or propose something, by whoever sees what it is over. *Against:* a colleague may start the same search in a conversation unaware.
16. **Work handed over from a package waits until the member has seen what it would take.** Handing over opens the run; nothing is spent before the member accepts. *Against:* one more press, which the screen can put beside the first.
17. **Of an answer a member judges, only the verdict and the kind of error are kept,** without the question, the answer or any word of the member's own; the team is shown counts, never whose (`vm8xj2`), and no verdict is exported. *Against:* what was measured doesn't go along when a team leaves. A run that reads for a standing question gives many answers, and each has its own verdict, by its mark. That is Bob's ruling (item 380, 23 December 2026: "As recommended."). `AnswerJudged` is the one place that says what is kept. *Against:* the team can't look back at what the assistant got wrong. Judging is never asked for.
18. **Ten runs open at once for each member; 20,000 characters asked, 200,000 of conversation given back.** *Against:* chosen, not measured. The first is a protective limit (K1881), to be told to Bob as done.
19. **A run that shows no sign of life for ten minutes is begun again, three times at most.** *Against:* a slow provider can end a run; what it proposed stays.
20. **A page is read by the same rule as it is captured (7).** What the run itself sent, or an AI wrote, does not count as shown. One shown by the member alone (until row 7) is refused `address_undirected`; one that only a confidential document holds, `address_in_confidence`: there the assistant names it and the member decides. Confidential is what is limited to projects, or came from a source whose identity is withheld (item 374). That one *not yet stated* counts too is a session's reading, which narrows his ruling. A request to capture is judged the same way before it reaches the door, so its refusal says why too. An address made from one the run was shown by changing only a date or a short number counts too, 5 in a run at most (item 461); the run keeps each with the one it was made from, for its member (`RunOwn.tried`). One made from an address that only the member, or only a confidential document, showed is refused by the same code as that address. *Against:* the assistant can't guess any other address. One it composed could carry the record's contents out, for a page read as for one captured.
21. **Its searches go to the search service in whatever words the AI thinks most likely to find the thing** (Bob, item 461): a question, an exact phrase or the member's own words among them, refused only where they are longer than the engines take (`slice/web-search`'s `searchWords`). *Against:* the service can read the member's own words, and what they work on, in a search.
22. **A find is set aside for the whole team by one member who sees the question,** with a reason if they wish. *Against:* one member decides for others, on the record. Muting and a project's own setting aside are the item's.
25. **A conversation given back is told to the AI turn by turn,** each by the run it was said in: a turn over another project, over one kept from AI since, or that read a document this run may not read, is left out, and the member is told how many. *Against:* an answer may miss what the member remembers saying.
26. **A teammate sees which bound stopped a run and how much it did of what they may see;** what it was allowed, and calls, tokens and bytes, are its member's. The log names the bound to whoever sees its rows (`weerrh`). *Against:* a teammate can't tell how far a run was from its bounds.
27. **A standing question's readings are bounded each by itself.** *Against:* nothing bounds the year but the account's limits.
23. **The share of proposals cited says how many can't be told,** where a package gives no reader. *Against:* a figure with a gap, against a wrong one.
24. **Exploring looks at a question once something new in the record bears on it,** within its account's setting. *Against:* a question with nothing new is never explored again.

28. **Which engine searches** (Bob, item 382, `e0k0v5`: "Use Exa"). An AI's own search where it has one; otherwise the engine the member chose; otherwise the team's, which is the usual one unless an administrator changed it. The engines, the choices and the keys are `slice/web-search`'s, and this package asks it for each search (`searchFor`). A member chooses among those the team has set up. *Against:* a member can't bring an engine of their own that the team has no key for.
29. **An AI that has a search of its own uses that,** and the member is told that it did, and which engine it was where its provider says. It names the engine by a code of its adapter's; one the adapter has no code for is told as not known. One that is refused or fails is told and the others offered, as in 30: the system's serves from the next step once the member chose it (`chooseSearch`), since the words then go to a second company. *Against:* the run goes on without searching until they do, and an exploring run of the team's to its end.
30. **A choice no longer set up isn't passed over in silence,** nor is another engine asked in place of one that refused or has no credit, an AI's own among them: the search says which it was by its own code (`SearchCame`), and when it may be asked again where the service said, and the member is offered the others, and the words to search with in their own browser. *Against:* one press where the system could have moved on by itself.
31. **A search's results last while the run is working** (Bob, 22 December 2026: "Keep in mind that Civicsmith doesn't need to store search results."). What stays, in the log of looks, is that it was made: its engine, time and outcome, and never its words (34). The results go as the run's end, or the reading's, is recorded, and a litigation hold doesn't keep them. *Against:* nobody can look back at what a search showed.
32. **The words of an AI's own search are seen only afterward,** and nothing is refused for them: what is looked for about a person is bounded as anything else is (`h4q6j7`, item 461).

33. **Recording a reply also starts a run for options on a plan,** where the owner of the account that pays switched that on (`72p2gr`, `gnxwr1`): `replyRuns`, which `slice/plans` calls within the member's own act. Such a run doesn't wait for the estimate to be accepted, since the owner did so by switching it on; it still asks its member before another owner pays. *Against:* the one run that begins before its member saw what it would take, which the screen shows them before they record the reply.

34. **The log keeps that the assistant searched the web, never the words** (Bob, item 383, `arfq6z`: "As recommended."). The words are held with what the run was asked and go with it, to the member's device or after a day; nothing to expunge is left in the log. A member who wants a search on the record states it as a lead and records the look, with its words, in `slice/looks`; the assistant may offer that. *Against:* "we looked and found nothing" can be shown only for searches someone chose to record.
35. **It searches freely, with words from anything it read, confidential material included, and the screen says so** (Bob, item 394, `e0k0v5`). An AI's own search too. No search is held back or put to the member for it. An address that only a confidential document holds is still not visited (20). *Against:* the name of a source or a person can reach the search company without anyone deciding that.

### Truly Bob's
None open. Settled on 23 December: the usual engine, with a Gemini key using the team's (item 382); what is kept of a judged answer (item 380); the words of a search (item 383); and searching with words read in confidential material (item 394).

## Choices of structure, with tradeoffs

1. **The head's scope,** each row carrying its project. A project's thinking otherwise lives in its own scope (`vkf4bz`), but the credential, the account and the clock are the head's, and the gate answers at once and can't wait for another scope. *Against:* sight rests on this code. A run's words are gone within a day at most.
2. **Tools are given by the composition root as op handles with a use; which part has which use is here** (`PART_USES`). *Against:* the root lists some hundred ops. No name of an op stands here as text (`rzqj80`), and an op nobody listed is offered to no AI.
3. **An asking package may name the only ops its work may use** (`WorkTaken.only`), for a judge that must see two sides and nothing else (`qtt0qv`).
4. **Fields that take a draft are listed, not those that don't.** A field nobody thought of takes none. *Against:* each new field is added at the root. No mark on ops is needed.
5. **The door is given as `serve`,** not reached by `call`, so that each use of a tool is judged by the gate and its owner under the bearer. *Against:* arguments are parsed twice.
6. **`slice/standing` declares the slot, and `standingReading` fills it.** What was answered is never handed over: it is read from the run, so that there is one copy to delete.
7. **Planning is asked for through `kernel/work`,** as `survey/g-action.md` has it, so `AskedFor` has no plan of its own. What might be done next (`suggest`) is of the part `check`, which `found/ai-gate` has as checks and plans; a note, of `draft`; a step handed over, of `investigate`.
8. **`fleet/agent` shares no type with `slice/ai-accounts`.** The type tests hold the two sides together.

## What other packages must change

"Blocks" says what can't be built before it.

| # | Package | Change | Blocks |
|---|---|---|---|
| 1 | `kernel/ops`, `kernel/credentials` | **Done** (`port/s-runs-standing-port.md`). **A third context for a run: the team's record alone.** `RunSubject` and `RunContext` know a question and a project. A member who asks from "Ask" has neither. It sees what a run over a question sees. `4d7cme`'s list gains it (T1) | asking outside a question or project; the intake interview, which comes before there is either; and work handed over that concerns neither, such as a document. `record_unready` is gone |
| 2 | `kernel/credentials` | **Done:** `exploringRuns`. **Opening a run with no session, for exploring:** for a member or the team, over a question, held by this package alone. `openRun` takes a member's session only, and exploring is one of two exceptions to it (`fxg4qc`) | `assistant-explore`, `finds` |
| 3 | `slice/standing` | **Its contract is written** (`standing.md`), its code is not. **A package that keeps standing questions** (`1y40v2`, `84jpq6`): the question, its schedule and last day, what was told, and the slot filled by `standingReading`. `slice/find`, `slice/following` and `kernel/credentials` each already speak of it as someone else. *Recommend* `slice/standing`, at `slice/following`'s level: a team with no AI has them too, so not here | `assistant-standing`; and standing questions as such |
| 4 | `slice/ai-accounts` | **Done** (`port/s-ai-accounts4-port.md`). The adapter by plan (`agent.md`) | plans through a program or the keyholder |
| 5 | `slice/ai-accounts` | **Done:** `Chosen.falseAlarms`, `null` where nothing raised was counted. A typed read of what the test gate measured of a run's AI: `Chosen` gives only the limits it passed with. Needed: the figure for false alarms, by AI and part | `measuredFalseAlarms`, `Signal.falseAlarms` |
| 6 | `found/ai-gate` | Items that test judging pairs under `slice/contradiction`'s instructions, by key, and proposing hypotheses. Until then `measuredAtJudging` and `measuredFalseAlarms` answer `null`, and those packages hold nothing of the assistant's, as they say | what those two may propose |
| 7 | `intake/fetch` | `Mandate.covers` is asked of an address with no word of what the fetch is for, and answers yes or no. An address the member alone wrote may be read by a run and not captured at its request: it needs to be told which is asked. One that only a confidential document holds is neither read nor captured. Until fetch passes on a reason, `readWebPage` and the desk judge first and say it; fetch itself answers `address_not_covered` | `readWebPage` of an address only the member wrote (`address_undirected` until then) |
| 8 | `intake/fetch` | **Done:** a sign-in is a place (`SourcePlace`), and `openSourceSignIn` opens it for a run. `directRunLogin` takes the place, and `openRunLogin` is how the member's open page gives the opening, which is kept out of every row. The desk puts it into `request_capture` itself; the AI names the place alone | no |
| 9 | each package that receives proposals | A `CitedReader` for `registerCited` | its share in `proposedAndCited` |
| 10 | `kernel/notice` | Nothing. `slice/steps`' `toldOfFinds` says whom a find is told to | no |
| 11 | `slice/steps` | Nothing. Exploring makes no step: `handToRun` is a member's | no |
| 12 | Composition root | Names this package among `CaptureStart.forgetters`; gives `suggestionsReader` and `slice/understanding`'s `workServes` as `serves`; lists the tools, kinds of work and fields; registers what this package fills; binds the worker's entrypoint; gives the handle of `slice/web-search`; gives `RunBearers`, `ExploringRuns` and `accountsForWork` to no other, and `standingReading` to `slice/standing` | running it |
| 13 | The package that keeps litigation holds | Its check, asked of one project (`kernel/store`'s `askHold`), answers whether a hold covers it; and the member's device can ask the same before it deletes, deleting nothing where it can't (DEC-113) | the device's own deletion |
| 14 | `slice/web-search` | **Done** (`port/s-search-port.md`): the engines, their settings and their keys. **Owed by `slice/looks`, and it blocks every search:** a look that a run searched the open web, with no words as its subject, no two being at one subject. **Done by `slice/ai-accounts`** (`reply`): a use an account's owner switches on for runs that recording a reply starts, off until they do, in `AccountUses` and `UseAsked.use` | `replyRuns` |

Asked by others and met here: `slice/looks` (`runSeen`, `placesProposed`, `carryLook`, `endRunLooks`, which bound stopped the run: `RunEnd`), `intake/fetch` (the mandate), `intake/capture` (`runMember`), `intake/acquisition` and `slice/content` (transcriber, translator), `slice/guides` (`guideRules`), `slice/bias` (runs, re-making), `slice/steps` (`handToRun`, `runLeft`), `slice/contradiction` and `slice/understanding` (measured; see 6), `slice/projects` (an objective's run; runs under way shown by `runs`), `slice/ai-accounts` (the connection's test, the waits), `kernel/authority` (`materialForAi` at both of the transcriber's calls), item 346 (e).

**What blocks the code:** nothing of its main part. Rows 3, 5 and 7 each block the one thing named. Many tools are ops of packages with a contract and no code; a run has those that exist.

## Canon: folded (harvest map §6 item 372)

- **T1.** `4d7cme`: a run may also be over the team's record alone (`ctwwjzqbm`).
- **T2.** `sppjdb`: the assistant's worker holds a bearer of a run's credential, and what a call presents for that call (`ctwwjzqbm`).
- **T3.** `145c0n` closed: a run is asked for and followed on the panel or Ask, and each proposal decided on where it is kept (`ctwwjzqbm`).
- **T4.** `7z23py`: what the team's Civicsmith holds of a run, and for how long, as 13 has it (`ce9krpw9q`), and that a device which can't check for a hold deletes nothing (`ck4n3caxv`).
- **T5.** `pcrrbz`, `slice/standing`.
- **T6.** `slice/assistant` implements `vm8xj2` through `kzdh9z` already; no link was missing.
