# How a package is built

By a workflow (`units.js`) or by a session of its own ([`session.md`](session.md)): the [README](README.md), "The route", says which. The aim is that nobody is compacted, for what a compacted worker made isn't trusted (harvest map §6 items 482, 483, 486). The evidence is in [`evidence/`](evidence/).

## The rules

1. **A builder holds its own package alone:** its contract, the canon entries it cites, its code and tests. It opens no file of another package, contracts included.
2. **What it needs of providers it asks.** A session starts research workers, one for each need or section of its contract, not one for each provider, and itself sees only `canon outline <package>`, one line an item. A worker of a workflow can't start workers (484): it looks up the items it uses (`canon outline --for`, `canon item`), and the unit's `research` can have questions answered before it starts.
3. **What every package does alike stands in the template,** not in a neighbour to copy: [`tools/template`](../../../../tools/template/README.md), whose README also explains the tests' world, `tools/world`.
4. **A large package is written in sections,** each with its tests: in a session by section workers, whose lead divides, says what the sections share and joins them, without holding all the code; in a workflow by two writers in line (`parts`).
5. **What joins the package to the rest comes last:** its words in `edge/words`, its wiring in `app/plane`; in a session, by a worker of its own.
6. **No worker passes 500,000 tokens,** nor does a session. Work is sized before it starts, and divided if in doubt. At the limit a worker commits, leaves a short `left.md` and ends, and a fresh one goes on. `node tools/checks/src/compacted.ts` gives the sizes. Whatever a compacted worker made is thrown out, a checker's verdict too.
7. **A package is split where the line is clean,** and always when a session building it was compacted.
8. **Nothing merges with a fault open** (481, 525), however small. A pull request whose description names one doesn't merge. A fault is mended, or shown not to be one; it isn't put off to a list.
9. **The contract stands.** The pull request that first built a package brought its contract in line with what building showed, and a blind checker read it, so a package written anew starts from the contract as it is, and most should need no change. Where a compacted builder's pull request changed it, one worker first reads the changes recorded in the unit's `*-port.md` against the canon, and names only what the canon contradicts. A builder that finds a gap reports it and leaves that point; the change is decided against the canon first and written after. "As built" is no reason. Nobody who writes or checks it anew opens the earlier code, which stays on `main` until the new replaces it.
10. **A package written anew behind the same contract is nobody else's business:** no notice, no rerun of its users' tests, no hold on work that uses it. A changed contract is told by "Must act" (469).
11. **A warning in an answer gets a decision.** The builder writes beside each one what is done about it; in a session the lead gives that to the section's writer. (Three of the docket's faults had been warned of.)
12. **A fault mended is looked for in its like:** the same mistake in the package's other acts and sections, before the mend is done.
13. **A contract change made during the build is read against the whole contract before it is coded,** in a session by a worker that didn't write it. (Six of the 13 faults in the docket's new code, three of them serious, stood in such additions.)
14. **A large package is ready to merge after two whole readings, everything they found mended, and the mends read once by a fresh checker, with their likes** (517, the session's, put to Bob). What that finds is mended, and the rounds end; the pull request says which mends only their writer has read. What caused two serious faults or more is first rebuilt at its cause (rules 16 and 17). A further whole reading isn't made: none was ever clean. The pull request says what stays unknown. **Bob hasn't approved merging by this measure:** the five large packages are held (525).
15. **Nothing is added to a built package before its design is read against the whole contract,** and what is added is checked (496).
16. **Each fact has one holder** (497). Before a large package is coded, one worker lists the facts that its contract asks for in more than one place (who gave this, which document is this, may this be shown), and names for each the one place that answers; everything else asks there. Ten of the docket's 15 serious faults were such a fact worked out anew, and dividing the package wouldn't have prevented one of them.
17. **What goes through several states has one table of them** (517): each state, what moves it on, what is counted and put back. The code follows the table, and one test walks every transition from it. Before code, the design names what needs one.
18. **A tradeoff that lets a promise of the contract fail is a fault** (526). Whoever meets one mends it, or raises it if it can't be kept; it isn't written down and left. A checker, once its own findings are written, reads the builder's account and judges every tradeoff and open point in it by the contract.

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

A session's worker stays reachable, and the builder asks it again as the work goes on.

## State (remove once proven)

The trial of building by a session, `slice/docket` (483), met its size and not its quality: nobody was compacted, and two blind checkers found 19 faults, 7 of them serious, all before anything merged. Of the 13 in the new code none came from a question, two from an answer, eleven from the code. Rules 11 to 13 come from it. Bob's word on it (492): the docket's faults are mended and two fresh checkers read it again; the other packages over 100 KB start by session, each checked in halves. The second check still found four. While Bob is away the session decided that the large packages go on under rules 14 and 15, at most three being built at once until three have merged (496). The third reading found four more, so the docket is being divided (497). Serious is: somebody sees what they may not, something is lost or recorded wrongly, somebody is told something false, or a promised act doesn't work. The next two or three such builds are watched as further proof (486), and flaws found are mended here.

The paper trial of giving workers a page for each fact (526) failed: one wrong answer was stated as true ([`evidence/context-trial/`](evidence/context-trial/README.md)). Bob wants no further trial until the design of the whole process is believed to meet every requirement (527). It is being worked out with him. Until it is agreed, no large package is built or mended.
