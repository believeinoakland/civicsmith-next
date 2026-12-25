# intake/gathering: how documents are brought in, written anew

*The part of this package in the family's pull request. Branch `claude/w4-gathering`; page of what is owed: `docs/engineering/slices/port/owed/w4-gathering.md`.*

## What it does

`intake/gathering` is written whole from its contract (harvest map §6 items 528, 529, 530 and 593). It brings documents in and hands each to `intake/capture` to be filed: an address a member captures there and then; requests that wait their turn, a member's, a run's or another package's act's, with their retries, pauses, withdrawals and take-overs; a page's parts, and the page as a browser shows it; files a member uploads in parts; what an import, a pull or a register's page brings; and the files cut out of an archive. It tells a member how each came out and what they can do next, tells a stop of Civicsmith's own apart from a source's failure, and forgets or cuts back what it holds as documents and addresses go. It gives the export's readings and the rebuild.

`contract.ts` is 82,708 bytes. Past 90,000 a contract is cut again.

## How it was checked

- `pnpm check packages/intake/gathering` passed over the real packages beneath it (tests about 2 minutes), and Biome is clean. Nothing of the code changed since.
- Checked blind, in three parts; then the mends that followed were read by a second checker, against the contract. Every finding is settled, with a test wherever the tests' world can bring it about.
- **Not read by a checker of its own:** the last mends alone, `641f46f1a` (189 lines, tests with them). The session that landed the branch read their diff and found nothing.
- **No test walks these.** The tests' world can't bring them about: a call cut off just after it made a file whole, or while it only filed or rendered what it held; an attempt that asked the source nothing after one that may have; a document withheld from the call that asks how it came; an archive found unsound while it was read; an upload dropped as stale while it is taken up; a page's third reading cut off; an unreadable page that comes again; a page's leave failing three times. These of the last mends have none either: the route named where the browser stopped at a body; a run's whole file kept past its day while a call is at it; a request cut back that answers for no other page's look; one archive copy known again by its instant however that is spelled.
- Not run with the real `intake/review` and `intake/withholding`, and the packages that used the old items don't type-check on this branch: this pull request is where they first meet.

## Contract changes, and who must act

- `ArchiveWaits` -> `edge/words`: a sentence for the new code `stopped_here` (our calls were cut off at the archive, or its bytes can't be reached now). `ui/intake`: it shows why an archive waits, so it takes the code too.
- `CaptureEndedCode` -> `edge/words`: the sentence for `brought_nothing` names nobody whose doing it was.
- `FileStated` -> `ui/intake`: a file with no bytes isn't held back, and is finished with no part put.
- `beginUpload` -> `edge/words`: it answers `files_unavailable` no more; the remedy moves to `put_upload_part` and `finish_upload` (on the page of `w4-capture-pieces`).
- `CaptureUnfinished`, `NotCaptured`, `RequestState`, `registerNamedRequests`, `admitImported`, `admitRegisterPart`, `GATHERING_ITEMS` -> none: their comments alone say more. `edge/words` gives `capture_unfinished` its sentence for `NotCaptured.why` too.
- `intake/gathering` * -> none: the other items are as the contract had them, now bound to their code.
- The page lists the rest for `app/plane` (how it is started, what is registered, its readings, rebuild and kinds of item) and `edge/words` (each code newly met, with a proposed sentence).

## Harvest map §6, a new item (number from the coordinator)

> **`intake/gathering` is written anew from its contract** (25 December 2026, decided by the session that wrote it, under Bob's delegation, items 208 and 243; none of it Bob's words). (1) While the browser is down or our files are out of reach, a page waits a quarter of an hour and an archive an hour; our own stops count in a row, apart from the source's failures. *Tradeoff:* a page's other parts wait with one at which we stopped. (2) A part its source refused or failed isn't asked for again by itself. *Tradeoff:* a source's passing fault leaves a page not whole. (3) An earlier page's stylesheet or font stands in only for the same host, never signed in or from an archive. *Tradeoff:* more is fetched. (4) An archive at which our calls are cut off is taken up ever more seldom, never refused, and a file in it that stops us three times is passed over. (5) A file is taken up where it broke off only by a strong tag; a member's own call takes up none after 150 seconds. *Tradeoff:* a slow source may be asked twice. (6) *Reading:* a member's request for an address covers wherever its redirects lead, as the source's own answer. (7) *Reading:* a file with no bytes is within every limit, and is taken. (8) *Reading:* in a copy put back, parts still to come are told as not asked for, until a request meets the page. (9) An archive's own address is always asked for whole. *Tradeoff:* a second fetch of a copy that is held. (10) A run's file that came whole but can't be filed within the run's day runs out with it. *Tradeoff:* the run asks again.

## Known faults

It lets a promise fail, so nothing merges until it is mended (items 481 and 525).

- **A part that the browser loaded for an archive's page states the page's instant as its own** (`tkead5`, `hq1y65`). Made a document (`fileOnItsOwn`), its receipt then says for good that the archive took it at an instant that may be days or years off. *To mend, in two steps.* First, pull request 608 gives `RenderLoad.archivedAt` and `Rendered.archivedAt` (notice `nbcbp264x`); then this package keeps each load's, and `shownAs` in `src/attempt.ts` gives it on in place of the page's, with a case. Second, 608 says `null` of most loads, and `ServedWithPage.archivedAt` of `kernel/provenance` has no word for a part an archive served at an instant that isn't known (notice `n64q7711z`): that type needs one, or such a part has nothing true to state.

## Left open

- `intake/capture` `judgeFiling` takes an address that the receipt then refuses, so `fileDocument` throws. Nothing here meets it now, since this package refuses such an address first. Recommended: it judges as the receipt will.
- `intake/capture` `askedUnchanged` doesn't say by whose answer it gives the validators, so an archive's own address can't be asked conditionally. No promise fails.
- `intake/fetch` `Tried` has no outcome for a route that served its file, so none is told beside `format_not_taken`; the contract says so.
- `Mandate` of `intake/fetch`: its comment says otherwise than this package does of a redirect under a member's own request (notice `n72edy8ab`). No code is wrong; pull request 608 mends the comment.
- `edge/words`, `ui/intake`, `app/plane` and `tools/world`: what each needs is on the page, and is the last unit's.
- Two commits of this branch are named "wip" and lack the attribution lines: they were pushed, and nothing was forced.

## Notices met: close these with the pull request

Each was read.

- `n5vv9hhyn` (`8fe7av`), `nv2rxb2e6` (`c3bj1m`): showing a link's version by an archive's copy. It is `intake/review`'s; nothing is asked of this package.
- `nfzqbqfc9` (`vkn739`): nothing is lifted out of a document here.
- `n262pyq6z` (`ybn987`): the family's list of packages; its citation is of the family alone.
- `nee07ts06` (row 28, on `intake/capture` `NotCaptured`): met. A stop of our own is told as ours (`capture_stopped`, `browser_stopped`, `stopped_here`), counted apart, and never as the source's failure.
- `njh20b4hs` (row 30, on `intake/capture` `captureUnder`): this package's half is met: `requestsEnded` gives `served`. **Close it only once `slice/operations` uses it.**

## Notices left, and why

`canon notices --below intake/gathering` names these too, on packages that this one uses:

- `nbcbp264x`, `n72edy8ab` (`intake/fetch`): both raised by this piece, and mended by pull request 608. They stand in the way until it merges.
- `n64q7711z` (`kernel/provenance` `ServedWithPage`): the second step of the known fault. It stands in the way.
- `n8psfhbz8` (`intake/capture` `cutArrivals`): a redacted copy keeps the longer address of a paid result as a removal's reason. `intake/capture`'s to mend, in this same pull request; nothing is asked of this package.
- `nckq250j3` (`fleet/browser` `Load`): it gives no `memento-datetime` of a load, so more instants stay untold. That package's; nothing false comes of it.
- `npn44n0kg` (`7senfn`, `slice/looks`): the bringing in of a register becomes a reason for a look. That package's; the looks made here have the same reasons as before.
- `n1stn6078` (`kernel/store` `closeRestoration`): a closing of a restoration that goes on over several calls. That package's; nothing is asked of this one.
- `nc81j0dzq` (`v0y95w`), `nzc2vycb5` (`xvmk0h`) (`kernel/provenance`): the two kinds of a team's copy. That package's to take; nothing is asked of this one.
- `njkw330j4` (`slice/looks` `SubjectSeen`): mended by pull request 403.

`nsw2rrypj` (`intake/fetch` `archiveFolder`) isn't named for this package; it concerns `intake/review`.

## Questions for Bob

None raised by this piece.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
