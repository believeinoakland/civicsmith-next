# br-route-4: what the blind reader found and mended
Mended, all in the reader's one commit:
1. **A hidden project was told of to a member outside it.** Ann and Bo ask and work in a project; Bo is also in a hidden one that draws on the question. When a member of the hidden one took Bo's request, Ann read "somebody has it", unnamed, which only another project can explain; a press was refused `asked_taken`. Now she is told nothing and refused `asked_unknown`. Test: ui/feed asked.cases.ts.
2. **A hidden project that the asker had left still counted** (`lastJoined`), so its drawing on the question was told to them by "Take this on", "Pass on" and "somebody has it". It counts now only while they are in it, or once they see nothing of the request. Same test.
3. **Difference between two refusals:** one marked done was `item_done` to everybody who had once been told of it, one gone from their sight `asked_unknown`. Now `asked_unknown` to all but asker and holder.
4. **The holder who left or was removed from the project** kept the request for good, and the asker couldn't get it back. It is the asker's again.
5. **Whoever held it was offered "Pass on" by projects that were not theirs** (a hidden one of the asker's among them), and the asker could learn who is in a project that isn't theirs by trying names. Passing on goes only by projects that whoever passes it on is in.
6. **A race:** a refused start of the assistant takes its line back, and the next taking gets that number again; what was judged by the number then passed (marking another's done, say). Now judged by whom it is with. One let go in another window can no longer be passed on or marked done there.
7. **Cost:** each list and the bell read title, state and sight (some through ops) of every open request of the team. Now `SharedWithReader` first; no title for what the caller can't take; another's sight once a call; long-done rows left out by one look at an index. No cap: one would hide items without saying so.
8. Test added: a pair of sides limited to two projects (app/plane program.cases.ts): a member of one is told nothing and can't be passed it, until in both.

Judged as the writer has it: the asker has it until another takes it; no passing on while a run works or waits; a hidden project never joined isn't counted; no `take_back_asked`; the text of kernel/credentials (one more read, told as yes or no). `others` of `expunge_asked_words` names members to the asker: needed, since only they can remove their run's copy, and never of a hidden project unknown to the asker.
Left as it is: `recently_resolved` names to the asker who did it even where they share no project (`jgjdb8` asks for who).
Read, not tested: the sight of another member of an action, a letter, a determination and a comparison. Each goes by the owner's own read with that member's context.

Pull request 1239, head 1c4a9daa2, ready, no auto-merge. One `pnpm check` of the six folders passed on 20d3b3e31; main (1236) was merged in after it and nothing run again: ci does that.
Read by the reader alone: 20d3b3e31 (12 files, +235 -99) and 1c4a9daa2 (the owed page's three lines); two clean merges of main.
Notices met: nn2nkpx03, nzd8hetrz, nn28r0xcz, ng1e526n1, nnb0t148a, each whole; also n86caykb0, and nm1krj50h with the answer "nobody else".

# Second reader (f0dfe792e)
Read 20d3b3e31 whole and 1c4a9daa2, asked.ts, asked-whose.ts, items/done/reads of ui/feed, app/plane's asked.ts, the canon entries and 1190. Its seven mends are right; the second was incomplete. Mended, in one commit:
1. A request whose only project counted no more (a hidden one the asker had left, or one that stopped drawing on the question) stayed with whoever took it: the asker read "somebody has it", by a project hidden from them, and couldn't get it back, against 72p2gr ("where it concerns no project, it is in the asker's queue alone"). Now the asker's again; only while the asker can't have it does it stay with its holder, so it is never nobody's.
2. "Recently resolved": naming the doer is right where they share no project (jgjdb8, pzk1wd), since such a project can be found by all; but it named a member of a hidden project to an asker no longer in it (ba1qzw). That entry is now left out. Cost: that asker isn't told there that it was done.
Three lines of assertions added to the existing case; no new case.
Judged and left: `others` of expunge_asked_words (only they can remove their run's copy). A request whose asker has gone and that concerns no project they and others share is in nobody's queue, by asked-work.md, and theirs again on return.
Narrowing for cost: nothing left out that ought to show. The early exits drop only what the caller neither has nor can take; the 14 days are those of take_back_done and recently_resolved, and the latest mark decides, so one brought back stays in.
One `pnpm check packages/ui/feed` passed; package-keys and biome clean.
