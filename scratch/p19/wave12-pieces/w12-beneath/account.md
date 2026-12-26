# w12-beneath: account

Branch claude/w12-beneath in /home/user/w12-beneath, one commit on origin/main (which holds 741). Not pushed, no pull request.

**Done.** `watchInvestigation` of slice/operations says what becomes of a source the caller may not see, and keeps it: the watch it has stays, none is stood up, the answer is `document_unknown` either way, as for an id not held. One named no longer is stopped as before, seen or not. Before this, an unseen source lost its watch (seen failing in the new case with the old source).
- /home/user/w12-beneath/packages/slice/operations/contract.ts, src/watching.ts (`fitAddress`, `keyWithoutSight`), src/resting.ts (`named`).
- One case in test/workers/resting.cases.ts. A caller `kit` in support.ts: in TIPS and kept away from DUES (`Sight.keptAway`), the one way a member of a project can't see a document that the project can have watched.
- Page: /home/user/w12-beneath/docs/engineering/slices/port/owed/w12-beneath.md.
- `pnpm check packages/slice/operations` passed whole; biome clean; the key list is in step. No new code, so the tests of edge/words weren't run.

**Contract changes,** comments alone:
- `watchInvestigation`: one paragraph, beginning with the paper's sentence.
- `InvestigationSource`: "but `document_unknown` never says whether one stands". Without it "or why none does" would be untrue of a watch that is kept.
- Must act: none. `canon merged --dry-run`: no contract notice.

**Notices.** None was open on the package. Raised: `nhwrm78za` (flaw, `watchDocument`), seen in a run. A project's one watch of an address may be judged against a document that a kept-away member can't see. Asking for another document at that address, which they do see, `watchDocument` tells them the hidden one's id, or throws where the watch stands for an investigation; `watchInvestigation` answers for the document they see the id of a watch they can't read. It was there before this unit. Not mended here: it needs a choice of what such a watch says of itself. It stands on this unit's own package, so whoever lands says that it is a flaw found and not caused here.

**Technical decisions**
1. An unseen document limited to projects this is none of keeps no watch: the contract says none stands for it (`DocumentLimited`), and a member who sees it gets the same result. So what stands doesn't depend on who calls. Tradeoff: a watch at the same address, judged against an open version that is named no longer, stops where such a limited document alone is still named, as it does today for who sees it. Keeping it would let a member see, by a watch that stays, that something confidential of another project is at that address.
2. The same judgment of an address (public, not closed, not limited away) serves with sight and without, in `fitAddress`. Cost: one more read, `documentFacts`, for each unseen document.
3. What a kept watch tells is as for any: `watches`, looks and items by the sight of the document it is judged against; `newsAfter` applies no sight.

**Possible question for Bob** (`8gg67j` with `m3nb22`; not raised).
- Context: a project watches its sources. One, limited to this project and another, is at the same address as an open version, and the watch is judged against the open one. A member kept away from the other project takes the open one off the list, and sees the watch go on. From that they can guess that a source withheld from them is at that address. The answer itself tells nothing, and `setCondition` already tells them that something is withheld.
- Options: (a) the watch goes on, as built and as the paper has it; cost: that guess, in a rare case. (b) It stops; cost: a member who sees less ends the watching of a source still named, which is flaw `nbp0kcj25`. (c) It goes on and is hidden from them; cost: a watch they saw vanishes, which tells the same, and every read needs a rule more.
- Chosen: (a). "Do you agree, Bob?"

**Left:** push, pull request, landing.
