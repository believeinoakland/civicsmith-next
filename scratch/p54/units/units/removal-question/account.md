# The lower half: kernel/store and slice/held-copies
Built 2 January 2027 on claude/br-removal-question, over claude/br-b2-joint 0e01f1102d. NO test was run, neither new nor old. Types of both packages (src, test, test/workers) pass; biome, Node's own reader (parse.mjs) and the key lists pass. Read by nobody but its writer.

## Built
- kernel/store: as design.md 1, 3 and 6.1. contract.ts 99,908 bytes, exactly the text of fit.py: four citations of 5qbxm3 and two of j69h1r that stand elsewhere in it went, and no sentence but the two on `rows` and `ground`, whose fields went.
- `told` of store__locked: `toldOf` in locks.ts, the three lines of section 3 in their order. Number of an act: `heldBackAs` (a WeakMap by the answer's object), written by `noteStood` after transactionSync returned.
- The column is added in `begin`, so only where something is being locked; asked each time by table_info.
- slice/held-copies: `outWhole` in goes-in.ts; a key `told/<n>`. Contract: the head, the row before "else", how it is counted. CLAUDE.md rule 4.
- slice/litigation-holds doesn't say "isn't found", so nothing changes there.

## Settled here, technical
1. A second `registerRemovalSaid` throws; it returns nothing, so it has no code.
2. by_actor and ground of store__locked are still written, and nothing reads them now. Left: taking them out isn't in the design.
3. In a removal held back, a row whose table leaves only locked counts under that removal's one thing, no more under a source that its row names.
4. A removal held back of which every row is unreadable and no file went is told by `unread` alone, as one of a given document is today.

## Older cases
Searched: every test that starts held-copies, reads `lockedRemovals`, or takes a lawyer's file (grep for startHeldCopies, lawyersFile, nameLockedReader, lockedRemovals, store__locked, ask_for_locked_copies over packages/ and tools/).
| Case file | Removes, and expects in the team's file | Now |
|---|---|---|
| held-copies goes-in, 1 to 3 | yes: a note; two documents with files; two files over two parts | the world answers "No" |
| held-copies cleared-knock, own-detail, own-file, sources-told, told-later | removes; expects nothing of it in the team's file, but in a member's own, which doesn't ask `told` | the same world |
| held-copies fingerprint, reason-removed, team-told, two-members | nothing that is then looked for in the file | unchanged |
| kernel/store locks, "the one reader named" | read by, ground, rows | reads ids, files, told (its own number: no reader is registered) |
| app/plane lawyers-file, held | the first removes nothing; the second looks at storage alone | unchanged |
| ui/action, found/lawyer-file | made-up answers | unchanged |
The other tests that name store__locked_* count rows, values or files, and never store__locked itself.
The world answers "No" also while the program finishes things (settle). In the product no answer is there then, and the follow-on takes the "No" of what it follows; kernel/store's case shows that.

## Acts of the new cases, each held against its op or function in src
**kernel/store may-tell** (no op; functions of the contract)
- `registerLocks`, `registerHoldCheck`, `nameLockedReader`: once each; refused only a second time (holds.ts, locked-reader.ts).
- INSERT and DELETE by `run` on the package's own mutable table `notes`, outside and inside an asking; a DELETE needs no hold's answer, and by guard() is copied, as the judge says `locked` and no ground is given (`copies`).
- the undone commit returns `{ok: false}`, which transact undoes and answers.
- `follows` with "locked": isLocking unless WENT names the id; nothing here goes for good.
- `releaseLocked`: the check answers false by then; 10 rows at most, two are there, so false.
- ALTER TABLE ... DROP COLUMN in workerd: kernel/authority's and organisations' migrations do the same.
**slice/held-copies answered**
- `capture` twice from one site before the hold: as in case-checks adopted.cases.ts.
- `placeHold` on TIPS by ann; `expungeDocument` by ann on captured documents of no project: session, seen, ground confidential names no more, reason the words of the older case; the judge says locked, as in goes-in's second case with the same hold.
- `askForLockedCopies` by who placed it, eve agrees with a drawn lock, a day passes; `stopLockedCopies` by ann, who has a part in it and it is open; asked again: the last reads `stopped`, so not `taking_under_way` (acts.ts, askRun).
- expected + 3: the document's id, the act's number (note and what followed without an id), the cleared note's own number. Everything in settle is answered with the same object, so it falls under the first two.
The four traps: no whole answer compared but what the same act gave before; no sentence counted; each argument as its parser has it, copied from passing cases; ids come from the acts.
