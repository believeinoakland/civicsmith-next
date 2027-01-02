# Left
- Unit 4 draws what `Arising` now answers (paper-read.md, "What unit 4 draws"), with its made-up answers in ui/subjects test/subjects.test.ts. nzdvr4ere in ids.txt, and the notice made of notice-in-force.md, are true only once that has landed with this.
- ui/subjects doesn't compile on claude/br-undo itself, apart from this unit: src/timeline-forms.ts:122 lacks `filed`, a kind that 5c307a0f65 added to substrate/time. Not touched here; unit 4 owns "filed".

## To run
- substrate/calendar, substrate/money, substrate/obligations, edge/words (whole suites, once, by the reader)
- Ran here, once each, passed: substrate/calendar test/day-unfound.test.ts; substrate/obligations test/arising-doubt.test.ts.
- Types pass: substrate/calendar, substrate/money, substrate/obligations, slice/plans. ui/subjects: the one error above, none by this unit.
