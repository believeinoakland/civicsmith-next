`ServedWithPage.archivedAt` can't say that an archive served the part and that when it took it isn't known. It is the instant "for an arrival an archive served" and `null` "for any other", so an unknown instant can be stated only as if no archive had served the part.

What goes wrong: of what a browser loaded for an archived page, `intake/fetch` now says the load's own instant or `not_told` (`RenderLoad.archivedAt`). `intake/gathering`, which makes such a part a document, has then nothing true to state for `not_told`.

How sure: seen in the contract alone; whether the code refuses `null` beside an arrival from an archive wasn't looked at.

Recommended: `archivedAt: Instant | "not_told" | null`, `not_told` for a part an archive served without saying when it took it; and the chain says that it isn't known.
