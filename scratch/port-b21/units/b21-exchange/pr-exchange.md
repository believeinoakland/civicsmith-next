# found/ai-exchange: the rounds of an exchange with an AI, its codes, and the reading of replies

The package that the canon names in `18vwa4`, by items 1327 and 1329: it says what to ask an AI next, reads what came back, gives each part its codes, keeps the best version of each, sends back only what code proved wrong, and says when it is over. It calls nobody and stores nothing. What was tried under items 1311 to 1332 is carried over; asking twice, facts that everybody knows and the switches of the trial are left out. Nothing that serves a member uses it yet. `edge/words` has words for the nine codes that a member meets.

## Rulings, each with its tradeoff

1. **One message waits at a time, and its id names its words** (`try-2-<digest>`). A reply that comes twice, or late to an exchange that was begun anew, changes nothing. *Tradeoff:* the message is made anew from the state each time it is needed.
2. **A state goes on only with what made it.** Another version of the exchange or of the job, other rules, another document or question, or a message that comes out otherwise: it begins anew. *Tradeoff:* up to five calls already paid are lost.
3. **The question after the end is one of the six tries.** *Tradeoff:* after six tries with faults it isn't asked.
4. **Two answers that differ are none,** in one reply or under one name spelled in two ways. The trial took the first. *Tradeoff:* a draft before the answer costs a try.
5. **What stands further out in a reply goes before what stands within a field nobody asked for.** `{"notes": {"P1": "because..."}, "P1": ...}` is one answer with a remark, and no two answers. *Tradeoff:* of a draft within such a field, beside an answer in its place, the draft is passed over.
6. **What was put right is counted, never listed,** in the state too, so that no reply makes the state large by its fields.
7. **Where the program keeps parts of an earlier answer, what was put right in that one still counts** for the answer that stands. *Tradeoff:* a repair in the part that was replaced is counted with it.
8. **`read_as_meant` isn't given for a part that the program only kept as it stood:** no form was put right there. No choice between two answers changes by it.
9. **A comma after the last number of a list names nothing,** and isn't read as a sentence that there isn't, as the trial did.
10. **What may stay after a member's run is without a number of documents or answers** (`Counts`): only flaws are counted by code. *Tradeoff:* how many good answers there were can't be told from it later.
11. **The version is raised by hand,** and a pinned test holds it for the codes and every word told. *Tradeoff:* for a change of the reading or the choosing only the package's page says so.

## Hostile replies

Two of the trial's readings could be broken by a reply: an object with its own `toString` in a list of choices threw, and two patterns went over a long run of spaces or dots again and again. Neither can happen here. Nesting past 32, 100,000 brackets, 20,000 fields and `__proto__` are among the tests. The same key twice to the letter can't be seen after `JSON.parse`, which keeps the last.

## Tests

17 cases in two files, by replies written by hand; no AI was asked. Both passed at their first run. The types of `edge/words` pass; its suite runs with the reader's.

## Notices

Met whole: none stands on `found/ai-exchange`. Met partly: none. `qgtb4y7hc` (whether an answer whose form was put right counts as one without fault) stays open, and either answer fits: `putRight.form` and `putRight.source` are counted apart.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emLqXA4pxo2NbwYpqX
