# `slice/looks`: blind verification

22 December 2026, commit `25e5afd` on `claude/s-looks`. Judged against the canon, the contract and the task alone. The package's tests were not run; each probe was new and ran in workerd. Paths are from `packages/slice/looks`.

7 defects, 7 gaps, 2 on the standards. V1 to V4 matter most.

Found sound: a lead reaches only its author, members who joined a project it was shared with, and a run over that project; no look on a lead, count or position tells anyone else of it; a hidden row changes no latest look; no member's search is recorded; every look refusal is exercised; the clock and randomness are passed in and no state is kept between requests; citation titles are current; no old ids, open-work marks or foreign SQL.

## V1 (defect) `src/log.ts:136`

A hidden look moves what others are answered, when it is a routine revisit. A look given as present and `unchanged` is counted on the last row under the same authority, without asking whether it names the same things. If it names a hidden document and the row an open one, everyone who sees the row reads its count and date move. The other way round, a look they may see is counted on a row they may not, and is lost to them.

*Evidence.* Probe: a sweep's row names an open capture; the next look, `unchanged`, names a capture restricted to a project. Bo, outside it, then reads `revisits` 1 and `lastSeen` a minute later. Reversed (hidden row, open revisit), Bo still reads the older `looked_absent` as the latest and `lastVerified: null`.

*Breaks.* `jkjtqp`, `8vc2p7`; contract `registerAuthority` ("answered everywhere below as though it had not been recorded"). `appendLook` says such a look is counted, so its text needs the exception too, as it has for a purged thing.

## V2 (defect) `src/expunge.ts:90`

Words can be left that nobody can expunge. A capture's home is kept as `null` when the call recording the look could not see it (`src/log.ts:57`). `namesAsPurged` then never matches, and once that home is purged no caller sees the look, so its id does not work either. The scheduler and operator are not told it was purged. If the same bytes are captured again, the look and its words show to everyone.

*Evidence.* Probe: a described look naming a restricted capture, handed over with Bo's context, then the document purged. By document id and by digest: `not_said`, with the words still in `look_words`. By look id: `look_unknown`. The operator reads `look_unknown`. After the bytes are captured again openly, Bo reads the words.

*Breaks.* `arfayn`; contract `registerAuthority` ("The words kept with it can still be expunged"), `Look.purged`, `expungeWords`. `homeOf` applies the caller's sight, so keeping the true home may need something from `kernel/provenance`.

## V3 (defect) `src/expunge.ts:69`

Expunging a lead's words tells the caller of a share they may not see. `leadWords` counts every reason for sharing, those to projects hidden from the caller included.

*Evidence.* Probe: Cy's lead is shared with a project Ann joined and expunged; Ann's call answers `nothing_to_expunge`. Cy then shares it with a project hidden from Ann. Ann still reads one share, its reason `null`, but her call now answers `{ expunged: true }`.

*Breaks.* `8vc2p7`; contract `Lead.sharedWith` ("that the caller may see").

## V4 (defect) `src/frontier.ts:101`

The frontier's cost grows far faster than the log. For every row, `standings` walks its subject's whole history back to the last find, and each page of that walk (`src/rows.ts:188`) sorts all the subject's looks. One source that stays unreachable or absent is enough to make the level unreadable.

*Evidence.* Probe: indeterminate looks at one address, `readFrontier` with limit 1, time over the writes alone: 200 looks 0.5 s, 400 looks 2.2 s, 800 looks 12.3 s. An hourly sweep reaches 800 in 34 days. A run at 1,000, 2,000 and 4,000 had not finished after 6 minutes. A page of one entry costs as much as a whole one.

*Breaks.* `56px7a` (a copy's load causes no error); contract `readFrontier`. Remembering which subjects were already met, as `tallyOf` does, would remove the repeated walks.

## V5 (defect) `src/leads.ts:227`

A member's result past the store's row limit throws instead of being refused. `resultOf` and `passageOf` (`src/shapes.ts:90`) set no limit on an address or an extent.

*Evidence.* Probe: `recordLeadLook` with an address of 3 million characters, and with an extent holding a text of that length. Both throw `TypeError: looks: a row of lead_look was not added (row_malformed)`. By reading, an address or reference in a look given to the log takes the same path.

*Breaks.* `19f91f`; contract `ResultUnknown` ("not of its shape").

## V6 (defect) `src/frontier.ts:305`

A subject can be answered twice across pages. A position keeps the instant answered but reads the row's `place` as it is now, and a routine revisit moves the place. Subjects at the same instant that came before it are then answered again.

*Evidence.* Probe: subjects 1, 2 and 3 found at one instant; page one of two answers 3 and 2; subject 2 is revisited; page two answers 3 and 1.

*Breaks.* `dwgd18`; contract `LooksPage.next` and `readFrontier` (each subject once, latest first).

## V7 (defect) `src/missing.ts:31`

`since` can be earlier than `first`. A purge of the whole store made before looks first started is read as a purge of the log.

*Evidence.* Probe: a store purged on 16 December, looks first started on 21 December. `logOpened` answers `first` 21 December and `since` 16 December. A subject from 11 December then names `purged` as a possible cause, though no log existed to purge; with a trace of `none` it reads undetermined where the contract gives `nobody_looked`.

*Breaks.* `t3e882`; contract `LogOpened` ("when the last purge of the whole store cleared the log ... or `first` when there was none").

## V8 (gap) `src/shapes.ts:76`

The text of a reference is kept in the log's own row and can never be expunged, though it is a document's words and often a person's name. The same holds for any text in a passage's extent. `src/tables.ts:2` says a row holds no words.

*Evidence.* Probe: a look for the reference "Jane Roe, the complainant" in a document, the document purged, `expungeWords` by its id. The operator still reads the reference whole.

*Breaks.* `arfayn` ("The words kept with such a row can still be expunged"), `5d3t3q`. The contract's `WordsItem` covers only a described subject's and a looker's words, so this is for the contract to settle.

## V9 (gap) `src/rows.ts:44`

A purged act is not a purged thing here. `namedBy` leaves out the act of an authority and the project of a failed capture. Words kept with a look under a purged act are not reached by naming it, and `purged` stays empty for the operator.

*Evidence.* Probe: a described look under an `objective` whose id is then purged, with a reader that still answers `true`. Expunging by that id leaves the words; `purged` is `[]`; Ann still sees the look. By reading, a reader that answers `false` for a purged act hides the look from everyone, and its words are then out of reach.

*Breaks.* `arfayn`; contract `registerAuthority` ("or any other record").

## V10 (gap) `src/tables.ts:119`

The feed of answered looks is declared as made again from the log, and cannot be. `lead_look` never leaves in an export; `found_at` of a revisit is overwritten by the next one; the order depends on what was recorded when. Nothing in the package makes it again. `feed_place` is declared as derived from `answered`, yet it is kept through a purge that clears `answered`, so it cannot be made from it.

*Evidence.* Reading, and a probe: a look answered by the revisit of minute 10 keeps that instant in the feed, while the row, revisited at minute 20, holds only minute 20. After a restore the feed would be empty and its positions start again below those a reader kept.

*Breaks.* `j69h1r`; `kernel/store`'s `derivedFrom` ("what every row of the table can be rebuilt from"); contract `AnsweredPosition` ("Positions only increase").

## V11 (gap) `src/frontier.ts:334`

Once a page of subjects not looked at is full, its source is asked for one subject at a time until another not looked at is found. Where the rest were all looked at, that is one call to the source for each of them.

*Evidence.* Probe: 1,000 known subjects, all but the first looked at, limit 1: 1,000 calls to `page` for one answer. By reading, a larger limit falls to one at a time as soon as the page is full.

*Breaks.* `56px7a`.

## V12 (gap) `test/workers/expunge.cases.ts:150`

No test shows that a looker's words on a lead go when the purged thing is named. The case records such a look and then checks only that it stays withheld, which is true whether or not the words went.

*Evidence.* Reading: the case passes with the `LEAD_LOOK` pair taken out of `wordsNaming`. The code itself is right: a probe of the table found the words gone.

*Breaks.* `sb2bzx`; contract `expungeWords`, `WordsItem`.

## V13 (gap) `test/workers/expunge.cases.ts:153`

Tombstones are never tested. No case shows that one is left, that it records a standing hold, or that none is left where nothing was done, though a case cites the entry that requires the hold's record.

*Evidence.* No test reads `tombstones` or `tombstonesFor`.

*Breaks.* `5qbxm3`; contract `expungeWords` ("leaving a tombstone and never the words"; "Where it did nothing, no tombstone is left").

## V14 (gap) `test/workers/frontier.cases.ts:301`

Three promises have no test: a repair reader that throws or answers the wrong shape; a channel's `known` that answers the wrong number or shape (only one that throws or refuses is tried); and `arguments_malformed`, which no test of the package expects.

*Evidence.* Reading. Probes of the first two answered `channel_unreadable`, as promised.

*Breaks.* `sb2bzx`; contract `ChannelUnreadable`, `ArgumentsMalformed`.

## V15 (standard) `test/workers/sight.cases.ts:114`

Entities and other registered rows are stood for by documents. No test names a row of a registered kind as a subject or a result, so nothing shows how such a look is seen, though the contract names them.

*Evidence.* The entity is `{ kind: "entity", entity: held.document }`, and every `record` result is a document's id.

*Breaks.* `gjgwft`; contract `EntitySubject`, `LookResult` ("a row of a registered kind included").

## V16 (standard) `test/workers/reads.cases.ts:151`

A test's name claims more than it shows: "a look of an id that is none, or of another's lead, is unknown" tries only an id that is none.

*Evidence.* Its one assertion reads `look-0`.

*Breaks.* `c5whws`.
