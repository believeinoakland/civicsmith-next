# What the units of 22 December leave for other packages

Gathered on 22 December 2026 from the merged reports named below and the porting session's notes, and checked against `main` at pull requests 257 to 259. "Main" says whether `main` already has it: **no**, **yes**, or **part**. A package with a contract and no code is said so. A unit named in the last column is under way or next; look there first.

Reports, by short name; those marked (c) are in [`contracts/`](../contracts/), the others here: `capture2`, `sources`, `fetch-browser`, `capture-browser` (its verify report), `browser-tool` (c), `provider-programs`, `keyholder` (`s-keyholder-programs`), `ai-accounts2` (`s-ai-accounts2`), `assistant` (c), `inquiry` (`contract-inquiry-operations`, c), `preparation` (`case-preparation`, c), `projects` (c), `signing` (`contract-case-signing`, c), `action` (`contract-action`, c), `contradiction` (`disclosed-contradiction`), `leaks2` (`s-leaks2`), `case-form` (`s-case-form`).

## What blocks the most

1. **The code of `slice/content`** (`s-content`, next). `intake/file-safety` and `intake/acquisition` now have theirs. `inquiry` waits on content, and `understanding`, `contradiction`, `projects`, `case-preparation` and `case-signing` on inquiry.
2. **A place in a published case for carried outcomes and for a determination** (`slice/case-document`; `s-case-form2`). Nobody should sign a first case before it is settled.
3. **An owner for the record's edge kind `cites`:** settled. `kernel/record` registers it itself and offers it as `CITES` (`s-assistant-search`).
4. **`intake/capture`'s `OwnerRebuild`**: every other owner has its own (`s-restore-owners`), and no team's copy can be put back until capture offers one.

## Kernel

| Package | Owed | By | Blocks | Main |
|---|---|---|---|---|
| `kernel/record` | Register the edge kind `cites` | action | the code of determinations, action and plans | **yes**, `CITES` (`s-assistant-search`) |
| `kernel/record` | Offer an `OwnerRebuild` for `edges`; make the key of its opaque lists in a copy put back | restore, leaks2 | putting a copy back | **yes** (`s-restore-owners`) |
| `kernel/ops` | A refusal may carry when to ask again, and what is wrong with the browser (decided: yes) | fetch-browser | telling a member why a sign-in is refused | **yes**, `RefusedWhy.browser` and `.askAgain` (`s-assistant-search`); `intake/fetch` fills them |
| `kernel/ops`, `kernel/credentials` | A run over the team's record alone; a run opened with no session | assistant | asking outside a question; exploring | **yes** (pull request 257) |
| `kernel/authority` | Whoever deactivates a member calls `forgetMemberSignIns` | fetch-browser | sign-ins gone at once, not at the next wake | no; the caller is the composition root's |
| `kernel/authority` | Say where a cloned project came from; expunge the reason of `deactivateProject` | projects | nothing | no |
| `kernel/authority` | A project's stake read for no caller, and word when it changes | projects, signing | `showStake` | **yes** (`stakeReader`, `registerStakeWatcher`, pull request 254) |
| `kernel/instance` | The team's default bar | projects | `DefaultBarReader` | **yes** (pull request 254) |
| `kernel/authority` | The count of confidential material a departing member holds | projects | item 357 (c) | **yes** (`MemberPauses.confidential`) |
| `kernel/store` | Remove a published file that nothing names | signing | nothing | no; `deleteFile` takes captured and derived files alone |
| `kernel/provenance` | Receipts carry the kind of copy (`as_sent`, `as_shown`), when the member's device says it was taken, and what was left out | browser-tool | a reader knowing how a copy was made; best before the tool's code | no |

## Intake

| Package | Owed | By | Blocks | Main |
|---|---|---|---|---|
| `intake/file-safety`, `intake/acquisition` | Their code | inquiry, capture2 | content, and all above it | **yes** (`s-file-safety`, `s-acquisition`) |
| `found/formats` | An unread picture's place names its member; a workbook's cells read by ranges, for one over 20 MB | acquisition | nothing | no |
| `kernel/ops` | A refusal passes on the bound or the cell it concerns | acquisition | telling a member which cell or place was wrong | no |
| `intake/fetch` | Where a member types `https` and the site has only `http`, fetch over `http`, marked and at C at most (item 348 (b)) | item 375 (3) | nothing | no; `s-small-fixes` |
| `intake/fetch` | `Mandate.covers` is told whether a page is to be read or captured | assistant | reading an address named by the record or a member | no |
| `intake/fetch` | Fill `browser` and `askAgain` where an op of its refuses for the browser (`beginSourceSignIn` and what follows it); its comment at `BrowserRefusal` says that `kernel/ops` passes on nothing but the code, which is no longer so | assistant-search | telling a member why a sign-in is refused | **yes** (`s-assistant-search`) |
| `intake/fetch` | A mandate that refuses an address may say why (only in a confidential document; the member's own) | assistant-search | nothing: the assistant judges first | no |
| `intake/fetch` | Ask whether an address would be taken from a member's browser, without beginning | browser-tool | `ReceivingHost.takesAddress` | no |
| `intake/fetch` | An `http` address taken from a member's own browser, stated as unprotected | browser-tool | giving a page of an `http`-only site | part: `beginOwnBrowserFetch` takes the address; nothing says that it was unprotected |
| `intake/fetch` | The day-end timestamp; the archive fallback's figures; `http` | preparation, inquiry | code of operations and case preparation | **yes** (pull request 242) |
| `intake/fetch`, `intake/capture` | The same three facts of a copy as `kernel/provenance` | browser-tool | as there | no |
| `intake/capture` | Forget both sign-ins of a page finished through a second one (`etn4a5`) | capture-browser | nothing | no; `s-small-fixes` |
| `intake/capture` | `OwnerRebuild` for its four tables made from others, and for `file` and `file_given`, which never leave | found while writing this | **putting any copy back**, and scanning its files again | no; a unit of its own (`s-restore-owners-port.md`, "Landing") |
| `intake/sources` | `attributionOf` for a member who is away | preparation, signing | publishing at a set time, which waits until after the beta (item 82) | no: refused on purpose, with a test |
| `intake/sources` | Keep and give which member knows a withheld source, and what shows a document genuine | case-form | filling those fields of a case | no |
| `intake/file-safety` | "Ten" fleet members reads nine | keyholder | nothing | no: one citation in its contract; for `s-file-safety` |

**`OwnerRebuild` on `main`:** none of `intake/file-safety`, `acquisition`, `sources` and `fetch` offers one. `sources` and `fetch` need none: no table of theirs is made from others. File safety needs none either. Acquisition offers `acquisitionRebuild`. Every other owner whose tables are made from others offers one (`s-restore-owners`).

## Foundations and the fleet

| Package | Owed | By | Blocks | Main |
|---|---|---|---|---|
| `fleet/archive-worker`, `fleet/file-scanner` | "Ten" fleet members reads nine (`sppjdb`) | keyholder | nothing | no; `s-small-fixes` |
| `fleet/browser` | A signed-in body over its bound says so, not "broken off" | fetch-browser | nothing | no |
| `fleet/provider-programs` | A way to give a key to a program (Amp, Cursor, Devin, Tabnine); Factory and Warp; the own programs of DeepSeek, JetBrains, Kimi Code, OpenCode, Poe, StepFun and Xiaomi | ai-accounts2, item 313 | "full AI provider support" in the first build | **yes** (`s-ai-accounts3`) |
| `fleet/provider-programs` | Run Step Code, MiMo Code and Oz against the stand-in, and Cursor's program with a key: their adapters were written from what was read alone | s-ai-accounts3 | offering StepFun, Xiaomi and Warp, and a key for Cursor | no; the hosts that give the first three (`static-openapi.stepfun.com`, `mimo.xiaomi.com`, `app.warp.dev`) are blocked in a session |
| `fleet/agent` | Name no model where `modelTaken` is false | provider-programs | nothing | **yes**, in its contract |
| `fleet/agent` | Take `Chosen.door`; name its adapters as `CallForm` does | ai-accounts2 | a call by key | **yes**, in its contract (`AiAsked.door`, `s-ai-accounts3`) |
| `fleet/provider-programs`, `fleet/keyholder` | `Ask` lets a program use its own search, up to a number, and its events give each search's words and results as the program states them | assistant-search | an AI's own search on a plan | no |
| `slice/ai-accounts`, `dist/ai-list` | The adapter's settings say whether the AI searches by itself in that form, and whether its results are handed over | assistant-search | an AI's own search | no |
| `fleet/ai-tester`, `dist/ai-scorer` | Use `fleet/agent`'s `ADAPTERS` and `instructionsFor` | assistant | testing the AI that members will meet | no |
| `found/ai-gate` | Items for judging pairs and for hypotheses; `drawSet` takes the words an AI is told | assistant | what the assistant may propose there | no |
| `found/jurisdictions`, data | In the Oakland profile: a kind that thanks, templates and phrasings | action | filings' texts | no |
| `dist/ai-list`, data | Each plan's `keyDoor`, and whether it allows unattended work, with the provider's words (item 376) | ai-accounts2 | a plan connected by key; listing a plan: a list that leaves the answer out is refused whole | no; the form is there (`ListedPlan.unattended`), and the values are `UNATTENDED-RESULT.md`'s, whose "silent" rows still lack the pages read |
| `dist/ai-list` | Tell Bob of marks inside Civicsmith (`nfq5styyf`) | leaks2 | nothing yet | no; its means is undesigned |

## Substrate

| Package | Owed | By | Blocks | Main |
|---|---|---|---|---|
| `substrate/norms`, `time`, `money`, `obligations`, `organisations`; `slice/publication` | A reader for `registerRestingReader`: what rests on a document by no edge | capture2 | limiting any material afterward: it is refused until every package named has one | no; only the contracts of inquiry, operations and projects promise one |
| `substrate/time` | An act that takes an item out of a stage, with a reason (recommended) | leaks2 | nothing | no; no entry asks for it |
| `substrate/obligations` | `arisingIn` for the scheduler | `contract-plans` | a matter's promises met, in plans | no |

## Slices

| Package | Owed | By | Blocks | Main |
|---|---|---|---|---|
| `slice/content` | Its code; the law's notice beside a register's row; feeds with no row number | inquiry, leaks2 | inquiry, find, operations | no: contract alone |
| `slice/inquiry`, `slice/operations` | Their code; positions by `positionShown` or the clock | leaks2 | steps, contradiction, projects, following | no: contracts alone |
| `slice/inquiry` | The question one was divided from, for no caller | signing | nothing: `chainOf` serves | no |
| `slice/case-document` | A place for carried outcomes and for a determination | action | **signing a first case** | no; `s-case-form2` |
| `slice/case-document`, `basis`, `case-checker` | A withheld source, self-attested documents, accepted work, bias debt, the clause of `hour_told` | preparation, contradiction | case preparation's code | **yes** (pull request 258) |
| `slice/case-document`, `basis` | Look for what is left of the rule that a withheld source at D counts only beside an independent leg (item 367 (a); `dd0nv6` holds only where the one who vouches isn't named) | notes | signing a first case | not checked; `s-case-form2` |
| `slice/case-preparation`, `case-signing` (contracts) | A later edition keeps the level last published for the same observation (item 371 (a); `nedac037f`) | notes | their code | no; `s-case-form2` |
| `slice/case-preparation` | A want for a member who hasn't said whether they know the source; fill the new fields; warn where a publisher's words name a hidden record; give `thinkingOf` the withheld materials | case-form, contradiction, signing | signing a case | no: contract alone |
| `slice/bias`, `slice/registers` | Feeds of what changed | preparation | voiding a held case | **yes** for bias; registers' in its contract (`rowsMovedAfter`) |
| `slice/publication` | Tell what it removed under a hold (`nezfkmx1t`) | case-form | action's list of removals | no; `s-case-form2` |
| `slice/publication` | An order against a whole edition is no ground to delete the next | notes (item 366) | nothing | **yes** (pull request 258) |
| `slice/publication`, `network`, `guides` | `OwnerRebuild` | restore | putting a copy back | **yes** (`s-restore-owners`), with who gets in first (`9w0rm1`) and the files of imported cases |
| `slice/public-read` | `OwnerRebuild` for `kept` | restore | putting a copy back | **yes** (the same) |
| `slice/projects` | Its code; whether a stake can be read, asked before the commit | signing | preparing a case; any sweep | no: contract alone |
| `slice/steps` | Start a step inside another package's commit | action | nothing: the screen's two acts serve | no |
| `slice/network` | Count work kept as rows (steps, actions, preparing a case) | action, preparation | weeks of work shown whole | no |
| `slice/looks` | The authority `ratification` has no user | signing | nothing | no |
| `slice/looks` | A look that a run searched the open web, whose subject has no words (item 383, `arfq6z`): the engine and the outcome in its detail, and no two such looks at one subject | search | **every search of `slice/assistant`'s** | no |
| `slice/ai-accounts` | The adapter belongs to a plan, not to an AI | assistant | every plan through a program or the keyholder | no |
| `slice/ai-accounts` | Whether unattended work is allowed, on every plan (item 376), in place of `whilePresent` | item 376 | listing a plan | **yes** (`ListedPlan.unattended`, `s-ai-accounts3`) |
| `slice/ai-accounts` | A read of a run's AI's measured false alarms | assistant | saying how often it is wrong | no |
| `slice/ai-accounts`, `slice/assistant` (contract) | An account's use for runs at a reply, off until its owner switches it on; and `slice/plans`' `registerReplyRuns` filled | plans-fix | any run for options as a reply is recorded | no |
| `slice/assistant` (contract) | Say `present` at each step; pass on `Chosen.door`; the run's keeper puts the opening into `request_capture` itself | ai-accounts2, fetch-browser | its code | **yes**, in its contract (`attendRun`, `s-ai-accounts3`) |
| The composition root | Bind `AI_PROGRAM_LOAN_PURPOSE` beside `AI_PROGRAM_SIGN_IN_PURPOSE` | s-ai-accounts3 | lending an account whose key is in a provider's program | no |
| `slice/assistant`, `fleet/agent` (contracts) | Which engine searches, an AI's own search, and addresses from held documents (items 373, 374, 382) | notes | its code | **yes** (`s-assistant-search`, `s-search`) |
| `fleet/keyholder` | A provider row for Brave's search, as `s-search-port.md` gives it; `providers` and the package's words then speak of a service that is no AI | search | an engine reached by a key | **yes** (`s-search`) |
| `slice/ai-accounts` | A use for runs that recording a reply starts, off until the account's owner switches it on (`AccountUses`, `UseAsked.use`) | search, plans | `slice/assistant`'s `replyRuns` | no |
| The installation | A gateway of its own for searches, set as `slice/web-search`'s `SEARCH_GATEWAY`; its name given to `startWebSearch` with the AI binding | search | a search by Exa that leaves no words in Cloudflare's log | no |
| `slice/find` | A read of which things a call may still see | `s-runs-standing` | standing questions' news | no: contract alone |
| `slice/case-drafts`, `slice/docket` | Use `receiveItem`'s `counted`, `boundOfKind` and `fileItem` | sources | nothing | no: no code |
| `slice/import` | Fill `registerAcceptedFindings`, now with `since` | inquiry | accepted findings under a question | no: contract alone |
| `slice/export` | The day a canceled event shows; `listExported` with registers; the files of imported cases | leaks2, case-form, notes | nothing; the files go with `s-restore-owners`, before `slice/import`'s code | no |

## Nobody's yet

| What | Owed | By |
|---|---|---|
| The composition root | Every slot and reader the reports name: `CaptureStart.resting`, `joined` and `everyProject`; `registerConfidentialReader`; `FetchStart.browser`; `startInstance`'s clock; the knockers' key; `AwayCredentials` | all |
| `edge`, `edge/words`, `ui/shell`, `ui/screens` | Words for every code; the `/give` page; `doubtfulWords` before a member connects; `finishSignIn` with `{ inProgram }` on the return page; the keyholder's two limits | browser-tool, provider-programs, sources |
| The installer and `dist/bundler` | The keyholder built by `releaseOf` and nothing else; the images made in the team's account, with the shell off; hashes for programs given only as a file; 16 providers told to Cloudflare's gateway | keyholder, ai-accounts2 |
| `app/browser-tool` | The tool's entry, pages and store packages. In no store until Bob says so (item 377) | browser-tool |
| `hgsrwd`'s monthly figure of the larger machines | A package or op of its own | inquiry |
| A member's own advocacy text and its check (`rdj7v6`) | In the first build. `slice/filings` checks it (`checkOwnWords`); keeping it is `slice/projects`', whose contract lacks the op: worded in `contracts/s-plans-fix-port.md` | action, plans-fix |
| The starter templates, with their phrasings, evidence standards and legal organizations | In the first build. The list, with where the old repository holds each, is in `contracts/s-plans-fix-port.md` | plans-fix |
| Trials on real things | Providers' programs on Cloudflare; the tool in Firefox, Safari and Edge; the team's browser with `intake/fetch` | keyholder, browser-tool, fetch-browser |

## Only Bob can do

Moved here on 23 December from the handoff of the day before. None is needed yet.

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
| `slice/ai-accounts`, `fleet/provider-programs` | A member's sign-in that must end without its holder (`ai-routes-verify.md`) |
| `dist/ai-scorer` | Publishing the gate's retired sets, and each result with its interval (`17dm6j`; `ai-scorer-port.md`) |
| `slice/assistant`, `fleet/agent` | For OpenAI: no scoring or classifying of people, and an opaque id for each member (`../survey/i-openai.md`) |
| `slice/following`, `slice/operations` | Following compares datasets over the memory bound, and text neither JSON nor delimited: work owed, not a limit. An administrator sets how often the team's own watch runs, touching no project's (item 340 (a)) |
| `slice/registers` | Before its code, measure whether a whole federal cycle fits the store (`../contracts/registers.md`) |
| `kernel/record` | A write that cites 12,000 distinct targets reads each once: measure with real data |
| The task feed; the owner of questions | Tell every administrator of a pending signing key; register the check for question runs (item 267 (6), (7)) |
| The composition root | `limits.subrequests` above 20,000, after checking Cloudflare's maximum, or `readyEdition` made resumable; the door's caller-source key by `registerSourceKey` before serving (item 269) |
| Checks against real things | The four export renderings against their published standards; `intake/fetch` against one page, Drive link, archive and timestamp; the scanner images; memory in a deployed Worker; a named key at Cloudflare's gateway. At the first deployment, from outside Cloudflare: that a container's direct request names nobody, with interception off (`../../../harvest/measurements/container-headers/RESULT.md`) |
| To tell Bob, not known to have reached him | The assistant loses a login when its member signs out; turning archive saves off drops those waiting; there is no built-in AI until the founder answers; and decisions 4, 5, 7 and 8 of `../below/integration-below6.md` |
| The population maps | About 15 maps not run since items 352 to 356; the check is slow. `wave6-mission-values-requirements` exceeds its group bound, which is accepted |

## The canon, still to fold

- `pcrrbz`'s `why`, and in `7z23py` the device that cannot check for a hold: folded (`c0c6kpkd0`, `ck4n3caxv`).
