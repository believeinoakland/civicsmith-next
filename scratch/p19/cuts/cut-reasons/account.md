cut-reasons: account of the builder (worktree /home/user/cut-reasons, branch claude/cut-reasons, 45c1a9712, origin/main merged in; NOT pushed, no pull request)

DONE
- slice/content: opening (openObservation) and expunging (expungeObservation) an observation refuse a reason for which beginsWithAddress says yes, with words_malformed. One helper, isRecordReason in src/values.ts.
- substrate/norms: releaseNorm refuses the same with text_malformed, telling field = reason.
- edge/words, src/words/refusals.ts: the sentences weren't true of such a reason. slice/content got its own words_malformed and substrate/policies (whose releasePolicy is the act a member meets) its own text_malformed, each with the remedy "say why before you give the address".
- Tests: one case in each package, by the act (observing.cases.ts, relations.cases.ts). Each also shows that the same reason with a word before the address is taken.
- Page: docs/engineering/slices/port/owed/cut-reasons.md.
- pnpm check of slice/content, substrate/norms, edge/words after merging main: passed, 159 tasks, 0 failed. biome clean; the three key lists are what the canon says. (An earlier run failed on the new content case alone: its account was recorded by another member than the one who acted. The case was mended, not the code.)

CONTRACT CHANGES (comments and a citation of pv4be6 alone; no signature)
- slice/content openObservation, expungeObservation (89,296 bytes, was 88,980); substrate/norms releaseNorm (91,098, was 90,912).
- Users: edge/words (in step), ui/document, ui/intake, ui/settings, ui/subjects, ui/find, slice/find, slice/standing, substrate/law, norm-binding, policies. None must act. canon merged --dry-run: no contract notice.

CALLERS OF THE RECORD (task b), each read once
- changeState: slice/following, slice/standing-acts, slice/registers and slice/inquiry (defer) give fixed words; intake/capture (moveDocument) is asked first by intake/review.
- deleteBundle, restrictBundles, releaseRestriction: intake/capture is asked first by intake/withholding; slice/registers' removal refuses already; slice/inquiry (openToTeam) and slice/question-keeping (writeHeld) give fixed words or the act's name.
- recordReevaluation: settleFlag and settleHeldFlag take the id of the re-evaluation, never words (settleFlag's contract says so); a line on the page for slice/reevaluation, which will call them.
- annotate, addressAnnotation: no package calls them.
- So no new flaw notice was raised.

NOTICES
- n0bhe129h (kernel/record changeState): met by this unit with Bob's answer, as item 769 (e) reads it. For the lander, once the pull request has a number: canon notices-done n0bhe129h --by <number>.
- Open on slice/content and not this unit's: nnvqx8dy3 (coverDocument) and nnc71w5xb (4s7mpn). w7-content.md says 737, merged, met both; I read only that attestText's comment has the second. They still stand open and count in the gate (canon notices --below), so whoever lands closes them by 737 after a look.
- None open on substrate/norms or edge/words. The gate also lists many notices of packages beneath, not looked into.

TECHNICAL DECISIONS
- The rule is said at the acts, not in the comment of TextMalformed, though that lists what the code stands for. Tradeoff: a reader of the code alone doesn't see it; changing it would tell every user of the type.
- The contracts cite pv4be6 at the acts. Tradeoff: about 90 bytes for each citation; without it a change of the entry wouldn't lead to the promise.
- In edge/words the sentence is the package's own and not the shared one. Tradeoff: two more pairs of sentences; the shared ones stay true for the packages that refuse no address.
- content's sentence is also read where an account's basis or a withdrawal's reason is malformed, where an address is no fault; it says "or is a reason that begins...", as capture's, review's and withholding's do.

NOT CHANGED, TO KNOW
- Reasons that a package keeps itself are still taken with an address first: withdrawing an observation or an attestation (slice/content's tables); declaring a norm (its row and what is written of it at declaring), its facts and their withdrawal (substrate/norms). None is a reason the record takes for an act, which n0bhe129h and this task name. pv4be6 now says "a reason for an act on a document or a register that nothing could cut later". Technical question for the coordinator, on pv4be6: does that reach the withdrawal of an attestation of a document's text? My recommendation: no, since the acts put to Bob in q7mcpz6dz don't include it; if yes, it is a small change at each act.

QUESTIONS FOR BOB: none.
