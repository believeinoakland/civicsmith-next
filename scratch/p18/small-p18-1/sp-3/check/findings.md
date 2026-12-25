V1 defect packages/slice/following/test/workers/meetings.cases.ts:107 and plans.cases.ts:173 (from packages/slice/operations/contract.ts:682)
watchDocument now answers Watch | WatchUnseen, so watch.watch is WatchId | null. slice/following no longer type-checks:
meetings.cases.ts(107,41) and plans.cases.ts(173,68) TS2322 "Type 'WatchId | null' is not assignable to type 'string'".
Seen by pnpm turbo run typecheck --continue over slice/following, slice/sweeps, ui/intake, ui/document, edge/words: 163 tasks, only slice/following fails. ci will fail.
Breaks: rgtx4a, gjgwft.

V2 defect packages/slice/sweeps/src/proposing.ts:212 (from packages/slice/operations/contract.ts:1057)
standAsked now promises that the id of a watch the member may not see is "for the calling package to keep and never to tell them". Its one caller, acceptStanding, answers { act: act.value } to that member. A member who takes up a proposal to watch the open document gets the id of the hidden watch, which readWatch, looksFor and actHistory call act_unknown. sweeps/contract.ts:653 still promises the act.
Breaks: standAsked's promise, the head of the contract, yw3b6b, jkjtqp.

V3 gap packages/slice/operations/src/resting.ts:222 (contract.ts:1002)
A STOPPED (or ended) watch of the address judged against a document the caller may not see is answered stopped_by_member for the open document. The caller learns that a watch existed and that members stopped it, though readWatch and watches answer as if never made. The head excepts only a watch that "does already" what is asked; a stopped one does nothing. An ended one is said to be stopped, too (stopped === null counts as their stop). The change writes the exception into watchInvestigation's comment and leaves the head contradicting it.
Breaks: head of contract, m3nb22.

V4 gap packages/ui/intake/src/address.ts:164
then: remember({ watch: written.watch.watch }) keeps null for WatchUnseen, and watch === null draws the "watch" act again: the member asks, it is done, and the screen says nothing and offers it anew, never "watched". It type-checks, so nothing else tells of it. Needs a notice or a mend by the user.
Breaks: WatchUnseen's purpose ("that the address they named is watched"), n3n7eb.

V5 standard packages/slice/standing-acts/contract.ts (makeAct's comment, "here and in the two below")
The two were reviseAct and setGoing. reviseActUnseen now stands between them, so "the two below" names reviseAct and reviseActUnseen and leaves out setGoing.
Breaks: xh1y8s.

From the account:
A1 gap account decision 5; packages/slice/operations/src/resting.ts:81 (isWatched), contract.ts proposedWatches
proposedWatches is a read, and leaves out a source because of a live watch the asking owner may not see; the To-do for it vanishes with it. The head says every read answers as though such an act had never been made, and excepts only a member who asks for the watch. Either the read, or the promise, must change; the account keeps both. There before this change, but (d) asked for the whole contract to agree.
Breaks: head of contract, m3nb22.

A2 gap docs/engineering/slices/port/owed/sp-3.md "Must act", slice/projects
InvestigationSource now depends on the sight of whoever called. slice/projects' Watched.sources (contract.ts:1885) keeps it "as slice/operations answered at the last act" and shows it to every member: an id got by one who sees both reaches one who doesn't, and a null got by one kept away reaches those who see it. "Pass it on so, with no id" doesn't say that it must be asked by each reader's sight.
Breaks: head of contract, jkjtqp.
