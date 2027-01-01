On substrate/norms `readNorm`, kind flaw. Weight 2 (item 1418; `s9p9w3`). Read in the code, not run.

`targetInText` says whether the passage cited for a target has its limit: true, false, or `null` where that can't be told (another unit, a text that couldn't be read). The assistant is told what to say where it is false (src/model-uses.ts of substrate/norms, policies and standards; that of substrate/law doesn't name the field at all), and nothing where it is `null`. So a limit that nobody could hold against its paper is passed on like one that was found there.

Should: the instructions of all four say of `null` that it couldn't be told whether the passage has that figure. `s9p9w3` asks that it is said. The pages say either with B2.
