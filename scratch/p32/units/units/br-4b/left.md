# br-4b: left
WAITS: 1028 (br-1a), br-1b (its two lists), br-4a, and found/rule-questions of br-3b (`sumsIn`, taken here as it stood at bb31501cf). Read blind by Port #27's worker on 27 December; what that found is at the end. No pull request opened; body.md is ready.

1. **Red until br-1b mends its two lists** to br-1a's last round: `readList` refuses both, so the tests of case-judging and case-checker that use the shipped list fail. `lists.patch` here mends both (yearly, samples, three samples reworded, one phrase in `undoneBy`, digests). With it applied on today's head, both suites passed (edge/words and case-facts passed just before the last merge of br-1a); it was then taken back out, since those files are br-1b's. Its choice `yearly: false` is mine: br-1b decides. No code changes here when it lands; if a list's terms or phrases change, the two `test/rules-support.ts` follow.
2. **`wholeSentences`**: `stateRule` has no document text, so slice/case-facts can't widen a passage. Whoever lays it does (3b); the checker refuses one cut out of its sentence (`answer_words_differ`). `other_body` and `other_citation` are in the form (claude/br-4, the blind reader's wording kept).
3. **`stillPartOf` (slice/norm-answers)**: the published form should carry it, since the outcome rests on it and it is the team's word. Not built. Exact text:
   - `slice/case-facts`, `OutcomeTold`: `readonly stillPartOf: readonly { readonly office: string; readonly body: string; readonly since: Day }[];`, comment: "each line by which the office was found to be part of the body whose list this is, though no end of it is recorded: both by name, and the day it began. Never the line's id." `RuleGiven` the same; `stateRule` puts it in canonical order. A name that can't be published: `not_stated`.
   - `slice/case-document`: shape; fixed word `rule.still_part_of`: "The team's record has {office} as part of {body} since {since}, and no end of that recorded."; `caseEvidence` holds the names; `WHOSE` in case-judging `src/accusing.ts`: both "other".
   - `rule.teams_word`, `RuleLimits` `rule_stood` and the specification: "that the office was still part of the body whose list this is".
   - 3b gives names and the first day beside `LineId`, or 6b looks them up.
4. Read by nobody but its writer: on claude/br-4, 5a20cabf7 (read by br-4's blind reader since) and the year / unread-words commit with 0b2901d29; merged in: main, br-1a at a8c51cbc7, br-1b at 658c3b898, br-4 at 0b2901d29; on claude/br-4b, everything of case-judging and case-checker.
5. Notices of the two packages: taken here, to close with the pull request: x4f8n3 (n76eazfbm, once ndfpsq7d8), c4nwjv (n6yqjdpfz), yh2xs7 (nh9d3t5vc), fn3v54 (ns6ab16fh), nh6ewp (n8razm03h), jkdhqp (nfae49ape), c4q48b (nf2fqb2tv). Nothing turns on it here: e2accy (n8trf9kr6). razm7v (nkzgb3xjb, n82z7qm9t): built by 1001. NOT built, item 984, unit 6 of like-cases: k8jkfx (nb1qk9b4x, najfjrp1d), vdyj3p (nkr2r57py, nmgz8ynf8), rjqgja (nwhpz4ee8, not looked into further).
6. `words_accuse` runs in the checker for every case, one without rules too. A member meets it as a refusal once 6a calls it. It judges the timeline and the member's old form against an office as well, which the contract's list didn't name.
7. The commit "wip" (03264f46c) reached origin by itself before I had reworded it; it is merged in with nothing of it lost.
8. slice/case-checks: nothing changed.

## 27 December, the blind reading (worker of Port #27)
**Merged in:** claude/br-4 with my mend there, claude/br-1a at 1b63fc4fd, found/rule-questions of claude/br-3b at bb31501cf by a copy of its files (so git sees no merge: when 3b and this meet, the same lines are on both sides), origin/main.
**Mended, each with a test** (packages/slice/case-judging/test/rules.test.ts, packages/tool/case-checker/test/rules.test.ts):
1. Words laid as the contract's could be another document's: nobody looked. Now `determination_overstated`.
2. A list of a record's days could begin and reach anywhere (`begins`, `reaches`), and could leave a sitting out that its own text names: both made a silence, and so a "not followed". Held to `days`, to the day it was made or its copy taken, and to the text. A calendar with a day that can't be told is no whole one.
3. Minutes with any day that can't be told passed as minutes of every day.
4. A paper left out as "says nothing" was never opened. Now it is searched, but for a question that a record can answer (there it may be a paper of the record).
5. The act's day could come from a member's own account or a copy without a letter; a document's own day from words that give several.
6. A profile changed so that a text reads otherwise (month first) hid a sitting, and nothing was said, since the outcome was the same by both. The checker searches by its own as well.
7. The program printed a sentence as Civicsmith's though the words it rests on weren't in the document.
8. A term over three units; a passage cut out of a sentence that runs over two.
9. A rule with `before` was always false, once br-4 was in.
10. A document too long to be searched lowered nothing (`too_long` now does: the document is not checked here).
11. Time: 250 KB of contract took 13 s and grew by the square; now 1.3 s. The cause was in found/rule-questions (`fold`, `readerOf`, `outsideQuotes`): mended here, in phrases.ts, reader.ts and accuse.ts. Its other users gain too.
12. A question accuses nobody (`thinking[].text` but of what was concluded, `norms[].questions[]`, `calculations[].question`), as br-7 asked. A false fault: a calendar read by a machine was called false, where it only counts for nothing.
**Decision 8 (sums of money)** built: `sums` in the form (stateRule, the shape, the page by `rule.laid_sums` and `rule.sum_said`, `caseEvidence`, whose words `said` are, the hour), and in the checks (`answer_words_differ`). case-form-answers.md section 1, 18 to 21, has it with its costs.
**For br-3b (slice/norm-answers):**
- A sum that stands only where units are joined ("£" in one cell, "90,000" in the next) must make `sums.through` "part"; the checker refuses such a document said to be read whole.
- `lookLaid`: a term that runs over two units makes the document read in part even where it also stands whole in another unit; `isOver` today asks only whether it stands in no unit. The checker refuses it.
- A document's own day read by a machine must give `dated: null`, and so must an ungraded one: the checker lets no such words bear out a day. The act's days: `ActHeld` must give none from a copy without a letter.
- An act dated only "February 2026" has days that `daysIn` doesn't find in the words: the case is refused. It should be not_stated, or the words' own reading be given.
- The year of a calendar is to be the whole unit that names it, as `yearRead` gives it.
**Not mended, the team's word, and told each time:** that minutes naming two days are of the one they are held for; that a document left out is about another act.
**Read only by me:** on claude/br-4 e6f6625dc; on claude/br-4b my commit "The checks of a rule read blind", with three files of found/rule-questions.

## The landing (Port #27's worker, 27 December; governs over all above)
- origin/main (1046) and claude/br-4 are in; lists.patch is no longer needed, both rules-support.ts are right as they stand, both turbo.json name the shipped lists. The rule tests are green by themselves.
- found/rule-questions: no further change to accuse.ts, phrases.ts, reader.ts; claude/br-3b (local, 5f2d05592) has the package as it is here.
- **For br-3b's filler (slice/norm-answers), what the checker now asks of a list of days:** a day that runs over two units ("FEBRUARY" in one, "24, 2026" in the next) is to be told in `days` where the list is said to be read whole, else `through` is "part". A number in a row before a whole day ("2", "March 10, 2026") makes none.
- Notices: n8razm03h waits for unit 10 of held-to.md, nf2fqb2tv for 6c; the rest of point 5 hold.

## The third reading (27 December, governs over all above)
- `daysIn` gives a day that can't be told for a date that takes its month from the next ("10 and 24 February 2026"). For br-3b: take found/rule-questions `src/known.ts` in by a merge of main.
- For br-3b's `lookLaid`: a day that can't be told where two units meet ("FEBRUARY", "24") makes the list read in "part", and `namesDay` is to read a day that lacks its year or date with that of the day held (`mayBe` of case-judging `src/answer-words.ts`): "10 March" is no minutes of 10 February. Till then the checker refuses such a look.
- Left as the team's word (`days_as_read`): sittings told by a rule ("every second Tuesday").
