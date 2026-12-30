# `slice/find`: blind check of the contract

22 December 2026, branch `claude/contract-find`, commit `bdde0ff`. Read: the package's keys and every entry cited, the four standards groups, `contract.ts`, the notes, and the parts of its dependencies' contracts it uses. There is no `src/` and no test to judge, as the mode allows. One probe was run, on `found/query`'s `parseQuery` and `createVocabulary`. No package test, type check or lint was run. Every citation's title matches the canon.

29 findings: 14 defects, 14 gaps, 1 standard. V1 to V8 matter most: they are the places where an answer can be wrong, or say more than was looked at.

## V1 · defect

**Where:** `packages/slice/find/contract.ts:364-371, 594-601`

Widening makes the very join the contract refuses. When all the words find nothing, the wider reading joins the parts side by side by OR. For any query holding a condition on a dimension or a `content:` part (`sewer money.amount:>5000`, the contract's own example), that is an OR of such a condition and a word, which `JoinUnsupported` says is never asked. So after an all-of that finds nothing, `search` can neither answer the any-of reading nor say why not; and `join: "any"` on the same text is refused although each part alone can be asked. Nothing says which happens.

**Evidence.** Probe of `parseQuery` (found/query): `sewer money.amount:>5000` gives `widenable: true`, and read with `any` gives `{op:'or', of:[words sewer, field money.amount]}`; the same with `sewer content:cap=B`. Fix: a lane asks the parts apart where they are joined only by widening, or the answer says that no wider reading could be made.

**Breaks:** k8nvg1; contract lines 335-345, 594-601

## V2 · defect

**Where:** `packages/slice/find/contract.ts:442-489, 603-607, 660-668, 963-993`

A hit that is undetermined in what was asked can be marked only in a dimension's lane (`RecordHit`). Documents, passages, team items and content can be undetermined too: an undetermined grade or issuing body, a `TeamValue` of `undetermined`, any condition on a day with `zone: null`, which `SearchAnswer` itself calls undetermined. `DocumentHit`, `PassageHit`, `TeamHit` and `ContentHit` have no field for it and no sentence says whether such a thing is left out or given, so it is either dropped unsaid or shown as a match. `LaneCount.undetermined` counts them for every lane, so a count and its search disagree. Nor is it said whether 'everything a search finds' in a selection holds them, so an act could land on things nobody knows to match.

**Evidence.** Types read field by field; `undetermined` occurs in no hit type but through `FindItem`. `found/query` `conditionStands` answers `undetermined` for exactly these cases.

**Breaks:** 8ghvb1, zxxqde, v2aghh

## V3 · defect

**Where:** `packages/slice/find/contract.ts:173-203, 312-329`

`about` is a field of documents and of team items alone, so in a dimension's lane `about:<entity>` is asked of the record's document, never of the record. A search for one person's payments then finds every payment in any document that names them, and misses a payment that concerns them in a document that does not. `kernel/dimension` offers exactly this (`CountAsk.entities`, 'the entities of which a record must concern one'), and no query reaches it. `CountAsk.types` is unreachable too: `type:` lists `document` and the team's types only, though `LaneTold.types` publishes a dimension's.

**Evidence.** kernel/dimension/contract.ts:326-340. By the rule at 314-317 a part is asked of the thing itself only 'where the lane's things hold it', and 186-187 gives `about` to documents and items. Probe: a type outside the listed ones is dropped as `value_unlisted`, which widens the query to what is left.

**Breaks:** v2aghh ('by words, entities, documents, dates and its own fields'), h231mb

## V4 · defect

**Where:** `packages/slice/find/contract.ts:239-244, 384-404, 564-578, 584-593, 602-604`

A search does not name the dimensions it could not search, and can call a level whole without them. A package that declares no answer to a search is no lane, so it is in neither `lanes` nor `NotSearched`; only the separate `vocabulary` op names it. `LevelTold.whole` is 'whether every lane of it was looked in whole', so `meaning` reads `none`, `whole: true` while a dimension's records were never looked in.

**Evidence.** kernel/dimension/contract.ts:568-576 and 614-617: 'a search names its record types as not searched', 'which a search says by name and never as none found'. Fix: the answer (and the count) carries `notSearched`, and `whole` is false while any stands.

**Breaks:** v2aghh ('Until a dimension declares this, a search names it as not searched'), 5bp3ng, pn6ha7

## V5 · defect

**Where:** `packages/slice/find/contract.ts:116-125, 604-607, 625, 760; packages/slice/find/CLAUDE.md 'Six rules'`

The catch-up before a search is bounded, and what uses the bound up may be hidden. The record's feed is read in the order things were committed, with one position for each scope, restricted bundles among the rest. A burst of restricted changes in a team-wide scope then uses up the look, and an outsider's own later change is missing from their hits with `unread: true`: the hidden project moved an outsider's answer. The promise that what the call may not see moves no `unread` cannot be kept with any bound on that feed as described. The two promises also conflict: `startFind` says every change is taken in 'before the next search answers', while `unread` exists for when it is not.

**Evidence.** kernel/record/contract.ts:2021-2036: `projectedChanges` gives purges and expungings first, 'then changes in the order they committed', with one next position. Fix: bound the look by changes the caller may see, or read what the caller may see and has not been taken in directly from the record.

**Breaks:** m3nb22, 8vc2p7; contract lines 125 and 637-638; the package's CLAUDE.md

## V6 · defect

**Where:** `packages/slice/find/contract.ts:523-560`

The tally leaves out unread documents when a passage is asked for by anything but words. In scope are documents that 'meet everything asked but the words asked of a passage'. `part`, `says` and `hidden` are also asked of a unit, which a document not read yet does not have. `passage:part=footnote sewer` or `passage:hidden=yes sewer` thus drops every held, waiting and unextractable document from the scope, and the answer reads as if all had been read.

**Evidence.** Lines 206-216: all four parts are 'asked of one unit of a document's text'. Probe: `passage:hidden=yes sewer` parses to a condition on the arm beside the words. Fix: 'everything asked but what is asked of a passage'.

**Breaks:** gvmfpz, emxbh9

## V7 · defect

**Where:** `packages/slice/find/contract.ts:375-394, 531-560, 660-668`

`Looked` cannot say every cut, so an answer can read `whole` when it was not. (a) A focus or a selection of more documents than a dimension takes in one ask (`FIND_IDS_MAX`, 1,000; a selection holds 10,000) is a cut by no lane, and `narrowing` must name one. (b) A narrower lane whose own look was bounded, but which gave fewer than `NARROWED_MAX` documents, is not covered: 'gave more documents than are carried over' is false of it. (c) Two lanes may cut one search, and one is named. (d) `TextTally.inScope` is then too small and carries no mark. (e) `LaneCount` keeps only `bounded`, so a count never says which lane cut it, though it promises 'everything `search` says of how it looked but the hits'.

**Evidence.** kernel/dimension/contract.ts:313-316 and its `ask_malformed` for a list 'too long'; `FindPage.scanned: 'bounded'`.

**Breaks:** h231mb ('says where a bound cut it'), 13fwm1, xy94zf

## V8 · defect

**Where:** `packages/slice/find/contract.ts:594-601, 616-629, 660-683`

`allFoundNone` can claim more than was looked at. It is decided 'each in the look its first page makes', so where a lane's look by all the words was cut by a bound, or its owner could not answer, 'none for all of them' is said although a later page might hold one. `Looked` then describes the wider look only, and nothing in the answer says that the first was cut.

**Evidence.** The type has one `Looked` for each lane and one boolean. Fix: widen only where every lane was looked in whole for all of them, or give how far the first reading looked.

**Breaks:** k8nvg1, 5bp3ng, xy94zf

## V9 · defect

**Where:** `packages/slice/find/contract.ts:686-703`

`countValues` answers without saying what it counted. It has no `joined` or `allFoundNone`, no `within`, no warnings, no `unread`, `at` or `zone`. Where all the words find nothing, it either counts nothing or counts the any-of matches unsaid; a member who widened to the whole record is not told so; a part of the query that was dropped is not told. `bounded` does not say by what.

**Evidence.** Compare its answer type with `countMatches` (676-681), which keeps all of these.

**Breaks:** k8nvg1, ec0aqr, xy94zf, z04062

## V10 · defect

**Where:** `packages/slice/find/contract.ts:858-868, 798-840`

`findInThis` merges two conditions the canon keeps apart, and lacks a third. `not_minutes` is one code for 'recognized as neither an agenda nor minutes' and for 'no reader read it as one', under a citation of the entry that forbids it. And 'the first six are how its text stands, as `TextTally` counts it' leaves out the tally's `undetermined`: a document whose text state cannot be read has no code, so it either goes unsaid or passes as read, and `nothing` could be claimed over it. A reader that failed or lacked its words (`ContentUnread`) has no code either.

**Evidence.** intake/acquisition/contract.ts:836-841: `no_reader`, `reader_failed`, `words_lacking`, `text_undetermined`, `no_text`, 'A reader that ran and found nothing says so by an empty list and none of these'.

**Breaks:** 6wqsfr, 8ghvb1, r36beb

## V11 · defect

**Where:** `packages/slice/find/contract.ts:996-1012, 943-961, 1046-1050`

A selection's search that can't be run again has no answer. `came` is a number, or `null` 'for any other' than one made of a search. When reread, that search's lane may be unreadable, its project gone or hidden, its focus unreadable, or the selection it was made within ended; and `readSelection` 'never refuses for what changed'. Whatever number is given is made up, and `null` says it was made of no search. `setMoved` then returns false, so an act set to stop when the set moved goes on.

**Evidence.** `SearchAsk.within` may be `{in:'selection'}`, itself held for 300 seconds. `NotSearched.unreadable` is a state of any lane. Fix: a third answer, `untold` with why, and `setMoved` saying what it does with it.

**Breaks:** 8ghvb1, zxxqde, 1eemvj

## V12 · defect

**Where:** `packages/slice/find/contract.ts:421-424, 834-846, 870-883`

The key by which a standing question tells what is new is not defined for `findInThis`, and as `MatchKey` defines it two matches share one. A passage's key 'is of its document and place'. In one place there may be a person and a requirement, two amounts, or one name held by two entities, which 'gives a match for each'. By the promise at 881-882 the second is 'told before', and a member never hears of it.

**Evidence.** Lines 421-424 against 799-802. Fix: the key is also of the kind and of what was read there.

**Breaks:** 1y40v2, r36beb; contract lines 881-882

## V13 · defect

**Where:** `packages/slice/find/contract.ts:250-262, 641-647, 709-716, 740`

What `watched` answers the assistant is said for `browse` alone, where 'nothing is `watched`'. `search`, `countMatches`, `countValues` and a selection's search take the same `Only`, admit the assistant, and say nothing: read with its member's sight, they would answer that member's private watches.

**Evidence.** `MarksReader.marked` is given the context, whose caller is the assistant's credential and whose sight is its member's. Fix: one sentence on `Only`, for every op that takes it.

**Breaks:** 25nyjs, 86wenk

## V14 · defect

**Where:** `packages/slice/find/contract.ts:312-335`

An `OR` or an exclusion with a part a lane cannot hold shuts the whole lane out. 'A lane is not searched where a part asks what neither its things nor a document can hold', and `text:` words are searched in no other lane. So `text:budget OR sewer` answers no passages that say 'sewer', and `sewer -text:draft` none at all, though the exclusion can exclude no passage. It is told as `asks_elsewhere`, but a member's plain request goes unanswered.

**Evidence.** Probe: `text:budget OR sewer` parses to an `or` of the two. Fix: a part a lane cannot hold is false of it, and the lane is not searched only where the query can then never hold.

**Breaks:** qvabwp (and, or and not always available)

## V15 · gap

**Where:** `packages/slice/find/contract.ts:312-324, 280-292`

The rule that a condition is asked of 'one document the thing rests on' does not say that the call must see that document. An item of the team's is seen with the ids its edges name, whatever the sight of what they name. Built as written, `grade:D`, `name:...` or `about:...` would find a visible item through a limited document and so tell its facts one question at a time. The file's header forbids it in general; the rule that invites it should say it.

**Evidence.** kernel/record/contract.ts:1088-1092: a more widely seen bundle 'may hold an edge naming it, and that edge's target id is seen with its holder'.

**Breaks:** 8vc2p7, m3nb22; contract lines 6-9

## V16 · gap

**Where:** `packages/slice/find/contract.ts:670-684, 870-890, 636-655`

No member's standing question can run on its schedule. The contract cites the entry that requires it and says that `findInThis` asked again 'is how a member's standing question finds what is new', but every op here admits only a member's session and the assistant, and no function takes a member who is away. No context for one can be made: a member's credential resolves only as a signed-in session. The notes hand it to `kernel/credentials` without listing it as something that blocks.

**Evidence.** kernel/ops/contract.ts: `ClassResolver` ('a member's own credential resolves only as a signed-in session'), `CallContext` ('made only by `admitCaller`'); find.md, 'What the packages above do'.

**Breaks:** 1y40v2 ('its search re-runs on schedule')

## V17 · gap

**Where:** `packages/slice/find/contract.ts:513-560, 854-864`

The bound that cut a text is not told. The entry cited above `TextTally` asks which bound: too large, or too many pieces. `part` is a bare number, merging pages owed, pictures unread and a text cut by a limit; `refused` merges a limit with damage; a passage from a cut unit carries no mark. `held` gives no reason, and merges a wait for the scan with a file found harmful or never scannable.

**Evidence.** found/reading `StatedWhy` ('a limit it is over, with its size and the limit, or damage'); acquisition `TextState.held.why`, `limit`, and `TextLookBound`.

**Breaks:** 6x5p7p, 0qey3p ('with the reason'), 3zr26w

## V18 · gap

**Where:** `packages/slice/find/contract.ts:173-204, 513-560`

Documents 'read under an engine older than its calibration' cannot be found or counted. This is part of the third question of search at content grain, which the entry says the tally answers, and the package implements the group in which the engine's version makes a held result out of date. Neither `text_state` nor `TextTally` has it, and the notes do not say so: T8 leaves the group's states to others.

**Evidence.** intake/acquisition/contract.ts:259 `TextRepair` (`readers_newer`, `calibration_worse`) offers it below.

**Breaks:** w5j55g, twvbj2 (y00stt); RULES.md 1

## V19 · gap

**Where:** `packages/slice/find/contract.ts:789-798, 834-853`

`FoundHere.recorded` can be cut without saying so. An owner's answer says when more records cite a passage than it gave (`bounded`), and it is limited to 200 for each ask; `recorded` has no such mark, and `recordedUnread` is only for a lane that could not be read. A dimension that declares no such read (`recordedAt: null`) is not named either, so 'nobody recorded this' is told of a kind that was not asked.

**Evidence.** kernel/dimension/contract.ts:416-419, 429-437.

**Breaks:** xy94zf, r36beb ('with who already recorded it'), 8ghvb1

## V20 · gap

**Where:** `packages/slice/find/contract.ts:963-993, 943-961`

A selection made of a search does not say by which reading. Where all the words found nothing, the member sees the any-of hits and selects everything; the ask still says `join: null`. The contract does not say whether the wider set is held, and `SelectionShown` cannot tell. Later, when one thing meets all the words, the same ask reads otherwise, and `came` is counted against another question.

**Evidence.** `SelectionShown.search` holds only the ask and the lane; `joined` is on `SearchAnswer` alone.

**Breaks:** 1eemvj, k8nvg1, 5qq0p7

## V21 · gap

**Where:** `packages/slice/find/contract.ts:1177-1190, 52-61`

`forgetFound` promises less than an expunging needs. It leaves no tombstone and cites the entry that requires one, where acquisition's and content's forgetters promise one for each table. It does not name the selections that hold the document or passages of it, nor the searches kept with them, whose typed words may be the ones expunged. If a derived index and a lease need no tombstone, the contract should say so and drop the citation.

**Evidence.** intake/acquisition/contract.ts:1897-1905 and slice/content/contract.ts:1488-1494: 'leaving a tombstone for each table'.

**Breaks:** d5kpaf, 2tmbhk

## V22 · gap

**Where:** `packages/slice/find/contract.ts:93-95, 141-147, 1127-1140`

A name clash with a team type cannot be refused where it arises. `LaneNameTaken` is a refusal of `startFind` and covers 'a kind of team text', but team texts are registered afterwards. `registerTeamText` refuses only a type already declared or a dimension's; a type named as a lane or an arm (`content`, `passage`, `subjects`, `money`), whose fields would read `money.amount`, has no code. Also 'the last word' of a package's name does not say what becomes of `slice/case-drafts`, whose hyphen the query language refuses.

**Evidence.** Order: startFind's comment, 'the root then fills the slots below'. Probe of `createVocabulary`: two fields `money.amount` give `name_taken`; `case-drafts.title` gives `name_malformed`.

**Breaks:** 5besgf, 19f91f

## V23 · gap

**Where:** `packages/slice/find/contract.ts:250-262, 594-612, 630-641`

Two statements about lanes leave cases undefined. (a) With a position 'only that lane is looked in', yet `lanes` holds 'every lane asked': the others are neither searched nor under any `why` of `NotSearched`, and `levels` would read `not_looked` for what page one looked in. (b) `Only` narrows 'a subject by its own marks', which settles `watched` and `flagged`, but not `changed_since` or `awaiting_review`: whether the subjects lane is then empty, unsearched or unnarrowed is not said, and the date is one `substrate/entities` does not tell.

**Evidence.** `NotSearched` has `asks_elsewhere`, `nothing_asked` and `unreadable`; substrate/entities `Entity` has no date.

**Breaks:** xy94zf, 8ghvb1, r36beb

## V24 · gap

**Where:** `packages/slice/find/contract.ts:478-486, 500-504, 924-930, 312-324`

Content of a member's observation has no place in the answers. `slice/content` answers pieces held by a document or by an observation, but here a piece rests on a document, `documents` gives each document a hit names as `intake/capture` answers it, and `Held` takes a passage only of an `InformationId`. So an observation's piece names something absent from `documents`, cannot be held with its place, and it is not said whether a condition on a document is asked of it.

**Evidence.** slice/content/contract.ts:187-188 `HoldsContent = InformationId | ObservationId`, and `MadeBy: 'system'` is 'the whole of an observation'.

**Breaks:** w5j55g, yh42e8

## V25 · gap

**Where:** `packages/slice/find/contract.ts:406-419, 581-593, 372-373, 744-760`

The positions of a page promise nothing about what they carry. `next` is a plain `string`, where `kernel/dimension` promises 'opaque, telling nothing of what was passed over'. The usual position in an order by relevance is the last score, which any caller can decode, though the score may be published nowhere.

**Evidence.** kernel/dimension/contract.ts:321-324 `FindCursor`. Fix: one opaque position type with that promise, for `search`, `browse`, `findInThis`, `readSelection` and `checkIndex`.

**Breaks:** ne30sk, 8vc2p7

## V26 · gap

**Where:** `packages/slice/find/contract.ts:361-364, 979-985`

Two codes each mean two things a member must act on differently. `selection_too_large` is more than 10,000 things, or a search that could not be looked through whole, which may be twelve things. `query_too_large` is more than 2,000 characters, or more conditions than one statement takes. The words bound to a code cannot say which.

**Evidence.** Doc comments of both codes; neither op declares a detail.

**Breaks:** 3qjs2b ('with the reason'), 19f91f

## V27 · gap

**Where:** `packages/slice/find/contract.ts:996-1012, 630-655`

Two looks write. `readSelection` renews the lease and `search` takes changes into the index, while `kernel/ops` defines a look as an op that 'only reads; it changes nothing'. The notes ask for a line there about the lease only, as one of the smaller changes; until it is made this contract breaks its dependency's, and the write in `search`, `browse` and the counts is not mentioned. `readSelection` and `checkIndex` also take a limit without stating the one applied.

**Evidence.** kernel/ops/contract.ts `LookNature`; find.md, structure 10 and 'Smaller'.

**Breaks:** kernel/ops `LookNature`; xy94zf

## V28 · gap

**Where:** `docs/engineering/slices/contracts/find.md:31, 90; packages/slice/find/contract.ts:635-637`

The notes close the open entry on a search that returns later, and leave the background form for 'level 3', without naming the settled entry that a question over a whole large record may be answered in the background. That entry permits one and does not require it, so this may stand; but it is a thing left for later that a member would meet, and by the rules it is listed with its cost, naming the entry.

**Evidence.** `canon show w0w9vr` (settled) points at `e4pp29` (open); find.md names only `e4pp29` and `c48g7v`.

**Breaks:** w0w9vr, e4pp29; RULES.md 1

## V29 · standard

**Where:** `packages/slice/find/contract.ts:594-602, 606, 859`

Two doc comments are left unwrapped after an edit: line 859 is 146 characters long, and lines 598-600 break in mid-sentence ('so that / these are what any of them finds; / nothing of what was excluded'). The second is the promise about widening, the hardest in the file to read.

**Evidence.** Line lengths measured in characters; every other line but citations is within 122.

**Breaks:** xh1y8s, vg78jc
