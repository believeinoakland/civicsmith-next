# Unit 14a, account (item 1247)
- Design-14 14a built. Differs: `ownersAgreed` -> `ownersAwaited` (whose agreement is missing); the To-do "all agreed" is slice/case-signing's; app/plane needed no change (`common` gives `owners` already); no `owners-say` (14b).
- One place each: where an owner stands `standsBy` (case-preparation src/owners.ts); what refuses agreeing `agreeRun` (src/agreeing.ts); what ends a live signing `whyOver` (case-signing src/signings.ts), asked by metBy, carrying, consumer, publish; the last turn `stillStands` (src/road.ts).
- Nine test worlds of other packages got `owners` in `startCasePreparation` (Port B's slice/plans and slice/counsel-packets among them): one line each, forced by the contract.
- First reader (findings.md): the To-do's door (94259d5c8c) broke every prepared-case item of an owner who is asked; mended. Also `whatToSign` past a signing that is over, and `seesAll` untold for a case with determinations.
- After the last merge of main (e1c1c2d43b): the whole typecheck passed on the first of the reader's two commits, slice/case-preparation again on the second; passed by `once`, on the code that is pushed: case-preparation test/agreeing.test.ts; and case-signing test/signing.test.ts on the first commit, before the To-do's door was mended beneath it.
- Passed by the builder, before the merges: case-preparation test/signing.test.ts, edge/words test/say.test.ts.
- edge/words test/bound.test.ts failed on three things of claude/br-joint-34 and one of 14a's own; that one (case_unseen in test/read.ts) is mended, not rerun.
