# br-duty-ended (notices unit 16, points 1, 2 and the ui/home comment of 4)
- slice/case-checks src/cited.ts: due is null where the occurrence's state is "discharged" (law ended, excused; a canceled event had none already). By the state, not by sourceEnded alone: a duty excused before its law ended carries no sourceEnded, so the narrower test would miss it. Test: legs.cases.ts, in the occurrence test.
- ui/subjects: endedSaid in due-working.ts, used on the duty's page, its list and the proceeding's rows. Tests in subjects.test.ts.
- edge/words: two new keys (screen.subject.source-ended, -latest); screen.published.fell-due now reads "Due" (used by ui/published and ui/case imported-reasons).
- ui/home: comment only.
- Checked: pnpm check of the four packages, 202 tasks, 0 failed; package-keys and biome clean. Run before the merge of origin/main.
- Raised: nymfre95t (flaw, on slice/case-facts CitedOccurrence)
