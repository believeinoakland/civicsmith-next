What goes wrong: what a refusal says beyond its code, the ids in `items` and the four fields of `RefusedWhy` never reaches whoever called the op: `detailOf` (src/dispatch.ts) drops it, as `OffendingItems` says ("Whatever else a handler's refusal carries goes no further"). Dozens of contracts promise that a refusal's "detail names" or "carries" such a thing: a size and its bound, a role, a field, which result differs. The promise is kept by the handler and lost here, so no screen can tell it.

What it breaks: h1yv81 (a table over its bound is refused, naming its size and the bound); dd3db8 (acceptance refused, naming the differing result); bva8mf and ktanx7 (a refusal says what is wrong). Seen in `substrate/analysis`: `TableOver`, `WorkbookOver`, `EstimateOver`, `RecomputeDiffers`, `RecipeRefused`, `ThresholdRefused`, `BindingRolesRefused`, `SchemaRefused`, `TextMalformed`, `VocabularyUnknown`, `DrawRefused`, `PortRefused`, `ExportRefused`. The same words stand in other packages' contracts.

How sure: seen in the code and in the contract; not run.

Recommended: one more optional field of `RefusedWhy`, a short list of named facts (a name and a text, a number or null), passed on by `detailOf` and in one item's outcome as the others are. An op's owner puts in it only what the caller may know, and `edge/words` words it. The other way is to take the promise out of each contract, and that leaves h1yv81 and dd3db8 unmet. `OffendingItems`' sentence "goes no further" stays true of anything else.

Who mends it, and when: a job of its own on kernel/ops, before the code of `substrate/datasets` and `substrate/analysis` lands (wave 5 of splits/ORDER.md). Their papers keep the words, and are true only with it.
