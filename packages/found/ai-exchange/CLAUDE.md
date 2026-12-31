# `found/ai-exchange`

A first version of the exchange with an AI, for the trial of item 1312: on a branch, in no product. The contract is `contract.ts`. Pure: no network, clock, storage or randomness.

`exchange.ts` goes round by round; `codes.ts` is the list of codes; `words.ts` the words that an AI is told on its task: how a task is worded, the session decides (item 1315), and the rules themselves are Bob's; `readings.ts` which words of a claim can be read in two ways; `read.ts` reads replies; `sentences.ts` numbers sentences; `brief.ts` says what code can of papers. Kinds of work are given by the caller; those of the trial stand in `tools/ai-first-tests/exchange-kinds.ts`. Why each choice was made: `NOTES.md`.
