# w8-find-marks: account

Worktree /home/user/w8-find-marks, branch claude/w8-find-marks: committed, not pushed, no pull request. It was begun on claude/w6-users-find, which merged as #631 meanwhile; origin/main (e14756bd6) is merged in, so nothing is waited for.

## Done
- slice/find: `Marks.flagged` has `note: string | null` and `expunged: { by, at, ground } | null`, as `MarksTold` of the paper. The comment of `registerMarks`, and CLAUDE.md, name `slice/watches`. No line of src/ changed: `browse` passes marks through, and no lane, count or order reads a note.
- app/plane, src/compose.ts: `registerMarks` gets `marksReader(following)` with `expunged: null` added to each flag.
- ui/find, src/find-browse.ts: of a note expunged, "marked for a second look by bo: their note was removed for good by ana, December 24, 2026 at 9:30 AM. It was given in confidence".
- edge/words: `screen.find.flag-note-removed`. The ground's words were there already (vocabulary `store`).
- Mended on the way, ui/find: in the table's opened row each piece of what is marked stood on a line of its own; it is one paragraph now.
- Tests, one each: slice/find (scope.cases.ts: listed, counted and narrowed to as before; the tombstone is told; the note's words find nothing, held or expunged); ui/find (the sentence and the ground are said of an expunged note, not of a held one).
- Looked at, list and table, at desktop (1280) and phone (390) width beside the drawing `finder`. The drawing shows neither a flag nor a browse, so the line follows the rows' own form. Pictures and script: /tmp/claude-0/s/952222146101/scratchpad/wave8-pieces/w8-find-marks/built-*.png, drawn-*.png, shot.mjs.
- `pnpm check` of the four packages passed whole, 157 tasks, before main was merged in; that merge changed nothing under packages/ but slice/understanding/CLAUDE.md, so it was not run again. Biome is clean on slice/find, ui/find, app/plane/src and edge/words/src/words. The four key lists are in date.

## Contract changes
- slice/find `Marks` (type) and `registerMarks` (comment alone). Users: app/plane and ui/find, in step here. ui/document, ui/settings and ui/subjects import slice/find and read no marks. `canon merged --dry-run`: no contract notice.
- Added to the comment of `Marks` beyond the paper's words: a flag whose note is expunged stands as any other, and no search finds a thing by a note's words. The code did so already.

## Notices
- None closed. `nayrfd9vb` (slice/find, j69h1r, from the fold of item 556) asks nothing of the code, since find's tables never travel: whoever lands closes it with `canon notices-done nayrfd9vb --by <number>`.
- `nakhwgshs` (slice/following) stays open for claude/w8-following-family.

## Technical decisions
- Until the landing, a note expunged still comes from today's slice/following as an empty text, and Find shows nothing after "by bo:", as before. Tradeoff: the known flaw `nakhwgshs` lasts until then; app/plane can't tell by whom or why.
- app/plane builds the object by hand rather than casting. Tradeoff: some lines that the landing takes out (written in the page).
- One sentence after "by {member}:" and not a second form of that line. Tradeoff: it reads on from a colon.

## For whoever lands it
- Push, open the pull request, close `nayrfd9vb`. The page is docs/engineering/slices/port/owed/w8-find-marks.md; "Must act" is none.
- For the landing of slice/watches: the function around `marksReader` in compose.ts goes, and `marksReader(watches)` is given as it is.

## Possible questions for Bob
None.
