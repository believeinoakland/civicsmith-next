# br-6b2, part A (the form): account
Built from docs/engineering/slices/contracts/case-held-answers.md, section 14, 3 and 5.
- `OpenedThinking.why` may be `{ leftOut: "says_of_a_rule" }`; fixed word `label.thinking_why_left_out`; the signed page and the complete edition say it (`src/content.ts`), the published page by `codeWord("case-document", "says_of_a_rule")`. The format stays version 1, which is still open; what could be read before reads as before.
- `words_accuse`: the text of a `concluded` entry isn't judged where a `question` entry of the document has the very words. A reason or a claim that accuses is still refused by its place.
- `againstOfficeStated` gives what was not followed alone. `compared_with`, its two words and `against.compared_with` stay in the types for unit 10a; nothing makes one now.
- The specification: rows `thinking` and `words_accuse`.
- Citations in the two packages take the entries' present titles (c4nwjv, 7tkt9r, e2accy, jkdhqp): comments alone.

Corrected in the paper, in place:
- `text` becomes the question's words only where the claim itself accuses; the paper's sentence could be read as dropping a harmless claim because the reason beside it accused.
- Part A also needs `src/hour.ts` and `src/checks.ts` of slice/case-judging (they read `why` as words), and the specification's row of `words_accuse`.

Run: the suites of slice/case-document, slice/case-judging, ui/published, edge/words, tool/case-checker passed (exit 0). After them only citation comments changed in the first two; typechecked and biome run again, the suites not. During that call the kernel killed some process for lack of memory; it isn't known whose. `tsc -b` over all 45 packages that name either package: no error. `canon package-keys --check --since origin/main` holds; no stale citation in the two packages. origin/main wasn't merged in (part E, with the pull request).
