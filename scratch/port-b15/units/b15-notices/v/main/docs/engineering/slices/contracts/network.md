# The contract of `slice/network`: the weekly seal

Written 22 December 2026 (harvest map §6 items 82, 200-202, 309, 311, 313; survey E §2.13, §3-§5, §7 T8). A contract only, type-checked; no code and no test. "Old" is the read-only repository's `network-notices/seals.mjs` and its requirements R14 to R18.

**What it is.** Once a week the team's copy lists what each project's members worked on, locks the lists under one digest, and gets an independent timestamp for it. Nobody can read a locked list. When a project publishes a case, the weeks that relate to the case are opened, so that readers can see the team was on the matter by then. Bob placed the rest of the package, the "working on" notices and the activity level, after the beta (item 82); nothing here stands in their way.

## Choices, with tradeoffs

1. **What counts as work** is taken from the change feed, so no package can forget to report it: a member's own authored write, to a record in the project's scope or to a team-wide one that names the project as its focus. The survey (T8) counted the project's scope alone. Plans, workbooks, determinations and actions are team-wide records with a focus (`vkf4bz`), so a project busy acting on its findings would have looked idle. Work on the project's own record (its name, its members) does not count, since a published text always names the project and every case would open it. *Cost:* reading the team-wide feeds each week and asking `focusOf` for each record members changed.
2. **A line for each record, not for each act.** The old seal held one per act, with its operation and instant. Volume never counts (`mdtadz`), and exact times would publish a member's working hours. *Cost:* within a week, nothing says when.
3. **A record that was worked on also gives a line for each record it cites.** A project's own records have ids that are never published (`eehfxf`), so without these lines most openings would be empty: a stance on a question is private, the question is in the case. The opened line does not say which private record cited it. It is made only by a write that changed the citing record, not by a comment or a change of state, and it says no more than that something worked on cites it. *Cost:* more lines, and a draft that names forty documents gives forty lines each week it is revised.
4. **One digest and one timestamp for the whole team each week,** as before. The timestamp service learns nothing of how many projects there are. It is why the package lives in the head (`x5344y`).
5. **A week's text is what is timestamped** (`weekStatement`), with the team and the week named in it, where the old one was over the bare root. `openssl ts` can check it with no program of ours.
6. **The team's slug and the project's id are inside what is timestamped,** so another team cannot pass an opening off as its own. The old one only said whose it was. The case and the edition are bound by nothing, and no key signs a seal, so the contract says that an opening counts only as the team's own published record gives it.
7. **An untimestamped week is asked for again** until it has its timestamp. The old one tried once and marked the week for good. The timestamp states when it was given, so lateness shows by itself. A token is kept only once it is read and found to be over the week's text. *Cost:* while every service is unreachable, at least one wake a day.
8. **Openings are made from the published record's feed,** not by a call from signing (survey E §1.3 H), so a signing that stops halfway loses none. An opening waits until its week has a timestamp, and then never changes.
9. **A line opens only where the signed text names the record** (`editionsNaming`), so an id is never published by a seal.
10. **What is sealed is exported for administrators alone.** The survey said never, since the salts open every seal. But a team that moves its copy does so by export and import (`r1vgyv`), and would lose every seal it had; the full export needs the root of trust (`cvdzrd`) and holds the projects' records themselves. *Cost:* whoever has a stolen export can open every seal in it. See question 2.
11. **Weeks are in UTC,** Monday to Monday, as before: a stranger can place them, and a changed zone never makes two weeks overlap.
12. **A closed project's weeks are sealed too.** The old one skipped them, and with them the last week worked before closing. Sealing tells nobody anything.
13. **The names of the format are new** (`civicsmith-weekly-seal/1`). The old `civicos-` tags were kept only for weeks sealed under them, and no copy carries any here.
14. **Anyone can check an opening without us,** by `openingSpecification`, published wherever openings are, with a SHA-256 tool and `openssl`. Our own check is here too (`readOpening`, `checkOpening`), in a package with a store, which the open checker cannot import: question 3.
15. **The timestamp is asked for by `intake/fetch`'s `timestampMade`,** through fetch's own handle, as `rzqj80` asks. (Until fetch's contract was merged this was a function the composition root gave.)
16. **A seal looks the same however much is in it.** Every tree has 24 levels, and an empty branch is one random digest. *Cost:* some thousands of digests more to make in a week with work, and a longer opening, so an opening holds 100 lines.
17. **A line holds no digest of a record's contents.** With the salt opened, anyone could have tested guesses at files never published, and no reader could have used it. *Cost:* a seal never shows what a record said in a week.
18. **A late week holds nothing of a later one.** Lines come from the changes of the week and the versions they wrote. *Cost:* a team-wide record changed again, or limited to projects, before a late sealing is left out, since its focus then cannot be told.
19. **A week waits three days for an owner that cannot say a record's focus,** then is sealed without the record. *Cost:* the timestamp is up to three days later.
20. **The composition root arms the alarm after every committed change** (`armWeeklySeal`), so that no writer has to know of the seal. *Cost:* the reads of one wake at each write.

**What the consumer costs a team** (`aqe6nw`): asked for its wake, its own rows and at most one feed row for each project and team-wide scope; once a week, the week's changes, the versions members wrote and the focus of each team-wide record changed, with what its scope's feed tells since, once a run; one timestamp a week with work; for each edition, one read of the published record for each record the project's seals name. While the projects, a focus or a timestamp is wanting, at least one wake a day, unless the timestamp's host is held longer. Nothing wakes a copy in which nothing changes.

**The old surface:** `sealTick`, `sealDue`, `sealWake`, `openSeals` and the seal's part of `attestTick` are the consumer; `verifyOpening` is `readOpening` and `checkOpening`; `sealed_weeks` and the seals listed in attestations come with the notices.

## What a caller who may not see something is told

No line, salt or root is answered before it is opened. `weeksToOpen` tells a member, in their own session, which weeks of a project they see in full a case would open, for the records they name and may see: a record they may not see counts as an id that names nothing, and a project they do not see in full is answered as one. A week held up by a record they may not see is not said to wait. The assistant is told nothing. `openingsAfter` holds only what is public. An opening tells nothing of the project's other lines, of how many there are, or of other projects.

## Refusals and limits a member would meet that the canon does not state

No act of a member's is refused by this package. The limits, in plain words:

1. **Publishing shows how long you have been on the matter.** Every week, back to the first, in which the project's members worked on something the case names is opened, by the week and never by name or day. No owner can choose otherwise. (Bob agreed to this for the old design, K1031 (3): opened automatically, and said on the signing screen under "What becomes permanent". The canon states only the opening.) `weeksToOpen` gives that screen its weeks, and says from which week on it does not know yet.
2. **An opened week stays public,** even if the case is withdrawn. It can be kept back only where a court order withholds the thing it names.
3. **Some real work does not count:** reading and searching; anything the assistant or a schedule did; changes to the project itself, such as its name or members; and work on a shared question or document that names no project. In a week sealed late, a shared record changed again since is left out too. So a seal, and later the activity level, may say less than was done.
4. **A week runs from Monday to Sunday in UTC.** In Oakland that is from Sunday at 4 or 5 in the afternoon, so work on a Sunday evening counts for the next week.
5. **Weeks worked before the seal is running can't be proved.** A week that ends while the copy is off, or while the timestamp services can't be reached, is sealed or timestamped later, and readers see the later date.
6. **A seal proves that the list existed by a date.** That the work was done, and in that week, is the team's word, and so is that there was only one list: a team that altered its copy could have several timestamped and open the one that suits. A line may mean only that something the project worked on cites the thing named. Nobody is named.
7. **Nobody can look inside a seal,** the project's own members included. Whoever prepares a case sees only which weeks it would open, and the assistant is not told even that.
8. **Clearing a record from the store clears its sealed lines,** and those can never be opened.
9. **A later edition opens only what it names itself;** weeks worked after an edition came out are opened by the next one.
10. **A team that moves its copy** keeps its seals only by a full export, which needs the root of trust. What was opened travels in it and is not opened again.
11. **No member is told when seals fall behind.** The operator's log says it (`sealHealth`).

## What other packages must change or offer

| Package | What |
|---|---|
| `kernel/record` | **A projector for each consumer that is named one.** Today there is one, and `slice/find` has it. Without this, network cannot be started |
| `kernel/record` | **A projector reads a bundle as a given version held it:** its edges, and whether that version became live. `projectedBundle` gives only the present one, and a line must be of its own week. Without it no `cited` line can be made. `Change.version` should say plainly that it is the version the change wrote |
| `kernel/record` | `focusOf` tells an owner that registered no reader from one that could not answer now. Today both are `focus_unknown`, so a type without a reader holds every week three days |
| `kernel/record` | `Change` says who wrote but not how: it needs the write's `writer`, so that a mechanical write made in a member's session does not count |
| `kernel/record` | `focusOf` is promised "for the litigation hold's check"; the seal is a second internal use |
| `kernel/authority` | A reader of every project's id that takes no context. The lister on `claude/below2` refuses all but a scheduler's call, and a consumer's `wake` is given none |
| `found/signatures` | A timestamp token read by itself, with its digest and time, already asked for by `tool/case-checker` and `intake/fetch`. The consumer needs it before it keeps a token, and `checkOpening` too |
| `intake/fetch` | Nothing: network takes its handle (choice 15). Its notes say network uses `signStatement`, which waits for the notices |
| `slice/publication` | Nothing. `editionsNaming`, `movesAfter` and `publishedEdition` are enough |
| `slice/public-read` | Copies `openingsAfter` into the published scope and serves each beside its edition, the only place the public door reads (`3a0xv6`, `gpxv9c`). It withholds one that names what an order withholds, by `editionsNaming`, says beside each what an opening does not prove (limit 6), and serves `openingSpecification`. It takes the feed through a slot, so neither imports the other |
| `slice/case-signing` | Shows `weeksToOpen` before the signature, with the warning that every week after `through`, the present one included, may be opened too |
| `slice/projects`, `slice/inquiry`, `slice/steps`, `slice/case-preparation` and the rest of a project's packages | What a member does on a project must be a write of a record, not of a row alone, or its week is not counted; and that record's edges must name the question or document worked on. *`slice/steps` is the exception:* its steps are rows, and it offers `stepsChangedAfter`, so this package needs a slot for work kept as rows before such a week counts (`steps.md`, structure 1) |
| Every owner of team-wide records that a project can own work on | Registers a focus reader (`registerFocusReader`), and changes a focus only by a write of the record, so that one unchanged since a week ended had the same focus then. `slice/inquiry`: see question 1 |
| composition root | Gives a projector over every scope but the published, a record hold with no bundle types, the reader of the team's slug, and fetch's handle. Calls `armWeeklySeal` after every committed change and edition, and logs `sealHealth` when the watchdog runs |

## Canon

- Cited while provisional: `3a0xv6`, `pksm4g`, `vkf4bz`, `x5344y`. The contract touches none of the four matters Bob has not ruled on.
- Folds to make: `t3ek38`, that opening is automatic and said before signing (K1031 (3), which the entry has as a source and does not state), what a line says and what an opening proves; `mdtadz`, what counts as work, since the activity level must count the same weeks the seal does; `yx50q3`, as `intake/fetch` already recommends, that a timestamp may also be asked over what the team made itself.

## Questions

The first two are technical by the test of item 243, and the contract follows each recommendation meanwhile. The third is Bob's, since it puts something off.

1. **Does work on a shared question count for the project it was done from?** (`mdtadz`, `vkf4bz`.) A question is team-wide, and a write on one does not say from which project. *Recommend:* yes, through what the project's own records already hold: its stance, selection, steps and drafts, whose edges name the question; and `slice/inquiry` names as a question's focus the project it was raised in, where there is one. *Tradeoff:* a week in which members only edited a shared question raised elsewhere is not counted. Counting it would need the project on every write.
2. **May the seals' secrets travel in the full export?** (`j69h1r`, `t3ek38`, `r1vgyv`.) *Recommend:* yes, for administrators alone, as in choice 10. The survey's "never" keeps them safest and leaves a team that moves without any proof of its past weeks.
3. **Should a stranger's checker read openings?** (`wznj1g`, `t3ek38`.) **For Bob.** A published opening can be checked by anyone from its published specification, with ordinary tools. The open checker, the program a stranger runs on a case file, does not read one yet. *Recommend:* it does, in this port: the pure part of this contract (the week, the statement, the opening's form and its check) moves to a small pure package that both import, and the checker takes an opening beside the case file. *Cost of doing it:* one more package, with its entry in the canon, and one more input and set of words in the checker. *Cost of leaving it:* most readers will not check by hand, and will take the seal on trust.
