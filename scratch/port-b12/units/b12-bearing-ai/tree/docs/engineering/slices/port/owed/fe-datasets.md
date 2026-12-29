# `fe-datasets`: which of two tables is the later, by the dates of their sources

## Met

- `substrate/datasets`: `rulings-figures.md`, "Owed by others: figures (714)", its line "a table declared later takes the place of an earlier one of the same vintage and period" (`n09de5ydk`): the documents' own dates order two tables, and without them neither supersedes. That a member states a source's date, with a reason, stays with the job that gives a table its standing.

## For the canon

- `nj9e72`: its sentence "A table declared later takes the place of an earlier one of the same period, whichever source is the later." goes. The rest stands. Folded (`c3tnqkfzy`).

## Contracts changed

- `substrate/datasets`: which of two tables is the later, for a table read from several files too, so that no two supersede each other; `Table.supersededBy` and `Table.unordered` name the latest, not the first declared; `supersessionsOf` takes the call's context; a `SupersessionId` holds what the table would stand by, and `supersessionSeen` judges sight alone.
- `substrate/analysis`: a supersession that stands no more has its mark lifted by the next hourly pass, and `staleSince` tells a calculation once for as long as it stays stale, and anew when it is marked anew. A supersession can end only since the dates decide it, so this came with it.
- `substrate/time`: `statedOrder` takes the documents together, so a page reads their dates once.

## Must act

- `substrate/datasets` `supersessionsOf`, `supersessionSeen`, `SupersessionId` -> none: `substrate/analysis` alone uses them, and is brought into step here.
- `substrate/datasets` `Table` -> none: `ui/subjects` alone shows it, and shows `unordered` here.
- `substrate/analysis` `staleSince`, `Staled` -> none: `slice/inquiry` alone uses them, reads the feed from its start each time and takes the time told, which is when the calculation became stale, as before.
- `substrate/time` `statedOrder` -> none: it is new, and `substrate/datasets` asks it here.
