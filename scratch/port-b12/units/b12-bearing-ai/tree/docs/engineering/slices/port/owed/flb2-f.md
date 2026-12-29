# `flb2-f`: what is done to stages is told by a feed

`substrate/calendar` tells what is placed in a stage, taken out of one and discharged, and each version of a flow declared, by `stagesChangedAfter`; `slice/projects` reads it.

## Met

- `slice/projects`, of [`w12-projects.md`](w12-projects.md), "Owed by others", `substrate/calendar`: the feed is there, so that point is gone from there. It closes the flaw notice `n3nxbtj6b`.

## Decided

- `substrate/calendar`: the feed tells a flow declared anew too, with no entity and no stage, since every instance of it is read against the new version from then on. No act withdraws a discharge or a flow, so neither is told.
- `substrate/calendar`: the feed has a table of its own, `stage_change`, a row an act. *Tradeoff:* a row more for each act; on the rows of what it tells of, a placing would need two positions, and carry them as it moves to what was taken out.
- `substrate/calendar`: the table names no item, document or member, so an expunging finds nothing in it. It travels in a complete copy, and a position there goes on past every one read before.
- `substrate/calendar`: what was done before the feed is not told. Who begins to follow it takes the feed's end, then reads the instances, then what comes after that end, so that nothing done meanwhile is lost. `slice/projects` follows it from the start, and `project-gaps` reads the instances once a day.
- `slice/projects`: which projects a change concerns is found by `followed`, by which a reading finds its instances, so the two can't differ. *Tradeoff:* the relations of an entity are read again at such a change.
- `slice/projects`: what `project-moves` looked at while a project was read for the first time is read again; before, it waited for the day's reading.

## Left to a flaw notice

- `slice/projects`, `nrsw9aafg`: whatever else a gap follows from is still met by the day's reading alone, as before this unit and as `ProjectsConsumer` lists it, so that `openGapReader`, `restingReader`, `measurements` and `concernsReader` may be a day behind in it. For amounts there is a feed, `factsChangedAfter` of `substrate/money`, and for what a question's evidence earns through an entity `resolutionsChangedAfter` of `substrate/entities`; `project-moves` reads neither. For an event, a relation, an answer that no record exists and the local calendar none was found. The notice says what is to be done.

## Must act

- `substrate/calendar` `stagesChangedAfter`, `StageChanged`, `StagePosition` -> none: they are new; `slice/projects`, their one user, is brought into step here, and `edge/words` lists `StageChanged` among the types whose codes nobody meets.
- `slice/projects` `ProjectsConsumer` -> none: its comment alone changed, and `edge/words` names it only in the list of what has no words; what the readers it names answer is only sooner.
