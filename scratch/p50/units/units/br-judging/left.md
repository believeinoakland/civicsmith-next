# br-judging: for whoever lands it
Branch claude/br-judging. **The base for the next landing, br-signed and br-case-links joined: 13156572a3.** Head fa23715f4c1ad5d76d39d47ae1325586d603c327. origin/main has nothing that the branch lacks. 5de4f26e26 was read by the first reader (read-1.md), who also read docket.ts in 13156572a3; 6918570349 was read by the second reader (read-2.md); nobody but that reader has read fa23715f4c1ad5d76d39d47ae1325586d603c327.

**Contracts changed:** found/recognisers, slice/case-judging (93,373 bytes), slice/case-check-forms (types alone), slice/review-copies, tool/case-checker. **Code alone:** found/jurisdictions, slice/case-signing, slice/case-checks (one comment), edge/words, ui/case. slice/case-facts wasn't touched. New dependencies: slice/case-judging on found/recognisers, ui/case on found/rule-questions; lockfile by hand, a frozen install passes.

**Who must act:** nobody has to.
- found/recognisers `DateMatched`: a month and its year with `date: null` after a thing's number. All who read it take `null` already (design.md, 1).
- slice/case-judging `CheckFault.said`, `StatedFault.words`: whoever shows a fault to somebody outside leaves `said` out (slice/review-copies does).
- slice/case-signing told `words` of any fault as words that accuse; it now does so for `words_accuse` alone.

**Ran:** found/recognisers numbered, slice/case-judging which-words, ui/case which-words, each once, passed the first time. Types of all changed packages, slice/case-preparation, slice/publication, ui/published and app/plane green; biome and parse.mjs clean. No needless run.
**Mended by reading, unrun:** slice/case-judging rules.test.ts (the fault of a piece has its words) and support.ts (`faultsOf` leaves `said` out).
**Suites due, lowest first:** found/jurisdictions, found/recognisers, slice/case-judging, slice/case-check-forms, slice/review-copies, slice/case-checks, slice/case-signing, tool/case-checker, edge/words, ui/case; what rests on the changed contracts, by the gate.

**Meeting other branches:** claude/br-cure-why changes slice/case-check-forms contract.ts and edge/words outcome-screens.ts too, in other places. Port B: in tool/case-checker specification.ts I added one paragraph, before "The last two checks of the first table"; codes/slice-case-judging.ts is untouched.

## Not done
- Part 4 is Port B's.
- Only the first such word of a text is told, as `SentenceFault` always did; the next shows once that is mended.
- "Page 14 December 2026" or "Order 14 December 2026", where somebody meant a date, now gives no day. That is undetermined and never wrong.
- A name that ends one line with a bare number, a month and a year beginning the next reads as a day: a heading over its date looks the same.
- `package-keys` says that packages/slice/filings isn't up to date; it stood so before.

## After the first reading (6918570349)
Changed beyond the writer's files: found/recognisers contract.ts (comment) and matchers.ts, numbered.ts; found/jurisdictions en-numbered.ts; slice/case-judging stated.ts; tool/case-checker specification.ts; ui/case case-needs.ts; edge/words one sentence.
**Ran by `once`, each file once, all green:** found/jurisdictions document-words; found/recognisers numbered-papers (new), numbered, matchers; slice/case-judging numbered-papers (new), which-words, sentences, hour; ui/case which-piece (new), which-words; slice/review-copies word-told (new). Suites due are those listed above.
Known and left: "Bus 3 May 2026", a name that no list has, still gives a day.

## After the second reading (fa23715f4c1ad5d76d39d47ae1325586d603c327)
Changed: found/jurisdictions en-numbered.ts; found/recognisers numbered.ts and contract.ts (comment); slice/case-judging sentences.ts and contract.ts (comment); tool/case-checker specification.ts (a paragraph after the one on dates); the owed page br-judging.md.
**Ran by `once`, green:** found/recognisers numbered-papers, numbered; slice/case-judging entered (new), sentences. A first start ran no test: the record of passes wasn't reached. slice/case-judging numbered-papers was not run on the changed words beneath it; its package's check does that. Types, biome, parse.mjs clean. Suites due: as listed above.
**`canon merged --dry-run` still names** kernel/record-declared (ParticipantCorrected) and slice/project-stances (FlagEventSeen). Neither is this unit's. Port B's fd983eb4ac and 87178c67fc mend the page b25-withdraw.md for them and are in claude/sm-b27-typed-told; if this branch lands without that, take the two lines over.
n581eq6qf is mended here: close it at the merge.
