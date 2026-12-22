# Contract of `slice/assistant`

Written 22 December 2026 (harvest map §6 items 73, 83, 170, 200-202, 256, 309-366; survey F; `RULES.md`, `SURVEY.md`, `BELOW.md`; the notes that ask something of this package). Contract only, type-checked; no test run. `fleet/agent`'s notes are `agent.md`. "Old" is the read-only repository; K numbers are in its `build/rulings.md`.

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
7. It reads any public site, and nothing it reads so enters the record (`sepgak`; Bob, K1880). It asks for the capture of an address only where a search, a page fetched in the run, or a held document it read that isn't confidential showed it (`rf0e22`; Bob, items 170 and 374).
8. A part works only on an AI that passed for it (`nyh9e4`). Until Bob sets the pass marks no part of any AI passes, so the assistant answers nobody.
9. It uses a login only as its member directs, while they are signed in (`129dhy`, item 315).
10. A person is looked into only where a member tied them to the question (`h4q6j7`, `qgp0q3`).
11. Conversations stay on the member's device (`7z23py`), and what the team's Civicsmith holds of a run goes once the device has the answer (13).
12. Words of a guide that would loosen its rules are found by code (`cg7pwa`). Which they are is written with the code, and listed for Bob then.

### Decided by the session, with the tradeoff
13. **What was asked, found and answered is held here only while the run needs it, and goes as soon as the member's device has taken the answer** (`answerTaken`). Where no device comes for it, a day after the run ends, or after each reading for a standing question, is the longest it stays. A litigation hold reaches a run over a project it covers and no other: even there the copy goes once the device has it, and where no device has taken it, it stays until one does. A document expunged is taken out of every run and judged answer at once. *Against:* an answer whose member doesn't come back within a day is lost, though what the run proposed stays; and it is on the one device that took it. *Why, corrected after the contract merged,* on the discussion session's reading of Bob's rulings, both checked in the old repository: DEC-61 (6 August 2026) has transcripts "DEVICE-LOCAL, with a TTL, AND deleted as part of the PUBLICATION process. Never in the record store", since "They need to be protected from subpoenas": a copy in the team's Cloudflare account can be demanded of Cloudflare without the team knowing. DEC-113 (1 October 2026, "as recommended") has a hold stop deletion for sessions in the threatened action's project and others the member names; "(B) any hold stops all scheduled deletion in the group" was offered and not taken, and it is what the contract first had. A run belongs to what it names as its context, so the last sentence of `5qbxm3`, on what belongs to nothing, doesn't apply to one; it does to a find.
14. **A conversation is a run,** with its conditions, bounds and log. The old code kept no row of one (K1450, a session's detail). `y9db2j` and `n2q6py` are later. *Against:* a trace that a member asked something. So 15.
15. **A conversation, a draft or a note is seen by its member alone;** a run that looks in order to raise or propose something, by whoever sees what it is over. *Against:* a colleague may start the same search in a conversation unaware.
16. **Work handed over from a package waits until the member has seen what it would take.** Handing over opens the run; nothing is spent before the member accepts. *Against:* one more press, which the screen can put beside the first.
17. **An answer a member judges is kept, with its question and without the conversation before it, and read by whoever sees what it was over,** so that wrong answers can be traced to a cause (`vm8xj2`). They are told first, before anything else, that it is then kept in the team's Civicsmith and not only on their device. Where the device already took it, it gives the answer back, and a keyed mark shows that it is what the run said. *Against:* their question is then seen by others. Judging is never asked for.
18. **Ten runs open at once for each member; 20,000 characters asked, 200,000 of conversation given back.** *Against:* chosen, not measured. The first is a protective limit (K1881), to be told to Bob as done.
19. **A run that shows no sign of life for ten minutes is begun again, three times at most.** *Against:* a slow provider can end a run; what it proposed stays.
20. **A page of the open web is read only where its address was shown to the run:** by a search, a page, the record or the member. What the run itself sent, or any run wrote, does not count. One shown by the member alone (until row 7), or in the record only by a confidential document, is refused `address_undirected`: there the assistant names it and the member decides. *Against:* the assistant can't guess a site's address. An address it composed could carry the record's contents out, for a page read as for one captured.
21. **Its searches go to the search service in words the AI wrote,** which can tell what the member works on. *Against:* that is what searching is. See the question below.
22. **A find is set aside for the whole team by one member who sees the question,** with a reason if they wish. *Against:* one member decides for others, on the record. Muting and a project's own setting aside are the item's.
25. **A conversation given back is told to the AI turn by turn,** each by the run it was said in: a turn over another project, over one kept from AI since, or that read a document this run may not read, is left out, and the member is told how many. *Against:* an answer may miss what the member remembers saying.
26. **A teammate sees which bound stopped a run and how much it did of what they may see;** what it was allowed, and calls, tokens and bytes, are its member's. The log names the bound to whoever sees its rows (`weerrh`). *Against:* a teammate can't tell how far a run was from its bounds.
27. **A standing question's readings are bounded each by itself.** *Against:* nothing bounds the year but the account's limits.
23. **The share of proposals cited says how many can't be told,** where a package gives no reader. *Against:* a figure with a gap, against a wrong one.
24. **Exploring looks at a question once something new in the record bears on it,** within its account's setting. *Against:* a question with nothing new is never explored again.

### Truly Bob's
Both are answered. An address in a document already held may be captured at the assistant's request unless the document is confidential (item 374): the contract has it. Which search of the open web is used (item 373, `e0k0v5`): Google by default, changed by an administrator or a member, and an AI with a search of its own uses that. **The contract doesn't have this yet:** it needs an op for the team's default and one for a member's choice, the engine told with a search's results, and `agent.md` 11 ended for search. How a search is made at all waits for Bob's answer to `qgk9875ts`, so its notice is left open.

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
| 4 | `slice/ai-accounts` | The adapter by plan (`agent.md`) | plans through a program or the keyholder |
| 5 | `slice/ai-accounts` | A typed read of what the test gate measured of a run's AI: `Chosen` gives only the limits it passed with. Needed: the figure for false alarms, by AI and part | `measuredFalseAlarms`, `Signal.falseAlarms` |
| 6 | `found/ai-gate` | Items that test judging pairs under `slice/contradiction`'s instructions, by key, and proposing hypotheses. Until then `measuredAtJudging` and `measuredFalseAlarms` answer `null`, and those packages hold nothing of the assistant's, as they say | what those two may propose |
| 7 | `intake/fetch` | `Mandate.covers` is asked of an address with no word of what the fetch is for. An address the member alone wrote may be read by a run and not captured at its request. It needs to be told which is asked | `readWebPage` of an address only the member wrote (`address_undirected` until then) |
| 8 | `intake/fetch` | **Done:** a sign-in is a place (`SourcePlace`), and `openSourceSignIn` opens it for a run. `directRunLogin` takes the place, and `openRunLogin` is how the member's open page gives the opening, which is kept out of every row | no |
| 9 | each package that receives proposals | A `CitedReader` for `registerCited` | its share in `proposedAndCited` |
| 10 | `kernel/notice` | Nothing. `slice/steps`' `toldOfFinds` says whom a find is told to | no |
| 11 | `slice/steps` | Nothing. Exploring makes no step: `handToRun` is a member's | no |
| 12 | Composition root | Names this package among `CaptureStart.forgetters`; gives `suggestionsReader` and `slice/understanding`'s `workServes` as `serves`; lists the tools, kinds of work and fields; registers what this package fills; binds the worker's entrypoint; gives `RunBearers`, `ExploringRuns` and `accountsForWork` to no other, and `standingReading` to `slice/standing` | running it |
| 13 | The package that keeps litigation holds | Its check, asked of one project (`kernel/store`'s `askHold`), answers whether a hold covers it; and the member's device can ask the same before it deletes, deleting nothing where it can't (DEC-113) | the device's own deletion |

Asked by others and met here: `slice/looks` (`runSeen`, `placesProposed`, `carryLook`, `endRunLooks`, which bound stopped the run: `RunEnd`), `intake/fetch` (the mandate), `intake/capture` (`runMember`), `intake/acquisition` and `slice/content` (transcriber, translator), `slice/guides` (`guideRules`), `slice/bias` (runs, re-making), `slice/steps` (`handToRun`, `runLeft`), `slice/contradiction` and `slice/understanding` (measured; see 6), `slice/projects` (an objective's run; runs under way shown by `runs`), `slice/ai-accounts` (the connection's test, the waits), `kernel/authority` (`materialForAi` at both of the transcriber's calls), item 346 (e).

**What blocks the code:** nothing of its main part. Rows 3, 5 and 7 each block the one thing named. Many tools are ops of packages with a contract and no code; a run has those that exist.

## Canon: folded (harvest map §6 item 372)

- **T1.** `4d7cme`: a run may also be over the team's record alone (`ctwwjzqbm`).
- **T2.** `sppjdb`: the assistant's worker holds a bearer of a run's credential, and what a call presents for that call (`ctwwjzqbm`).
- **T3.** `145c0n` closed: a run is asked for and followed on the panel or Ask, and each proposal decided on where it is kept (`ctwwjzqbm`).
- **T4.** `7z23py`: what the team's Civicsmith holds of a run, and for how long, as 13 has it (`ce9krpw9q`).
- **T5.** `pcrrbz`, `slice/standing`.
- **T6.** `slice/assistant` implements `vm8xj2` through `kzdh9z` already; no link was missing.
