# lh-1: the later states of a list are read once for all its documents

## Met

- `intake/review` `LaterHeldReader` (flaw notice `nqykt2xjb`): it takes the documents asked about, `intake/interpretation` answers of them together (`statesOfDocuments`), each document read once, and `app/plane` passes them on. Who holds what is measured over the same days is looked up once, whoever it is of. `slice/find` no longer goes through a bounded number of holders: the later states of every document of an answer are looked for. It reads the documents' data once for an answer: `statesOfDocuments` tells how settled each says its data is too, `laterAmong` picks the later states out of that, and `reasonsBroughtIn` takes them.
- `app/plane`: what is said of the limits under which a register is brought in (notice `n8s80dmv4`).

## Owed by others

- `edge/words`: nobody says `screen.find.later-unlooked` any more: flaw notice `nec9m2046`, to be taken once this is on `main`.

## Must act

- `intake/interpretation` `statesOfDocuments`, `DataOfDocument`, `laterAmong` -> none: new, and taken up here by `app/plane` and `slice/find`.
- `intake/interpretation` `statesOfData` -> none: it promises the same; its comment names the new read.
- `intake/review` `LaterHeldReader`, `registerLaterHeld` -> none: `app/plane` alone fills the slot, and does so here.
- `intake/review` `reasonsBroughtIn` -> none: it takes one more argument, which may be left out; `slice/find` alone calls it, and gives it here.
- `slice/find` `DataTold` -> none: `ui/find` is in step here.
- `slice/find` `OrderTold` -> none: documents of the same data on one page stand in the order they did, and the bound that it names is the one of `StatesOfData`.
