# P1. What teams report about porting large codebases with LLM agents

18 December 2026. Research for `BRIEF.md`. Marks: **[read]** = read in the primary source by me; **[reported]** = from search-engine summaries of the primary source or from third-party write-ups (named); **[inferred]** = my reasoning.

Access note: this session's network let me fetch only anthropic.com and claude.com. medium.com, airbnb.tech, arxiv.org, research.google, docs.aws.amazon.com, engineering.atspotify.com, bun.com and simonwillison.net were refused, so those cases rest on search summaries that quote them. Figures that differ between outlets are given as ranges.

## 1. The cases

**Anthropic, "How Anthropic runs large-scale code migrations with Claude Code"** (claude.com/blog/ai-code-migration) **[read]**. It is the nearest thing to a written method.
- The judge comes first. Sort the existing tests into those "expressible as external calls" and those that "depend on internals that won't port". Rewrite the external ones so they run against both the original and the port. "Use adversarial agents to verify the rewritten tests don't weaken the assertions." Run the judge against deliberately broken code: "a judge that doesn't catch breakage isn't a judge." Where there are no tests, build a parity harness (Krieger: seven real scenarios, outputs diffed against the Python). "Your original codebase is the ground truth either way."
- Next a rulebook, a dependency map made by a deterministic script, and a list of gaps. Then a stress test: a mini-migration on a few files whose output is thrown away. Human hours go in here: "Front-load the human hours… Everything after is mostly queues burning down."
- Unit of work: a file, crate or batch, sliced in dependency order. Driven by a script, not by a session: "A batch script decides what's done by checking whether the translated file exists on disk… resumable by construction." Many implementers run in parallel. Two adversarial reviewers work in separate contexts, a third agent settles disagreements, and reviewers must cite the rule behind each finding, which guards against drift. Uncertain code is flagged `// TODO(port):`.
- Compile the whole workspace in one build that the orchestrator calls. Only a single build daemon may rebuild. Failures are grouped by root cause and burned down by fixer agents. "You fix the process (loop) that produced the code": when a mistake repeats, change the rule and regenerate only the files it touched.
- Krieger ported Python to 165K lines of TypeScript in a weekend, with eight phase gates, three adversarial review rounds and about 27M tokens. He threw the output away twice and kept the third run.
- Named failures: implicit contracts the original never stated, cyclic imports the old language tolerated, over-cautious agents, slow compilers in the loop. Historically the risk was two codebases stalled "at 90% parity".
- TDD is not mentioned. The only "make it fail first" step is checking that the judge fails on broken code.

**Bun, Zig to Rust** (Jarred Sumner, bun.com/blog/bun-in-rust, 8 July 2026; Bun is owned by Anthropic) **[reported]**: summaries of the post plus InfoQ, The Register, Pragmatic Engineer and Simon Willison.
- About 535K Zig lines, done as a "mechanical, behavior-preserving port" against the existing test suite.
- About 3 hours with Claude produced PORTING.md (~300 rules) and LIFETIMES.tsv. Adversarial review checked the two against each other before any code was written.
- Phase A translated faithfully without needing to compile. Phase B made it build crate by crate. One summary reports that none of the code worked after the first wave.
- Each file got one implementer, two adversarial reviewers checking it against the Zig and the guide, and a fixer. That ran as about 50 Claude Code workflows, up to 64 agents across 4 worktrees, over 6 to 11 days with about 6.5K to 6.8K commits.
- Anthropic's article **[read]** gives: 100% of existing tests passing in CI before merge, then **19 regressions after merge**, all fixed; about 5.9B uncached input and 690M output tokens, about $165K at API prices.
- Criticism (Andrew Kelley, via Willison/devclass): if the tests missed those bugs in Zig, what catches them in unreviewed Rust?

**Airbnb, Enzyme to React Testing Library** (airbnb.tech, March 2025) **[reported]**: summaries quoting the post, InfoQ, ZenML.
- Unit of work: one test file, about 3.5K in all.
- Driven by a per-file state machine: refactor, then fix Jest failures, then fix lint and tsc. A step must pass validation before the next one runs. A loop runner retries with the latest error and file in the prompt, up to a cap.
- Context grew to 40K to 100K tokens, with up to 50 related files.
- Results: 75% done in the first 4-hour bulk run, 97% after tuning the prompts and retries, and the last 3% finished by hand from the LLM's output. Six weeks in all, against an estimate of 1.5 engineer-years.
- The oracle was the test file passing, lint and tsc. The point was preserving each test's intent, not equivalence with Enzyme.

**Slack, the same migration** (slack.engineering, 2024) **[reported]**, InfoQ.
- About 15K tests. The LLM alone did poorly. A hybrid of AST codemods, the LLM, validation and retry loops added 20 to 30 points.
- About 80% converted successfully. Developer adoption was about 64%, saving at least 22% of an estimated 10K hours; that last figure comes only from InfoQ Japan.

**Google** **[reported]**: two arXiv papers, 2501.06972 (ICSE-SEIP 2025) and 2504.09691 (FSE 2025), plus the research.google blog.
- Discovery is deterministic (Kythe references). A fine-tuned Gemini gets whole files. Build and unit tests are the oracle, with repair attempts on failure. Humans review every change.
- Results: 39 migrations in 12 months, 595 changes, 93,574 edits; 74.45% of changes and 69.46% of edits made by the LLM. The int32-to-int64 IDs were about 80% AI-authored, and total time fell by an estimated 50%, partly extrapolated by experts.
- Failures: tests with goldens or characterization data stored in the repo could not be run by the system and needed manual work. Review and careful rollout, not generation, became the bottleneck.

**Amazon Q / AWS Transform, Java 8/11 to 17** **[reported]**: AWS docs and the AWS blog, all Amazon's own figures.
- Plan, then a review of the plan by the user, then edit, rebuild and run the existing unit tests, iterating "until all compilation errors are solved or the maximum number of iterations is reached". The newer debugger remembers earlier errors. The user accepts the final diff, and a summary lists the final build failures left for a person.
- Results: 30K internal applications; "50 developer days to a few hours"; 79% of generated reviews applied unchanged; claimed savings of 4,500 developer-years and $260M a year.
- AWS's own .NET docs say the tests it generates "do not validate original code functionality". The existing tests are the oracle.

**Spotify "Honk" background agent** (engineering.atspotify.com, Dec 2025) **[reported]**.
- About 50 fleet migrations and 1,500+ merged PRs (secondary figure).
- Deterministic verifiers run first, then an LLM judge on the diff plus the prompt. The judge vetoes about 25% of sessions, and the agent recovers in about half of those.
- The vetoes were for overreach: "refactoring code or disabling flaky tests". There are no evals of the judge. A secondary source says the judge was later removed; Spotify has not confirmed that.

**Carlini, a C compiler from parallel agents** (anthropic.com/engineering/building-c-compiler, Feb 2026) **[read]**. Not a port, but the same shape of oracle.
- A bash loop restarts Claude Code; there are 16 agents, each in its own container, coordinating only through git and lock files. About 2,000 sessions over two weeks, 2B input and 140M output tokens, just under $20K, about 100K lines of Rust.
- The oracle was existing suites (99% on the GCC torture tests and others) plus GCC as a known-good reference: random halves of the kernel were built by each compiler, with delta debugging.
- Failures: context pollution, fixed by printing little and logging to files; time blindness, fixed with a `--fast` 1% to 10% sample; 16 agents collided on one bug; frequent regressions until CI was added late.
- His lessons: the verifier defines what gets solved, and passing tests can be mistaken for done.

**Anthropic, "Effective harnesses for long-running agents"** **[read]**.
- An initializer session writes `init.sh`, a progress file and a JSON feature list with every item marked failing. Agents may only flip `passes`, and removing or editing tests is "unacceptable".
- Coding sessions work on one feature at a time. Each starts by reading the progress file and git log and running a basic end-to-end check, and ends with a commit and a progress note.
- Failures fixed this way: declaring the project done early, marking features passing too soon, leaving undocumented state behind.

**"Building effective agents"** **[read]**: prefer workflows ("predefined code paths") for well-defined tasks and agents where flexibility is needed; start simple.

**Smaller reports** **[reported]**:
- Wiz (claude.com, **[read]**): 50K lines of Python became 18.4K lines of Go in about 20 hours; one engineer iterated against 500 pathological test PDFs; a shadow comparison in production behind a feature flag matched 99%, and the remaining 1% held 20 to 30 real bugs.
- VB6 to C# ERP with Claude Code (arXiv 2608.28972): 12 features, $1.66 to $10.28 per feature.
- unittest to pytest study: 51.5% of LLM migrations failed.

## 2. What recurs

1. **The bulk is a scripted workflow; agents do the units.** Airbnb, Google, Amazon, Slack, Bun and Anthropic's method all drive per-unit work from a script or state machine whose state is on disk. Free, self-directed sessions appear only in greenfield work (Carlini) or one person's interactive port (Wiz, a small library). **[read/reported]**
2. **The oracle already exists: the old tests, the compiler, or the old system's outputs.** No source reports writing a failing test first as the method for a port. New tests appear only when the old ones cannot run against the new code, and then they are rewritten from the old ones and checked for weakened assertions (Anthropic), or replaced by parity harnesses and shadow comparison (Krieger, Wiz). Characterization data that the pipeline could not run cost Google manual work. **[read/reported]**
3. **Validate the judge before trusting it.** It must pass on the original and fail on deliberately broken code. Bun's 19 regressions after merge and Wiz's 1% in production show that a green suite is a floor, not proof. **[read]**
4. **Rules before volume, then a sacrificial pilot.** PORTING.md, a rulebook, plans the user reviews (Amazon), a stress test whose output is thrown away, Krieger's three runs. A repeated mistake is fixed in the rule and the affected units are regenerated, not patched by hand. **[read/reported]**
5. **Capped retries with the error in the prompt, then a human queue.** Typical first-pass yields were 75 to 80%, reaching 74 to 97% with tuning. The rest goes to people with the LLM output as a starting point. **[reported]**
6. **Separate-context adversarial review, citing a rule.** It catches overreach: disabling tests, refactoring out of scope (Spotify's ~25% vetoes) and weakened assertions. **[read/reported]**
7. **Human time moves to rules, patterns and review**, and at Google review became the bottleneck. **[reported]**
8. **Context hygiene in the harness**: terse output with logs in files, sampled test runs, one feature or unit at a time, a JSON status file agents may only flip, a single builder. **[read]**
9. **Cost is real but small against labour.** $20K (compiler); $165K (Bun, about 1M lines with retries); cents to dollars per feature in an ERP. **[read/reported]**

## 3. Where Civicsmith differs **[inferred]**

- Every reported success is a **structure-preserving** port. The old interface survives, so the old tests run nearly unchanged. Civicsmith's LIFT modules (32 modules, 60.6K lines) are that kind of work. RESHAPE (60 modules, 156.8K lines) redraws the boundary into a narrow contract, so many of its tests call internals or the wide old interface. That is Anthropic's "tests that depend on internals that won't port", at a scale no report covers.
- REDESIGN and REBUILD (27 modules, 99K lines) are not migrations in any reported sense. They look like Carlini's work: new code against an oracle that is old tests "where they apply" (map §3). No published pipeline drives a redesign. Those modules need a person's design first and are a poor fit for a burn-down queue.
- With 640K old test lines against 435K source lines, test triage is the largest single task. For each test: does it express external behaviour that the new contract must keep, an internal detail, or process history? This is the step the reports say decides everything, and Google says goldens and characterization tests are where automation breaks.
- On TDD: for ports the "red" comes free. A rewritten old test fails against an empty new package. A write-the-failing-test-first discipline adds value only for behaviour the canon specifies that no old test covers, which is REDESIGN and REBUILD territory.

## What this means for Civicsmith

1. Drive LIFT and RESHAPE as a scripted, resumable queue: per module, triage tests, translate, build, test, two-context review, with state on disk. Free sessions are not the engine. This pays for lost state between sessions and premature "done"; the cost is a small harness.
2. Make test triage the first, separate, reviewed step per module: external, internal or drop, with rewritten tests checked for weakened assertions. This pays for the 90%-parity trap and for silently dropped behaviour; it costs about one review pass per module.
3. Check each module's judge against the old code (must pass) and a mutated copy (must fail) before porting. This pays for green suites that cannot catch breakage; it costs minutes per module.
4. Write a porting rulebook and pilot it on 3 to 5 LIFT modules, throwing the output away. A repeated mistake is fixed in the rule and regenerated. This pays for systematic drift across 178 modules.
5. Cap retries and route what is left to a short human queue. The reports put the leftover at 3 to 25%, and Bob's time goes to patterns, not files.
6. Treat REDESIGN and REBUILD as design work with Bob, then build against triaged old tests. No source shows a pipeline doing redesign.
7. Do not adopt write-the-failing-test-first as the porting method. No report uses it. Keep it for canon behaviour with no old test.
8. Expect regressions after the port (Bun: 19). Plan a differential or shadow check on real data where the old system can still run.
