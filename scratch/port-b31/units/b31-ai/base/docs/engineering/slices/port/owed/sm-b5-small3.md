# sm-b5-small3: what the places' records law asks of an office, and a watch that other work relies on

## Must act

- `kernel/instance` `recordsHelp`, `RecordsHelp`, `PlacesFact` -> none: new, and `ui/home` draws them here, on "Help: How a records request works".
- `slice/operations` `Watch` -> none: `reliedOn` is new, and the two screens that offer to stop a watch read it here: the queue of `ui/home`, and the list and page of watched addresses of `ui/intake`.
- `slice/operations` `registerWatchReliers`, `WatchReliers` -> none: new, and `slice/watches` fills it here.
- `slice/watches` `startWatches` -> none: its comment names one more slot that it fills itself; nothing changes for who calls it.
- `ui/home` `recordsRequests` -> none: the page tells more; nothing changes for who opens it.
