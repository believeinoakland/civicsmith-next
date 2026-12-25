# lh-1: the later states of a list are read once for all its documents

## Met

- `intake/review` `LaterHeldReader` (flaw notice `nqykt2xjb`): it takes the documents asked about, `intake/interpretation` answers of them together (`statesOfDocuments`), each document read once, and `app/plane` passes them on. `slice/find` no longer goes through a bounded number of holders: the later states of every document of an answer are looked for.
- `app/plane`: what is said of the limits under which a register is brought in (notice `n8s80dmv4`).

## Owed by others

- `edge/words`: nobody says `screen.find.later-unlooked` any more. The next unit that changes the package takes it out.

## Must act

- `intake/interpretation` `statesOfDocuments` -> none: new, and taken up here by `app/plane` and `slice/find`.
- `intake/interpretation` `statesOfData` -> none: it promises the same; its comment names the new read.
- `intake/review` `LaterHeldReader`, `registerLaterHeld` -> none: `app/plane` alone fills the slot, and does so here.
- `slice/find` `DataTold` -> none: `ui/find` is in step here.
- `slice/find` `OrderTold` -> none: documents of the same data on one page stand in the order they did, and the bound that it names is the one of `StatesOfData`.
