# How a package is built

Every package is built by the workflow (`units.js`); the [README](README.md) says how it is run. The aim is that nobody is compacted, for what a compacted worker made isn't trusted (harvest map §6 items 482, 486, 528). The evidence is in [`evidence/`](evidence/).

1. **No contract over 100 KB (100,000 bytes) is built: the package is split first** (528). Where the work on a contract will bring it past that, it is split too.
2. **A builder holds its own package alone:** its contract, the canon entries it cites, its code and tests. It opens no file of another package, contracts included, and looks up the items it uses (`canon outline --for`, `canon item`). A worker can't start workers. What needs a wider look is asked beforehand, by the unit's `research` (below).
3. **What every package does alike stands in the template,** not in a neighbour to copy: [`tools/template`](../../../../tools/template/README.md), whose README also explains the tests' world, `tools/world`.
4. **What joins the package to the rest comes last:** its words in `edge/words`, its wiring in `app/plane`.
5. **No worker passes 500,000 tokens.** Work is sized before it starts, and divided if in doubt. At the limit a worker commits, leaves a short `left.md` and ends, and a fresh one goes on. Every worker's transcript is read for compaction. Whatever a compacted worker made is thrown out, a checker's verdict too; a package whose build was compacted is split again, and the smaller ones are built, until nothing compacts (528).
6. **Nothing merges with a known fault** (481, 525), however small. A pull request whose description names one doesn't merge. A fault is mended, or shown not to be one; it isn't put off to a list.
7. **A tradeoff that lets a promise of the contract fail is a fault** (526). Whoever meets one mends it, or raises it if it can't be kept; it isn't written down and left. A checker, once its own findings are written, reads the builder's account and judges every tradeoff and open point in it by the contract.
8. **A package written anew behind the same contract is nobody else's business:** no notice, no rerun of its users' tests, no hold on work that uses it. A changed contract is told by "Must act" (469).
9. **The contract stands.** The pull request that first built a package brought its contract in line with what building showed, and a blind checker read it, so a package written anew starts from the contract as it is, and most should need no change. Where a compacted builder's pull request changed it, one worker first reads the changes recorded in the unit's `*-port.md` against the canon, and names only what the canon contradicts. A builder that finds a gap reports it and leaves that point; the change is decided against the canon first and written after. "As built" is no reason. Nobody who writes or checks it anew opens the earlier code, which stays on `main` until the new replaces it.
10. **A fault mended is looked for in its like:** the same mistake in the package's other acts and sections, before the mend is done.
11. **A contract change made during the build, and anything added to a built package, is read against the whole contract before it is coded,** and what is added is checked (496).

For writing a contract and for drawing a split:

12. **Each fact has one holder** (497). List the facts that the contract asks for in more than one place (who gave this, which document is this, may this be shown), and name for each the one place that answers; everything else asks there.
13. **What goes through several states has one table of them:** each state, what moves it on, what is counted and put back. The code follows the table, and one test walks every transition from it.
14. **A package is split where the line is clean,** and never through a fact that both sides would have to work out.

## A question for `research`

A unit may have questions about its providers answered by workers before its writer starts. An answer is right only for the purpose behind the question, so it isn't kept for other builders. State what must be delivered (the promise and the canon entries behind it), who it is for and what they may not see, what is at hand at that point (data, keys, the caller), how it is meant to be done, and what must never happen. Ask how to meet a promise, never how a provider works.

The worker reads the contracts and canon entries concerned, never the code, and returns about a page: the calls in order, each with the exact contract text it rests on; what can be refused, and what stays the builder's duty; what the contracts don't say, reported and not guessed; and what should have been asked. The writer decides on each warning in it and says what was done.
