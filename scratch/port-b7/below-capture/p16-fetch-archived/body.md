An archived page is made of many copies, each taken by the archive at an instant of its own. `RenderLoad` told none of them, so a package that keeps a page's parts could state only the page's instant for each, as a fact and for good. This mends that, and its like for the page itself.

## What it does

- **`RenderLoad.archivedAt`** is when the archive took the copy it answered that load with. It is `null` where that isn't known, for a load answered with any status but one of success, for one that nothing answered, and for every load of a page its publisher served. The page's own instant never stands in.
- **`Rendered.archivedAt`** is the like for the document. A page of an archive that moved itself to another copy was told as served from a copy of the first one's instant; `servedFrom` and `made.retrievedFrom` now give the address asked last.
- **`Mandate`**: the comment now says that a member's own request to capture an address covers where it redirects, as that member's own call would. No type or code changes with it.

Meets the flaw notices `nbcbp264x` (`RenderLoad`) and `n72edy8ab` (`Mandate`).

## How it was checked

One new case in `test/workers/render.cases.ts`: a load led to its copy, one led nowhere, one lost, one led to a copy and then answered 404, the page moving itself, and two loads side by side. `pnpm check packages/intake/fetch` passed; `edge/words` (its bound test) and `intake/capture` type-check. After main was merged in, without a conflict, `pnpm check packages/intake/fetch` passed again, since #606 had changed that package too. A blind check of the code against the contract found one flaw, that a load the archive refused after leading it to a copy was told with that copy's instant; it is mended here.

## Contract changes, and who must act

- `RenderLoad`, `Rendered`: `intake/gathering`, on claude/w4-capture-family, keeps each load's instant and gives it in place of the page's, and takes the page's own from `Rendered.archivedAt`. The merge raises it a notice.
- Everything else, `Mandate` included: nobody. `intake/capture` compiles as it is and goes on stating the page's instant for its parts until `intake/gathering` replaces it; `edge/words` names the outcome alone.

What is owed is in `docs/engineering/slices/port/owed/p16-fetch-archived.md`.

## Decisions, as the text of a harvest map §6 item

**When an archive took what a page loaded is told only where the archive itself said it of that load** (25 December 2026, a session, under item 208; a reading, for Bob to overturn). The flaw notices `nbcbp264x` and `n72edy8ab` of `intake/fetch`, mended under items 531 and 533. (1) An unknown instant is `null`, with no code of its own: the page's route and the load's outcome and status tell its meanings apart, and a code would have changed `edge/words`. (2) The browser gives no header of a load and doesn't say which load a redirect is of, so the instant is taken from the archive's redirect, and only while that load alone is in flight. (3) A load answered with any status but one of success has none, since a copy of a refusal can't be told from the archive's own. (4) A load that the archive answered without leading it anywhere has none, though its copy is likely of the second asked for. (5) The archive isn't asked for each load again, which would double the requests against its pace. *Tradeoff:* most parts of an ordinary archived page, loaded side by side, say `null`, and some true instants go untold; in return none that is false is told. `fleet/browser` giving a load's `memento-datetime` header ends most of that (`nckq250j3`).

## Known faults

None in what this changes: the contract promises an instant only where it is known, and says when it isn't.

## Left open, by notices this lands past (item 533)

- `nsw2rrypj` (`intake/fetch`, `archiveFolder`): the scheduler's call is refused for an address a member named. It is about who may ask the archive's index, which this doesn't touch, and it has a unit of its own, `p16-fetch-folder`, that follows this one.
- `nckq250j3` (`fleet/browser`, `Load`): the header above. Raised by this unit; until it is met more loads say `null`, as the contract says.
- `n1stn6078` (`kernel/store`, `closeRestoration`): the closing of a restoration, which this neither calls nor changes.

Raised by this unit too, on a package this one doesn't build on for it: `n64q7711z` (`kernel/provenance`, `ServedWithPage`), which has no value for a part an archive served at an unknown instant. `intake/gathering` needs it before it can state such a part.

No question for Bob.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
