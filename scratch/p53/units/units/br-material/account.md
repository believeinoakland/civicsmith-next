# br-material
Cherry-picked from br-people-2b: fdfddce7d (`person_facts`, `beside`), its `calculations` made `cites` with one finding at least. Taken in: origin/claude/br-public at 9841e7cec, and main with 1253 by it.
- case-drafts: the part and the reason. case-document: `personFacts?`, `NamedPerson.beside?`, both left out where nothing is said. case-judging: `person_fact_unsaid` (record), `reference_unlisted` wider. case-check-forms: want `person_facts_said`, notice `person_facts`. case-checks: src/person-facts.ts, `itsWords` in persons.ts, `acknowledgeForCase` takes `personFacts`. review-copies: `contactsOutside`, the one holder of "an office's or not", also used for the case. Checker's specification, words, ui/case (case-person-facts.ts), ui/published.
- found/jurisdictions: only the cited title; `personHeading` is used now.
- slice/case-facts not touched.
Notices: those of case-preparation and case-evidence are met by reading, no code there: case-preparation goes by case-checks' judging; case-evidence gives documents, which are the record's.
A test of Y's failed on its own code and is mended here: case-checks judging.cases "what can't be stated, asked or read" waited for a look at a public document, which needs none.
Run by `pnpm once`, passed: case-judging checks, case-checks beneath and judging, case-drafts writing, ui/case case. After the last run only comments were added.
