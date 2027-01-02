flb2-q2, all five parts built. Branch claude/sm-b4-q2 pushed at 0915254ba, claude/sm-b3-k in it at b8b6a2671. `pnpm check` of the five packages and packages/edge/words is green, and every dependent type-checks. No pull request was opened.
**Two things stand in the way of landing; both are outside what I was allowed to change:**
1. claude/sm-b4-heads isn't on main. Three lines of substrate/analysis src/workbooks.ts are therefore not made. Until they are, a workbook whose file gave way as it was read is hidden at once but never emptied. Once heads is on main: merge main in, run `after-heads.py` in packages/substrate/analysis, then its resting and workbooks cases.
2. substrate/standards test/workers/incorporate.cases.ts compares the whole answer of `binds` twice and will fail in `ci`, since the answer has `removed: []` now. The mend is `standards-test.patch` (two lines, not applied, not run). It was found by search, since dependents' tests weren't run: `ci` may find others that compare a whole answer.
Before app/plane registers `registerSentLetters`, slice/determinations must act (below); until then no letter can give way, so nothing shows.

## Done
- Parts 1 to 4: all five state `files: true`. What was read in a letter's old file, or of a deleted document, is hidden from the commit on (one `stands` in each src/state.ts), then removed and told in the feeds.
- Part 5: the shared note, by `removedNotes` alone, in a src/removed.ts of each package but money-sums (src/citations.ts). The full list with `about` is at the end of design.md.
  - norm-binding: on the answers of `binds`, `bindsAt`, `bindsWithout` (party); on the norm's adoptions and impositions (other).
  - money-sums: on a parameter, and on the amount check measured by it (other).
  - obligations: on a duty that stays, for its places and clause, why it was proposed, and its occurrences (other); on the lists of obligor, obligee and enforcer (party). Marks are kept in `takeVersions` and `takeWords`.
  - datasets: on a table's standing (other; party where money's slot is given it); and `tablesRemoved`, a small read of the letter (other).
  - analysis: on the line of `staleSince` for a calculation that went (other).
- Each package's one walk of the states asserts the notes, before removal and after. No new test was added.
- The page: docs/engineering/slices/port/owed/flb2-q2.md. Each CLAUDE.md says where what went is told.

## Contract changes and their users
- norm-binding: new `BindingRead`, answered by the three `binds` (`Binding` itself is unchanged, since slice/determinations makes some); `WhomItBinds` has `adoptionsRemoved` and `impositionsRemoved`. Users: slice/determinations, slice/case-checks, substrate/standards, substrate/law, ui/subjects.
- money-sums: `CheckParameter.removed`, `AmountCheck.shareRemoved`. User: ui/subjects.
- obligations: `Obligation.passagesRemoved`, `proposedBy.whyRemoved`, `obligorBinding` as `BindingRead`; `obligationsOf` and `Occurrences` have `removed`. Users: ui/subjects, slice/question-reading, slice/case-checks.
- datasets: `Table.standingRemoved`; new op `tablesRemoved`. Users: ui/subjects, ui/find, and ui/document to come.
- analysis: `Staled.removed`. Users: slice/reevaluation, slice/question-reading, slice/case-checks. The contract is 99,009 bytes, 991 free; by the earlier count about 1,060 free with heads.
- Comments alone, from parts 1 to 4: named on the page.
- "Must act", the one that matters: slice/determinations compares one call's whole answer with the whole sight's (`readsAsItIs`) and keeps the answer in a pin. With `removed` in it, somebody not told of a confidence would be told that something is withheld.
- Contracts of flb2-p1 (`clauseAt` with `removed`): a duty adopted from a clause stays and says so already, by the document kept behind it.

## Notices
`nyvvgkc2t` met for these five, closed with the other units'. `nwktzst3k` met by main. Left by the task: `nq7gh8sab` (heads), `n3c29sf2w` (datasets), `nedtcxjvg`.

## Not run here, by the contract only
What rests on flb2-q1 (a duty or a calculation by a money fact of the old file alone; `standingRemoved` in money's `AdoptedBinding`, a field that q1's branch adds and this one gives already), and on norms and time (an in-force answer or an event read in the old file). The note for a clause, an event's change and a frozen table of uses that lost another document has no case of its own.

## Technical decisions, each with its tradeoff
- `binds` tells as on a party, since it is asked of a body; the norm's lists tell whoever sees the letter. Tradeoff: who couldn't see a confidence reads the answer without a word, and reads on the norm that something went.
- A later adoption or imposition of the same norm for the same body ends that note; a benchmark doesn't. Tradeoff: it ends though the later fact says something else.
- A list of duties says that one went whatever modality is asked, and never of one withdrawn. Tradeoff: a list of powers may say so of a duty. `powersOf`, `arisingIn` and `transitionsOf` say nothing: one place for one list.
- A recorded change or a duty is told of only to who sees all else it took. Tradeoff: where one of those is gone too, nobody is told.
- datasets and analysis tell nothing to a caller that any word of the letter is kept from. Tradeoff: the assistant may not learn that a table went.
- analysis: a target's reading holds no note, since it is stored alike for all. Tradeoff: who makes such a calculation after the letter gave way learns of it on the norm alone. **For the coordinator:** Arch's ASK 2 says every package that takes such an answer gets the note; q-design section 2 names only `staleSince` for analysis, and I followed that. A live field on `Calculation` would take about 250 bytes, and there is room.
- datasets: a frozen table of uses whose event or power went is told of by time or obligations; a draw or a set says nothing, being absent.
- Parts 1 to 4 (emptied duties, a table shared with the copy, a calculation gone for good, a matter that names the letter alone): on the page under "Decided".

## Questions for Bob: none.
