# What substrate/analysis leaves (its part written anew)

**Met:**

- `substrate/analysis` | Write no `patterns_run` row in a record that holds nothing, or keep the table from leaving: the table never leaves now.

**Owed by others:**

- `found/formats`, for `substrate/analysis`: `readWorkbook` says of a constant cell neither that it is a number nor that it is text, so the lint `number_as_text` (`w44jb0`) is never found. Blocks nothing else. `main` has only the kinds date, boolean and error.

## Must act

- `substrate/analysis` `CalculationForCase`, `CalculationStale`, `calculationForCase` -> `slice/inquiry`: a calculation an input of which has changed is answered now, whole and with its `status` `stale`, where it was refused `calculation_stale`; carry that status with it, so that the publication judges and discloses it (`v9cwcd`). The refusal is left for one made before what its evaluation read was kept.
- `substrate/analysis` `CalculationStale` -> `edge/words`: `calculation_stale` means now that the calculation was made before what it read was kept, so it must be made anew to go into a case; its words say so, and no longer that an input has changed.
