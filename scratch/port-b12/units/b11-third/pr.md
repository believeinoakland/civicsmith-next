# Whoever sees one of two projects' documents on a law's end is told what that document gives

## What changed

`substrate/obligations` recorded an occurrence's changes for two readings of its source alone: the whole record's and everybody's. Where documents of two projects told differently of the source's end, a member of one project read a third thing, and was never told that their duty had come overdue. Now each change is recorded for every reading that the limited documents make, and keeps to which readings it is told (`ForceRests.told`: the projects, and the sets of them). This takes the place of the two lines, of what had parted them, and of the replay of earlier changes at each read.

- `changeLimits` names who may be let in from those sets. A change that is told to somebody, but not to everybody who sees more, is told to go to nobody.
- No type, code or signature changes. The comments of `transitionsOf` and `changeLimits` do.

## Decided (technical, by the session that built it; none of it Bob's words)

1. **The projects are the key, not the documents.** A firing records at most one row for each state reached, however many documents there are. *Tradeoff:* four projects at most are told apart (16 readings).
2. **Who is told is settled when the change is recorded.** A correction of the source later takes nothing from anybody, and a position stays good. *Tradeoff:* who joins a project gets that project's history.
3. **The widest reading sees the documents that were found to tell of the source, and not the whole record.** The design read the whole record there. If the search for these documents missed one, a change would so have reached who may not see it; now such a document is told of to nobody. *Tradeoff:* a missed document is silent until the search is widened (`limitsBehind`).
4. **The projects of earlier changes stay the first ones,** and not all in id order as the design had it, so the four told apart never change for an occurrence.
5. **The norms of a kind are listed once a firing for that search,** and not for each obligation, which would have slowed a team with many laws and duties.
6. **Old rows are read by their old marks, with no migration.** *Tradeoff:* a member who had kept their own reading may see one old change a second time.

## The limit that is left

- Past four projects, whoever is in some and not in all goes by the first four: told less than they see, never more.
- Two sets of readers that come to `discharged` at one firing for different reasons (never in force, or ended) are told an hour apart, as before.
- One "owed no more" may serve several projects and rests on one project's document. If that is deleted, the next firing records it again for the others.
- Where a purged document was told to some alone, what turned on it goes; a member of both projects may then see `discharged` twice in a row.

## For the canon

Nothing is asked.

## Tests

Four new cases in `parted.cases.ts`: the notice's own walk (with a public end after it, and whom each change may go to), its mirror, rows with the old marks, and a purge. No existing case changed. The new cases were not run against the old code. The tests of the packages that read these changes were not run here; `ci` runs them.

## Notices

Closes `n398sbkkq`. Who must act: nobody (`docs/engineering/slices/port/owed/b11-third.md`).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_012hdw2UytA65A6dDZ3VVQoA
