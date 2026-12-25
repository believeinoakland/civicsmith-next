# w7-operations

**Done, committed on claude/w7-operations (not pushed, no pull request).** `slice/operations` is as its paper has it, and the paper has left docs/engineering/slices/splits/contracts/. Page: docs/engineering/slices/port/owed/w7-operations.md. The contract measures 74,960 bytes (73,545 before), under the 75,000 past which its check is in halves.

**Waits for nothing.** 727 and 733 (w7-sweeps) are on main. origin/main was merged in up to 734 before the last checks; merge it again before landing.

**By the task's points**
- (a) `readWatch` and `readNamedRequest`, for a member's session and the assistant; a hidden one, an absent one and an id of the other kind all answer `act_unknown`, with no fact beside it. edge/words needed no change: it words no look, and its suite passes.
- (b) Was in 733 already (`standAsked`, `askWatch`), with its test in slice/sweeps. Nothing lacked.
- (c) Was in 723 already (w6-after). Nothing lacked.
- (d) 667 had done most. Two things lacked, both mended in src/judging.ts:
  - An archive's copy counted as the source having gone back if it was taken after the change was first flagged, though the source had served that change again since. The same change was then flagged again. It now has to be later than the source last served another version (`showsStanding`).
  - A copy that does show the source went back never took `modified` off the document. It now writes `unchanged` there (`wentBack`).
  - `watchedReader` already counted no archive's copy as the source's word; its comment says so now.
- (e) Not built: item 716. Nothing of it was left in the package.
- (f) Read whole. `resumeRequest` stands among the named requests, as on paper; CLAUDE.md names the two reads and how an archive's copy counts. The key list is what the canon says.

**Contract changes against the paper**
- `Look`, "What is written on the document": says when an archive's copy writes `unchanged` (only in place of `modified`, on the version judged against, where it shows the source went back since that was written). Reason: the paper left open what such a copy does over `removed`, and `route` says it is never the publisher's word that the document still stands.
- `Look`, "What is flagged", and `FoundChanged`: the words of 723 on a version that can't be told stay, being later than the paper and fuller.
Users of the changed items (`Look`, `watchedReader`, `watchDocument`: comments alone): edge/words, ui/document, ui/intake, app/plane, slice/following, slice/sweeps. Must act: none. `canon merged --dry-run`: no contract notice.

**Notices**
- nhdkf31v4 (slice/operations) is the one still open on this package. Both parts were met by 733, so close it by that number; `canon notices --below slice/operations` counts it as in the way until then.
- npftz65np and n4dgxkmx8, raised today on slice/operations: read, nothing asked of the code. They no longer show as open.
- `--below` also names five on packages beneath, none this unit's: n3dq9nmbv (intake/file-safety), nf9cbt57t and nt62w7ha6 (kernel/store), nmdg8vjsh (slice/standing-acts), nzc2vycb5 (kernel/provenance). They have to be settled before the merge.

**Technical decisions, each with its tradeoff**
- What decides a flag reads the act's own looks alone; what is written on the document reads every act's looks at the address. Tradeoff: two acts may flag one change a different number of times, but no flag hints at an act the reader can't see.
- `unchanged` is written from an archive's copy only if it was taken after `modified` was written, since other packages (slice/following) may have written that. Tradeoff: a copy taken between the source's answer and its settling leaves `modified` standing until the next look that shows it, which errs on the noisy side (vv9nz7).
- A copy of the very instant of the last look, or with no date, shows nothing. Same tradeoff.

**Tests:** one new case (the two reads, hidden and absent alike), and the case on an archive that shows a source went back now covers a copy taken in between, and what is written on the document.

**Checked:** `pnpm check` of slice/operations with edge/words, then slice/sweeps with app/plane; `pnpm typecheck` of everything; biome on slice/operations. All pass.

**Left for the job after:** `readSweep` and the project of `dueSlate` in slice/sweeps, with ui/intake and edge/words. What item 715 asks of a standing request isn't built.

**Questions for Bob:** none.
