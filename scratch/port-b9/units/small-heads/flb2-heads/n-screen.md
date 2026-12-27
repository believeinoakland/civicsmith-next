No screen shows a member what was found of a person in a document of a case, so what `printedDetails` tells is told to nobody yet.

No package under `packages/ui` or `packages/edge` asks `homeDetails` or `checkHomeDetails` of `slice/case-evidence`, which hand it on. So a member sees neither the numbers and addresses found, nor the pages nobody could read (`unread`), nor, once pull request 951 is merged, the places where figures may be telephone numbers that no heading could be read for (`PrintedDetails.unheaded`, `heading_unread`). `grd3vj` promises that the member is told. Until a screen does, such a number is published with nobody told of it; `slice/docket` counts the document as one that may have something to cover, but doesn't say where.

**To mend:** the screen on which a case's documents are looked through shows `unheaded` of `HomeDetailsShown` beside `unread`, each by its place, with the words of `heading_unread` in `edge/words`, before the member answers `checkHomeDetails`.

How sure: read in the code of `main` and of the branch of pull request 951, 27 December 2026: a search for both names under `packages/ui` and `packages/edge` finds nothing but the words. No run was made.
