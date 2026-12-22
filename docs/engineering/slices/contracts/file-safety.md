# Contract of `intake/file-safety`

Written 22 December 2026 (harvest map §6 items 7, 309-311, 313; survey A §1.3, §2.4, §3-§5, §7). Contract only, type-checked; no test run. "Old" is the read-only repository.

**In short.** Every file the record takes in is scanned. Only a scanner that looked at all of it and named nothing, or nothing that has not been released, puts it into use; a later finding takes it out again. A finding is released by two members or a second engine. The answer is worked out each time, never stored, and captured bytes reach other packages only through here.

*Fitted on 22 December 2026 by `claude/s-b5-kernel` (`../below/b5-kernel-port.md`): `dangersFound` and `toolTroubles` are gone: `FILE_SAFETY_ITEMS` tells members and administrators what they were for. `FileSafetyStart` gains `items`. `kernel/store` offers the derived files, and `kernel/credentials` `attemptFigures`, the security level and the ranking by country.*

*Brought to harvest map §6 items 322 to 329 by `claude/s-b6-intake` (`../below/b6-intake-port.md`): a warning places a hold (limit 2; T2); the safe view of a file that waits in the inbox (`waitingView`; Q2); nothing is provisional about a file from a listed address (T1); a log tool is not held back. T3 to T6 are folded. Q1 is with Bob (`qgzx0xvt7`).*

*Brought on 22 December 2026 to item 351 (d) by `claude/s-intake-next` (`intake-next.md`): Q1 is answered B by Bob, so limits 20 and 21 hold only for material open to the team; anyone else who sees limited material is told whom to ask.*

## Refusals and limits a member would meet that the canon does not state

For the coordinator to bring to Bob. Those marked * are the likeliest to surprise.

**Whether a file may be used**
1. * A file in which any scanner finds encryption stays out of use even if another scanner calls the rest clean. A file inside an archive that needs a password holds the archive; the archive's other files are documents of their own and are judged by themselves. A PDF that opens without a password but forbids printing or copying is not "encrypted".
2. * A file an engine only *warned* of, naming no threat, is held as one with a finding is, and the hold says that it is a warning. Two members release it, each with a reason; it also ends when each engine that warned looks again and finds the file clean, or, where the built-in scanner alone warned, when another engine does. A threat named later, where there was only a warning, is a new hold. Where the tool that warned was removed, its engine can end the hold only once the tool is added again.
3. A sandbox can hold a file, and can release a hold as a second engine. It cannot clear a file that no scanner cleared. So where a sandbox finds a threat in a file no scanner could look at whole, releasing that hold does not bring the file into use: it stays out for the first cause.
4. A document in use stays in use when the weekly scan is late or cannot be made. Only a finding or a warning, encryption, a release taken back, or stored bytes that no longer match what was captured withdraws it.
5. When a document goes out of use, everything that cites it is flagged to be looked at again. A published case is not changed.
6. * The same file held as two documents is judged twice, and a hold released on one still stands on the other. A *finding* on one is carried to the other only where everyone who can see the other can see the first. A warning is carried likewise. Otherwise nothing is carried, and a threat that only an outside tool found in a limited document does not hold the open one (choice 2).
7. A redacted copy, once approved, and a page's part, once made a document, are scanned again as documents, so each waits a little a second time.

**Releasing a hold**
8. Giving a word for a release needs the contribute capability. The first member's word lapses if they leave the team before the second is given.
9. * Either of the two who released a hold can take that back, with a reason: the file goes out of use at once, and two new words are needed. Nobody else can, an administrator included. After it, an engine's older clean look releases nothing. A release by a second engine cannot be taken back; only a new finding ends it. After a release is taken back, a second engine may still release the hold, but only by looking at the file again.
10. The same threat named by another engine is a new finding and places a new hold.
11. A hold the built-in scanner alone placed ends by itself when a different engine finds the file clean. No member acts, and the release says which engine.
12. A reason is 2,000 characters at most. A page of a list holds 200 items.

**Looking at a file and opening it**
13. * A file has no safe view if it is an archive, a recording, a kind Civicsmith cannot read, or needs a password. Until it is checked nothing of it can be looked at. A view that fails to be drawn says why, and can be asked for again.
14. A web page's or a message's safe view is its source as plain characters, not the page as it looked.
15. A view stops at 500 pages (stated by `cvskqv`), and at a number of characters, sheets and cells, where it says there is more. A spreadsheet too large to draw has no view.
16. * The original of a file in use cannot be opened while no clean scan of the last week stands and none can be made, as when the scanner is down. The document stays in use meanwhile.
17. * The original of a file from a site known to be bad opens as any high-risk file's does: after a clean deeper check, or after the two warnings. Where its address could not be looked up, or waits to be, the file is high risk too, and says which.
17a. * A file that waits in the inbox is looked at only in the safe view, by any member who may see the item, drawn by the team's own scanner and sent to no company. It is not scanned first, and the view goes when the item is pulled, cleared or removed; the document's own view is then drawn anew.
18. The assistant never sees a safe view, an original or a safe copy. It reads a document only once it is in use.

**Deeper checks and safe copies**
19. A deeper check is refused when no outside scanner or sandbox is on, or each has spent its month's budget, since it could not then end clean.
20. * Any member who can see a file can ask for a deeper check or a safe copy, contribute capability or not. The member is shown which outside tools will receive it and how each treats it, and nothing is sent if that has changed since. A tool switched on after they asked gets nothing.
21. * That includes material limited to named projects: any member of one of those projects can send it to an outside company the administrators enabled (Q1). **Overturned by Bob (item 351 (d), `f36f29`):** only the member who could open it to the team.
22. * A safe copy is offered only for a file that has a verdict. One that is encrypted, could not be scanned whole or is too large has none (`h5ts2y`), so it never has a safe copy while that lasts. A copy is scanned each week, opens only on a clean scan of the last week, and is kept back otherwise.

**Administrators**
23. A tool's budget is 900 calls a month unless another figure from 1 to 100,000 is chosen. One that scans every file spends that on a few hundred files a month; administrators are told when it does, and it scans nothing until the next month.
24. A tool's settings cannot be edited: it is removed and added again, then tested.
25. Removing a tool leaves what it found holding files, and what it cleared in use.
26. New signatures cannot be asked for within 15 minutes of the last look, or while one is under way.
27. The scanner's figures count only the files that administrator may see, so two administrators may read different numbers. A tool's monthly use is counted the same way. That its budget is spent is told whole, to administrators and to members who ask for a check, whoever spent it: the budget is one for the team (T6).

28. A tool stops being used when its maker's statement changes, until it is removed and added again under the new one; and when a later catalog refuses it or holds it back. Administrators are told.

## Choices, with tradeoffs

1. **Everything is kept for a file of a document, not for bytes.** Capture keeps the same bytes in two documents where one is limited to projects. A note, a release or a reason kept by digest would tell one document's readers of the other. *Against:* the same file scanned twice; two releases for one false alarm.
2. **A finding alone is carried to another document of the same bytes, and only where every reader of the other may see the first,** the rule capture follows for repeats (`digestsOf`), and again when a document is opened to the team or arrives. *Against:* a threat only an outside tool found in a limited document does not hold an open copy of the file. The built-in scanner scans both, so what it can find it finds on each; and a member who sees both can ask for a check of the open one. Carrying it everywhere would tell the team that a hidden document holds the file (`m3nb22`, `72kdx3`).
3. **The verdict that counts is any scanner's, not the built-in one's alone,** since `h5ts2y` tells the member to try another scanner.
4. **A finding is a name by an engine,** not a name alone as in the old code, since a hold "names the findings and engines it covers". *Against:* a second engine agreeing asks for a second release.
5. **Views, originals and copies are handed over by functions, not ops,** since an op answers plain data and these are streams. The edge must admit the caller as for an op. Their acts and looks around them (`safeView`, `askSafeView`, `askSafeCopy`, `fileSafetyOf`) are ops.
6. **The member gives back the tools they were shown,** and the file goes to those alone, still on when it is sent, so it never goes to a company added a moment before or after.
7. **The structure check is kept as a note; the threat grade is worked out from it** each time (`ecs5mn`). Reading a whole file at each look would cost too much.
8. **No check is registered with the record on citations.** Survey A proposed one on every citing edge. A bundle that cites a document since withdrawn could then never be revised. The packages that take a citation ask whether the document is in use, and a withdrawal flags what cites it.
9. **No outside tool is reached through `intake/fetch`,** although `fetch.md` lists this package among the users of `declareService`: the scanner's worker makes those calls, held to a monthly budget.
10. **A web address is looked up when its file arrives and each week after,** with every web-reputation tool on. Only a list, a hash prefix or the team's own Cloudflare account is used (`nnpd3w`).
11. **`file-lists`, `file-forward` and the other consumers each have one kind of work,** as `m7q03v` groups them; the figures are the old ones (weekly scans, a check of what waits every 5 minutes, lists every 6 hours, 8 seconds' wait for an answer).
12. **Dropped from the old code:** "reading does not wait for the scan"; opening a low file unscanned when there is no scanner; members' sentences; listeners; the reading statement.
13. **Added to it:** a view of an image, drawn again from its pixels, and of a web page's or a message's source, so that more can be looked at before a verdict (`1s31s9`).
14. **No hourly count is served to a screen.** They go to the log tools alone (`a13q0z`). The Security screen's level is of attempts on the team (sign-ins, credentials, limits), not of files, and is not this package's.
15. **A view says neither when it was made nor since when it is awaited,** which would tell when somebody looked. *Against:* the screen can only say that it is being made.

16. **A warning that ends is not a release** (`ScanHold.ended`), so nothing is shown beside the file where it is used. *Against:* a member who cites it is not told that an engine once warned; the notes say so.
17. **A waiting file's view is made for its item, never found by its bytes,** so its speed tells nobody that the same file came before. *Against:* the same file is drawn twice.
18. **The inbox tells file safety in its own commit that a file waits no longer** (`forgetWaiting`), rather than file safety asking. *Against:* one more thing `intake/sources` is given at the start.

## What other packages must offer or change

**Blocks the implementation**
- **`kernel/store`**: the third kind of file store, for derived files, which capture asks for too.
- **`kernel/authority`**: the reader of active members, which fetch, bias and capture ask for too.
- **`intake/capture`** (done at integration: `registerFileUse`): a slot for this package's `useReader`, of `kernel/record`'s type `UseReader`. The record answers only for a document's own capture, and `PagePart.heldFrom`, `Redaction.heldFrom`, `companionOf` and `copy_not_in_use` need it for parts and waiting copies. Until it is filled each reads held.
- **`intake/capture`** (done at integration: `registerDocumentForgetter`): a slot called in the transaction that expunges a document, for `forgetDocument`; a safe view would otherwise outlive what was expunged.

**Smaller**
- **`intake/capture`** (done at integration): `FileArrived` gains the instant the file arrived, which "waiting since" is told by. `OpeningTells` gains the releases of a hold (names and reasons), which opening a limited document shows the team.
- **`intake/fetch`**: `fetch.md`'s line on `declareService` (choice 9).
- **`fleet/file-scanner`**: `Verdict` and `ToolCatalog` say all that is needed. Its `encrypted` must stay "needs a password", as its comment has it (limit 1).
- **`found/runtime-limits`**: rows for a safe view's characters, sheets and cells, and for the wait for an answer.
- **`kernel/notice`** (on `claude/below3`): kinds for a hold placed and an address listed (`dangersFound`), a hold waiting for a second word (`standingHolds`), and a tool switched off, changed, no longer offered or out of budget, or a copy left behind (`toolTroubles`).
- **`kernel/credentials`** or whoever counts them: the hourly figures of sign-ins, credentials, limits, hand-overs and passes (`OtherFiguresReader`); absent until given. The same package owes the Security screen its level for a period, each hour against its usual, and the ranking by country (`pe24m0`, `a48ekq`, `a2kr29`), as the old `credentials` did (`securityLevel`, `securityMap`). No contract offers them yet.
- **`substrate/analysis`**: its `CaptureReader` now names three refusals of its own; `captureReader` was brought to it at integration (`capture_unknown`, `document_not_in_use`, `capture_over`; `OverRead` is gone).

**What the packages above do**
- `intake/acquisition`: follows `useChangesAfter`; reads by `readForUse`, or gives a worker `objectForUse`; takes a document's text out of the index when it is withdrawn. `slice/content`, `slice/find`: the same for what they derive.
- Whoever shows or publishes a passage of a file released from a hold shows `FileUse.releases` beside it (`f37tfh`). How a published case words that, with members' names, is for `slice/case-preparation`.
- `edge`: gives originals as files to save, never drawn in the page; keeps no request log that names a file beside a member (`dzsrsj`).
- The root: gives `rawFiles` here alone; `useReader` to the record and to capture's new slot; `captureReader` to analysis; the key of a file from the store's `fileKey`.

**Not here.** Redaction is capture's.

## Provisional

- **`57ccjg`**: no act of members clears a file with no verdict (`useOf`). If Bob allows two members to do so, `releaseHold` gains a sibling and `FileUse.by` a value; nothing else changes.
- **`f37tfh`**: a released hold returns the file to use. If Bob says otherwise, `useOf` drops one clause.
- **Who takes over a paused sweep, `qbvmsv`, `2rav70`**: not touched.

## Questions

**For Bob**
- **Q1. May any member who can see confidential material send it to an outside security company?** An administrator has enabled the tool and seen how it treats files; the member is shown the same before asking. But material limited to named projects may have been promised more. *Options:* (a) as any file; (b) only the member who brought it in may ask, or, once they have left, an owner of one of its projects; (c) never. *Recommend:* (b), the same people who may open it to the team (`72kdx3`). *Now:* (a), since the canon says "a member asks". It costs one refusal code to change.
- **Q2. May a member look at a stranger's file, as a safe view, before pulling it from the inbox?** Today a member pulls on the sender's note alone. **Decided: yes** (`1s31s9`), through a slot the composition root fills with `intake/sources`' reader.

**Technical**
- **T1. `zwx918` ("opens only in the safe view") against `a6888d` (a high-risk original opens after two warnings).** Bob's ruling behind the second (DEC-173) is later than the one behind the first (DEC-168), and speaks of any high-risk original no scanner flagged. *Recommend, and followed, marked provisional in the contract:* the later governs, by Bob's own rule on contradictions; fold `zwx918` to say that it opens *first* in the safe view and its original as any high-risk file's.
- **T2. How does a warning end (limit 2)?** *Recommend:* as written, and a line in `1qw1cd` or `h5ts2y`; revisit with Bob's answer on `57ccjg`.
- **T3. `y830vm` lists "enable a file safety tool" and closes the list,** while the Security screen (`pe24m0`) has an administrator test and remove tools and ask for signatures. *Recommend:* the screen's acts are part of the power; fold them into `y830vm`.
- **T4. Taking a release back is in no entry.** *Recommend:* add one under scan holds, as limit 9 says.
- **T5. The scanner's calls to outside tools are not paced per host (`9xhdps`).** *Recommend:* the monthly budget and one call at a time suffice, and say so there: these are services the team chose and pays for, not publishers.
- **T6. That a tool's budget is spent is told to those who may not see what spent it,** against the letter of `m3nb22`. One budget for the team cannot be hidden from whoever asks to use it; it tells that calls were made, never on what. *Recommend:* keep it, and state the exception in `m3nb22`.
