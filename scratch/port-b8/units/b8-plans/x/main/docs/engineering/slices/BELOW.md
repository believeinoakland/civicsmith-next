# What intake and the slices need changed below them

The changes the seven surveys (`survey/a-` to `g-`) ask of packages already merged, joined and decided by the porting session under Bob's delegation (harvest map §6 items 208, 243; recorded in item 311). They are made, tested and merged before any slice's contract that relies on them. Survey row numbers are given so a builder can read the evidence. Nothing is installed anywhere, so no stored data needs migrating; a table may simply change.

Two rules hold for all of them: **a kernel change is additive unless the row says otherwise**, and **a slot that nobody has filled refuses or withholds; it never lets through**.

## Where it stands (22 December 2026)

- **Wave 1, U1 to U6: done**, merged to `main`. Report: `below/integration-below.md`, with what it left open.
- **Wave 2, all eight units: done**, merged to `main` by the pull request of `claude/below2`: find, the feed's items, projects and the record; then ties and time, money and organisations, norms, obligations and analysis. Report: `below/integration-below2.md`.
- **Also on `main`:** the grade order in `kernel/grammar`, and the content address in `found/passages`.
- **Left**, in no unit yet: the last section below.

Each row of wave 2 below says **done** or **to do**.

## Wave 1: the kernel

### U1 `kernel/record`
1. **Use** (A K1). `registerUseReader(record, reader)`, one reader, filled by `intake/file-safety`: given a held bundle's document and its files' digests it answers `released` or `held` with a code. `HeldBundle` gains `inUse`; `readPassage` refuses `document_not_in_use`, judged after sight, so an unseen document still reads `passage_unknown`. A bundle with no large file is in use. While no reader is registered, a bundle holding a large file is not in use (fail closed). Reading a fact already held is never refused for this; only a new citation is, by its owner. The answer can be withdrawn, so nobody stores it.
2. **Which held file is the capture** (B K2). A version states which of its files is the captured original, so a passage reader need not guess.
3. **Per-file sight** (harvest map item 298). `readFile` answers a bundle's file only where the caller may see what the file gives: the owner of a bundle type registers, for its files, the passages, documents or rows a file names, and the record withholds a file naming one the caller may not see. `substrate/norms` declares its own files' references in the same change.
4. **A reader of the change feed across scopes** (C 3.4 #4): a projector's reader the composition root gives one consumer, over a named scope and each project's, carrying creation, release, restriction, purge and expunging.
5. **Focus** (G C4). The owner of a team-wide bundle type may state the project the bundle names as its focus; a reader answers it (`null` when none, a refusal when the owner cannot say) for the litigation hold's check.
6. **Causes.** No new cascade cause: `source_status` covers a use withdrawn and a source identified (A K8), `upstream_retraction` an edition superseded or withdrawn (E C5). Say so in the causes' doc comments.

### U2 `kernel/store`
1. **The blob role** (A K2, E C4; `ddhejm`): put by digest (whole and in parts), has, size, read a range, delete for expunging. Two stores, captured and published, are two handles of one type and never mixed; neither names an instance in code (`t2p8sy`). The composition root binds them. One function composes a key (B F6), so the fleet's workers and the main program agree.
2. **Export classes** (E C1, items 264 and FOLLOW-UPS 8): each declared table states its class (exported, administrators only, never) and, where derivable, from what. One consumer named by the composition root reads a scope's declared tables, their classes, rows in key order from a position, and tombstones. A table that states no class is a defect at declaration; state one for every table already declared in the kernel and the substrate.
3. **A lease by key** (A K9): a claim on something that is not a bundle, with an expiry.
4. **Full text** (B K5, C 5): prove with tests in workerd that a declared full-text table can be written, matched, purged and expunged, the expunged words gone from the index's own tables; if they cannot be shown gone, provide the rebuild that makes them so.

### U3 `kernel/ops`, `kernel/credentials`, `kernel/authority`: what an assistant's run may do
1. **A run's sight** (F B1; `4d7cme`). An AI credential is for one run, and the resolved caller carries the run's context. The sight producer answers no project and no skeleton for a run over a question, and only its own project for a run over a project, still within what its member may see. A credential with no run sees no project.
2. **What an op tells a model** (F B2). An op that admits the assistant's class states its purpose and its arguments' shape as data; `describeOp` and `offered` answer them. An op admitting that class without them is a defect at declaration; state them for the ops already declared.
3. **The assistant's gate** (F B3). One registered gate, asked at admission for every call of the assistant's class, before the parser: is the run live, is this op among those its part may use, is a bound spent. With no gate registered the class is refused.
4. **Keep-away** (F B4). A slot in `kernel/authority` for the projects kept from AI, taken out of an assistant's sight, and whether the whole team is, refusing the class. Unreadable refuses.
5. **Opening a run** (F B9): for a member, in that member's own call; short-lived bearers of the one run credential, one per segment. A minted secret is never answered to a session (F Q5).
6. **The question check** (F B10): the slot the contract speaks of and does not offer.
7. **The member's browser** (A K5; `dn5xhj`, `m3nvka`). The door reads the request's browser identification and carries it on the context for the interface's class only. It is never an op's argument.

### U4 `kernel/credentials`: secrets that must be read back
1. **Sealed secrets** (A K4, F B11): keep a secret encrypted under a key the composition root binds; list without it; open it for one call, only to the package that owns its purpose; destroy it. Uses: a source's login, a file safety tool's key, a provider's sign-in token.
2. **Confirming a password** (F B12): a package may ask that the caller confirm their own password for an act.

### U5 `kernel/work`, with the substrate's receivers
1. **Several proposals for one request** (F B5): each has its own opaque id, `Acceptance` names the proposal, and a second no longer replaces the first. All receivers in the substrate change with it (money, time, analysis, organisations, obligations, norms, ties).
2. **A proposal with no request** (F B6), from a run a member started directly.
3. **The member's hand-over at registration** (F B7), so a route that restarts can still hand over.
4. **A machine draft's mark** (F B8; `711200`): the draft's id and whether the text was edited, one shared shape.

### U6 `kernel/provenance`
1. **On whose behalf** (A K3 (a), C 3.4 #5; `dn5xhj`, `y1p6hn`): the member a fetch presented as and what directed it (a request, sweep, follow, run or none), the latter shown only to a caller who may see that act, else "under standing intent".
2. **The address actually fetched**, beside the document's (A K3 (b)).
3. **Where received material came from** (A K3 (c)): the giver as stated, or an unnamed sender with the receipt, never the capturing member in the giver's place.
4. **Signed in as** the member, the team, or not (A K3 (d)).

## Wave 2: after the last survey

- **Done.** `kernel/dimension`: find's read shape (C 3.1), with `found/query`. Every dimension declares it: money, time, organisations, obligations, contracts, ties, analysis, and norms for its four layers.
- **Done.** A kernel home for the feed's item type (C 3.3, G C5): `kernel/notice`.
- **Done.** `kernel/authority`: a project's counsel mark, kinds of work, stake (G C3); a reader of a project's owners and of who administers (C 3.4 #8); a project's confidentiality for analysis' fence (item 301), which is `projectFence`.
- **The content address and the grade order are on `main`**; the grading method is `slice/basis`'s contract (E C2, C3).

## Wave 2: the substrate

- **Done.** Every owner that accepts a citation asks `inUse` and `readPassage` at the write (A K1, B K1), and says so where the record cannot place the passage. Ties asks `inUse` before it reads a document's text (wave 1).
- **Done.** `ties`: a slot for a document's text (A K6, B S1). `entities.resolve`, `time.recordDatedFacts`, `ties.recordFileMemberships` admit the scheduler (B K3).
- **Done.** `obligations`: `TriggerAsk` gains `ref` (G C1). `time`: a due date asked at a venue (G C2); a window on its event read (item 300), which obligations does not use yet (below).
- **Done.** Comments that name a wrong filler: `policies`' `member_account` is `slice/content`'s (C T1); `analysis`' `CaptureReader` is `intake/file-safety`'s (A 3.1).
- **Done.** `norms`: tell "no newer capture" from "history not read" (`historyRead`, `pr6j14`).

## Added by survey D (22 December 2026)

- **Done.** `kernel/authority`: `projectFence` (open or fenced, for a project a caller may or may not learn of), which answers item 301; `projectReader`, which the composition root is to register in `kernel/record`'s slot (until then every release is refused); a lister of all projects for the scheduler; `positionReader`, joined as participation and not as sight.
- **Done** (it was a defect). `substrate/money`, `organisations` and `analysis` read "joined participant" (`tzr9r5`) from sight, and an administrator's sight holds every discoverable project, so one who never joined could switch its detectors, patterns and checks. They now ask `positionReader`.
- **Done.** `kernel/record`: a feed of every cascade set off in a scope, replayed by the owners of other scopes; time's own feed is retired. A reader of an address's newer documents (`SURVEY.md`). Expunging a document's history.
- **Done.** `kernel/dimension`, `substrate/traverse`: an inquiry on the walk, so hunches are walked only in theirs. Ties answers no proposed placement to a walk.
- **On `main`.** `kernel/grammar`: the grade order (`gradeRank`, the weaker of two), so `slice/basis` is pure.
- **Done.** FOLLOW-UPS' table and six contract comments: the hypothesis test's filler is `slice/understanding`; `registerProjectConcerns` is `slice/projects`'.

## Left, in no unit yet

- **Done.** `kernel/store`: the litigation hold an expunging proceeded under, on the act and its tombstone (`5qbxm3`); the hold check's answer outside a purge (`askHold`).
- **Done** (`claude/below4`). `kernel/store`: tombstones read by table and key (`tombstonesFor`).
- **Done** (`claude/below4`). `kernel/record`: a passage reader answers `ExtentBounds`: yes, no with the figure (`5fyehr`), or cannot tell with the level and reason (`g89895`). `kernel/ops` passes on `outside` and `heldFor` (`b1pq6n`).
- **Done** (`claude/below4`). `kernel/record`: a projector for each consumer, a bundle as a given version held it, and the writer on the feed; `PurgedBundle.openToTeam` is gone. `kernel/provenance`: a signed-in fetch that a run made.
- **Done** (`claude/below4`). `kernel/authority` and `kernel/credentials`: the readers that fetch, network, public-read and the assistant need; a wrong password at any confirmation counts towards the sign-in pause; recovery codes and reset links ask for the password. `kernel/work`: the one shape of setting a proposal aside.
- **Done** (`claude/below4-substrate`). Every dimension that cites: `outside` and `heldFor` in its refusals, and a bound's level and reason in its marks; the comments that say neither is told then go. Entities' `PassageJudge` carries `bounds`; analysis' `reader_cannot_tell` gives way to it.
- **Done** (`claude/below4-substrate`). `substrate/money`, `time`, `ties`, `organisations`, `obligations`, `analysis`, `norms`: an op that sets a proposal aside, in work's shape (`parseSettingAside`), beside each op that accepts one. It keeps who, when and why; the open read leaves the proposal out and the accepting op refuses it.
- **Done** (`claude/s-restore`). `kernel/store`: the writer that puts a copy back (`nameRestorer` to `closeRestoration`), and the numbers an export carries so that no id is issued again (`exportIdFloors`). What each owner must now offer (`OwnerRebuild`) is in `port/restore-port.md`.
- **Done** (`claude/below4-substrate`). One home for how a search is judged (conditions, order, pages, counts): the pure part in `found/query`, the asking in `kernel/dimension` (`searchOver`).
- **Done** (`claude/below4-substrate`). `substrate/obligations`: the recorder of transitions reads past 500 events of one entity by time's window (item 300); undated events are read apart (`{ undated: true }`) and stated.
- **Done** (`claude/below4-substrate`). `substrate/obligations`: naming a project as an obligation's focus asks `positionReader`, as analysis does (`wt0wed`).
- **Done** (`claude/below4-substrate`). `substrate/ties`: a document released again reaches the pairs a derivation left out, asked again each hour. `substrate/time`: the larger event an event is held `within` is kept with its attestation, and shown only with it.
- **Done** (`claude/below4-substrate`). `substrate/contracts`: a subcontract's join is as one not made to a call that may not see the document stating it (`p80hn5`).
- **Done** (`claude/below4-substrate`). `substrate/analysis`: `patternResults`' position is a result's own key (`m3nb22`).
- **Done** (`claude/below4-substrate`), as recommended; `0sqc31` names only a canceled meeting and is still to be folded. `substrate/time`: nothing timed from a meeting marked postponed is overdue: it is undetermined, with why.

From the intake contracts (`contracts/integration-contracts-intake.md`, "What other packages must do", which says who asks for each):

- **Done** (`claude/s-b5-kernel`). `kernel/store`: a third kind of file store, for files the system derives. `registerHoldCheck` is gone from the contracts of `intake/capture` and `intake/sources`: `askHold`, asked of the whole store, serves `sources-clear`.
- **Done** (`claude/s-b5-kernel`). `kernel/provenance`: a home for each sight of the same bytes and, where limited, each member (T1: `jar177`, `ep3cxn` against `72kdx3`, folded apart); routes for a page's part and a redacted copy.
- **Done** (`claude/s-b5-kernel`). `kernel/record`: a type's owner says who may release a restriction (`registerReleaseJudge`); "newer" goes by when the source last served each document. Findings in a project's scope were met already, by `cascadesSetOff` and `replayCascade`.
- **Done** (`claude/s-b5-kernel`). `kernel/credentials`: the hourly figures for log tools, and the Security screen's level and ranking by country (`pe24m0`, `a48ekq`, `a2kr29`). `kernel/ops` carries the country of a caller with no credential.
- **Done** (`claude/s-b5-kernel`). The kinds of notice the intake packages raise. `kernel/notice` needed nothing: each package declares its own, so they stand in the contracts of `intake/capture`, `intake/sources` and `intake/file-safety`.
- **Done** (`claude/below4-substrate`). `substrate/time`: `recordDatedFacts` takes a member's request to interpret a part; each dated fact keeps every request and finding it was drawn for, and is answered only to a call that sees one (this last turned back since: `f49wsh`, below).
- **Done** (`claude/below4-substrate`). `substrate/entities`, `time`, `ties`: an op that marks a name, date or membership that a new reading of a document no longer gives.

- **Done** (`claude/s-b6-sub`). `substrate/time`: a date is seen by whoever sees the document, and what it was drawn for only by who may see that (`f49wsh`); nothing raised as overdue stays so for a meeting since canceled or put off (`0sqc31`). `substrate/organisations`, `contracts`: a fact read from one passage earns C (`3h8fv8`). `slice/case-document`: an unnamed source's receipts, by the day (`bas156`).
- **Done** (`claude/s-b5-kernel`). `kernel/provenance`: the sweep in the full export (`y1p6hn`).
- **Done** (`claude/s-b6-kernel`). `kernel/record`, `substrate/norms`: a hold on a project reaches a policy captured from its confidential material (`zvg7vw`). `kernel/credentials`: the founder's claim under the cap (`f1tz9m`). `kernel/authority`, `ops`, `record`, `provenance`: what is limited to a project that says "no AI" is kept from it (`c93069`). `kernel/grammar`: opaque information ids beside the earlier ones (`a7ncz0`).
- **Done** (`claude/s-b6-found`). `found/reading`, `formats`, `formats-pdf`, `jurisdictions`: pictures nobody read (`x48v7a`), parts that disagree on the encoding (`qna2sa`), guides owed (`vh1bas`).
- **Done** (`claude/s-b7-homes`). `kernel/provenance`, `slice/looks`: an address cut back (`pv4be6`). `kernel/provenance`: a removal told to other homes (`3d7khy`).
- **Done** (`claude/s-norms-ids`). `substrate/norms`: an opaque `STD` id (`dcw5xt`), and lists in the order of declaring.
- **Done** (`claude/s-guides-owed`). `slice/guides`: expunging a guide's words, and a missing guide told from none needed. `found/jurisdictions`: the seven guides owed (`vh1bas`).
- **To do** (`port/integration-below7.md`, "Left open"). `substrate/norms`: a period that starts or ends with an event that was put off (`0sqc31`). `intake/sources`: the kind of a lawful demand checked against the profiles (`9vk4q9`; done in `slice/looks`, `intake/capture` and `substrate/organisations`, `port/capture2-port.md`). `found/jurisdictions`: a date to confirm a guide by.

From the contracts of content, operations, find, following and inquiry (`contracts/integration-contracts-l45.md`, "Left open"; what still blocks each is in `below/integration-below8.md`):

- **Done** (`claude/s-b8-kernel`). `kernel/ops`, `credentials`: a context for a member who is away, which only reads (`xrdpye`). `kernel/authority`: whether one project is active, and whether one is its creator's alone, asked with no caller. `kernel/record`: a passage that cannot be cited yet, or of a withdrawn observation; a cascade from another team-wide scope. `kernel/store`: a space of derived files for each package. `kernel/grammar`: whether front matter can carry a text.
- **Done** (`claude/s-b8-sub`). `substrate/ties`: one connection from one end, and a choice that lapses (`jxdmhc`). `obligations`: one occurrence by its key. `time`: expected meetings as the whole team sees them, and the item of an overdue successor (`qq843j`). `entities`: when an entity was registered.
- **Done** (`claude/s-b8-found`). `found/html-capture`: the reader of listing pages. `found/recognisers`, `jurisdictions`: matchers of amounts, dates, periods and requirements, and how a body is addressed in each legislative system.
- **Done** (`claude/below8`). `kernel/credentials`, `provenance`, `substrate/ties`: nothing is kept, changed or destroyed for a member who is away. `substrate/analysis`: why a document cannot be cited is passed on. `substrate/obligations`: a recurring duty adopted over a year ago still derives its latest occurrences (`6t0dsw`, `e8d7zz`).
- **To do**, before the code of the slice that asks. `intake/fetch`, `acquisition` (done in `intake/capture`, `port/capture2-port.md`): what operations, find and following ask. `slice/case-document`, `publication`, `tool/case-checker`: an observation that relays an unnamed source, and a clean copy that is the file itself. `slice/bias`, `operations`, `publication`, `guides`: which of their bundles have text a search may find.

From the readers (notice `nbp17nm9g`, `../foundations/port/integration-readers3.md`, Left open, item 1):

- **Done** (`claude/below4`). `substrate/analysis`: a workbook's formula that could not be read is found by lint (`formula_unread`), and what it may read is an undetermined input of the workbook's grade.
