# U3 verified: what an assistant's run may do

Read against the canon, the contracts and section U3 of `BELOW.md`, at 3bb514e. The package tests were not run; the probes were new, in workerd and Node. Two defects, four gaps, two departures from the standards.

## V1 (defect)
**Where:** `packages/kernel/credentials/src/ai.ts:193-207`

**What:** openRun judges that the credential is live, then awaits the question check (or project_standing), and writes the run without judging it again. A credential revoked, or a member deactivated, during that wait still gets its run: the run is recorded and answered as opened. The insert re-decides only `ai_credential_used`. No bearer can be issued for it, so nothing is read, but the record says a run started. Judge the credential again, after the wait, before the write (`live` is not for use inside a transaction).

**Evidence:** Probe in workerd: a registered question check that revokes the caller's credential, or deactivates the caller, before answering true; both openRun calls answered `accepted`. No test does this; the concurrency test covers only two opens at once.

**Breaks:** contract.ts:501 ("an AI credential the caller minted, live and holding no run"); AiCredentialAbsent ("none the caller minted that is live"); canon szpcqh, 12hc13

## V2 (defect)
**Where:** `packages/kernel/ops/src/dispatch.ts:99`

**What:** A call the gate refuses carries `gateCode` and not `refusedClass`, while every other admission refusal, `assistant_gate_unready` included, names the class. The contract promises the class wherever admission refused. The test pins the omission.

**Evidence:** Probe: serve() answered { code: 'assistant_gate_refused', gateCode: 'run_not_live' }; packages/kernel/ops/test/assistant.test.ts:134 asserts the same shape.

**Breaks:** packages/kernel/ops/contract.ts:582 (RefusedClass) and :669-670 (DoorAnswer: "the class where admission refused it")

## V3 (gap)
**Where:** `packages/kernel/authority/src/sight.ts:64; packages/kernel/credentials/contract.ts:540-545; packages/kernel/ops/contract.ts:194-201`

**What:** When the run's member leaves (or is removed from) its project mid-run, sight correctly empties, but the run goes on: its bearer still resolves, new bearers are issued, and it works as a run with no project, still naming the project in `ctx.run`. If the member rejoins, it sees the project again. No contract gives anyone the duty to stop it: RunBearers says only that "whether the run may go on is its holder's to judge first", and AssistantGate lists not live, not in its part and bound spent. The same holds for a project kept away mid-run. State in the gate's and RunBearers' contracts that a project's run whose project is no longer in its sight is refused.

**Evidence:** Probe in workerd: after removeParticipant, the bearer was admitted with sight { projects: [], skeleton: [], administers: false } and run.context the project; runBearers issued another bearer, and run_of under it was accepted. No test covers a run after its member left, beyond its sight.

**Breaks:** canon 4d7cme ("A run over a project needs a joined participant"); survey F B3 ("is the run live and its member's")

## V4 (gap)
**Where:** `packages/kernel/credentials/contract.ts:540-550; packages/kernel/credentials/src/ai.ts:100`

**What:** A segment's bearer cannot be ended when the segment ends. It stops only when another is issued, at the hour, or when the run closes or its credential ends. The bearer of a finished or paused segment therefore still authenticates for up to an hour. runBearers offers issuing only; a way to end the live bearer is missing.

**Evidence:** Read: BEARERS is written only by issueBearer, and no contract item removes or ends a row. The test (ai.cases.ts, "a run goes on under one bearer at a time") shows the old bearer stopping only once the next is issued.

**Breaks:** BELOW.md U3 item 5 ("short-lived bearers of the one run credential, one per segment")

## V5 (gap)
**Where:** `packages/kernel/ops/contract.ts:383; packages/substrate/*/src/model-uses.ts`

**What:** The contract promises each op's argument shape "as its parser takes them", for 132 ops, and no committed test in any package holds a shape to its parser. The shapes are written by hand beside the parsers, so a changed parser leaves its shape wrong without a failure. They agree today. A generated check of each package's shapes against its own parsers would be cheap.

**Evidence:** Probe: sample arguments generated from every op's shape (each enum word, each alternative, null, empty list and bound) were all accepted by that op's parser, 132 of 132. The builder's report says its own check was not kept.

**Breaks:** canon 2nzkzj (a test proves a promise the contract makes), gjgwft; ops contract ModelUse

## V6 (gap)
**Where:** `packages/substrate/time/src/model-uses.ts:136; packages/substrate/organisations/src/model-uses.ts:104`

**What:** Since no assistant now administers, `rules_due` refuses every call of the assistant's class (`not_an_administrator`), yet it still admits that class and is offered to it. Five looks of organisations (ties_of, tie_disclosures_of, tie_matches, disclosed_ties, source_links_of) are offered though they always answer it nothing. The purposes say so instead of the class coming off. The class lists are outside this unit's remit (purpose and shape only), so this is a change for time and organisations; the builder's report lists it.

**Evidence:** packages/substrate/time/src/due.ts:354 refuses unless ctx.sight.administers, which authority's assistantSight always answers false.

**Breaks:** canon 74nses (An act the caller's class would be refused is not offered to that class)

## V7 (standard)
**Where:** `packages/kernel/credentials/contract.ts:435, 550`

**What:** The change makes `mintAiCredential` answer no secret and hands bearers only to the assistant's package, which is exactly canon g3cdbq (The secret of an AI credential is never shown to a member, and no outside AI tool connects with one). Neither item cites it, nor do the tests that prove it, so a change to that entry would not find this code.

**Evidence:** grep for g3cdbq over packages/ finds nothing; canon 2rav70, which is cited, points to it.

**Breaks:** canon jjnbmj, c5whws

## V8 (standard)
**Where:** `packages/kernel/ops/contract.ts:449, 635; packages/kernel/authority/src/start.ts:2; packages/kernel/credentials/src/resolver.ts:40`

**What:** Four edited comments were spliced and not rewrapped, leaving lines of 134 to 176 characters in files wrapped at 120. The formatter does not wrap comments, so nothing else catches it.

**Evidence:** Measured with awk over the changed files; each line is in the diff.

**Breaks:** canon vg78jc (one formatter, on changed files) and the files' own style; cosmetic

## Checked and found sound
- A question's run, a run with no project, a credential with no run and the team's credential see no project and no skeleton; `project_standing` answers them `project_absent`, for a hidden project as for an id naming nothing.
- An unfilled gate, keep-away reader and question check each refuse, and a test shows each. An unregistered gate also offers nothing.
- The gate is asked after the fences and before the parser, and the mark that a call was judged stays on the copy given to the handler.
- A bearer replaced, expired, or whose run closed or credential was revoked is refused, and a deactivated member's stays refused after reactivation.
- The browser is read by the door alone, for the interface's class alone; no op takes it as an argument.
- No state between requests beyond what the composition root registers; clock and randomness are passed in; no old ids, TODOs or foreign SQL in the change.
