# `intake/capture`: handing on, limiting afterward, and what the slices ask

22 December 2026, branch `claude/s-capture2`, from `main` at pull request 211. The whole tree type-checks (88 of 88), Biome is clean on what changed, and the nine packages changed here, two in their tests' support alone, were run once, all passing (capture 164). The network and the browser are stand-ins, as before.

## Done
1. **Handing on** (`zfxwwe`, item 357 (c)): `handOver` gives limited material to another active member who has joined one of its projects, with the files cut from it (those still to be cut too) and its limited redacted copies. That member alone then opens it, hands it on, or is who `whoMayOpen` names. With no hand-off nobody does. `kernel/authority` shows whoever deactivates a member a count, `MemberPauses.confidential`, and deactivates nobody until it was shown.
2. **Limiting afterward** (`72kdx3`, items 351, 358): `limitToProjects`, over `kernel/record`'s new `restrictBundles`, all or none, with files and open copies. Refused where published, brought by another too, held openly elsewhere, or while something outside those projects rests on it. That last is one code, `rests_elsewhere`, said in one place (`restsElsewhere`, `src/limited.ts`): it names only what the member sees, and is the answer too when it can't be told. That is recommendation A of `qqns9h8cy`; another answer changes that function and the record's `citedOutside`.
3. **Asked by operations, find and following** (`intake-next.md` 1 to 9, 13, 17, 18): `StandingOrder.formats` and `archives`, `format_not_taken`, `heldDocuments`, `documentFacts`, `factsChanged`, `stillWaiting`, `broughtByMember`, `whoMayOpen`, and the comments.
4. **A lawful demand's kind** (`9vk4q9`): capture had it; `slice/looks` and `substrate/organisations` now refuse `demand_kind_unlisted`.
5. The 22 notices are closed against pull request 211.

## Tests
Kept: every case of the packages. Dropped: none. Added: 28 cases: capture 17 (`confided` 10, `facts` 7), record 7 (`restrict`), authority 2, provenance 1, fetch 1. Cases of looks and organisations were extended. The old code had none of these acts, so nothing was ported.

## Contract changes, with who uses each
| Item | Change | Users to tell |
|---|---|---|
| `kernel/record` `restrictBundles`, `registerRestrictionJudge` and their types; `ChangeKind` `"restricted"` | new | whoever follows the feed: `slice/find`, `intake/file-safety`, `intake/sources`, `slice/network` |
| `kernel/record` `bundleHistory` | `release` is now `releases`, and `restrictions` is new, since a bundle can be restricted and released more than once | `kernel/provenance` (changed here); no other reads it |
| `kernel/record` `FocusReader`, `Creation` | comments: every project it was ever restricted to | `substrate/norms`, no code |
| `kernel/authority` `registerConfidentialReader`, `MemberPauses.confidential` | new; `pauses_unready` until it is registered | the composition root; the edge |
| `slice/looks` `LooksStart.demandKnown`, `KnownDemand`, `DemandKindUnlisted`; `appendLook` and `cutLookAddress` throw for a member away | new | the root, the edge |
| `substrate/organisations` `expunge` | `demand_kind_unlisted` | the edge |
| `intake/fetch` `FetchBounds.archive` | new, optional: an order's own word on an archive | none but capture |
| `CaptureStart` | `joined`, `everyProject`, `resting` | the root |
| `StandingOrder` | `formats`, `archives`, both required | `slice/operations`, `slice/following`, in their code |
| `NotCaptured` | `why` gains `format_not_taken`; `format` | `slice/operations`, whose own list has the word already; the edge |
| `LimitedDocument.holder`; `not_the_receiver` means who holds it now | new, and words | `intake/file-safety`, below |

`kernel/provenance` changed in code and words only: a home is judged by the record's restriction as it stands, not as it was registered.

## Decisions, with their tradeoffs
1. **Who holds a document is kept apart from who brought it in.** Homes, receipts and "captured by" keep the second. *Tradeoff:* if the giver brings the same file in again, it is a second sighting of what the other now holds.
2. **The receiver is not asked first,** and finds it in the list. A member who sees only some of its projects can hand it only within those. *Tradeoff:* a member may hold something unasked; an item would tell them (`qq843j` lists none).
3. **An archive counts as one piece;** a redacted copy is a piece of its own.
4. **An archive with one file that was published, or that another member also brought, can't be limited at all.** *Tradeoff:* the member must bring in the rest anew, against a limited archive whose giver an open file still tells.
5. **Limiting is all or none for the documents named,** since only so can a refusal name what rests on them.
6. **Every project's scope is read for what cites the material,** in the one transaction. *Tradeoff:* it relies on projects sharing the storage object, as the projector does.
7. **A citation that is no edge is asked of its package** through `registerRestingReader`; until each package the root names has one, nothing is limited afterward. *Tradeoff:* the act waits on them, against a promise broken silently.
8. **A hold on any project the material was ever limited to covers it.** *Tradeoff:* some is held longer than need be.
9. **What a member asked for before an address was closed doesn't open it again** (`broughtByMember` dates an act by its asking).
10. **`not_yet` stops only the archive;** the publisher's other routes are still tried.

## Owed elsewhere
- **`registerRestingReader`:** `substrate/norms` (a norm cites its text's document by passage, with no edge) and `slice/publication` must offer a reader. Those that keep facts drawn from a document (time, money, obligations, organisations) need one if the question below is answered so.
- **`intake/file-safety`'s contract:** done at the landing (below). Its code, and its notices `n7rem5rg5`, `nvrhdbzt1` and `n08699emn`, are its own unit's.
- **`intake/fetch` first:** the day-end timestamp (points 10 to 12), an unprotected connection (14, notice `n563rcrbp`), the fallback's figures as set. Its 15 citations of `f79d4s` keep the old title until that is built. Its 25 notices were not taken: this change adds one field.
- **The browser tool's unit:** `np6kmwc9j`. **The deletion of an edition for cause:** record's `na8ews6dy`, with `slice/publication`.

## Notices taken, to close with this pull request
- `intake/capture`: `n8hbkyrtj`, `nxbvpjrfw`. `kernel/record`: `np3gybam9`, `n1hdy4nhv`, `n5h2vmdaw`, `nmgnk0zgk`, `nzp2vdzyt`, `n76fzrydx`. `kernel/authority`: `n8k66a73b`, `n3sr7wmgn`, `nfv1364wc`, `nfaxc4htw`, `nrkhz0p6v`.
- `kernel/provenance`: `n3vaa1snz`, `n795fgta1`, `nwrt9qc2v`, `n326xaygy`, `nxef2fe5j`, `ny01t3hzm`, `nye35ffkp`, `n534pwc7x`, `n8bg765tw`, `nw6c08we2`.
- `slice/looks`: `nzt61gkr0`, `n3nqc2zcp`, `n8pq9vdd2`, `n99mha9p4`, `nbqhpc2b2`, `nddpj6ka9`, `nm9zrfmhp`, `nq3pdmwpm`, `ntznyz9g6`, `nv7rh7dqw`, `nwptvhzqw`, `nwxsxbyfj`.
- `substrate/organisations`: its 18 were looked over and left to that package's own unit; none asks for what changed here.

## Questions
- **Decided at the landing, point (l) below. Technical, on `72kdx3`: does a question outside the projects that cites a fact drawn from the material (a date, a payment), and not the material, rest on it?** *Recommended:* yes, since that fact is seen as its document is, and the question would lose it. It then needs a reader of each package that keeps such facts. Built meanwhile: only what those packages say through the slot counts.
- **For Bob:** none new; `qqns9h8cy` stands.

## Fixes

Every finding of `capture2-verify.md` was checked against the code and the canon: eight fixed, none rejected. Seven cases were added, six in `confided` and one in `races`; capture's tests ran once, all passing (171). `kernel/authority` changed in comments alone, so its tests were not run again.

- **V1, fixed.** Who may approve a copy is judged in one place (`approvable`, `src/redact.ts`), before the copy is read and again in the transaction that files it. The approver is refused with `not_the_receiver`, or `redaction_unknown` where they no longer see the material. `redactDocument` had the same gap while a copy is made, and now answers `document_unknown`, which it already declared.
- **V2, fixed.** Copies are found by their redactions, not by `parent` (`copiesOf`, in the new `src/origins.ts`). A copy that another member's document was made into as well is not limited: `brought_by_another`, naming the copy.
- **V3, fixed.** Whether something was published is asked of all it was cut or made from (`isPublished`). When a published document is removed, what came from it keeps the mark (`arrival.published`, a new column), as it keeps its letter.
- **V4, fixed.** The receiver must have joined a project of everything that goes with the document, or it is `cannot_hold` and nothing goes. A piece the giver no longer sees stays with them, untold.
- **V5, fixed.** An archive opens only if the caller holds and sees every limited document in it; otherwise `not_the_receiver`, never a throw.
- **V6, fixed.** What another member holds since a hand-off is refused with `not_the_receiver`, naming it. The judge the record asks and the refusal rest on the same function (`whose`), so they can't part.
- **V7, fixed.** The archive's opening is refused while another holds a limited file of it. The same rule decides a team copy of the archive, `LimitedDocument.mayOpen` and `whoMayOpen`, which then names who holds the file. *Tradeoff:* if that member leaves without handing it back, the archive can't be opened; that is what `zfxwwe` says of the file.
- **V8, fixed.** The ten re-wrapped comments of `kernel/authority` are as they were.

**Contract changes:** in `intake/capture` alone, in comments, with no type changed: `NotTheReceiver`, `CannotHold`, `BroughtByAnother`, `MayOpen`, `openToTeam`, `handOver`, `limitToProjects`. Of other contracts only `intake/file-safety`'s uses one, `NotTheReceiver`, and in the same sense (who could open the document now); it will read `whoMayOpen`, whose `nobody` now also covers a file the caller may not see.

**One limit left:** once the original of a redacted copy is removed, only the copy's own arrival says who brought it in, which for an open copy is whoever approved it. The original's giver is not kept, since the original may have been removed as confidential.

## The landing

22 December 2026. `main` at pull request 226 merged in without a conflict; `pnpm install` left the lock file as it was. The whole tree type-checks (90 of 90), and Biome is clean on what differs from `main`. Of the packages changed here, only `substrate/organisations` had changed on `main` too, so its tests alone were run again: 125, all passing. `ci` runs the rest.

**Changed here:** `intake/file-safety`'s contract. `AskOf` is now `intake/capture`'s own answer, `MayOpen["ask"]`: the member who holds the material, or `nobody`. An owner of one of the projects is no longer offered (`zfxwwe`), nor "cannot be told", which that answer no longer has. The package has no code yet and no other package reads the type.

**Left open, not closed here:** `n563rcrbp` (the fetch unit), `np6kmwc9j` (the browser tool's unit), `na8ews6dy` (the deletion of an edition for cause), and the notices raised since by items 360 and 363 and by `kernel/store`'s `expunge`, which this unit didn't take.

## Technical questions decided

Text for a harvest map §6 item: **What limiting material afterward and handing it over decided** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../engineering/slices/port/capture2-port.md`). It carries out items 351, 357 (c) and 358 in `intake/capture`.

- (a) *Who holds a document is kept apart from who brought it in* (`zfxwwe`). Homes, receipts and "captured by" keep the second. *Tradeoff:* if the giver brings the same file in again, it is a second sighting of what the other now holds.
- (b) *The receiver is not asked first.* They must have joined a project of everything that goes with the document, and the giver hands it only within projects they see. *Tradeoff:* a member may hold something unasked, and finds it only in their list.
- (c) *A member leaving is shown to whoever removes them with one count:* an archive is one piece with the files cut from it, and a redacted copy is a piece of its own. *Tradeoff:* the count is of what is held, not of files.
- (d) *An archive is opened only by a member who holds every limited file in it.* *Tradeoff:* if a member who was handed one file leaves without handing it back, the archive can't be opened, as `zfxwwe` says of the file.
- (e) *An archive with one file that was published, or that another member also brought, can't be limited at all* (`72kdx3`). *Tradeoff:* the member must bring in the rest anew, against a limited archive whose giver an open file still tells.
- (f) *Limiting is all or none for the documents named,* since only so can a refusal name what rests on them. *Tradeoff:* one document refused stops the others.
- (g) *Every project's scope is read for what cites the material, in the one transaction.* *Tradeoff:* it relies on projects sharing the storage object, as the projector does.
- (h) *A citation that is no edge is asked of its package,* through `registerRestingReader`; until each package the root names has a reader, nothing is limited afterward. *Tradeoff:* the act waits on them, against a promise broken silently.
- (i) *A hold on any project the material was ever limited to covers it.* *Tradeoff:* some is held longer than need be.
- (j) *What a member asked for before an address was closed doesn't open it again.* *Tradeoff:* they ask once more.
- (k) *A standing order's "not yet" stops only the archive;* the publisher's other routes are still tried. *Tradeoff:* more requests to the publisher, against a document missed.
- (l) *What cites a fact drawn from the material (a date, a payment, a duty, a post) rests on the material* (`72kdx3`). That fact is seen as its document is, so a question outside the projects would lose it. *Tradeoff:* each package that keeps such facts owes a reader before anything can be limited afterward, and more is refused, against a question that loses what it rests on without a word.
- (m) *Whether the original of a redacted copy came from another member is not known once that original is removed.* Only the copy's own arrival is left. *Tradeoff:* the copy may then be limited by whoever approved it, against keeping the giver's name after the material was removed as confidential.

**What (l) asks of others:** a reader from `substrate/norms`, `slice/publication`, `substrate/time`, `money`, `obligations` and `organisations`, and from any later package that keeps facts drawn from a document; the root names them all in `CaptureStart.resting`.
