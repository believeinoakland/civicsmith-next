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
