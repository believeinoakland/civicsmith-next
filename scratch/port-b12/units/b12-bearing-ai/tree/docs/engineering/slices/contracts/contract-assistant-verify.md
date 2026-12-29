# `slice/assistant` and `fleet/agent`: blind check of the contracts

22 December 2026, commit `e75a94dd` on `claude/contract-assistant`. `A` is `packages/slice/assistant/contract.ts`; `F` is `packages/fleet/agent/contract.ts`. Read: every entry both packages implement or cite, the four standards groups, both contracts, the contracts they rest on where used, survey F, and harvest map §6 from item 309 where it bears on them. No package test was run. One type probe was compiled outside the repository; where it is cited, it confirmed the claim.

**Held up:** no citation is stale; neither package has an open notice; no old id, TODO or SQL; no provider is named in `slice/assistant`; what a call presents is always a reference; tools and kinds of work given by their owners' handles do fit the types (probe); clock and randomness are passed in; no op of the assistant's class authors.

## Defects

### V1 · defect · A:532-548, 484-523
A teammate is shown what the contract says they are not. `RunShown` promises that nobody but its member "is told what was asked, answered, sent or paid", but `state` and `bounds` stand outside `own`.
*Evidence:* `bounds` holds `tokens` and `sent` ("bytes sent to the AI in all"). `state.wait` holds who would pay next and what it adds, the member's other accounts (`others`), the recipient, and the address a login is asked for. `state.end.code` can be `no_credit` or `limit_reached`. No line says that these are left out for a teammate (probe: all are plain fields of `RunShown`).
*Breaks:* the item's own promise; `dgrs2v`, `jyarfw`, `jghyy1` ("a member's personal subscription's use stays the member's alone").

### V2 · defect · A:547-549
Counts in `RunShown.bounds` are not taken through the caller's sight, though `made` beside them is.
*Evidence:* a teammate reads `proposals.consumed: 3` and two entries in `made`, and so learns of a proposal they may not see. `people.consumed` tells them how many persons were looked into, and `pages.consumed` counts pages of documents hidden from them.
*Breaks:* `m3nb22`.

### V3 · defect · A:789-805
The monthly figures of `answersJudged` are "how many of the part's answers members judged", with no word of the caller's sight. The list beside them is limited to "the judged answers the call may see".
*Evidence:* one answer judged in a hidden project raises the month's figure for everybody. `proposedAndCited` (A:942) does state the rule.
*Breaks:* `m3nb22`.

### V4 · defect · A:776-788, 308-331, 749-762
Judging one answer keeps the whole conversation before it for good, shows it to the team and exports it.
*Evidence:* `AnswerJudged.asked` is `AskedFor`, whose `ask` and `explain` forms carry `before`, up to 200,000 characters (probe: `before` is kept). The act says only that "the answer" is kept.
*Breaks:* `7z23py` (kept on the device, time-limited, never in the record).

### V5 · defect · F:265-267, 237-254, 388-391; A:1046-1052
What a call took is lost when the run is over by the time it is told, so its spending is never counted and a charge to the gateway's credits is missed.
*Evidence:* after `Halt` the worker "drops all it has of it, and says nothing more". The desk "halts where" the bearer no longer makes a context. `drop` leaves an answer under way that "may be charged". And a gateway call is to be "told of again once the gateway's own record says who was charged", which may be after the end. `AccountsForWork.count` takes a late call; nothing here brings it one. `told` should count first and halt after, and be accepted from a stretch that is over.
*Breaks:* `21djkr`, `jghyy1`, `weerrh`, `qg3bg3` (the actual cost after).

### V6 · defect · F:347-362, 393-394
A single question to an AI (`askOnce`) can be charged and never counted, or be asked and charged twice.
*Evidence:* the call's id is drawn in the worker, and `OneAsk` carries none (probe). If the answer is lost, the main program gets `worker_unreachable` with no `CallTold`: it can neither count the call nor ask again as the same one. `Desk` has this rule for runs; translations, transcriptions and tests have none.
*Breaks:* `jghyy1`, `p5p0rd`, `236385` (nothing done is lost).

### V7 · defect · A:870-877
The fence against an address the AI composed can be passed. An address may be read where it stands in "what the record answered it", and the record answers what this run wrote.
*Evidence:* the run proposes a step or a standing request whose words hold `https://x.example/?q=<the record's words>`, reads the open proposals back, and `readWebPage` then takes the address as shown. An op that repeats its arguments, or a look's own words, does the same. What the run itself sent must not count as shown.
*Breaks:* the reason of `rf0e22`; `fz5105`; the notes' own point 20.

### V8 · defect · A:308-309, 362, 1046-1050
Material of a project that is kept from AI, or that this run may not see, reaches the AI through the conversation given back.
*Evidence:* `SaidBefore` has only `by` and `words`: no run, project or question they came from. A member talks over project P, P is then kept from AI, and they ask over a question with the same conversation: P's words are sent. The seam can't tell, and no promise is made. It needs what each turn was over, judged again.
*Breaks:* `hjk254`, `50n2r8`, `4d7cme` (a run over a question consults no project).

### V9 · defect · F:269-285; A:1046-1058, 811-813
What a run found is sent to its AI again with no new judgment of whether it may still be read, and an open run keeps words that were expunged where they were held.
*Evidence:* `soFar` goes out at every later step. A run may wait for weeks, and meanwhile a document it quoted is limited to a project (`limitToProjects`, now on `main`), kept from AI or expunged. The desk judges the run's project and the team alone. `expungeFromAssistant` says the rest "is gone within a day by itself", which is false of a run that waits, one that reads a standing question (up to a year) and one under a hold. Judged answers, which quote documents, have the same fault.
*Breaks:* `hjk254`, `9vk4q9`, `d5kpaf`.

### V10 · defect · A:985-1010, 276-279
A standing question's run stays open to its last day, but what it was asked and answered is deleted a day after the run ends. So each reading's question, findings and answer are kept for up to a year.
*Evidence:* `allow` "opens the one run that will read for it until then"; `assistant-forgetting` counts from the run's end.
*Breaks:* `7z23py`; the header (A:12-14).

### V11 · defect · A:276-279
A litigation hold stops the deletion only where it is "on what the run was over".
*Evidence:* a run over the team's record is over nothing a hold can name, so its words go while a hold stands. So do those of a run over a question that read a document on hold. `expungeFromAssistant` asks for "any litigation hold".
*Breaks:* `7z23py` ("Deletion stops while a legal hold stands"); `5qbxm3` (what belongs to nothing counts as covered while any hold stands).

### V12 · defect · A:249-256
Due work is taken "oldest due first". The canon orders work beyond a batch by what it serves: an objective's open gap, then an aspiration, then the longest waiting.
*Evidence:* `d9hd76`, which this package implements, holds `pnt2q9`. Neither the contract nor the notes name it; `slice/steps`, `following`, `projects`, `inquiry`, `bias` and others cite it. `Bias` and `Projects` are given here already.
*Breaks:* `pnt2q9`.

### V13 · defect · A:1126-1137
The translator promises no judgment of keep-away, and the transcriber promises one its first call can't make as written.
*Evidence:* `Translator` rests on this package to judge whether an AI may be given the words. A member's own call shows only the projects of a limit that the member sees, so `materialForAi` passes a document that is also limited to a hidden project kept from AI; the translator's comment says nothing of it. The transcriber's says "at both its calls" the projects are "read in the scheduler's call", but `quote` is given the member's call and no other. `documentFacts` of `intake/capture`, now on `main`, answers every project with no sight applied: name it for both.
*Breaks:* `hjk254`; `kernel/authority`'s `MaterialForAi`.

### V14 · defect · A:1053-1054, 1066-1074
The fence on persons is incomplete, and its refusal has no code.
*Evidence:* it stops a tool "aimed at a registered person". A search of the record or the web for the name of somebody not in the registry goes through, with nothing said of it, though no member tied them. And neither `GateCode` nor any other type names the refusal, so the AI, the member and the edge get none.
*Breaks:* `h4q6j7`, `qgp0q3`; `6bge7t`, `19f91f`, `xh1y8s`.

### V15 · defect · F:217-226, 351, 356-362, 373-377
A leave is "for that one call", and for the statement before it, but is used for more.
*Evidence:* `OneAsk` has one leave, and its answer lists "every call made, the statement's own and any tried again". In a run a brief failure is tried three times "never past a leave", which doesn't say whether each try asks anew. `AccountsForWork.credential` answers for one call, so that a stop or a keep-away "refuse the very next call"; a second try under the old leave passes both.
*Breaks:* the item's own promise; `CLAUDE.md` rule 3 of `fleet/agent`; `21djkr`, `50n2r8`.

## Gaps

### V16 · gap · A:704-728, 602-626
What the assistant understood is not shown before anything is created.
*Evidence:* `understood` is part of `RunResult`, which `runProgress` answers as `null` "until it has ended". A run proposes before it ends. Nor is it said that `understood` and `asksBack`, which are the AI's own words with nothing they rest on, pass any check, though "nothing unchecked is ever in it".
*Breaks:* `jyarfw` ("What it understood, before anything is created"); `gzmswj`.

### V17 · gap · A:301-304, 398-417; notes `assistant.md` row 1
A run over the record stands in the contract against a settled entry with a closed list, and more waits on it than the notes say.
*Evidence:* `4d7cme` names a question or a project. No code is given for asking a `record` run before `kernel/credentials` can open one. The notes say this blocks "asking outside a question or project; nothing else". It also blocks the intake interview, which comes before there is a question or a project, and work handed over whose subject is neither: `assistantRoute` never says what such a run is over (`WorkRequest.subject` is any bundle, or `null`).
*Breaks:* `4d7cme`; `1kymdt`, `gws219`, `72p2gr`.

### V18 · gap · A:320-323, 216-247
A draft may draw on the record "only where their suggestions are on", and nothing given at startup tells that.
*Evidence:* `slice/ai-accounts` offers `suggestionsReader` for this; `AssistantStart` has no such field (probe).
*Breaks:* `7rprh4`, `vq7txc`.

### V19 · gap · A:192-195, 351-352
Which part each request is, is not stated, and a field's draft can't say that it is a case's account.
*Evidence:* `partOf`'s promise is "the part it is". `read`, `step`, `suggest`, `note` and `draft` have no evident part among the ten. `WorkTaken` states its part; `DraftField` does not, so the account asked for as a field passes on the mark for `draft`, not `case_account`.
*Breaks:* `nyh9e4`, `gws219` (each part has its own test).

### V20 · gap · A:143-164
The proposing uses have no meaning stated, and some ops that take the assistant's proposals fit none evidently.
*Evidence:* `propose_reading`, `propose_option` and `propose_account` are bare names. `proposeDrafting`, `suggestResponse`, `proposeForRegisters`, `flagForRedaction` and `surfaceNoticed` have no evident use, and `PART_USES` is what fences a part. The composition root would have to guess.
*Breaks:* `xh1y8s`; `7rnmsg`.

### V21 · gap · A:985-1007
A standing question's news is dropped where the canon has it wait.
*Evidence:* `NotRead` takes every `ChooseCode`, so `provider_down`, `payer_not_agreed` and `recipient_not_told` end as "read by no machine this time". `RunWait` has `paused` for just this, and `read` never says which applies.
*Breaks:* `236385` ("Work nobody is waiting on pauses and resumes by itself"); `fystn8` (a run with no member present waits too).

### V22 · gap · A:988-1000, 484-512; F:32-36
How a standing question's one run is bounded over a year is not said.
*Evidence:* bounds are of a run, so the first readings would spend them and end it; or they begin again at each reading, which no item says, and `RunShown.bounds` then has no meaning. No `RunState` fits a run between two readings.
*Breaks:* `weerrh`.

### V23 · gap · A:438-452
Starting a run twice by one press is not prevented.
*Evidence:* `startRun` answers at once. If the answer is lost and the browser sends it again with the same `shown`, a second run opens and is paid for. Nothing says that one `shown` starts one run.
*Breaks:* `c4p7nt`; `236385` ("a retry never writes twice").

### V24 · gap · F:63-66, 77-84, 269-285; A:448-464
A run may record other instructions than its AI was told.
*Evidence:* the main program records its own `INSTRUCTIONS_VERSION`; the worker tells the AI by its own build's `instructionsFor`. The two roll out apart. `StepOrder` carries no version and no item says the two are compared. The test an AI passed is of one version too.
*Breaks:* `n2q6py`, `6hh8mt`, `nyh9e4`.

### V25 · gap · F:165-167, 293-301
The worker can't tell the desk that more was sent than the AI takes, or that the provider refused the form.
*Evidence:* `Unread` names both, "no trouble of the account's". `CallTold.trouble` takes `Trouble` alone, and `next` takes an answer or `null`. So the run ends `unreadable`, "its AI's answers could not be read", for a fault of the adapter's.
*Breaks:* `weerrh`; `Unread`'s own purpose.

### V26 · gap · F:199-215, 338-345, 411-430
The way `reference` has nothing to work by in an installation.
*Evidence:* the store is reached "by the name it is bound under here", but `AgentConfiguration` describes no such binding, as it does for a federated account, and `AgentVersion.bound` doesn't list any. An account connected so could be chosen and never called.
*Breaks:* `mcrxm7` (every way from the first build), `b0zwn2`.

### V27 · gap · A:1104-1112, 870-877; notes row 7
`runMandate` promises to tell an address that may be read from one that may be captured, which `Mandate.covers` can't.
*Evidence:* `covers` is given the address and whether a redirect led there. The notes say so; the contract does not say what holds until then. If the promise is built as written, an address from the record is covered, and may be captured. State that until `intake/fetch` changes only what a search or a fetched page showed is covered.
*Breaks:* `rf0e22`, `fz5105`.

### V28 · gap · A:249-279, 988-1000
Nothing says what becomes of unattended work in a closed project.
*Evidence:* `slice/projects` asks this package to begin no run by itself over a closed project (`standingReader`; `projects.md:93`). `ActiveProjectReader`, which is given, answers only for a deactivated one, not for one closed as resolved or superseded. Exploring and `StandingReading` are silent.
*Breaks:* what `slice/projects` rests on; `tg3dnr`.

### V29 · gap · A:749-774
`judgeAnswer` has no code for a run that gave no answer, or whose answer is already deleted.
*Evidence:* its codes are `run_absent` and faults of the words. A member who judges after a day is told that their own run, which `readRun` still shows, is absent.
*Breaks:* `xh1y8s`, `19f91f`.

## Standards

### V30 · standard · slice/assistant/test/contract-types.ts:89-96; fleet/agent/test/contract-types.ts:14-16
Three fences of the type tests don't show what they cite.
*Evidence:* the test citing `r5nsz0` looks at `runProgress`'s codes and never at `stopRun`. The one citing `dgrs2v` finds no `asked` at the top of `RunShown` and passes over V1. The one citing `mwzw51` refuses a value only because `place` is missing; with `place`, one that also carries `key` passes (probe).
*Breaks:* `2nzkzj`, `c5whws`.

### V31 · standard · F:7, 72, 185-190; fleet/agent/CLAUDE.md rule 2
"A provider is named in its adapter, and in no other file", but the contract and `CLAUDE.md` both name several. The comments also carry process: "it is what the assistant is built and first tested on", "as Bob approved it".
*Breaks:* `253mer`; the package's own rule.

### V32 · standard · A:571; F:224, 252
Closed lists are typed as plain text: `moves.why` (six words in `Chosen.movedFrom.why`) and `opening.for` (`one_member`, `group_of_members`). A word left without its English then compiles.
*Breaks:* `19f91f`.

### V33 · standard · A:18; F:375; docs/engineering/slices/contracts/agent.md:3, 48
Two comment lines run to 131 and 165 characters where the rest keep to 120. The notes say that `claude/s-provider-tokens` "has not merged"; it has (`181988b6`), and `fleet/provider-programs` now says that some programs take no model by name (`modelTaken`), which the program's adapter must follow.
*Breaks:* `vg78jc`; notes that agree with `main`.
