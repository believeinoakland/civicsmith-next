# fl22-h design
- store expunge: published scope reached on `unlawful_to_hold` alone; the list of one becomes a comparison. Any other ground, an order too: `table_unreachable`. Tombstones: no change in how they are written or read.
- store deletePublishedFile: ground is `UnlawfulToHold`. Any other at run time (a ground read back from a row) is refused; the return keeps `GroundIncomplete`, since slice/publication handles that code by name and three packages alone change.
- record expungeableUnseen: the same comparison, `editions_stand`.
- Comments: expunge, FilesStand, deletePublishedFile, EditionsStand; and the like of it, deleteUnnamedFile's "deleted or not", which spoke of an edition deleted whole.
- Kept: ExpungeGround, CourtOrder, groundComplete, groundOnly, every other scope.
- mtb4xp out everywhere; 693q64 and 7jqj2r stay.
- Tests: three cases changed, none new.
- No user expunges in the published scope; deletePublishedFile's one user is slice/publication, whose DeletionGround is `unlawful_to_hold` alone.
