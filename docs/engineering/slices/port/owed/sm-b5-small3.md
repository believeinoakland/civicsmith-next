# sm-b5-small3: what the places' records law asks of an office, and a watch that other work relies on

## Must act

- `kernel/instance` `recordsHelp`, `RecordsHelp`, `PlacesFact` -> `ui/home`: draw them on "Help: How a records request works" in place of what it says isn't known there of the page for requests, the cost of a copy and the help an office owes; a fact the places differ on with what each says, one that is `null` as not said.
- `slice/operations` `Watch` -> `ui/home`: before "Stop" is offered on a paused watch read `reliedOn` (`readWatch`), as is done for a follow, and show one that is relied on without the act.
- `slice/operations` `Watch` -> `ui/intake`: show a watch whose `reliedOn` is true, in the list and on its own page, as a follow is shown, and don't offer `stopAct` for it.
- `slice/operations` `registerWatchReliers`, `WatchReliers` -> none: new, and `slice/watches` fills it here.
- `slice/watches` `startWatches` -> none: its comment names one more slot that it fills itself; nothing changes for who calls it.
