# p14-feed: what is left to land (after the first landing worker; account.md holds the builder's account)

State: pushed; no pull request opened, origin/main NOT merged in yet. Pull requests of other units were open (#495 w2-record, #496 p14-subjects-1).

Done since account.md
- V1 is wholly mended: `kernel/provenance` has a new internal reader `authoritiesRecorded` (every authority recorded of a document, receipts' and members', with who and when); `resolvedLast` in packages/ui/feed/src/tasks.ts asks it. Both cases left before are met. The new test covers the member's (came in again before the consumer ran); the receipt's goes by the same path and has no test of its own. `pnpm check` of kernel/provenance and ui/feed passed.
- So the unit now changes kernel/provenance too: ask `canon notices --below ui/feed,edge/words,app/plane,ui/interface,e2e/journeys,kernel/provenance`. below3.txt: 73 open.

Faults that still keep it from landing (step f)
1. A1, packages/app/plane/src/above.ts `questionNamed`: reads a question as kernel/record's bundle, which slice/inquiry's contract forbids ("Other packages read a question here and never as a bundle"). The mend is `call(ops, ctx, readQuestion, {question})` from slice/question-reading, for `words` and `state`. The unit's task allowed `restingOn` alone of slice/inquiry, so the coordinator has to allow it. `aboveReader` calls `named` for questions only where ctx.class is "interface"; still check what the scheduler's context gets.
2. V10: `openItems: Ask<number>` of `InterfaceParts` (packages/ui/shell/contract.ts) has no place for `whole`, so a count that lacks a source reads as whole (b0c12k), and 0 shows nothing. The mend: `Ask<{count, whole}>`, frame.ts (masthead and rail; shown also at 0 when not whole), a sentence in edge/words screens.ts, ui/interface/src/parts.ts, the tests' page and desk.ts. Not made: claude/p14-published-light changes the very lines beside it in contract.ts and test/page/interface.ts, and p14-subjects-1 (#496) changes ui/shell too. Make it once both have merged.
3. V4: `JoinRequest` of kernel/authority doesn't say when it was answered (`closed_at` is in the table), and `joinRequests` shows a former owner nothing of what they answered (802szw). claude/w2-members is rewriting kernel/authority (contract, src/projects.ts, readers.ts). After it: a reader of the requests a member answered, with when; `requestsAnsweredBy` in ui/feed/src/reads.ts then asks it.

Then: merge origin/main, `pnpm install`, check what both sides changed (edge/words, app/plane at least), bring the owed page up to date, open the pull request.

Notices read in full: n2ajsad55, npkpqvx27 (app/plane), nvbbhjz0b (e2e/journeys), n317q9hgw, nc81j0dzq, nzc2vycb5 (kernel/provenance): all from item 556, how a copy is exported and put back, which this unit doesn't touch. nt24c0r7d (recordReceipt, two arrivals at one instant): wave 3, piece fetch. The others of below3.txt are not read: read them at landing, and name each in the description.
No question raised for Bob.

## The coordinator's word (Port #14, 25 December 2026)

- A1: yes, app/plane's `questionNamed` may call `readQuestion` from slice/question-reading (the name that passes it on).
- V10 (ui/shell `InterfaceParts.openItems` can't say that a source didn't answer): mend it in this unit, once p14-published-light and p14-subjects-1 are on main.
- V4 (kernel/authority `JoinRequest` lacks when it was answered; a former owner isn't shown their answers): mend it once w2-members is on main, in the package that then holds it.
- So: take the unit up with `from: 'build'` after w2-members has merged, then a blind check of what changed since the last one, then land. It doesn't land with a known fault.
