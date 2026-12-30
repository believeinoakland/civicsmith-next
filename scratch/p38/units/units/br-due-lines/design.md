# A due date by a line between offices that isn't known to hold (item 1295): the design

## The walk (`substrate/calendar`, src/ways.ts, new)
Each body's lines upward are read once, at the instant counted from, by the caller's sight. A line is **sure** (it holds then) or **doubtful** (`Hop.undetermined`).
1. **With every line**, sure or not, go up level by level to the nearest office with a calendar. This is today's walk and today's answer. The one or more offices found are the **nearest**.
2. **Without.** Start with the sure lines alone, and add doubtful ones along each way up, one way at a time. Whatever office is nearest in one of these readings may govern; and the place's own calendar, where the sure lines alone find none. Those not among the nearest are the **others**. (Every set of lines needn't be tried: the nearest in any set is the nearest by the lines of its own way.)
3. A body whose lines are refused, cut or too many (a hub), more than eight levels, or more than 200 ways: **unread**, and the whole is undetermined.
4. Two equally near, each by sure lines: undetermined, as today. Where a doubtful line leads to one of two equally near, each is counted.

## The answer: no new form
`dueDate` keeps its type. `found/civil-time` gives the codes, as it does `anchor_postponed`, which it doesn't answer itself either:
- note `office_lines_open` (`from`, `to`): the counts give several days. `due` is then `{ candidates: [first, last] }`, as for every other doubt, so overdue, "possibly overdue", reminders, files and screens do right with it already.
- note `office_lines_unknown`: one of the *others* gives no day, or one with no end, since its closed days aren't held. The date then runs from the first day by the rest and has no end, so nothing is overdue by it (changed by the reader, findings.md 1).
- reason `office_lines_unread`: the walk above, 3.
- reason `office_bodies_alike` (`offices`): 4. Till now it said "the office's closed days can't be read just now", which was false.

How counts are put together (src/ways-counted.ts, new): the same day by all stands. One day by all, but at different hours: the day, without an hour, so it is over when the day is. Else the first and the last, by when each begins and ends. The same for an extension and for what an office practices. One of the *nearest* that can't be counted leaves the whole undetermined, as today. The steps shown are those of the nearest; the calendar entries read are those of all, so an unconfirmed one is told of.

`governingLines`: the lines of every way counted, and of an unread walk those gone by up to there.

So an answer is never earlier than today's. It is silent where it wasn't only for an unread walk, and comes overdue no more where the last day isn't known.

## `substrate/obligations`
Each reading's day is already counted by the lines it sees (1292), and kept with `governingLines`; both now carry the other ways. Between the days an occurrence is "undetermined" (`due_between_days`); after the last, overdue. A change recorded while the days are two has `derivation.dueDate` null, as for every uncertain day.

Two things changed as it was built. A recorded change says truly why it came: `due_may_have_passed` (new in `obligation-forms`) as the first day passes, `due_passed` after the last; both read "What it rests on changed" before (`Rests.between`). And `standsOn` names what dates the lines passed over further up than the nearest office too, where a line to that isn't known to hold (`areSure` in src/lines.ts), since the date is then counted by those further up.

What is recorded already is never rewritten. A duty called overdue by the earlier day that is now between the two is recorded "undetermined" at the next pass, and overdue again after the later: told twice, as canon `6t0dsw` has it for a day that moved. One pending or overdue by both is recorded nothing new. Rows keep the lines they were counted by.

## Who shows or uses a due date (searched: `dueDate(`, `candidates`, `NoteCode`, `derivation.dueDate`)
- `edge/words`: four codes and one line of a screen.
- `ui/subjects` due-working.ts, `ui/action` due.ts: which notes leave a day open. The page says why: "because it isn't certain whose closed days count".
- `slice/action-dates`: `stands`, reminders, items, `days` read first and last already. `file.ts` says why a day is uncertain, and now says it also where the day stands but the other way can't be counted.
- `substrate/calendar` told.ts (the assistant): spans and notes already.
- `slice/plans`, `slice/counsel-packets`, `ui/matter`, `slice/case-evidence`, `ui/subjects` due-met.ts: read candidates already. An option of a plan whose day becomes two is marked as changed, once. A case that cites an occurrence reads it as moved.
- `slice/watches`: asks at no office. The docket: its own days, not these.
- `app/plane`: the only place that gives calendar the lines; nothing to do.

## What a reader may infer of a line they can't see
Nothing. Doubt, hubs and ways are all read by their own sight. "It isn't known" is said where *they* see a line without an end, whatever another project's letter says of it; no note names a body, a line or a count of them. `office_bodies_alike` names the profile's offices that they themselves reach.
