# Unit 14a, account (item 1247)
- Design-14 14a built. Differs: `ownersAgreed` -> `ownersAwaited` (whose agreement is missing); the To-do "all agreed" is slice/case-signing's; app/plane needed no change (`common` gives `owners` already); no `owners-say` (14b).
- One place each: where an owner stands `standsBy` (case-preparation src/owners.ts); what refuses agreeing `agreeRun` (src/agreeing.ts); what ends a live signing `whyOver` (case-signing src/signings.ts), asked by metBy, carrying, consumer, publish; the last turn `stillStands` (src/road.ts).
- Nine test worlds of other packages got `owners` in `startCasePreparation` (Port B's slice/plans and slice/counsel-packets among them): one line each, forced by the contract.
- Passed by `once`: case-signing test/signing.test.ts (before main's 1278 was merged in); after it, case-preparation test/agreeing.test.ts and test/signing.test.ts, edge/words test/say.test.ts. After agreeing.test.ts one change: the To-do's door is `readPrepared`, its options the two acts.
- edge/words test/bound.test.ts failed on three things of claude/br-joint-34 and one of mine; mine (case_unseen in test/read.ts) is mended, not rerun.
- Head 1b4baee3a4: br-joint-34 (9ea62cd957) and main (e1c1c2d43b) merged in, typechecked after that, nothing run after that.
