A photo that a case carries may show a list of private persons with their race, ethnicity, sex, age or the like (a photographed roster, say). Since part 1 of notices unit 10 the screens where a photo is marked, and the want `photo_check`, ask members to mark what tells who those persons are. A mark made before that was given by somebody who wasn't asked. It still counts: `carriedPhoto` (`src/carrying.ts`) answers `photo_copy` for any photo with a standing mark, "nothing to cover" included, so no case asks anybody again.

What it breaks: `6mfsp9`. A photo of such a list that was marked before can be published with the names readable beside the race, and nobody is told. Of any other document a look from before counts for nothing (`lookStands` of `slice/case-evidence`).

What to do: a mark made before that question doesn't count for a case either: the photo reads as unmarked until a member marks it anew, with the earlier marks shown. A column of `MARK` that says what was asked, `NULL` in a mark from before, would tell the two apart. It must be done before the first case is published, as part 3a of notices unit 10 must (`docs/engineering/slices/contracts/case-people-answers.md`).

Read in the code of claude/br-people-1; nothing was run.
