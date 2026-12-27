# flb2-docket: account of both parts (claude/sm-b4-docket, 91f81ebc6, pushed; main 68810bbc9 merged in; no pull request opened)

`pnpm check` of slice/docket, docket-signing, docket-inbox, public-docket, case-checks, case-preparation, edge/words and app/plane: 196 tasks, 0 failed. Biome clean. Part 1 ran substrate/norms and slice/renditions. Each decision with its tradeoff: docs/engineering/slices/port/owed/flb2-docket.md. Design: design.md in this scratch folder; where it speaks of `gatherTexts`/`judgeTexts` and `not_looked_in`, this account and the code govern.

## Done
Part 1
- substrate/norms: `whole` of `TextIn` tells a whole copy from a part.
- slice/renditions: a member's word on a file (`soldTextSaid`, `saySoldText`, `soldTextWords`; table `sold_text_word`).
- slice/case-checks: a file that can't be told waits in a case (`sold_text_check`), a scan or photo too. `heldToPassages` is gone.

Part 2
- slice/docket: slot `registerSoldTexts` (empty: nothing can be told, so all but a reaction waits). One table, `TEXT_RULE` in src/bars.ts. Bars `holds_whole_standard` (response, statement), `holds_unfree_text` (outcome, disclosure, owner's own), `standard_not_looked_for`. They show in `readFiling`, `filings`, `filingsOwed` and hold `mayPublish`, asked anew at each judging. `receiptFits` is the one answer on receipts.
- slice/docket-signing: `receipt_not_fitting` goes by `receiptFits`; where nobody has looked, the fact `bar` says so.
- slice/docket-inbox: senders are told `sold_standard`. slice/public-docket: comment of `receipt` only.
- slice/case-checks fills the slot in src/start.ts (`soldTextOf` of src/unfree.ts); app/plane passes the two new handles.
- Words in edge/words; `docket-inbox.sold_standard` is protected; `SoldTextsRegistered` is in test/unmet-types.ts.
- Worlds: docket and docket-signing fill the slot with what a test sets. docket-inbox, reevaluation, project-stances and tools/world-stances place no document and needed no change.

## Differs from the task
- **The slot has one step, not two.** Nothing has to be waited for: archives are read by `filesInArchive`. Part 1's waiting step called `heldDocument` and `archiveEntries` in the call's own name; both ops admit only a member or the assistant, so in the scheduler's call, in which a signed placing goes on, it would have found nothing and stopped the placing. Found by reading; no test runs the real judgment through a scheduled placing. Tradeoff: texts are read again at each judging.

## Contract changes (dry run: the merge would raise no contract notice; "Must act" is on the page)
- slice/docket (94,298 bytes): `PlacingBar` +3; new `receiptFits`, `SoldTextKnown`, `SoldTextReader`, `SoldTextsRegistered`, `registerSoldTexts`; comments of `startDocket`, `FilingFits`; a rule in the head. Users: slice/docket-signing, edge/words, in step.
- slice/case-checks (99,056): `CaseChecksStart` +`filings`, +`gathering`; slice/docket is now a dependency. Part 1: `Wanted`, `CaseWant`, `CHECKED`, `MovedCause`, `CaseNotice`; `heldToPassages` out. Users: slice/case-preparation, app/plane, in step.
- slice/docket-signing (89,577): comment of `ReceiptNotFitting`. slice/docket-inbox (40,682): `SenderTold` +1; its user ui/published type-checks. slice/public-docket (70,226): a comment in `EntryBody`.
- Part 1: substrate/norms (98,827) `TextIn`, and sentences taken from p2-norms-shorter.md (`NormKind`, `RoleClaim` the first, `declareNorm`, `inForce`, `versionInForce`, `inForceAt`, `withdrawFact`, `BesideHold`): claude/sm-b4-p2 counts on the rest. With 941's 1,146 bytes it stays just under 100,000. slice/renditions: the word's items.

## Notices
- Met, to close at the merge: `nteejx6fw`, `nsf5fd8xc`, `ng7ntepf8`, `nvdsjyjxf`. Of `nnp66pceb` the last report is met; the others aren't this unit's, so it stays open.
- Raised: a flaw on `materialBehind` of slice/case-evidence (54g6gd), whose comment names `heldToPassages`; that package isn't this unit's. True only once this has merged.
- Left open, not this unit's: `nqtfgkrv0`, `nja4j5qwd`, `njtd3tgv7`, `n9v8469zv`, `ng8hb8z2k`.

## Decided in part 2
- A statement of the subject's goes by the rule for a response: a session's reading of `86xy7f`.
- "Nobody has looked" isn't said beside a file out of use or one of which no copy can go; a known whole copy is.
- A receipt called for by a name or a home's details needs no look. Tradeoff: its reason may leave out a standard nobody saw.
- In a copy put back that doesn't tell what a receipt lists, every response or statement of that sender, day and edition may be it (`as_far_as_held`). Tradeoff: with two on one day, the owner is told of both.

## For whoever lands it
- The last mends are read blind a second time first; auto-merge stays off. Look first at `soldTextOf`/`filesIn` (slice/case-checks), `TEXT_RULE`/`textsIn` (src/bars.ts) and src/fitting.ts (slice/docket).
- Shared files: compose.ts (935, 941), edge/words refusals.ts (946), substrate/norms (941, claude/sm-b4-p2).

## Possible questions for Bob
1. Must a member look at each photo too, not only each scan, where the team has or had a sold standard? Each photo already has a look for faces and plates. (a) Yes, as built: a photographed page is caught; cost: a second look at each photo. (b) No: one look a photo; cost: a photographed page of a sold standard can go out. Recommended (a).
