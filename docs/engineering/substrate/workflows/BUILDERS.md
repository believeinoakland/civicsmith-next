# How a package is built without compaction

Bob's plan of 24 December 2026 (harvest map §6 item 483). It governs over `units.js` and the README beside it where they differ, until they are brought in line. **Why:** thirteen builders were compacted, and what they wrote isn't trusted (482). The five measured had used 500,000 to 670,000 tokens of a 1M window before their first code file: contracts, rules, and other packages' files, their source among them, against item 439.

## The rules

1. **A builder holds its own package alone:** its contract, the canon entries it cites, its code and tests. It opens no other package's files, contracts included; `canon outline <package>` (one line an item) is all it sees of a provider.
2. **Research workers answer what it needs of providers.** It starts them itself, one for each need or section of its contract, not one for each provider.
3. **What every package does alike stands in the template,** not in a neighbour to copy: declaring and serving acts by `kernel/ops`, the layout, build settings. One shared test setup replaces the test worlds made by hand. Both are explained in [`tools/template/README.md`](../../../../tools/template/README.md): the template is that folder, the test setup `tools/world`.
4. **Section workers write the code of a large package,** each a section of the contract with its tests. The lead builder divides, says what the sections share, and joins them; it need not hold all the code.
5. **A joining worker** adds the package's words to `edge/words` and its wiring to `app/plane`, last.
6. **No worker passes 500,000 tokens.** Work is sized before it starts, and divided if in doubt. The porting session reads each worker's size from its transcript while it runs. At the limit a worker commits, leaves a short `left.md` and ends, and a fresh one goes on. Whatever a compacted worker made is thrown out, a checker's verdict too.
7. **A package is split where the line is clean:** `understanding` and `projects` into three each; litigation holds and pressure out of `action`. Evidence: the discussion session has it.
8. **Nothing merges with a fault open** (481). A fault is mended, or shown not to be one; it isn't put off to a list.

9. **The contract stands.** The pull request that first built a package brought its contract in line with what building showed, and a blind checker read it, so a package written anew starts from the contract as it is, and most should need no change. Where a compacted builder's pull request changed it, one worker first reads the changes recorded in the unit's `*-port.md` against the canon, and names only what the canon contradicts. A builder that finds a gap reports it and leaves that point; the change is decided against the canon first and written after. "As built" is no reason.
10. **A package written anew behind the same contract is nobody else's business:** no notice, no rerun of its users' tests, no hold on work that uses it. A changed contract is told by "Must act" (469).

## A question to a research worker

An answer is right only for the purpose behind the question, so answers aren't kept for other builders. State:

- **what I must deliver:** the promise in my contract and the canon entries behind it, by reference, for the worker to read whole;
- **who it is for:** which readers get it, and what some of them may not see;
- **what I hold** at that point: data, keys, the caller;
- **how I mean to do it,** if I know, so that the worker can say it is wrong;
- **what must never happen.**

Ask how to meet a promise, never how a provider works. The worker reads whichever providers the need involves, their contracts and canon entries, never their code, and returns about a page:

- the calls, in order, each with the exact contract text it rests on;
- what can be refused, and what stays the builder's own duty;
- what the contracts don't say: a gap is reported, not guessed;
- **what should have been asked:** anything in those contracts that bears on the purpose and wasn't in the question.

The worker stays reachable, and the builder asks it again as the work goes on.

## The trial

First the template and the shared test setup, and one small try of whether a builder started from a workflow script can start workers of its own. It can't, and no more can one that the Agent tool starts: the environment allows one layer of workers below a session. So the trial's builder has a session of its own (item 484). Then `slice/docket`, written anew from its contract. Nobody on it reads the old code, which stays on `main` until the new replaces it.

**It passes** if no worker passed 500,000 tokens and two blind checkers, each with half of the contract (473), find no serious fault: nobody sees what they may not, nothing is lost or recorded wrongly, nobody is told something false, every promised act works. Every fault found is traced to the question, the answer or the code. **If it fails, everything stops and the plan is changed with Bob.**

**After it, on Bob's word:** the rest of the ten of item 482, from the bottom up; the five of 481; then `case-signing`, `filings`, `escalation`, `plans` and `assistant`.
