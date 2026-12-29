# `slice/publication`: the blind verification

22 December 2026, on `1788bff`. Paths are under `packages/slice/publication/`. The package's own tests were not run. "Probed" means a case of my own run in workerd through `test/workers/support.ts`; the rest was found by reading.

## Defects

**V1. An order over a document leaves its words readable in a docket entry that quotes them.** `src/orders.ts:158-164`
- *Wrong:* the `material` case withholds fields of case documents by `field()` alone. It never looks for the same words in docket entries, as `fields()` does for a `field` part (lines 115-131).
- *Probed:* edition 2's `what_changed` has a sentence quoting the minutes, and a `new_edition` entry quotes it. After `seal` on the minutes, the sentence is withheld in the edition. `docketEntryAt` still gives the entry whole, and `readPublishedFile` serves its text. A `disclosure` entry whose text is the withheld passage also stays.
- *Breaks:* `t5w5rx` ("every other published edition that carries the same document or the same words, and in the docket"); contract, `OrderedPart` (withheld "wherever the published record has it").

**V2. Words withheld by an order over a document can be published again.** `src/orders.ts:158-162`, `src/judge.ts:161`
- *Wrong:* the same cause. No `words` row is kept for a `material` part, so `saidAgain` finds nothing.
- *Probed:* with the minutes sealed, `nextEdition().withheld` lists `contradictions[0].sides[0]` and `chain[0].legs[0].passages[0]`. The next edition, without the minutes, was cleared with that side's words as its title, and with the passage as `bar.reason`. A docket `disclosure` repeating a withheld sentence was cleared too.
- *Breaks:* contract, `NextEdition` ("whose words the new text must not say again") and `WordsUnderOrder`; `0dzqr5`.

**V3. A file is withheld from an edition that is neither stamped nor told of it.** `src/docket.ts:76-81`; `src/orders.ts:73, 74, 79, 152, 157, 161, 209` (`in: null`)
- *Wrong:* a file reached by its digest alone names no edition, so an edition that carries it gets no stamp, no `standing.withheld` and no `ordered` move, unless some field of it is reached too.
- *Probed, twice:* (a) an order over an `entry` whose captured copy is also a document of case B; (b) an order over `chain[0].legs[0].role` of case A, where case B has the same finding text. In both, B's file answers `file_withheld`, while B has no stamp and nothing withheld.
- *Breaks:* `t5w5rx` ("each edition reached ... is stamped with the order, and says which order it was"); contract, `appendDocketEntry` ("every other, of whatever case, that it withholds something from").

**V4. Drawing a case's id writes a row in the published scope.** `src/publish.ts:77-86`
- *Wrong:* `drawCaseId` allocates inside a commit of the published store, which records the commit.
- *Probed:* two draws, with nothing published, add two rows to `store__published__commits` (position, package, instant). `src/kernel.ts` itself says that the record of each commit is published. So the scope tells how many cases were prepared, and when.
- *Breaks:* contract, `drawCaseId` ("Nothing is written in the published scope"); `jc4gqp` ("Nothing private is ever stored in it"); the reason of `dcw5xt`. The fix may need something of `kernel/store`.

**V5. An entry through a very large edition number throws instead of being refused.** `src/judge.ts:184-185, 242-243`
- *Wrong:* `editionsConcerned` builds a list as long as `through`, and `Math.max(...concerned)` spreads it, before either is compared with the newest edition. The form allows any safe whole number.
- *Probed:* `through: 200000` gives `RangeError: Maximum call stack size exceeded`; `5e9` and `1e15` give `RangeError: Invalid array length`.
- *Breaks:* contract, `clearEntry` and `EditionUnknown`; `19f91f` (a refusal is a code, never an exception).

**V6. A link is left out with nothing said.** `src/reads.ts:76-101`
- *Wrong:* where an order withholds the naming in the *other* edition, `publishedEdition` drops the link from the edition asked for. That edition has no stamp and no withholding. The port's report names this as decision 5, since `PublishedLink` has no form for it.
- *Evidence:* the code, and the package's own case at `test/workers/orders.cases.ts:612`, which asserts only that the link is gone.
- *Breaks:* contract, header ("withholds what a court order withholds, and says so") and `Withholding` ("always said, where the thing would have stood"). It needs a contract change.

## Gaps

**V7. A question already linked as the parent can be linked as a sibling too.** `src/publish.ts:312-320, 342`
- *Probed:* `linkPublished` of one question as `parent`, then as `sibling`, accepts both. The code refuses this where the signed text names the parent, but not where a link does. `test/workers/reads.cases.ts:382-383` asserts it as right.
- *Breaks:* contract, `LinkAs` (the parent, "or another made with it"); `7xjzw9`.

**V8. The manifest lists a member's key that nothing checked.** `src/contents.ts:63-72`, `src/verify.ts:84-155`
- *Wrong:* `keysOf` takes the key out of an account's signature and never verifies that signature. A malformed one is dropped silently, and one that does not verify is still listed for good. The port's report asks this as a question.
- *Breaks:* `fp4kz9` with `wft8ra`; `jc4gqp` (each stored only by an act "it verifies again itself"). It needs a contract change.

**V9. An order over a whole edition leaves its words in the next edition.** `src/orders.ts:142-144`
- *Wrong:* a later edition already published goes on showing the withheld edition's title, claims, roles and strengths in `previous`. The code follows `OrderedPart` ("stays there"), but `t5w5rx` says "in every other published edition that carries ... the same words". The report's questions cover publishing again and docket entries, not this.
- *Breaks:* `t5w5rx` against the contract. To be settled as a question, not by the fixer.

**V10. No kept test writes an archive of more than one part.** `test/workers/case-files.cases.ts:268-323`
- *Wrong:* the only case with several parts judges the manifest and never runs the consumer. Going from part to part (`src/case-files.ts:198-207`), resuming in a later part, and `CaseArchives.parts` in order are unproved. The port's report says that it was checked by hand once.
- *Breaks:* `m6fqwb`; `gjgwft`; contract, `CaseArchives`.

**V11. The cases on orders miss V1 to V3.** `test/workers/orders.cases.ts:268-333`
- *Wrong:* the case on a document has no docket entry that quotes it and tries no words again. No case has a file shared with an edition that no field reaches.
- *Breaks:* `gjgwft`; contract, `OrderedPart` and `appendDocketEntry`.

**V12. A case of many files may be impossible to publish.** `src/carry.ts:109-126`
- *Wrong:* `readyEdition` asks the store once for each file in one call, with no way to take it up again, while up to 20,000 files are allowed. A Worker request may make only so many calls. The port's report names the limit. Not probed: the local runtime does not enforce it.
- *Breaks:* `m6fqwb` and the contract's `CASE_PART_BYTES` ("no case is refused for its size").

## Standards

**V13. A comment line is left unwrapped.** `src/contents.ts:245`
- *Wrong:* one line of `saidOfMaterial`'s doc comment runs past 150 characters where the rest wraps at 120. Biome does not reflow comments. A nit.
- *Breaks:* `vg78jc`, in spirit.

## Looked for and not found

- A member's handle in a row; an edition changed after its commit; state kept between requests; an unawaited promise; a clock or randomness not passed in.
- A half commit: every write of an act is inside one `transact`, and a refusal or an exception undoes it.
- A case id that carries a count. V4 is a count beside the ids, not in them.
- Old ids, `TODO`s, old comments or SQL outside the store's handle.
- A refusal code of the contract that no test names.
