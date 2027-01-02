# Account of br-save-once (nm2620ms1)
Branch claude/br-save-once on claude/br-doubt e5c6eea1f8; origin/main had nothing newer. Design: design.md.

**An avoidable run, first:** ui/case test/check-too.test.ts ran twice by `once`. The first run failed on a made-up value of mine: a framing "chronological" that there isn't (they are in_time, by_question, by_rule). Reading the type would have shown it. And I ran the second before biome had its say: that then broke one line of the file, so the pass is of the text before that, and the gate will run this file (1 second) once more.

**Built.**
- slice/case-drafts: `DraftWritten.checked?`; `evidenceWritten` for `writeDraft` and `takeUpDrafting`. `startDraft`, `setDraftCase`, `drawCopy` ask for none.
- slice/review-copies: hands on who is to be told, and tells nothing once another act took the evidence away.
- slice/case-checks: the slot `DraftCheck`, asked right after the composer judged.
- slice/case-preparation: `draftCheck`: the same door, `seen`, `replaces` and `over` as `checkCase`.
- app/plane: fills the slot.
- ui/shell: `answers` of `act`; ui/case: `checkToo`, `checkAsked`.

**Chosen on the way.** The slot is filled by the composition root and not in `startCasePreparation`, since seven packages' test worlds start that one over an empty `checking` and would throw. Two optional parameters and an optional field, so no older keeper, composer or whole-answer case changes.

**Older cases searched:** whole answers of the save stand in slice/case-drafts proposals.cases.ts:141 alone (and its moving.cases.ts:53, slice/review-copies moving.cases.ts:46 of `setDraftCase`, which is as it was). Its keeper tells nobody, so it holds. No world but the new one fills the slot. None had to be changed.

**Not known:** how much time it saves. Nothing was measured.

**Runs, by `once`, own files alone:** ui/case check-too (failed, then passed), ui/shell answered (4 passed, no browser), slice/case-preparation checked-too (5 passed: as the check alone, no owner, overtaken, id drawn, later edition, a check that breaks).
