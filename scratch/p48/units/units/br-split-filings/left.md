# Left
**slice/filings test/owners-told.test.ts has run on no machine.** The gate stopped it before anything ran: main has changed what it rests on and wants to be taken in first. No main is taken in here and a refusal isn't got round, so neither `git merge` nor `--behind-main` was used. It runs first, once main is in. Two cases, read against the code line by line.
**ci's `canon package-keys --check` can't pass** until Arch has folded the entry (entry.md); then run `canon package-keys packages/slice/filing-facts packages/slice/filings` and commit.

## Runs made
1. office-numbered.test.ts, twice. The first failed as it was bundled: the new package's manifest lacked what the tests' starters import. **That run needn't have been**: tools/template/README.md says it, and the same five were missing in slice/filings' manifest, mended unrun. The second passed (2 of 2).
2. owners-told.test.ts: stopped by the gate, nothing ran.

## Suites due, by the one list
slice/filing-facts (figure-unfound, event-withdrawn and duty-told are moved cases in a new world, run by nobody), slice/filings (cure-beside and owners-told first), slice/counsel-packets, slice/plans, slice/plan-replies, app/plane, edge/words, ui/action, ui/home.

## Older cases changed without a run
filings: given, stating, imported, told-otherwise, cure-beside (handle `factsOf`), sentences and day-unfound (a case each moved to facts' duty-told), contract-types (three lines to facts). The worlds of counsel-packets, plans and plan-replies start facts.

## Elsewhere, small
edge/words: the types of facts under `Facts.`, two rows of test/read.ts, three types in test/unmet-types.ts, the new item's words. ui/home home-areas.ts, acts.ts; ui/action actions-needs.ts. app/plane own.ts, compose.ts.
slice-assistant and slice-escalation stand in edge/words' manifest both as dependency and as devDependency: harmless, older, left.
Lines for joined events in slice/filings (after-1395.md): `determination` and `event` readers moved to slice/filing-facts src/rests.ts, blanks.ts and points.ts; look there for them too.

## After reading 1
owners-told.cases.ts has a second owner now, whose item is their own (src/owners-told.ts: key and addressee by member); words of the two codes changed in edge/words items.ts. No run was made.

## After reading 2, and the office in a case and on a page (1 January)
**Runs:** four new files, test/office-numbered.test.ts of slice/case-judging, tool/case-checker, slice/determinations and slice/success-records, once each after their types, all passed; the gate let them through without main. Outputs in runs/*-office.txt. None was needless.
**Suites due besides the list above:** slice/determinations, slice/success-records, slice/case-judging, tool/case-checker. No contract of these four was touched, so none above them is due by this.
**Changed without a run:** tool/case-checker test/rules-support.ts (the stand-in case now names its office with its number; its rules.test.ts read against that). Comments of slice/filings contract.ts and src/items.ts. The suites above, apart from the new files.
**Left as it was on purpose:** tools/world-imported's case states its rule by the name alone beside a numbered office: another team's older case, which must still verify.

**The document beside the number: built** (reading 3, a commit of its own; see there and read-3.md).
**Old checkers:** one built before this would find the new form false (`determination_overstated`, and `agrees` false). None was given out and no case was signed (items 1278, 1286, 1304), and `CaseFormat` says that a version is open until its first case is signed, so it isn't a new format. It must land before a first case.
**Comments that could say more, when their contract is next opened for something else:** `NormShown.says` of slice/determinations (the numbers go by the reader's sight; 53 bytes of room), `determination_overstated` of slice/case-judging (either form is taken).
**Not judged:** the page's `what` (slice/determinations src/saying.ts) tells an act by every paper that the call sees, also to a reader whom a published case alone lets in, of whom `Eyes.sees` keeps what would tell of a source. The office's number goes by `Eyes.sees`; `what` was left as it was.

## After reading 3 (1 January)
**Suites due besides all above, by contracts changed:** slice/case-document (CaseAct), slice/case-words (two sentences), slice/case-checks (`numbered` of `acts`), slice/determinations (`numbered` of ActTold), and by these every package whose suite rests on one of them: take the list from `pnpm check`'s own reckoning at the landing, not from here. By src alone: ui/published, ui/case, edge/words, slice/case-judging, tool/case-checker, slice/success-records. Of ui/shell nothing changed.
**Cases changed without a run:** slice/case-checks chosen, timeline-out, rule-not-shown and judged-act.ts; slice/success-records act-told (`numbered: []`, one whole answer by deepEqual).
**Joining with claude/br-rest-after:** of slice/case-judging only src/accusing.ts (5 rows) and src/records.ts changed in this commit; of tool/case-checker only the specification's part on determinations.
**No case of its own:** the line on the published page and in the review file; the number of a proceeding; that a review copy falls when the source of a document that was only judged is told otherwise (slice/case-checks src/copied.ts, `standsStill`). If the suite of slice/case-checks holds a case that such a copy stands, look there first.
**slice/determinations contract.ts is at its limit** (under 100,000 by a few bytes): the next word added there needs the split.
