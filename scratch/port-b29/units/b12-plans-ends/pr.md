# Who is told that a duty ended or came overdue; and which AIs can do what a team's own can't

Four finished changes land together so that the suites, nearly all of which the first two touch, run once for all: item 1196 (parts 1 and 2), item 1198 (part 3) and item 1197 (part 4). Each was built apart and read by somebody other than its writer.

Two parts: the recorded changes of `substrate/obligations`, and a type that `substrate/norms` no longer needs.

## Part 1: the recorded changes of a duty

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

## Part 2: no kind of norm says any more how it reads unbound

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

### Notices of parts 1 and 2

Closes `n398sbkkq` and `nexvwf0mv` (`substrate/obligations`), `ng8s4vdq1` and `nsapf3b8r` (`substrate/norms`), and `n6esmxzas` (`substrate/policies`). Who must act: nobody (`docs/engineering/slices/port/owed/b11-third.md` and `b12-unbound.md`). `canon merged --dry-run` on both parts together would raise no notice.

## Part 3: slice/plans: a law that ended is told by the portion a duty rests on, and to nobody who may not see it (item 1198)

**What changed**

- `substrate/obligations` has `dutyEnded`: whether what one duty rests on was over by a day, the portion alone where the duty names one.
- A phase that waits for the first occurrence of a duty under a portion says when that portion ended. Before, it waited for ever without a word unless the whole law had ended.
- The item `plan_source_ended` names the portion: "Provision 3 of Harbour Ordinance 9 has ended". Before, it said that the whole law had. Its name, and the words for an option's date that is owed no more, no longer say so either.
- The copy a closed plan keeps no longer shows a gap where whoever closed it saw that a law had ended: who may not see that end is told the checkpoint as they read it themselves, and so for every phase that follows the one that waited.

**Decisions**

1. `dutyEnded` is a new item, and `normEnded` stays as it was. Reason: `slice/action-dates` calls `normEnded` of the whole laws on an action's list. Tradeoff: two items ask the same judge.
2. A checkpoint marked as ended at the closing is read for each reader, and not gathered a second time at the closing. Reason: whoever closes the plan can't leave an end out of what they see, so they can't write what another reads. Tradeoff: a day corrected after the closing reads as corrected in the copy for who sees no end.
3. The mark is kept for the phases after the one that waits too. Reason: they stand still for the same end, so their empty days would hint at it as much.
4. A date under an action, kept in the copy the same way, now follows that rule too. Before, it went from the copy of everybody once the end was corrected, so a member who never saw an end saw a date go from a closed plan. Tradeoff: whoever closed the plan then finds a date in the copy that they didn't read there on that day.
5. An item about a portion is one of its own beside one about the whole law, by its key; the key for a whole law is unchanged, so nothing told already is told again.

**Contract changes, and who must act:** `docs/engineering/slices/port/owed/b12-plans-ends.md`. Nobody beyond what this change holds. `slice/plans`' contract has 99,683 bytes, 24 more than before.

`tools/world` registers a repeal in its stand-in for laws, so that a case can end one provision.

**How it was checked:** `pnpm check` of `substrate/obligations`, `edge/words` and `slice/plans` passed, once each. New: a case of a closed plan read by who sees the end and who doesn't, with a judged phase, one after it and one not judged; a provision repealed while its law goes on, on the plan's page and in the item; and `dutyEnded` beside `normEnded`.

**Notices closed by this:** `nhqzfz69b`, `nednqq20h` (both `slice/plans`). Raised, for the same untrue sentence in `slice/action-dates`: `ncsqp3t7h`.

## Part 4: Work that a team's AI can't do is told with the AIs that can (item 1197)

Where no AI in use may do a piece of work, a member is now told which work that is, and which AIs on the list can do it (`bw5c8w`, item 1176, reading 3). Until now the screens gave only reasons, one AI at a time.

**What a member sees now**
- **AI providers** and **AI for this project** have a section, "What your team's (this project's) AI can't be used for". It names each part, why each AI in use doesn't do it, and which AIs can.
- **Your AI**, under "What does which work": beside a part that no AI may do for them stand the AIs that can.
- **The assistant's panel**: the same, where work can't begin because no AI may do it.
- Everywhere: members can do the work themselves. Where the AIs in use can still do other work, that is said, and that nobody has to change provider. The AIs stand by name, none recommended, with their plans in a fold. A plan's name leads to connecting it, for whoever may connect one there.
- An AI that only the team or the project hasn't allowed is named apart, as "not allowed by your team" or "by the project".
- While the list of AIs can't be read, that is said, and never that there is none.

**Decisions, §6 item 1197** (readings by the session, under Bob's delegation)
> Where none of the AIs in use may do a part of the assistant's work, the screens tell which AIs can, as the catalog answers it for the work shown. The team's and a project's page tell it where a test is among the reasons: an AI there didn't pass the part, wasn't tested for it or has no result. A part that only a privacy check or the allowed list keeps back is told where those are set. A member's own page and the panel tell it for every part refused because no AI may be used. *Tradeoff:* on the team's page a part kept back by a check alone doesn't stand in the section. `bw5c8w` asks for the work that an AI isn't capable of or wasn't tested for, so it is met.
>
> The catalog also counts the checks that its reader alone requires. On the pages that speak for a team or a project, an AI that such a check leaves out is named apart: it passed the test, and the page can't say whether others could use it. Where its one plan also fails a check required here, it isn't named, since nobody here can use it. *Tradeoff:* an administrator with stricter checks of their own learns less there.
>
> The catalog answers for an AI and not for each of its plans. So where several plans reach it, the screen says that at least one of them meets every check required, and that what each answers is shown with it in the list; it doesn't judge the plans a second time. *Tradeoff:* a member compares the plans themselves.
>
> An account whose plan already reaches a capable AI is pointed out, and that whoever owns it can let it use that AI too. The parts are the ten the assistant has; choosing an AI for a finer job stays undecided (item 1121). Nothing is told of this while the team's or the project's material is kept from every AI, or where no account is on.

**Where it departs from its design:** the reader's own checks and the several plans, above, weren't foreseen and would have made untrue sentences. The code stands in a file of its own, `src/able.ts`.

**Contract changes, and who must act:** nobody. `aiProviders`, `aiForProject`, `yourAi` and `assistant` of `ui/ai` change in their comments alone; `ui/interface` gives them to the shell as before. `edge/words` has 15 new words and no changed one.

**How it was checked.** `pnpm check` of `ui/ai` and `edge/words` ran at the end: `edge/words` passed, and `ui/ai` failed on one line of the new case that was itself wrong (it took the link for connecting an account again for one to a new plan); that line was mended and `ui/ai` passed. The new case covers the team's page and Your AI. A reader then mended the points below and added the project's page and the panel to the case; both packages passed `pnpm check` again, on `main` as of 1229. All were drawn once in a browser from made-up readings, at 380 and 1,100 pixels (the panel at 380), in light alone, and not in the running app. Mended from that: a plan's name and its commas each stood on a line of their own. The reader's mends weren't drawn again: that the AIs in use go on with the rest is said only where one that is on does; an AI that fails a check of the team's is no longer called uncertain; a link to a plan's steps is promised only where one stands; and "No AI in the list can be used for this" says "here".

**Notices closed by this:** n61nn2dhz.

**Closed as asking nothing here:**
- *Who sees a request for work (`72p2gr`):* n4nk8y84b, ngcszxpmy, njx5kb2kr, n45bsxt7m, nq2btzbfm, n14abssmr, nz088ac90, n8gwn5v1d, nt1rxcy19, nes08cebv, nqz384q4c, nm70c23a4. Each hands a request to the member's route, which alone says who sees it, or keeps it to the asker as the entry has it, or says nothing of who sees it.
- *Limited material that may bear on a question (`173kb6`, `htd9m6`):* nfpmvbdjh, n794hwqee, nb7256ba2. The matching is in `slice/watches`, and the AI's part is carried by notices that stay open.
- *An entry that didn't change (`y3drm9`):* nxnphrc00. The entry is unchanged, since that fold was taken back.
- *What a copy or a docket holds (`k8jkfx`, `rjqgja`):* n9q4jt8ns, nrn6d1mm8, nc8x544mb. None of them makes the copy that the new text speaks of, or judges what is covered in a file.
- *A capable AI for each job (`bw5c8w`):* nm7q7vh2z, nhe5pkg0r. Accounts and the catalog already give what the rule asks; the missing screen is this change.
- *How a test's answers are counted (`nyh9e4`):* nt5gzjhqv, n292034q9, nbxsez1r9. They take the verdicts as they come and count no answer.
- *The rules an AI is told (`mhtmea`):* nmn2hq42p. None stands in `slice/assistant`; what an AI is told is `fleet/agent`'s, which has its own notice.
- *Which words are an AI's answer (`3f5z5n`):* n71sdz3xt. `slice/assistant` reads no provider's answer; it gets the words that `fleet/agent` reads out, and an open notice there carries the rule.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
