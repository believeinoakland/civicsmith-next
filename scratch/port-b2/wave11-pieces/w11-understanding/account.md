# w11-understanding: account of all three writers (the last writer's; the piece is written, not landed)

Branch claude/w11-understanding, pushed, origin/main merged in at ccbab27b9 (claude/w11-names is in main: #816). No pull request opened. Nothing is left declared in contract.ts (87,168 bytes). It waits for the blind check (two checkers), then landing.

## Done
- slice/understanding whole. Part 3: src/sources.ts (four sources and registered ones, the gate), noticed.ts (findings, decisions, questions, adoptedInto, decisionsBy), items.ts, removal.ts, consumer.ts, readings.ts (export, rebuild, feeds, isHypothesis, restingReader). Tests: noticed.cases, removal.cases beside the five files there were. CLAUDE.md "How it is built".
- app/plane starts it: opener, checks, patterns, hidden; package, readings, rebuild, RESTING and its resting reader; `isHypothesis` from it to seven packages, the root's own gone.
- edge/words: acts, refusals, two kinds of item, codes, facts `act` and `proposal`.
- slice/network: `NetworkStart.worked.understanding`; `RowWorked.row` is a text, an id or a name. Worlds of slice/restore and slice/review-copies give the new reader (one line each; review-copies isn't in the task, but its type check needs it).
- Checked by `pnpm check` before the last merge of main: understanding, app/plane, edge/words, network, restore, review-copies all pass. After that merge (no conflicts): types of all of them, and the tests of edge/words.
- The forms of ids in test/shapes.test.ts were missing since the proposals came in; mended.

## Contract changes (users: none must act; docs/engineering/slices/port/owed/w11-understanding.md has reasons and "Must act"; `canon merged --dry-run`: no notice raised)
- `UnderstandingStart` + entities, stands, everyProject, jurisdiction, whole. `HypothesisProposal`: at most ABOUT_MAX inputs, the assistant's with none malformed. `ProposalDecided.hypothesis` may be null.
- Comments: `NoticedInstance.subject` null for an interest check too (its owner names no one thing); `NoticedCode`, `HypothesisOfferedCode` say the values that come with each code.
- slice/network: `RowWorked`, `NetworkStart`, comments of `NETWORK_REBUILD`, `WorkCounted`.

## Notices
Met: nx6xfn98f, ntz2fwgdq, nzqzsrf99, nsht4gy8k, n1y343d5k. Ask nothing here: n11w73vxx, nfrevje2c, n9afjn1h6, nkdnqpy8e. Not ours: ndbpzm81t, nczwdz661, naez1mmka, n8q6z4kw6, njr0p8ns4 (slice/reevaluation); nbcrska5v, nept3kvbn, ngk368b6t (slice/aspirations).

## Technical decisions, each with its tradeoff
Part 3:
- Which checks there are and their rates come from the owners' ops, what each found from the handles, for lists and single findings alike: one way to read. Tradeoff: one call for each check where the results' op would page all at once.
- A key nobody has acted on is looked for among all the caller may see, since a digest can't be read back; one acted on is found by its row. Tradeoff: the first act on a finding reads every source.
- An instance's key leaves out when it was found: checks tell that by who asks, and a copy put back finds anew. Tradeoff: one that answers otherwise over the very same facts isn't told as more. An overdue occurrence counts how often it stopped being overdue.
- A check whose version its owner no longer lists is replaced: what a decision kept of it stands by the rate kept then.
- `derivation` of something overdue is the code of what sets its due day (rule, commitment, window, dependency), and its item says its source alone; the due day is read on the obligation. Tradeoff: a screen words that code itself.
- An id that no package but a registered source knows is kept as limited to nobody, so what rests on it reads `null` in a decision.
- `askOfNoticed` again, with more found since, writes nothing where the last decision is `asked` of that question, as the contract says: the item stays until another decision.
- Neither kind of item is set aside by the feed's general act: `decideNoticed` and `setHypothesisAside` do it with a reason. A source unread is told after the items that could be read, by a last page that refuses `noticed_unread`; hypotheses have a producer of their own, so they still come.
- Expunging words taken up as proposed takes them from the proposal and the hypothesis alike, as far as the caller sees the other. Tradeoff: another project's hidden hypothesis of the same words stays.
- By something purged go also the judgments on a hypothesis that is withheld for it, since nobody could name those either.
- The reason of an expunging is kept in a table for administrators' exports, and no read answers it.
- The consumer goes round by question (or project that decided), each once a day; a removal that a hold stops waits by itself, tried once a day, and stops nothing after it.
- A member's own proposal raises no item: the contract has the kind for the system's alone.
- A decision in the network's feed is named by its place (`decision/<position>`).
Parts 1 and 2:
- Tests run over tools/world, on which nothing here rests. Limit of a row: each project enough alone, else the fewest of the namer's that together are. An `other` hypothesis may join a thing to itself. A leg only an accepted version holds may be weighed. A hunch says no time. A search looks through 2,000 at a time. A gated deletion leaves the words.
- Open proposals are read after a proposal's id; one not held or not seen is `arguments_malformed`. `how` has the bound of a statement, `contributes` that of a reason. A note's change is told a millisecond after the one before. A proposal taken up as proposed carries no draft mark: `fromSystem` says it.

## For whoever lands it
Close with the pull request's number the nine notices under "Met" and "Ask nothing here". The pull request changes no CLAUDE.md at the root. Not tested: `outside_a_run` (tools/world always gives the assistant a run); an interest check and a pattern as sources (their mapping is typed; a detector and an obligation overdue run for real); `understandingRebuild`.

## Possible questions for Bob
None.
