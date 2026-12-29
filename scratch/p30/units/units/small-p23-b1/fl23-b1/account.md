fl23-b1: whether a conclusion is a finding against an office is asked as it is written (item 904, first unit of three).
Branch claude/sm-23-b1, worktree /home/user/sm-23-b1, two commits, not pushed. Unit page: docs/engineering/slices/port/owed/fl23-b1.md (what the next two units take is under "Owed by others").

DONE
- slice/basis: OfficeSaid, OfficeAnswer, OfficeKept, OFFICE_TEXT_MAX (2,000), readOfficeAnswer, with office_answer_missing and office_answer_malformed (src/office.ts).
- slice/citing (src/offices.ts): the look againstOffice; the slot registerOfficeFinder; judgeOfficeAnswer and officeAsked for packages above; concludeQuestion takes the answer and refuses where one is asked for; concludeFor may be given it.
- slice/project-stances: conclude takes it, ConclusionEntry keeps it, expungeStanceWords reaches its words. A yes whose words are gone stays a yes. Contract 97,491 bytes.
- app/plane: src/offices.ts fills the slot from time, money, obligations, norms, norm-binding and organisations; the root now depends on norm-binding, found/passages and slice/basis (package.json, lockfile).
- edge/words: the new refusals, the parts of the answer, "not asked" and "withheld".
- Every caller of conclude and concludeQuestion in tests and tools/world* is in step.

CHANGED BEYOND THE PACKAGES THE TASK NAMES, because the code forced it
- slice/question-keeping: ConclusionMade.againstOffice. It alone holds a question's own conclusion. One older than this reads not_asked.
- slice/question-reading: OwnConclusion answers "withheld" where a leg the answer names is hidden from the caller.
- slice/contradiction-acts: concludeCandidate may be given the answer, since concludeFor can now refuse it. Its parser turned a field left out into null where null was allowed: mended.
- Test support alone: slice/contradiction, projects, reevaluation, success-records; e2e/journeys.

DEPARTURE FROM THE PAGE
- The read and its slot are in slice/citing, not slice/project-stances. A question's own conclusion needs them too and slice/citing stands beneath, so there is one judge for both; it also leaves project-stances room. Tradeoff: a project's screen asks an op of slice/citing.

DECISIONS, each with its tradeoff (more fully in the unit page)
- What can't be told (no finder, an unread passage, a leg hidden from the caller) is asked all the same. Some are asked over nothing.
- An act of an office is an event at the passage, a part of it or what holds it, that an office took part in by doing, or a linked use of its power; or actual money it paid. An event that names only a person finds no office.
- The offices of a rule are those bound by adoption or imposition, and its issuer. One named only by an obligation resting on the norm isn't found from a leg on the norm, since obligations can't be read by norm.
- Cause and effect may be left out or name no leg; the action recommended is required, as the page has it. A member with nothing to recommend can't say yes.
- An answer that names a hidden leg is withheld whole, so that reader doesn't learn which office.
- not_asked is kept apart from null (nothing to ask) and from no.
- No mark of a machine's draft: the answer is asked for in the member's own words.

CONTRACT ITEMS CHANGED (canon merged --dry-run, on the first commit)
- citing concludeQuestion, concludeFor; contradiction-acts concludeCandidate; project-stances conclude, ConclusionEntry; question-keeping ConclusionMade; question-reading OwnConclusion.
- The merge raises two notices: ui/document (concludeCandidate) and slice/case-checks (conclude, ConclusionEntry).

NOTICES
- Taken: n26b73pzg and nqahw480a, both on slice/citing. The lander closes them with notices-done.
- Still open: nnp66pceb on slice/case-checks, for the last unit.
- Not touched: nskt0cra0 on app/plane (three packages' expunging consumers aren't registered). It is another matter, and it stands on a package this branch changes, so it blocks the merge by item 440 unless another branch closes it first.

STILL TO DO ELSEWHERE
- The contradiction screen (ui/document, src/settling.ts) doesn't ask yet. Until it does, such a conclusion keeps not_asked, and slice/case-checks, once built, holds back a case that states it.

CHECKS
- pnpm check passed for basis, question-keeping, question-reading, citing, app/plane, edge/words, contradiction-acts and project-stances. The last two failed once, on the parser above and on test arguments; mended and passed. biome check on these eight is clean.
- Type-checked only, tests not run: contradiction, projects, reevaluation, success-records, inquiry, case-checks, project-journal, determinations, ui/document, e2e/journeys. ci runs what is affected.
- New tests: the form (basis); when it is asked, the refusals and what a colleague sees (citing); kept, expunged, withheld and opened to the public (project-stances); the finder over the whole program for a passage and a norm (app/plane). The finder's branch for a leg on an occurrence, power uses and money an office paid have no test.
- The blind check has not been made. origin/main was not merged in after the branch was cut at ebe363b25.

QUESTIONS FOR BOB: none.
