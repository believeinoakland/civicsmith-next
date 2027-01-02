# What a docket says in public is borne out (the docket's half)

- **A message that may take a response back reaches whoever files it and whoever signs it** (`nm8gz75pf`). What waits to be filed on a case, and an entry prepared for an owner, each name the messages in the inbox that give the number its sender was given, as far as the reader may see them. So an owner who signs by another program is told too, and the list before signing shows them. A response cut from a file that somebody sent has that file's number. Nothing is held back by a message alone.
- **A public entry says how large its file is** (`n3njz16vz`), beside its kind, and the public page shows it. Before an entry is placed the size is held to the published file. An entry signed before entries said it reads and is checked as it was; one signed and still being placed is placed as it was signed.
- **No To-do stands that no act of an owner ends** (`njz8zvetm`, fourth report). That one thing among the rest can't be told to this owner is said on the case's page alone, and tells nothing of what is hidden. Where nothing of the rest could be told, the To-do stands, since something known may be owed.
- **Words unlawful to hold needn't stay locked until the last hold ends** (`n8ykmx9zm`, `n5m1n1cf0`, this half). The feeds of imported editions and of register rows, and what success-records tells of a case's words, name the act by which something went, where it is known to be of what the case states: of a register's file whose document went, and of one of several causes said of a determination, none is told. Nothing acts on it until slice/case-checks reads it.
- The contracts of slice/docket-inbox and slice/import tell the rule of holds as it is now (`5qbxm3`; `nscvdhk33`, `nq799nk7d`).

## Must act
- `slice/case-checks`: `ImportChange` and `RowMoved` have `act`, and the determinations' slot answers `gone`: take them in `wentOf` (for-the-case.md).

## For the folds
- `8z96g9`: an entry that carries a file says its kind and its size. packages/slice/public-docket/contract.ts, `EntryCapture.bytes`; src/placing.ts, `readyEntry`.
- `39yen6`: an owner is told, before they sign, of messages that give a response's number. packages/slice/docket-signing/contract.ts, `EntryTold.messages`; packages/slice/docket-inbox/contract.ts, `SentWaiting.messages`.
- `8p0q9n`: one thing among the rest that can't be told to an owner is no task of theirs. packages/slice/docket-signing/src/items.ts, `owedItems`.

## What the code does not do
- A number is found only in what a sender typed or in a plain text they handed over, as intake/inbox has it; a letter as a PDF that names one is not found.
- The owners' queue says nothing of a message: they are told as they prepare the entry, and on the response's page.
- Of an order or a demand no act is told, and nothing new is destroyed for one.
- A case's text that gives the address or fingerprint of a register's file whose document was unlawful to hold stays locked while a hold stands: the feed doesn't say which file.
- The same of a case that states one of several causes said of a determination, one of which went.
- Until slice/case-checks takes the act, a prepared case's text that quotes such words stays locked as before.
