# br-6b2, part B2: left, for B3, C3 and D (29 December 2026, Port #30)
**Branch:** claude/br-6b2, worktree /home/user/br-6b2, pushed. HEAD at the end of this file.
**Now not compiling, as known:** slice/success-records (D), slice/case-checks (C3), and, which the paper doesn't say, slice/case-drafts, slice/case-evidence, slice/review-copies (B3). `tsc -b` goes on past them, so each writer sees the errors of their own files; suites of what stands above don't run through `pnpm check` until B3 is in. ui/published and edge/words pass when run by themselves (`node --test test/*.test.ts` in the package).
Nobody edits another's files: B3 has slice/case-drafts, slice/case-evidence, slice/review-copies, ui/case; C3 has slice/case-checks, slice/case-preparation, slice/case-signing (their tests' worlds); D has slice/success-records, slice/norm-answers, slice/determinations and what it already changed beneath. Contracts of the first two rows are written: change one only for a fault, and say so to the others.

## For all three: where the code differs from §15's text (the paper itself isn't changed; its writer may take these in)
1. `RulesLeftOut` is a type of its own in slice/case-document (`CaseDocument.rulesLeftOut?: RulesLeftOut`), `{named: {at, norm, title, citedAs, portion}[], others}`, without `part`, which E adds. The field is left out, never `null` or empty, where there is neither.
2. `of` of `couldBring`, `settles`, `read`, `offices`, `movedAfter` is the type `RulesAsked` of slice/case-checks (`case`, `findings`, `rules: RuleOf[]`; `movedAfter` with `words` beside). `RuleChosen` of slice/case-drafts has the same shape.
3. **No rows where the rule's words are `null`, whatever the code** (`case_malformed` at `rows[0]`), since a row quotes the rule. §15, 3 says it of a rule without a list alone. Rows are still wanted (`determination_unsupported`) of `no_list`, `other_wording`, `other_body`, `other_citation` and `overridden` whose words are given.
4. `words_unread` with words is `case_malformed` at `words`. The other three may have `words: null`.
5. `determination_unsupported` for `rulesLeftOut`, told at the determination `at`: it states no rule as followed or not followed (the paper: "no outcome"; nothing can point the other way than "undetermined"), it states that very norm and portion with or without an outcome, one rule named twice for one `at`, or a blank title, citation or portion. An `at` past the end is that fault too, so whoever takes a fault's `determination` as an index must bear `undefined`.
6. `rule_not_stated` has `none` and no `why`; `rule_held_by` has `why`. `words_not_given` of `RuleUnstated` now says only that they may not be published.
7. `determination_misstated` no longer says that a determination left out is a fault (slice/case-judging's comment).

## B3
- slice/case-drafts: `DraftWords.rules`, `DraftWordsAsked.rules`, `RuleChosen`, `DraftRule`; the code: src/judge.ts 445, src/shapes.ts 67, what is kept, held, stamped, exported, expunged and answered as unseen as `findings` is; the sight of a determination is asked as that of a `determination` cite (the one slot, `CopyKeeper`); the same rule twice, or over `DRAFT_LIMITS.entries`, is `too_many`; no machine's draft (`DraftableByMachine` is unchanged, so `never_drafted` comes by itself); `startDraft` begins with none. `draftsResting` is asked of documents alone, so a chosen determination is nothing to it: §15, 1's sentence on it has nothing to build.
- slice/case-evidence: `ReachAsked.chosen` (src/door.ts 40, from the draft's part as it is held, whoever asks, as `findings` is: two owners must reach the same case) and `rules` to the reader (src/reach.ts 180, 181).
- slice/review-copies: src/parts.ts 5; and `CopyEvidence.facts` needs `rulesLeftOut`: an optional key beside the parts, `AsData<RulesLeftOut> | null`, which ui/published already reads (`Stated.facts`, `rulesLeftOutOf`). It is no `EvidencePart`: while `determinations` is undrawn it isn't there. C3 fills it.
- edge/words has the part's word (`case-drafts` `rules`, "Rules set beside an act").
- A chosen rule says which determination and norm the owners put in: in a review copy for a reader outside it is no part of the words shown.

## C3
- Compile errors to clear: src/chain.ts 195, compose.ts 185, feeds.ts 168, moved.ts 415, notices.ts 156 and 303, slots.ts 50; test/workers/world.ts 214 and settled.cases.ts 99; the worlds of slice/case-preparation (170) and slice/case-signing (191): `notGiven`, `leftOut`, `against`, and `none` in `unstated`.
- `OfRules` of src/slots.ts takes `notGiven`, `leftOut`, `against`; `NOTICE_OF` has the four new notices as `determinations`.
- `rulesLeftOut` goes into the document beside `determinations` (src/compose.ts, `Facts` has no such part), into the evidence of a copy, and out of both where `determinations` is unread or `withoutMaterial` runs, which since 52439a62d also empties `searched`, `actions` and `risk`. `determination_misstated` compares it too: `differs` of src/checks.ts takes any field of the document, but asks `undrawn` by the field's own name, so guard it by `determinations`, and mind that it may be absent on either side. cut-rules.ts: nothing to cut in it, nor in the four reasons.
- **A paper of a rule left out must be judged as one that a chosen rule could bring** as to texts that are sold: `Judgement.judges` asks `heldTo` only of what `couldBring` named, so a sold text would hold back a chosen rule (`not_included`) and not the same rule left out, which would then be named though its outcome couldn't be stated. `mayGo(document, of)` gives the rule, by which such a paper is known. The same of `asCarried` of one nobody looked through: `null` where it has the form of an address, which is right for `others`.
- Those papers are in `judgedAlone` by themselves (they were asked about and went); one that didn't go is in `heldBack`, and by both the held case is watched.
- `standsStill`, `restsMade`: `lookedIn` now also has the documents that the case doesn't state whose words a rule gives though they were free (filled in src/slots.ts). `restsMade` passes over no text where `textsMark` moved since the case was composed.
- src/texts.ts, src/persons.ts and whatever walks a determination's titles: the titles of `rulesLeftOut` are a law's own.
- CLAUDE.md of the package still names none of settling, bound, once, stated, cut-rules.

## D
- `stateRule` answers an outcome or `null`. The reason is src/unstated.ts's: one of `WhyUntold`; a rule whose list isn't found keeps its code, with `words: null` and no rows where the words may not be published or are too long.
- What `read` answers beyond the paper's list: nothing. `leftOut` is `null` for neither, never `{named: [], others: false}`.
- `named` once for an act: by `at`, the first determination of the same act that states the opposite. A rule that is chosen of the act already, with or without an outcome, by any determination, isn't left out. The order is by `at`, then citation; nothing checks that.
- `settles` may name nothing that `couldBring` didn't (the rounds begin anew). The papers of a rule left out are only asked about (`mayGo`, `asCarried`), never brought and never in `holdBack`.
- slice/success-records' tests: given.ts 24, 35, 38, 50, moved.cases.ts 50, 96 take `rules`.

## E
`part` in `RulesLeftOut.named` (shape, page, ui/published, the checker's page), `rule_reads_otherwise`, `left_out_against`; what C2's left.md has.

## Seen, not B2's
- `v9cwcd` ("A calculation that differs or is tied to no source isn't published, disclosed or not", item 1086) isn't what the code does: it lets a disclosed one through. The four cites in these packages keep the old title, so that `canon stale` goes on telling it.
- 1125: no comment or check here says that Civicsmith's statement is the only way a case tells of a broken rule.
- `canon package-keys --check` names packages/slice/norm-answers alone: D runs `package-keys` on it with its own changes there.

**HEAD:** claude/br-6b2 at 53a2a0332, pushed, tree clean; claude/br-6b2-d at 314fcba86 merges with it without a conflict, and nothing D changed in §15 or §14 since touches B2.
