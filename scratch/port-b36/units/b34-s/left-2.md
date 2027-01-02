# S, part 2: what is left

**Each of the thirteen looked at.** In all of them the limit is the one project that the work is of, and never a narrower circle; none of them is limited after its creation. So each says "own_work", and for all of them an administrator reads what they read before.
- **For Port, breach-effects:** the *limit* is no confidence, but the *content* can rest on one. A consequence's document holds the member's words on who was harmed ("## Affected"), and edges to the papers that name them or that show it (bundles.ts `consequenceDocument`), which may be papers limited to that project. Who reads the bundle reads these words, whoever may see the paper.
- **For Port, filings:** the same. The bundle holds the text's words without the blanks that a passage fills (`wordsSearched`); what a member typed of a limited paper stays in them. Its edges leave out what "not every reader of the text may see" (`openToReaders` of slice/filing-facts, sight.ts:143), and that counts a paper limited to the text's own project as seen by all its readers, which is untrue of who only reads the project. So the paper's id is named there to an administrator.
- Neither opens anything in S: administrators read both today. In T the team would. It is Arch's answer 4 (drawn with T); `openToReaders` should be on that list.
- action-keeping (name, asks, outcome), determinations (a cause, and the events and papers named), plans, escalation and success-records may hold a member's words on a limited paper in the same way. An action marked confidential is as before: whoever sees the project sees it.
- question-keeping: a question is limited only in a member's own private matter or when raised in a run over a hidden project. counsel-packets: packets of hidden projects alone.

**For the other parts**
- Part 3: question-keeping contract.ts:677 (`limitSeen`, "it sees one of the projects") becomes untrue with targets.ts:62 and is left to whoever changes that line: "it has joined one of the projects".
- Part 4: the words of `restriction_unseen` (edge/words refusals.ts:1082, "is not one you can see ... Choose from the projects you can see") are untrue for an administrator who sees the project and hasn't joined it. A screen that offers projects to limit to from all that one sees now offers some that are refused.
- Parts 4 and 5: `limitLetsIn(hold, sight, bundle, limitedTo)` takes projects, never `null`: ask only where there is a limit. `kindsOfOwnWork(hold)` gives prefixes without the hyphen ("ACT"); the record reads one as `substr(id, 1, instr(id, '-') - 1)`.

**Ran**
- Types of kernel/record-declared and all that stands above it: 232 tasks, green. biome ci --changed green. Keys in order.
- Four new files, each once and green: record-declared/test/own-work.test.ts, record/test/reads-only.test.ts, intake/capture/test/reads-only.test.ts, slice/plans/test/reads-only.test.ts (the administrator's case, with the real packages of determinations, actions, plans and capture; its sight is as `memberSight` makes it, which authority's own case proves). No needless run.
- `canon merged --dry-run`: this part's items are covered by docs/engineering/slices/port/owed/b34-sight-own.md. Not stated yet: kernel/ops, kernel/authority, kernel/provenance (part 1 has no owed page), and two of 1418's, substrate/datasets and substrate/obligation-forms.

**To run** (the last reader, once, at the joint): the suites of kernel/record-declared, kernel/record, intake/capture, intake/withholding and the thirteen.
- withholding's own line (limiting.ts `projectsRefused`) has no case of its own: its world can't make such a caller, and the record refuses the same after it. Read it by eye.
- kernel/record's test support has a caller `fay`: joined B, only reads A, administers. `typeOf` there takes a limit.
