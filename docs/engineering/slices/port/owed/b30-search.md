# `b30-search`: the way of an exchange, a search without the tally, and the program's own search

What a question answered from the record stands on, beneath its driver (item 1407; [`b30-driver.md`](b30-driver.md)).

## Must act

- `fleet/agent` `nextStep`, `StepOrder` -> none: `nextStep` takes a way, `exchange`, which only `slice/assistant` gives, here, for a question asked as a job; without it every part goes as before. An order that asks for plain words goes out bare, and an empty reply is given in as it came; only that way orders so.
- `fleet/agent` `*` -> none: `EXCHANGE_BOUNDS` and `exchangeTold` are new, and `slice/assistant` asks them here.
- `slice/find` `SearchAsk`, `ReadAsk` -> none: `tally` is optional, and whoever leaves it out is answered as before. `ReadAsk` has none, so neither a selection nor a standing question can ask for it.
- `slice/find` `*` -> none: the other items say the same, and two comments tell of the tally.
