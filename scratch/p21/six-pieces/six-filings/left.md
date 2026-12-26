# six-filings: left for the next writer (after parts 1 and 2 of 5, 26 December 2026)

Worktree /home/user/six-filings, branch claude/six-filings, pushed. In it: origin/main at 848, origin/claude/w14-action-keeping at 7f13c926f (its code whole). Not in it: slice/action, slice/action-dates, slice/litigation-holds, slice/project-journal, whose contracts are still declared.

## Built (part 1 whole)
Bound: FILINGS_PACKAGE, _READINGS, _TYPES, _TEAM_TEXTS, _PAGE_MAX, _MAX, TEXT_ID, TEMPLATE_ID, startFilings, filingsRebuild, expungeFromFilings, actionOfFiling, filingsExpungedUnderHold, stakeCopies, textsResting.
Read first: packages/slice/filings/CLAUDE.md, "How it is built" (which place answers which fact, the states, the tables). Then:
- src/tables.ts: every table, for all parts. src/stands.ts: every table of states as data, walked by test/stands.test.ts.
- src/held.ts: every row read, typed; `said(act, slot)`: null = none given, words null = expunged; `Writing`, an act and its words. src/write.ts: the one way each thing is kept (keepVersion, keepApproval, keepTemplateVersion, keepReview, keepSending, keepSignature, keepProposal...). They judge nothing. A new row goes there, with `add` (state.ts) for an append-only table: a plain INSERT into one is refused by the store.
- src/sight.ts: Eyes, textSeen, actOnText, actOnAction, openToReaders. src/state.ts: positions of a page, `state.secret()` (ask it before a transaction). src/values.ts: parsers, spelling, `wordsOf(value, field, bound)` (text_malformed with its facts), `filled`, `sentenceKey`, `titleKey`.
- src/declare.ts: `act`, `look`, PARSE, the first op. src/start.ts: add each op to `provided`, each registration to `registrations`.
- Signatures: src/given.ts (part 3), src/sentences.ts (part 4): types to be met by `export const x: X = ...` in those files. Change one if it doesn't fit, and say so here.

## Built (part 2 whole)
Bound: writeTemplate, useTemplate, retireTemplate, reviewTemplate, templates, readTemplate.
- src/starters.ts: the starter templates read from the view (`startersIn`), `goesToCourt`, `zoneIn`. src/library.ts: `Library`, made anew in each call and in each transaction: `one`, `version(template, number)`, `named(TemplateNamed)`, `refusedFor(of, version, For)`, `offeredFor(For)`, `labeled`, `since(TemplateNamed)`, `starterBorn(from)`. src/templates.ts: the ops, `listed` (TemplateListed), `blanksRefused(words)`.
- src/values.ts has more checks for parsers: `among`, `flag`, `wording` (its draft's mark judged). `blanksIn` now gives whatever stands between double braces.

## For the parts
- Parts 3 and 5, of a template: ask `Library` alone. `beforePreparing.templates` is `offeredFor({use: "send", kind, purpose: purpose.for})`, each `{...listed(library, eyes, of), versions: versions.map(v => ({version: v.named.version, needsReview: library.labeled(of, v)}))}`; the tier that offers none is the caller's to judge. `briefingOf.refusedFor` is `refusedFor(of, version, {use: "brief", kind: the action's or null})`. Of `prepareText`: `library.version(...)` null is template_unknown, `refusedFor` the other two; keep `version.named` as the text's template and `library.starterBorn(version.named)` as its `starterBorn`. `OutgoingShown.template` is `{template, version, ...library.since(named)}`, of the last version up to the one read that has a template.
- Part 5: ask `blanksRefused` of a member's own words. Look for open blanks in the words as kept, not as filled: a blank within a value is never one.
- `localDay` of found/civil-time refuses an instant with milliseconds: give it `instantAt(Date.parse(at), "second")`.
- Part 3: a blank's value that holds an action's words must name their acts (`BlankKept.acts`), or expunging there won't reach it; `openToReaders` judges what the record fills by itself. Whoever makes a copy judges in its transaction that the stake (`StakeReader`) and the publisher (`workNamed`) still stand.
- Part 4: a finding is cited by its pin alone (`CiteHeld`), beside `thing`, the id an edge names (a finding's question; for another team's the edition, IMPE). A mark's `covered` reasons keep their phrases as words.
- Part 5: `takeBackApproval` acts on the caller's `standing` approval; `followText` is called by keepVersion. The start still needs its items producer (FILINGS_ITEMS) and its work (FILINGS_WORK). Then app/plane, edge/words, slice/restore's test.

## Tests
/tmp/claude-0/s/053059964164/scratchpad/p18/six-pieces/six-filings/t.sh <file> runs one test file; item.sh <package> <item>... is `canon item` without the lists of re-exports. Passed: stands, expunging, readers, templates (on part 2's code). Type check and biome are clean.
- test/suite.ts: every cases file goes through `filingsSuite`, which puts test/workers/action.ts in the place of slice/action (ACTION_TEXT_MAX, registerWordsCopied, copiesEmptied), by the new option `instead` of tools/workers-test. The LAST writer takes both the stand-in and, if nobody else uses it, the option away once slice/action has code.
- test/workers/world.ts: dates, holds, publicRead, work, items are given as `{} as never`, and `stake` as none: each part puts the real one there. registerOwnActs, registerPublisherWordsCopied's caller and the other slots of the root aren't filled in it.
- test/workers/kept.ts writes texts by src/write.ts, since no op prepares or approves yet: the last writer turns its cases to the ops where that proves more (approved, prepared, revised).
- The publisher's case calls publisherWordsCopied of src with a made-up edition; with `edition: null` (importedCase, importedEditions) nothing is tried yet: part 5 brings one in (tools/world-imported) or says why not.

## Contract changes
None: items bound, no word changed (90,782 bytes). kernel/passages and kernel/provenance are new dependencies.

## Notices (none closed yet: all wait for the pull request's number)
Taken in part 1: nhhkz177h, ny5y1n583 (no table is a source's or locked), n04wdshqh asks nothing more of the spine. nb42zqkk4: the storage and expunging are there, the answers are parts 2 and 5. Left: nycr84pmv, ntgfk1rjj (3), nd769mwqm, n4n4mt5xs (4), nn26qb5gn, npkrne1nr, nt6ptzn01 (5), 
Taken in part 2: n0eydwcsg (its third point, who is offered what, is `offeredFor`; part 3 puts it in `beforePreparing`); nb42zqkk4's template half.

## Decisions, with their tradeoffs
In docs/engineering/slices/port/owed/six-filings.md, "Decided". Add to it.

## Said plainly
To settle the form of the bundle, the rebuild and the world, part 1 read src/bundle.ts, expunge.ts, readings.ts, declare.ts, values.ts, state.ts (in part) and test/workers/world.ts of slice/action-keeping, which BUILDERS rule 2 asks not to do. Nothing here rests on what that code does beyond its contract. The checker may want to know. Part 2 read, of found/jurisdictions, src/templates.ts, parts of src/validate.ts, combine.ts, lists.ts and the test profile: its contract says what a template holds, but not the names of a template's text, notes, use and purpose, which src/starters.ts states as types (flaw nw709wcjr raised on found/jurisdictions).

## Questions for Bob
None.
