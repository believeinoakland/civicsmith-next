# Reading 1 of unit 6c (4a5f5ad9cc to 8b42d52fe2), 31 December 2026. No test was run.
Mends: 300f5d8401, pushed. Type check of slice/case-words, case-document, success-records, case-checks, edge/words, ui/published, ui/case, ui/matter and tool/case-checker passes; biome and `canon package-keys --check` pass.

## What weighed
1. **An undoing left out unsaid.** states.md says that a case waits (`in_your_sight`) where its preparer may not see the letter. The code didn't: `Judgement` holds such a letter back (`not_told`), so `standsIn` answered "not" before `#isKept` was asked. That owner's case stated the breach, said nothing of the undoing, and nobody was told, since `isSeen` is false for them. Mended in success-records for-cases.ts `#isUndoingKept`: it waits, as for a harm. A letter limited to other projects does so too for whoever may not see it; who sees it goes on and is told `breach_not_stated`.
2. **The document's day told as the day of the undoing.** The page began "2026-08-04. The office undid the act". The document bears only its own date; the act may have been undone on another. Now: "The office undid the act: …", "The office's own document of 2026-08-04, by the team's word, says: …". The same in ui/published and in the checker's sentence. The form (`on`) and every check are unchanged.

## Read, and nothing found
- Breach unread, not chosen, or reading otherwise; act's day unknown, or a span (`by.act.last`); letter's day unknown, by month, before or on the act's; two days in the words: silent of the undoing in the draft, `outcome_unsupported` or `determination_overstated` by anybody.
- Letter gone, link ended, office or order untold; machine's reading; covered day; no capture letter; an unnamed source not shown genuine (`source_unconfirmed`, so it never makes the case unsignable by `anonymous_uncorroborated`); a paid text; a limited letter: the breach stands all the same where a finding of the case bears it.
- A breach that no finding of the case bears and only the cure names goes out of the case with the undoing (as for a later act): nothing is accused.
- `nypft64td`: the loop of `settles` only shrinks, so it ends.
- Copies for review: an unlooked letter's words are left out, its day stays. Persons, marking, accusing words, the hour, evidence_unreached, unlisted material: each takes the letter.
- Checker, `checkStated`, `checkAnswerWords` and slice/case-checks use one code; the two pages differ in nothing but form.
- 4a5f5ad9cc: right.
- The writer's cases, line by line: ids, days (an ISO day is read by `found/recognisers`), words and codes agree with the code. Limiting a letter after its link is allowed (breach-effects cures.cases.ts does it).

## New cases
- slice/success-records test/undone-unseen.test.ts: point 1.
- slice/case-checks test/undone.test.ts: a whole case with the letter brought for the undoing alone, and words that it doesn't hold found.
- ui/case test/undone.test.ts: the line beside the document. ui/matter test/matter.test.ts: the form's sentence for each kind.

## Doubtful
- The whole case of slice/case-checks: whether something else is wanted of a letter brought so was read from the like cases, not run; it fails with the wants named.
- A case that nobody carries the undoing to says nothing of it, and its owner isn't told; so it is for a later act too. Not this unit's.
