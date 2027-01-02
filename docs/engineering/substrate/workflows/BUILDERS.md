# How a package is built

Every package is built by the workflow (`units.js`); the [README](README.md) says how it is run. The aim is that nobody is compacted, for what a compacted worker made isn't trusted (harvest map §6 items 482, 486, 528). The evidence is in [`evidence/`](evidence/).

1. **No contract over 100 KB (100,000 bytes) is built: the package is split first** (528). Where the work on a contract will bring it past that, it is split too.
2. **A builder holds its own package alone:** its contract, the canon entries it cites, its code and tests. It opens no file of another package, contracts included, and looks up the items it uses (`canon outline --for`, `canon item`). A worker can't start workers.
3. **What every package does alike stands in the template,** not in a neighbour to copy: [`tools/template`](../../../../tools/template/README.md), whose README also explains the tests' world, `tools/world`.
4. **What joins the package to the rest comes last:** its words in `edge/words`, its wiring in `app/plane`.
5. **No worker passes 500,000 tokens.** Work is sized before it starts, and divided if in doubt. At the limit a worker commits, leaves a short `left.md` and ends, and a fresh one goes on. Every worker's transcript is read for compaction. Whatever a compacted worker made is thrown out, a checker's verdict too; a package whose build was compacted is split again, and the smaller ones are built, until nothing compacts (528).
6. **Nothing merges with a known fault** (481, 525), however small. A pull request whose description names one doesn't merge. A fault is mended, or shown not to be one; it isn't put off to a list. A flaw found in code on `main` is mended at once where it can be, in the open job or one beside it (533). Any other gets a flaw notice at once, on the exact item (`canon notice … --kind flaw`): the job that writes the package anew mends it, and any other is mended before the next wave of the splits. It closes only when mended or shown not to be one, and nothing is installed while one is open (531). No job leaves an open notice on a package that it opened, but for those that item 1444 lets wait, each named with its reason (533, 1444).
7. **A tradeoff that lets a promise of the contract fail is a fault** (526). Whoever meets one mends it, or raises it if it can't be kept; it isn't written down and left. A checker, once its own findings are written, reads the builder's account and judges every tradeoff and open point in it by the contract.
8. **A package written anew behind the same contract is nobody else's business:** no notice, no rerun of its users' tests, no hold on work that uses it. A changed contract is told by "Must act" (469).
9. **The contract stands.** The pull request that first built a package brought its contract in line with what building showed, and a blind checker read it, so a package written anew starts from the contract as it is, and most should need no change. Where a compacted builder's pull request changed it, one worker first reads the changes recorded in the unit's `*-port.md` against the canon, and names only what the canon contradicts. A builder that finds a gap reports it and leaves that point; the change is decided against the canon first and written after. "As built" is no reason. Nobody who writes or checks it anew opens the earlier code, which stays on `main` until the new replaces it.
10. **A fault mended is looked for in its like:** the same mistake in the package's other acts and sections, before the mend is done.
11. **A contract change made during the build, and anything added to a built package, is read against the whole contract before it is coded,** and what is added is checked (496).

**Order** (1442): the notices that change a lower contract are settled before a job on a package above it begins, and within a job the lowest contract is changed first.

**Tests:** a test or check runs only if something it rests on has changed since it last passed; a changed contract runs only the tests that it concerns, never every test of a package that uses it (1442). One test file or check program is run by `pnpm once <file> [arguments]`, and a finished package by `pnpm check <folder>`, once, after its last change; both look in the record of passes first ([`tools/build-cache`](../../../../tools/build-cache/README.md)). Nothing is run by hand past it (`node --test`, `turbo`), nor "to be sure" after a join or before a handoff.

**Lists in other packages that a change must bring up to date.** Their tests go through every package, so each runs by `pnpm once`, before `ci`, where the change touches what it lists:

| What is added | The list | Its test |
|---|---|---|
| A `Branded<object, ...>` or `Branded<{ ... }, ...>` type in a kernel contract | a handle: both patterns of `tools/lint/handles.grit`; plain data: `DATA` in the test itself | `test/lint.test.ts` in `tools/checks` |
| A type with codes, in any contract | the words in `edge/words` `src/words/codes`; or `test/read.ts` (whose words it has), or `test/unmet-types.ts` (why nobody meets it) | `test/bound.test.ts` in `edge/words` |
| An op that a screen asks, of a package it didn't ask before | the owners in that screen's case that calls `misnamed` | that test file of the `ui` package |

For writing a contract and for drawing a split:

12. **Each fact has one holder** (497). List the facts that the contract asks for in more than one place (who gave this, which document is this, may this be shown), and name for each the one place that answers; everything else asks there.
13. **What goes through several states has one table of them:** each state, what moves it on, what is counted and put back. The code follows the table, and one test walks every transition from it.
14. **A package is split where the line is clean,** and never through a fact that both sides would have to work out.
15. **The canon behind a contract is checked where necessary, and only there** (541): where a notice, a drawing, a design, or a ruling or fold since the contract was last brought into line points to a contradiction in the package's entries, those entries are compared with each other and the later rulings before the contract is written. Where nothing points to one, no check is made.
