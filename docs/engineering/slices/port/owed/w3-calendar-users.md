# `w3-calendar-users`: `substrate/calendar` is started, and its users take its handle

## Met

Of "Owed by others" in `w3-time-contracts.md`:

- `substrate/obligations`: `ObligationsStart.calendar`, by which `dueDate` is asked; calendar in `dependsOn`. The notice `nm473151q`.
- `slice/following`: `FollowingStart.calendar`, by which `dueDate` is asked; calendar in `dependsOn`.
- `substrate/norms`: `startNorms` no longer registers in `registerInForceResolver`, and the package no longer depends on calendar. The notice `npxntfkp0`. The comment of `PassageStanding` names `kernel/passages`: the notice `nxtzhs39f`.
- `substrate/money`: calendar in `dependsOn`, for `readInstance`.
- `app/plane`: `startCalendar` after `startTime`, `CALENDAR_PACKAGE` in its list, `registerInForceResolver` filled by it, and calendar's handle to obligations, following, `registerGoverningLines`, `registerLiveDeadlines` and `registerTimeItems`.
- `tools/world`: `calendarOf`, which `obligationsOf` takes.
- The worlds of `substrate/obligations`, `analysis` and `money`, and of `slice/following`, `registers`, `case-drafts`, `contradiction`, `docket`, `import`, `inquiry` and `steps`, start calendar.

Of what pull request #519 (merge d699d700) left unstated:

- The notices `nkfar3pdw` and `n99tmj158`: nobody must act on `analysesResting` and `calculationsOutside` of `substrate/analysis`, or on `PassageStanding` of `substrate/norms`. Their comments alone changed there, and name `kernel/passages` for what moved to it from `kernel/record`.

## Owes

For the builder of `substrate/calendar`:

- `Calendar` is time's handle, and `startCalendar` answers it as it was given: it registers nothing and provides no op. With the code, `Calendar` gets its own type, and no user of it changes for that.
- `CALENDAR_PACKAGE` names no table and no id kind, and depends on what the start is given; the rest of its `dependsOn` comes with the code.
- `app/plane`: `registerTimeItems` still binds its hold on items for `TIME_PACKAGE`; `CALENDAR_READINGS`, `calendarRebuild`, `lateStage(calendar)`, `stagesResting(calendar)` and `stageKinds(calendar)` are not there yet; `TimeStart.traverse` stays.
- Of the callers in tests, those of `substrate/obligations`, `substrate/money` and `slice/following` name `CALENDAR_PACKAGE` in `dependsOn`, since their cases call calendar's ops.
- The notices `ncq3q58xk` and `nj4eqstbz` (`vh3ss6`: an item taken out of a stage) and `nyxxf5yaz` (`overdueRaised`) ask something of calendar's code.

## Must act

- `substrate/calendar` * -> none: its declaration and its start are new, and `app/plane` starts it here; `Calendar` is the type it was.
- `substrate/time` * -> none: the comment of `registerInForceResolver` says that the composition root fills it, which it does here.
- `substrate/norms` * -> none: `PassageStanding` names `kernel/passages` for `NewerDocument` (the notice `nxtzhs39f`); `startNorms` fills no slot of calendar's any more, and `app/plane` does; no world that starts norms alone needs it.
- `substrate/obligations` * -> none: each package that starts obligations gives it calendar's handle here; the other comments name calendar where they named time, and promise the same.
- `slice/following` * -> none: each package that starts following gives it calendar's handle here.
- `substrate/money` * -> none: one comment names calendar where it named time.
