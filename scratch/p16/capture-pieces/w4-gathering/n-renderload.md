`RenderLoad` doesn't say when an archive took what the browser loaded for a page that an archive served. Each load of such a page is the archive's copy nearest the page's own instant, and may have been taken days or years from it, as `fetchPart` says of a part asked for by itself, whose own instant it gives (`through`).

What goes wrong: `intake/gathering` keeps each load as a part of the page. Where a member makes one a document (`fileOnItsOwn`), its receipt states when the archive took it (`ServedWithPage.archivedAt` of `kernel/provenance`), and for want of its own instant states the page's, as a fact and for good (tkead5, hq1y65).

How sure: seen in the contracts and in the code of `intake/gathering` (`shownAs` of src/attempt.ts), by reading.

Recommended: `archivedAt: Instant | null` on `RenderLoad`, the instant the archive states for that load, `null` where no archive served it. `intake/gathering` then gives it on in place of the page's. Where the archive doesn't state one, say so in the type, so that nothing is claimed.

Raised by the unit w4-gathering (docs/engineering/slices/port/owed/w4-gathering.md).
