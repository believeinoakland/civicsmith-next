# What the units have left for other packages

Brought up to date on 23 December 2026 and checked against `main` at pull requests 282 and 283; `slice/find`, `slice/inquiry`, `slice/standing`, `slice/following`, items 399 to 401 and `s-ai-accounts4` were taken out as they landed. `slice/find`, `inquiry`, `standing`, `following` and `operations` were looked through again for a donor list withheld and a person's phone or street kept (items 399, 400): none withholds a list, and none takes either out of a source by its own code. The two rows marked "sweep" are what is left. What `main` has met is taken out; git keeps it (`git log -p` on this page). "Main" says what `main` lacks. A package with a contract and no code is said so.

Reports, by short name; those marked (c) are in [`contracts/`](../contracts/), the others here: `capture2`, `sources`, `fetch-browser`, `browser-tool` (c), `provider-programs`, `keyholder` (`s-keyholder-programs`), `ai-accounts2` to `ai-accounts4` (`s-ai-accounts2` and so on), `assistant` (c), `runs` (`s-runs-standing`), `s-content`, `s-operations`, `s-find`, `s-inquiry`, `s-standing`, `s-following`, `assistant-search` and `search` (`s-assistant-search`, `s-search`), `inquiry` (`contract-inquiry-operations`, c), `preparation` (`case-preparation`, c), `projects` (c), `signing` (`contract-case-signing`, c), `action` (`contract-action`, c), `plans-fix` (`s-plans-fix`, c), `contradiction` (`disclosed-contradiction`), `leaks2` (`s-leaks2`), `case-form` (`s-case-form`), `restore` and `first-in` (`s-restore-owners`, `s-first-in`), `file-safety2` (`s-file-safety2`), `law-limits` (`s-law-limits`), `acquisition`, `capture-rebuild` (`s-capture-rebuild`).

## What blocks the most, with a unit for each

What is built when is Bob's to say; this is the order the dependencies give. The names are suggestions.

1. **The code of `slice/steps`, `slice/contradiction` and `slice/case-drafts`.** `slice/content`, `slice/operations`, `slice/find`, `slice/inquiry` and `slice/following` are built (`s-content-port.md`, `s-operations-port.md`, `s-find-port.md`, `s-inquiry-port.md`, `s-following-port.md`), and nothing below any of the three is missing, so they can be built side by side. Understanding waits for steps, contradiction, import and docket; projects for steps, understanding and case-drafts; case preparation, signing, determinations and all of action come after. *Units:* `s-steps`, `s-contradiction`, `s-case-drafts`. **Before the whole code of `slice/import`,** four changes below it: `kernel/provenance`, `intake/fetch` and `intake/capture` ("Intake"), and `slice/public-read` ("Slices"). *Unit:* `s-import-below`. Between the packages a document is now read, found and cited; a deployed copy reads none until there is a composition root, `edge`, screens and an installer ("Nobody's yet").
2. **Readers for `registerRestingReader`** in `substrate/norms`, `time`, `money`, `obligations`, `organisations` and `slice/publication`. No material can be limited afterward until every package named has one, projects among them, in its code; content, operations and inquiry have theirs. *Unit:* `s-resting-readers`.
3. **Before the code of filings and action:** the starter templates, phrasings, evidence standards and legal organizations. The templates wait for no review: each is offered with a label that it needs competent review before filing, until a lawyer has reviewed it (item 393). First `found/jurisdictions` must take a template that nobody has approved, and `slice/filings`' contract must offer one and give its label (below). *Unit:* `s-starter-templates`.
4. **Before a first case is signed:** which member knows a withheld source and what shows a document genuine (`intake/sources`); a clean copy that is the file itself (`slice/case-document`); `found/calc`'s `sameCell`. *Units:* `s-sources2` and `s-before-first-case`.
5. **Before the code of `slice/registers`: where the neighborhoods of Oakland are** (item 400; `3gq50j`). `found/jurisdictions` has the form (`localities`, read by `localityReader`), and only the test profile holds any. Get from public sources, for Oakland first and then the county's other cities: the boundaries of neighborhoods and of council districts, and the address points, each with its publisher, its license, its address and the day it was read; and read again how addresses are written (`address_form`, `NOT_YET_REREAD`). Measure first what a city's points weigh, since a profile is copied for each view and is part of the program: if too much, keep the points apart from the profile, behind the same function. Until then every neighborhood is "undetermined"; a register brought in earlier would stay so, since the street isn't kept. *Unit:* `s-place-data`.

## To decide or assign

Technical, so a session's to settle (item 208).

| What | Recommended |
|---|---|
| `hgsrwd`'s monthly figure of the larger machines: no package has it | A small package of its own |
| `vh3ss6`: two items can stand in a stage that holds one, and no act takes one out | Yes: an act of `substrate/time` that takes an item out, with a reason, kept. Fold it first |
| `nfq5styyf`: `dist/ai-list` still writes Bob an e-mail of each mark (`src/worker.ts`); item 361 (e) wants him told inside Civicsmith | None yet: its means is undesigned |
| `nrepwspw1`: `found/ai-gate` still counts a capture as proper only where a passage in the test showed its address | Bring it to item 374: an address in a held document counts, unless that is confidential |
| A member's own advocacy text, once somebody joins or opens the hidden project that holds it (`rdj7v6`) | It stays with the member who wrote it |

## Kernel

| Package | Owed | By | Blocks | Main |
|---|---|---|---|---|
| `kernel/authority` | Whoever deactivates a member calls `forgetMemberSignIns` | fetch-browser | sign-ins gone at once, not at the next wake | no; the caller is the composition root's |
| `kernel/authority` | Say where a cloned project came from; expunge the reason of `deactivateProject` | projects | nothing | no |
| `kernel/ops` | A refusal passes on the bound or the cell it concerns, and what is wrong with a place's own form (`placeMalformed`) | acquisition, s-content | telling a member which cell or place was wrong | no |
| `kernel/store` | Remove a published file that nothing names | signing | nothing | no; `deleteFile` takes captured and derived files alone |
| `kernel/provenance` | Receipts carry the kind of copy (`as_sent`, `as_shown`), when the member's device says it was taken, and what was left out | browser-tool | a reader knowing how a copy was made; best before the tool's code | no |

## Intake

| Package | Owed | By | Blocks | Main |
|---|---|---|---|---|
| `found/formats` | An unread picture's place names its member; a workbook's cells read by ranges, for one over 20 MB | acquisition | nothing | no |
| `intake/fetch` | `Mandate.covers` is told whether a page is to be read or captured | assistant | reading an address named by the record or a member | no |
| `intake/fetch` | A mandate that refuses an address may say why (only in a confidential document; the member's own) | assistant-search | nothing: the assistant judges first | no |
| `intake/fetch` | Ask whether an address would be taken from a member's browser, without beginning | browser-tool | `ReceivingHost.takesAddress` | no |
| `intake/fetch` | An `http` address taken from a member's own browser, stated as unprotected | browser-tool | giving a page of an `http`-only site | part: `beginOwnBrowserFetch` takes the address; nothing says that it was unprotected |
| `intake/fetch`, `intake/capture` | The same three facts of a copy as `kernel/provenance` | browser-tool | as there | no |
| `intake/acquisition` | Read a register behind a fee as one where Civicsmith fetched it signed in, at a member's act, with their account or the team's (`x05tda`, items 289 and 392 (d)): `isMembersOwn` (`src/recognise.ts`) takes `own_browser` alone. `arrivalsOf` already says `signedIn`, so nothing below stands in the way; `found/readers-civic`'s words for `memberCapture` change with it | records-4 | nothing: such a page stays plain text | no |
| `intake/capture` | `captureUnder` says by which route a document came, where a redirect led, and when an archive took the copy it brought | s-operations | nothing: operations reads fetch's feed of attempts for the first two; a source that went back to an earlier text may go untold where only an archive shows it | no |
| `intake/file-safety` | A feed that tells of a file found unfit before it was ever in use | s-operations | nothing: a look that waits on one asks again, at longest a day later | no |
| `intake/capture` | List the files of an archive for no caller, by its handle | s-content | nothing: an archive nobody asked about reads as lapsed until `carry` is asked again | no |
| `intake/acquisition` | `passageText` gives only the lines a reading places in a rectangle, as its contract says; it gives the whole page | s-content | nothing: content says that the words are wider | no |
| `intake/acquisition`, with `slice/registers`' code | Leave a register's kept file unread (`rowPlaces`' `holds`) | s-content | nothing before registers | no |
| `intake/sources` | `attributionOf` for a member who is away | preparation, signing | only publishing at a set time, which waits until after the beta (item 82), and a large case carried on while its signer is away | no: refused on purpose, with a test |
| `intake/sources` | Keep and give which member knows a withheld source, and what shows a document genuine | case-form, s-inquiry | filling those fields of a case; until then inquiry always reads such a document at the lower letter (`qbvmsv`) | no |
| `kernel/provenance`, `intake/fetch` | `DirectingActKind` gains `import`, and fetch takes it, refusing one signed in (`rsmtt6`). `ImportedEdition.fetch` may be `null`, for a case given as files, and it says whether the edition was shown to be its publisher's | import (c) | `slice/import`: fetching and filing a case | no |
| `intake/capture` | `admitImported` also in a call of the scheduler's, for the member it is done for: it refuses all but a session | import (c) | `slice/import`: filing a large case | no |
| `intake/capture`, `slice/content` | When a document was read again, and when it went out of use | s-inquiry | nothing: inquiry says `null` for when a leg came to stand so | no |

**Rebuilds:** every package with code that keeps a table made from others now offers its rebuild. What still stands before a team can put a copy back is in [`s-capture-rebuild-port.md`](s-capture-rebuild-port.md), "What still stands before a copy can be put back".

## Foundations and the fleet

| Package | Owed | By | Blocks | Main |
|---|---|---|---|---|
| `fleet/browser` | A signed-in body over its bound says so, not "broken off" | fetch-browser | nothing | no |
| `fleet/provider-programs` | Run Step Code, MiMo Code and Oz against the stand-in, and Cursor's program with a key: their adapters were written from what was read alone | s-ai-accounts3 | offering StepFun, Xiaomi and Warp, and a key for Cursor | no; the hosts that give the first three (`static-openapi.stepfun.com`, `mimo.xiaomi.com`, `app.warp.dev`) are blocked in a session |
| `fleet/provider-programs`, `fleet/keyholder` | `Ask` lets a program use its own search, up to a number, and its events give each search's words and results as the program states them | assistant-search | an AI's own search on a plan | no |
| `fleet/ai-tester`, `dist/ai-scorer` | Use `fleet/agent`'s `ADAPTERS` and `instructionsFor` | assistant, s-ai-accounts4 | testing the AI that members will meet; and any AI asked in a provider's program: the tester speaks three forms by key, and no part is offered through an adapter it wasn't tested by | no |
| `found/ai-gate` | Items for judging pairs and for hypotheses; `drawSet` takes the words an AI is told | assistant | what the assistant may propose there | no |
| `found/jurisdictions` | A template with no approver and no review passes its validator (`src/lists.ts` `templateFields`, `src/validate.ts` `templateOf`), and a review says whether a lawyer made it (item 393) | records-4 | any starter template | no: `approved_by` and `approved_at` are required |
| `found/jurisdictions`, data | In the Oakland profile: a kind that thanks, templates and phrasings | action | filings' texts | no |
| `found/jurisdictions`, data | In the Oakland profile: `vote_values`, the words its legislative system writes a vote in, each with its source; and the words by which a register's entries and a seat's place are told apart | s-following | who voted how, from a followed body: until then each vote is left out and says `word_unread` | no: the test profile alone has them |
| `found/jurisdictions`, data | Read Cal. Gov. Code 7928.215 at the source: the officials' demand that a home address or telephone number come down. The official site refuses automated readers. What a search gives of it agrees with the citation, its 48 hours too, but AB 883 (2025) proposed to change that section, and whether it passed was not found | law-limits | nothing: a member reads a citation before relying on it | no; the citation stands as shipped |
| `dist/ai-list`, data | Read the agreements nobody has read, and see what they say of unattended work: Kimi Code, OpenCode's three plans, Tabnine's three accounts, Xiaomi's three and MiniMax's two (`unread` in `facts/plans.json`). And the pages for the plans left out: Kimi Business, Perplexity Enterprise Pro, Fireworks Nexus, the Grok API through Cursor | s-ai-accounts4 | the plans left out; for the others nothing (`k9bwdy`: not clear refuses nothing), though one could turn out to rule the work out | part: 86 kinds of account, with `keyDoor` and unattended work |

## Substrate

| Package | Owed | By | Blocks | Main |
|---|---|---|---|---|
| `substrate/norms`, `time`, `money`, `obligations`, `organisations`; `slice/publication` | A reader for `registerRestingReader`: what rests on a document by no edge | capture2 | limiting any material afterward: it is refused until every package named has one | no; operations, following and inquiry have one (`actsResting`, `followsResting`, `restingReader`); only the contract of projects promises one |
| `substrate/obligations` | Its wake derives an obligation's occurrences at about 5 ms for each event, in one storage operation: measure with real data, and take it in parts if it is long | `s-find` | nothing | no |
| `substrate/time` | An event's stated place may be a street where somebody lives. It is kept as stated until Bob answers `qg9zc2c9d` | law-limits | nothing: the code does what is recommended | depends on the answer |
| `substrate/entities` | Names found by their words | `s-find` | nothing: find reads the whole registry for each page | no |
| `substrate/organisations`, `substrate/time` | Correct a line or a vote already written from a source's row when that row says otherwise later: a seat's end date, a vote changed. Today the later row is passed over, and only an event's date and status move | s-following | nothing: the source's later copy is held and compared | no |

## Slices

| Package | Owed | By | Blocks | Main |
|---|---|---|---|---|
| The screens | Say that some words may stand outside the place where a piece's `wordsWider` is true (a region of a page): whoever quotes it, or shows a leg on it. Find passes it on, and inquiry gives it (`LegShown.wordsWider`, `NarrowerPart.wordsWider`), with the notice of a register's row (`NarrowerPart.useLimit`) | s-content, s-inquiry | nothing | no: no code |
| `slice/operations` | An act that expunges the words a member wrote on a watch, a request, a sweep, a pause or a proposal (titles, descriptions, terms, reasons), on the four grounds and under a hold as `expungeGuideWords` has it (`9vk4q9`, `00hq97`): in its contract first, then its code | s-operations | nothing; before the beta, since such words can't be taken away now | no: no contract has it |
| `slice/following` | The same act for the words a member wrote here: why a follow was stopped, a note on a second look, a proposal's reason (`9vk4q9`, `00hq97`): in its contract first, then its code. A note on a document that is expunged goes with it already | s-following | nothing; before the beta | no: no contract has it |
| `slice/inquiry` | The question one was divided from, for no caller | signing | nothing: `chainOf` serves (`dividedFrom`), in a caller's context | no |
| `slice/case-preparation` | A want for a member who hasn't said whether they know the source; fill the new fields; warn where a publisher's words name a hidden record; give `thinkingOf` the withheld materials; `carry` is waited for, and answers `register_extract` too | case-form, contradiction, signing, s-content | signing a case | no: contract alone |
| `slice/case-preparation` or `slice/case-signing`, with `slice/looks` and `intake/capture` | Before a case is signed, fetch again each part of its pages that an earlier copy stood in for (`PagePart.reused`), and record what came: the same, changed, not to be had, or not tried, with why. A different answer stops nothing. `slice/looks` gives the look its `ratification` authority again (`y120j7`, `arfq6z`, `7senfn`; `s-looks-search-port.md`, "Questions") | records-5 | a signed case that says whether such a part was checked | no: no contract has it |
| `slice/projects` | Its code, which calls `watchInvestigation` with `null` for the transaction, and says which projects are closed, for `registerProjectStanding`; whether a stake can be read, asked before the commit; the ops `keepOwnWords` and `ownWords` (`rdj7v6`), in the first build, worded in `contracts/s-plans-fix-port.md` | signing, plans-fix | preparing a case; any sweep | no: contract alone, without the two ops |
| `slice/steps` | Start a step inside another package's commit | action | nothing: the screen's two acts serve | no |
| `slice/network` | Count work kept as rows (steps, actions, preparing a case) | action, preparation | weeks of work shown whole | no |
| `slice/assistant` | In its code: hand `Chosen.adapter` on whole; use an AI's own search only as `Adapter.search` of its settings says; ask the use `reply` at each step of a run that a reply started, and have `ReplyRuns.on` answer by `estimate`; keep `Chosen.falseAlarms` with the run, for `measuredFalseAlarms` | s-ai-accounts4 | nothing: `slice/ai-accounts` gives each | no: contract alone |
| `slice/registers` | In its code: fill content's `registerRowPlaces` with `rowPlaces`, and take `UseLimit` and `RowPlaces` from content's contract; leave telephone numbers and street addresses out by `contactFinder`, and keep `AddressKept` by `localityReader`, once `s-place-data` is there | s-content, law-limits | citing a register's row | no: contract alone |
| `slice/registers` | In its contract: take `InterestSource`, `StatedInterest`, `InterestRead`, `InterestTurn` and `InterestTurns` from `slice/following`, which declares them now, with two answers more, `covers` and `rowsOf`; `interestSource` gives them, and an interest is read under an order of the kind `follow` that names it | s-following | reading a watched import by itself | no: contract alone |
| `slice/filings` | In its contract: a starter template is offered with no writer named, reviewed or approved; whether a version still needs a lawyer's review is told where templates are listed, read and offered, and on a text prepared from one (item 393) | records-4 | offering any starter template | no: `beforePreparing` says the earlier rule |
| `slice/assistant` | In its code: a look for each search of the open web, given as `s-looks-search-port.md` says under "What `slice/assistant` can now rely on" | looks-search | nothing: `slice/looks` takes it | no: contract alone |
| `slice/assistant` | In its contract: `searchWeb` and `WebSearched` say that a search's words may come from confidential material, and that the screen says so (item 394) | records-4 | nothing | no: it says nothing on this |
| `slice/assistant` | In its contract, then its code: what the assistant writes about a person (a question it surfaces, a suggested version, a proposal) is looked through by `contactFinder` first, so that no telephone number or street is lifted out of a document into a note about a person (`vkn739`, item 400). `slice/inquiry`, `slice/operations` and `slice/following` keep the words given them as they stand, and their code looks for neither | sweep | nothing | no: no contract says so |
| `slice/case-document`, `slice/content`, `slice/case-preparation` | A home address printed in a document that a case carries: whether it is covered waits for Bob's answer to `qnjk2s07v` | sweep | publishing a case with such a document | depends on the answer |
| `slice/plans`, `slice/action` | In their code: `registerReplyFollower`, `takeReminder`, and `registerReplyRuns`, which `slice/assistant`'s `replyRuns` fills | plans-fix | any run for options as a reply is recorded | no: contracts alone |
| The composition root | Bind `AI_PROGRAM_LOAN_PURPOSE` beside `AI_PROGRAM_SIGN_IN_PURPOSE` | s-ai-accounts3 | lending an account whose key is in a provider's program | no |
| The installation | A gateway of its own for searches, set as `slice/web-search`'s `SEARCH_GATEWAY`; its name given to `startWebSearch` with the AI binding | search | a search by Exa that leaves no words in Cloudflare's log | no |
| `slice/content`, then `slice/standing` | A registration that tells of an observation expunged, in the same transaction, as `registerDocumentForgetter` does for a document (`2tmbhk`). `slice/standing` then removes its id from what each question knows; `slice/find`'s selections may want it too | s-standing | nothing: the id left is shown to nobody | no: no contract has it |
| `slice/assistant` | In its code: `standingReading`, the four parts of `StandingReader`, as `s-standing-port.md` says under "Left for others" | s-standing | the assistant's reading of what a standing question turned up; the rest runs without | no: contract alone |
| `slice/action` | In its code: the check of holds answers when asked of a project's id as a bundle, as its contract says | s-standing | a hold over a project keeping that project's standing questions | no: contract alone |
| `slice/content` | `contentWhere` goes on from a position whose document has since been closed to the caller, without telling it from one that never was | `s-find` | nothing: that lane says it is unreadable, and a search from the start serves | no: refused on purpose |
| `slice/bias`, `slice/publication`, `slice/guides`, `slice/following` | Say which of their bundles have text a search may find (`TeamText`), leaving out what fewer may see | `s-find` | nothing: `checkIndex` names them | no |
| `slice/projects` | In its code, find's slot `registerFocus` | `s-find` | searching in a project's focus | no: contract alone |
| `slice/case-drafts`, `slice/docket` | Use `receiveItem`'s `counted`, `boundOfKind` and `fileItem` | sources | nothing | no: no code |
| `slice/import` | Fill `registerAcceptedFindings`, now with `since` | inquiry | accepted findings under a question | no: contract alone |
| `slice/public-read` | `PulledPage` and `readPulledPage` take a case's page too | import (c) | `slice/import`: a case's archives, its manifest's digest and the matter's stake are only there | no: the team's page, the list of cases and the docket alone |
| `slice/projects`, `slice/case-drafts` | Read `questionsChangedAfter` as it now is: `version_expunged` may name no version, and they then read again what they stand on | s-inquiry | nothing | no: contracts alone |
| `slice/restore`, tests | In `whole.cases.ts`: file safety started, and `intake/sources` and `intake/acquisition` with it. Capture is there | capture-rebuild | nothing: each is shown apart, by the store's calls | no |
| `slice/export` | The day a canceled event shows. Render a person's locality: a town or a neighborhood is no address and may be published (`vkn739`, item 400), and is still among what is never rendered | leaks2, law-limits | nothing | no |

## Nobody's yet

| What | Owed | By |
|---|---|---|
| A check over the whole repository | That no op name is held by two packages, since a team with both could not start: two were, and nothing saw it. Looked at by hand on 23 December: 761 names, none held twice | s-inquiry |
| An importer of old records | Have each question written once by an act of `slice/inquiry`: until then one written by the record alone is read and worked on, but is in no list, search or reverse read. And put no member's words in `state_history`, which can only grow, so that nothing there can be expunged | s-inquiry |
| The composition root | Every slot and reader the reports name: `CaptureStart.resting`, `joined` and `everyProject`; `registerConfidentialReader`; `FetchStart.browser`; `startInstance`'s clock; `teamDefaultBarReader`, `stakeReader` and `registerStakeWatcher`; the knockers' key; `AwayCredentials`; the rebuilds, `captureRebuild` and `acquisitionRebuild` among them, and the scheduler's alarm armed once a restoration is completed, which nothing does by itself (`arm`); the two inputs of export and restore, `firstEntry` to `slice/restore` alone, and no other call while `restorationUnderway`; and for acquisition: capture's `forgetters`, `ACQUISITION_READINGS`, `acquisitionRebuild`, `textReader` to `substrate/ties`, `READING_WORK`, `ACQUISITION_ITEMS`, a proposal's work routed, and `packageCode` read; for `slice/content`: `registerRowPlaces`, `registerTranslator`, `registerCited`, `passageReader` to the record, `memberAccounts` to `substrate/policies`, its place among capture's `forgetters`, its own space of derived files, `CONTENT_READINGS` and `contentRebuild`, and processor time enough for a copy of the largest photo stored on its side, once measured; for `slice/operations`: `zone`; its place among capture's `forgetters` and `resting`, with `registerRestingReader` given `actsResting`; `watchedReader` and `standingBehind("watch")` joined with following's; its five slots (`register…`); `OPERATIONS_BUNDLES`, `OPERATIONS_ITEMS`, `STANDING_WORK`, `OPERATIONS_READINGS`, `operationsRebuild`; for `slice/following`: `zone`, `randomness`, `joined`, `activeProject`; its place among capture's `forgetters` and `resting`, with `followsResting`; its five slots; `FOLLOW_BUNDLE`, `FOLLOWING_ITEMS`, `FOLLOW_WORK`, `FOLLOWING_READINGS`, `followingRebuild`; `marksReader` to find's `registerMarks`; `followReader` to `substrate/time`; `publisherRoutes` to `intake/fetch`; `dutyTold` to whoever puts a duty's dates before members; `wordsExpungedUnderHold` of `slice/looks` to `slice/action`'s `registerRemovedUnderHold`; for `slice/find`: its projector on the corpus and on every scope with team text, given with `scopes`; its place among capture's `forgetters`; `findRebuild`, after its sources'; started after every dimension; and before the first search every `TeamText`, `OPERATIONS_TEAM_TEXTS` and content's `observationText` among them, with `registerFocus` and `registerMarks`; for `slice/inquiry`: `hidden`, and `whole`, a context of the scheduler's admitted once after start; `restingReader`, `citedReader`, `purposeWordsReader` and `questionCheck` to their slots; `bindQuestionOpener` for contradiction and understanding; for `slice/standing`, started after find: `awayCredentials`, `questionCheck`, `positionReader` and bias' order of work; its place among capture's `forgetters`; `STANDING_ITEMS`; `standingWatches` to following's `registerStandingQuestions`; `standingReading` to `registerStandingReader`, before the scheduler starts | all |
| `edge`, `edge/words`, `ui/shell`, `ui/screens` | Words for every code, find's `index_being_made` among them, and for `slice/standing` its three kinds of item with their eight codes, a look that was not made, and `reader_failed`; a run's search of the web by its three outcomes, since one that gave results is `partial` in the log (`s-looks-search-port.md`); the `/give` page; `doubtfulWords` before a member connects; `finishSignIn` with `{ inProgram }` on the return page; the keyholder's two limits; what each search engine keeps; that the assistant's searches may use words from confidential material (item 394), before it first searches; the label of a starter template no lawyer has reviewed (item 393); that a question reopened may first ask, as one taken up does, whether the member means to name a person (`reopenQuestion`); that a file tool's budget doesn't count its tests, lists and hourly figures; who may be named first after a copy is put back, and `letInNotices` in every administrator's queue; `way_ended`, and the owner's switch for runs that a reply starts (`reply`) beside the one for standing questions | s-ai-accounts4, browser-tool, provider-programs, sources, search, file-safety2, first-in |
| The installer and `dist/bundler` | The keyholder built by `releaseOf` and nothing else; the images made in the team's account, with the shell off, and with `--build-arg NODE=node24` for DeepSeek Harness and Kimi Code; hashes for programs given only as a file; 16 providers told to Cloudflare's gateway; the gateway for searches, its logging off; a copy meant to be put back may have its claim installed | keyholder, ai-accounts2, ai-accounts3, search, first-in |
| `app/browser-tool` | The tool's entry, pages and store packages. In no store until Bob says so (item 377) | browser-tool |
| The starter templates (3 above) | The list, with where the old repository holds each, is in `contracts/s-plans-fix-port.md` | plans-fix |
| Trials on real things | Providers' programs on Cloudflare; the tool in Firefox, Safari and Edge; the team's browser with `intake/fetch` | keyholder, browser-tool, fetch-browser |

## Only Bob can do

Moved here on 23 December from the handoff of the day before. None is needed yet.

- Find a lawyer to review the starter letters. Until one has, each keeps its label (item 393); nothing waits for it.
- Before the first release: read the seven procedure guides, the consent decree motion first, and have a lawyer check the points in [`b7-guides-port.md`](b7-guides-port.md).
- Make the key that signs the list of AIs. Set the pass marks after the first measuring run (`found/ai-gate`).
- Open trial accounts with AI providers, OpenAI first (item 335).
- Allow `registry.cloudflare.com` in the environment when our container images are to be built and pushed; none ever was. The environment's token may use containers, but only a test he approved has.
- Allow `bos.alamedacountyca.gov`, where Alameda County's Board site has moved, if its pages are wanted again. Oakland's Legistar refuses automated readers.

## Older points, from the handoffs before 23 December

Not checked against `main` unless said so; whoever builds the package checks first. The earlier reports also hold tables, "Left for other packages", which this page doesn't gather: `integration-slices-pub.md`, `integration-slices-l0.md`, `integration-case-tools.md`, `integration-below7.md`, `integration-new5.md`, `integration-ai-tests.md` and `integration-ai-routes.md` here, and `../below/integration-below6.md`.

| What | Owed |
|---|---|
| `found/calc`, **before a first case is published** | `sameCell`'s two cases: a text field that reads as a number (`007` and `7`), and a number written for another locale (`integration-case-tools.md`). Its third point, the project id's form, is done |
| Before a first case is published | A clean copy that is the file itself (`../contracts/integration-contracts-l45.md`) |
| `dist/ai-scorer` | Publishing the gate's retired sets, and each result with its interval (`17dm6j`; `ai-scorer-port.md`) |
| `slice/assistant`, `fleet/agent` | For OpenAI: no scoring or classifying of people, and an opaque id for each member (`../survey/i-openai.md`) |
| `slice/registers` | Before its code, measure whether a whole federal cycle fits the store (`../contracts/registers.md`) |
| `kernel/record` | A write that cites 12,000 distinct targets reads each once: measure with real data |
| The task feed; the owner of questions | Tell every administrator of a pending signing key; register the check for question runs (item 267 (6), (7)) |
| The composition root | `limits.subrequests` above 20,000, after checking Cloudflare's maximum, or `readyEdition` made resumable; the door's caller-source key by `registerSourceKey` before serving (item 269) |
| Checks against real things | The four export renderings against their published standards; `intake/fetch` against one page, Drive link, archive and timestamp; the scanner images; memory in a deployed Worker; a named key at Cloudflare's gateway. At the first deployment, from outside Cloudflare: that a container's direct request names nobody, with interception off (`../../../harvest/measurements/container-headers/RESULT.md`) |
| To tell Bob, not known to have reached him | The assistant loses a login when its member signs out; turning archive saves off drops those waiting; there is no built-in AI until the founder answers; and decisions 4, 5, 7 and 8 of `../below/integration-below6.md` |
| The population maps | About 15 maps not run since items 352 to 356; the check is slow. `wave6-mission-values-requirements` exceeds its group bound, which is accepted |

## The canon, still to fold

- Whatever `vh3ss6` is decided to be, above. `h4q6j7` doesn't say what holds for a search an AI makes by itself (item 372 (10) (d)): a word there once it has been tried.
- `rjqgja` says that every document relied on travels whole, with two exceptions, and doesn't name a third that stands: a register's kept file, of which a case carries the cited rows alone (`razm7v`; item 399 (1)). The other exception of item 396 (a), a document that donor rows came from, is gone: it travels whole (`p454x5`).
- What capture reuses of a page's parts, and for how long, has no entry (item 308; `../../foundations/port/html-capture-port.md`, technical 2). Fold it with the check at signing ("Slices", `slice/case-preparation`).
- Citations to add in each package's next change: `tool/browser-capture` `r3y9ev`; `slice/projects` lists `rdj7v6`.
- `251ejq` says "one adapter per provider". The contracts have one for each form in which a provider is asked, named for each way of a plan (`s-ai-accounts4-port.md`, "Questions").
