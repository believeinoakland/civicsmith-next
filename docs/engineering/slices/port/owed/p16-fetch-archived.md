# `p16-fetch-archived`: when an archive took what a page loaded

The flaw notices `nbcbp264x` (`RenderLoad`) and `n72edy8ab` (`Mandate`) of `intake/fetch`, both mended. Each load of a page that an archive served has the instant of its own copy, or says that none is known, and never the page's. Their like in the package was in `Rendered`: a page of an archive that moved itself to another was told as served from a copy of the first one's instant.

## Owed by others

- `fleet/browser` `Load`: the `memento-datetime` header of a load's answer. Until it is given, an archived load's instant is known only where nothing else was being loaded as the archive led it to its copy; every other is `not_told`. A flaw notice stands on it.
- `kernel/provenance` `ServedWithPage`: `archivedAt` has no value for a part that an archive served without its instant being known. It blocks what `intake/gathering` states of a `not_told` part made a document. A flaw notice stands on it.

## Must act

- `intake/fetch` `RenderLoad`, `Rendered`, `renderPage` -> `intake/gathering`: `take` of `src/attempt.ts` keeps each load's `archivedAt`, and `shownAs` gives it as that load's `ServedAs.archivedAt` in place of the page's; `not_told` is kept as such and never becomes the page's. What the rendered page's own receipt says of when the archive took it is `Rendered.archivedAt` in place of `through.archivedAt` (`src/filed.ts`), since the page may have moved itself to another copy. It goes in with claude/w4-capture-family.
- `intake/fetch` * -> none: `intake/capture`, the one package with code that reads a load today, compiles as it is, and its rendering is replaced by that of `intake/gathering`; `edge/words` names the outcome alone; and `Mandate` says of a member's own request what `intake/gathering` does already, and asks nothing of any other reader of an act.
