# Whoever sees one of two projects' documents on a law's end is told what that document gives; and no kind of norm says how it reads unbound

Two parts, one after the other: the recorded changes of `substrate/obligations`, and a type that `substrate/norms` no longer needs.

# Part 1: the recorded changes of a duty

### What changed

`substrate/obligations` recorded an occurrence's changes for two readings of its source alone: the whole record's and everybody's. Where documents of two projects told differently of the source's end, a member of one project read a third thing, and was never told that their duty had come overdue. Now each change is recorded for every reading that the limited documents make, and keeps to which readings it is told (`ForceRests.told`: the projects, and the sets of them). This takes the place of the two lines, of what had parted them, and of the replay of earlier changes at each read.

- `changeLimits` names who may be let in from those sets. A change that is told to somebody, but not to everybody who sees more, is told to go to nobody.
- After a purge, the days of an event are stale until time's `when-rebuild` has run. `obligation-transitions` could run before it in the same firing. `substrate/norms` then read a law's end as not stated, and a duty that nobody owed was recorded "overdue" for everybody, and "discharged" an hour later (`nexvwf0mv`). Now nothing is recorded while an event that the recorded changes turned on is stale, and the consumer runs after the rebuild.
- No type, code or signature changes. The comments of `transitionsOf`, `changeLimits`, `startObligations` and `SourceUnread` do.

### Decided (technical, by the session that built it; none of it Bob's words)

1. **The projects are the key, not the documents.** A firing records at most one row for each state reached, however many documents there are. *Tradeoff:* four projects at most are told apart (16 readings).
2. **Who is told is settled when the change is recorded.** A correction of the source later takes nothing from anybody, and a position stays good. *Tradeoff:* who joins a project gets that project's history.
3. **The widest reading sees the documents that were found to tell of the source, and not the whole record.** The design read the whole record there. If the search for these documents missed one, a change would so have reached who may not see it; now such a document is told of to nobody. *Tradeoff:* a missed document is silent until the search is widened (`limitsBehind`).
4. **The projects of earlier changes stay the first ones,** and not all in id order as the design had it, so the four told apart never change for an occurrence.
5. **The norms of a kind are listed once a firing for that search,** and not for each obligation, which would have slowed a team with many laws and duties.
6. **Old rows are read by their old marks, with no migration.** *Tradeoff:* a change recorded with the mark `parted`, which a member in one of the projects had been kept from since their own documents said otherwise, is now told to them too.
7. **A purge takes a change from the readings that it touches, and from no other.** Each reading keeps what its own answer turned on (`Told.on`). Before, a purge of one project's document could take the change from another project, or leave it with the project whose document went.
8. **A duty whose source a revision changes to one that is never asked whether it is in force** (a practice, a clause) is compared with what each reading was told last. If one of them lacks the change, it is recorded for all, as on `main`. *Tradeoff:* the others may be told the same state twice.
9. **Whether an event is stale is asked of those that the recorded changes name**, not of the norm: `substrate/norms` leaves out a bound, a relation or an override whose event is stale, so the norm no longer names it. It is asked of a change's source only where that is the duty's source now, and of what dated a match too, since a duty that was met would be read as unmet in the same way. While one is stale nothing is recorded of the part of the pass that names it (at most 200 occurrences), and the next pass, an hour later, goes through it again. Nothing is kept beyond that pass, so no duty stays marked unless the event stays stale. *Tradeoff:* other changes of that duty come an hour later too.
10. **It is marked `refused` with no code**, where a duty's own event says `when_stale`: the event behind a law may be one that the reader can't see. The mark is shown only beside an occurrence with no recorded change; a change that is late looks like any that waits for the hourly pass.
11. **The consumer's phase is 41, and was 40.** In an ordinary firing the rebuild has then run, so nothing waits an hour, and a duty with no recorded change yet is judged rightly too. No other consumer has a phase from 41 to 49, and `analysis-staleness` (40) ran before it already, by name.

### The limit that is left

- A firing that begins in the middle of the registry, the one before having spent its budget, can still reach this consumer before the rebuild. A duty that has no recorded change naming the stale event is then not held back, and its first change may be recorded as if the law had not ended; the next pass corrects it.
- Past four projects, whoever is in some and not in all goes by the first four: told less than they see, never more. If another project joins later, somebody who was in all of them before goes by the first four from then on, and a deadline they were told of then can stay with them until the first four are told a change.
- Two sets of readers that come to `discharged` at one firing for different reasons (never in force, or ended) are told an hour apart, as before.
- One "owed no more" may serve several projects and rests on one project's document. If that is deleted, the change goes from the others too until the next firing records it again.
- After such a purge, a member of both projects may then see `discharged` twice in a row.

### For the canon

Nothing is asked.

### Tests

Seven new cases in `parted.cases.ts`: the notice's own walk (with a public end after it, and whom each change may go to), its mirror, rows with the old marks, a purge, a purge of one of two projects' documents behind one change, a revision to a source that is no law, and a law ended by an event that two documents date: stale at the pass, and one of the two purged, with the pass due at the same firing. No existing case changed. The new cases were not run against the old code. No case walks more than four projects, `keptAway`, or a limited version of a law that superseded the source from another instrument; those were read in the code; so was a stale event that dated a match. The tests of the packages that read these changes were not run here; `ci` runs them.

# Part 2: no kind of norm says any more how it reads unbound

By `jkdhqp` (items 957, 961, 995, 1004), whether a policy or a standard binds a body is undetermined where nothing recorded says, and it is a benchmark only where the record shows that or a member declared it one. `substrate/norms` still held the older rule, a benchmark by default, as a type and a field that nothing read.

### What changed

- `substrate/norms`: the type `Unbound`, `KindRegistration.unbound` and that part of `kindHeld` are gone, with the comment that said the older rule.
- `substrate/law`, `substrate/judgments`, `substrate/policies`, `substrate/standards`: they no longer give it when they register their kinds. In law and policies the citation of `pb1xbd` and of `jkdhqp` beside it goes too, since nothing there carries them out; both packages' contracts and tests still cite them.
- The worlds of tests that register kinds, in 15 other packages and in `tools/world`, `tools/world-docket` and `tools/world-imported`: the same field out, nothing else. `substrate/obligations`, `slice/review-copies` and `slice/case-drafts` are among them, each in its world of tests alone.
- `edge/words`: one line of types.

What Civicsmith answers doesn't change: `binds` of `substrate/norm-binding` has answered by the newer rule already.

### Decisions (by the session, none of them Bob's words)

1. **The word "Benchmark · not binding on {body}" stays among the words of `substrate/norms`, bound to what `substrate/norm-binding` answers.** The code is still answered there, and `substrate/norm-binding`'s words and `ui/subjects` take it from this place. If that answer goes, the word no longer compiles. *Tradeoff:* the word stands in the file of a package that no longer has the code; moving it would change `ui/subjects`, which belongs to the main chain.
2. **`kindHeld` still answers an object, `{ imposes }`, or `null`.** Its two callers read it so, and `null` still says that no layer registered the kind. *Tradeoff:* an object of one field.

### Contract changes, and who must act

`Unbound` (removed), `KindRegistration` and `kindHeld` (changed), all of `substrate/norms`. Nobody must act: every layer and world follows here, and `substrate/norm-binding` and `slice/action-dates` read only `imposes` or whether the kind is registered (`docs/engineering/slices/port/owed/b12-unbound.md`).

### How it was checked

A search of `packages` and `tools` finds no reader of the field. The type-check passes for every package and tool changed, and for `slice/action-dates`; so do biome, `pnpm check packages/edge/words` and the key lists. No other suite was run: ci runs them. One test changed what it asserts, the one on `kindHeld` in `substrate/norms`.

# Notices

Closes `n398sbkkq` and `nexvwf0mv` (`substrate/obligations`), `ng8s4vdq1` and `nsapf3b8r` (`substrate/norms`), and `n6esmxzas` (`substrate/policies`). Who must act: nobody (`docs/engineering/slices/port/owed/b11-third.md` and `b12-unbound.md`). `canon merged --dry-run` on both parts together would raise no notice.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
