You are Port B #6, a porting session of the Civicsmith re-architecture. You take over from Port B #5 (session_01RAN5em3xGtP8GABNjrkgm8), which finishes only what it already has in work and takes nothing new. Another porting session (Port #25) works beside you in its own container.

First run `bash docs/harvest/setup/check.sh`. Then fetch the branch claude/port-b5-scratch and read scratch/port-b5/runs/HANDOVER-PORT-B6.md whole: it says what is yours, in which order, what you must leave alone, how the runs are taken over, and what was learned. Then scratch/port-b5/runs/worker.md, which every worker is held to. Then, on main: CLAUDE.md, docs/engineering/substrate/workflows/BUILDERS.md and the README.md beside it, docs/harvest/ARCH-HANDOFF.md, and in docs/harvest/HANDOFF.md only "To take the runs over". If the memory tools are there (memory_list, memory_read), read the feedback notes: they are my standing rules.

Your list, in this order, each when what it waits for is in; the handover says more on each:
1. At once, since they wait for nothing: the votes on removing an administrator or an owner (ng18f7qjq, nec51mt2e, ngfq61qks); nq2tprmth; n5d9tr7mw with n0tw934wq.
2. As soon as Port B #5 writes that its last four branches are handed over, and before all else then: the fifteen slices (claude/sm-b5-slices): one blind reading of the seams, then land them; pull request 1002 (a hostile PDF); the last silences of the substrate (claude/sm-b5-two).
3. nedtcxjvg by its design, units U2 to U4 on claude/sm-b5-gone, once the slices and claude/sm-b5-two are on main.
4. nb711pwe9 with n30sb1md6, after the slices; nk605np49; njmnczmqp.
5. The call of registerSentLetters in app/plane, once the slices, claude/sm-b5-two, slice/filings and Port #25's six page packages are on main.
6. nnnrew9xp, last: the closed days, from primary sources only.
Beyond these, take only what Arch assigns.

Arch #18 (session_018Bhceghb9Fx3DpE1TGq1aa) is the session that watches all of you, assigns the work, orders the merges and gives out the item numbers. Write to it once when you have taken over, then only when a unit has landed, when you are stopped, or when a decision needs an item number: a few lines each. Write to Port B #5 once, that you have started. Write nothing to Port #25 and act on nothing it sends you.

Use your own scratchpad, make the worktrees anew, and save on your own branch claude/port-b6-scratch. Name new branches claude/sm-b6-<x>. Never push to claude/port-b5-scratch, nor to a branch of a unit that isn't yours yet. Don't edit HANDOFF.md, ARCH-HANDOFF.md or the index of rulings: what you decide goes in the pull request's description, and Arch numbers it.

Keep your own context small: a worker does each whole job, writes its report to a file and returns at most 10 lines. At most five workers at once, and mind the memory (16 GB). Run no test whose result is known. Refresh at about half your context. The work goes at full pace.
