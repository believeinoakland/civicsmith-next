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

# The second part: c9481a9fee read, the hole, and everything above it
Written 2 January 2027. NO test was run. Types of edge/words, ui/shell, ui/document, ui/intake, app/plane and slice/held-copies with their tests pass; biome, Node's reader and the key lists too. b39e2fb084 is merged in once.
(Above, "the lower half" 2 is settled by c9481a9fee; its table of `told` is that commit's.)

**c9481a9fee read:** I found nothing wrong. -1 reads as a "No" for its own line and as none for what follows; an older table without the column is read with NULL; in a request without an answer a follow-on is held back.

## The hole (held-copies, goes-in.ts)
- `heldBackNow`: the documents of every locked removal with `told`, whenever made, also outside the file's stretch; and of the others those whose arrival came from one (`from_document`). Worked out anew for each walk, so a document removed meanwhile changes `making` or is judged as of the walk.
- A row or file that names such a document stays out and counts with it. But not a document's own removal with a "No" where only a part of it was held back before.
- **An AI run's words don't name what the run read** (slice/assistant `words`: n, answer, kind, id, project, value), nor do a letter's (slice/filings `words`), a prepared case's or a drawn copy's. So while any document is held back: (a) in a removal that follows a document's, each row with no column that is that document's id stays out; (b) so does each row of the tables in `MADE`, unless a column of it is the id the removal was of, which for a document isn't enough. They count under the document they went with.
- "Say so in the file": in the lawyer's count and the two texts on the file (edge/words), as no contract item may change.
- **What that leaves:** a text that quotes a document without naming it, where a member answered "No" for that very text; what names a document that only came from a held one; what names a question, project or action of which something was held back (they are containers: nearly everything names one); an AI's words in a table that isn't in `MADE`, which goes by (a) alone; what was quoted from something other than a document (a note, an observation by its own id, an imported edition).
- **What it costs:** one "Yes" on a document holds back every AI's text and every letter that went with another document.

## Arch's flag
`intake/withholding` `candidate` is on this base. Its rows stay out whatever was answered, the whole row, and count with their document.
**Not done, for Arch:** a redaction's own row (`redaction`, same package) has the same kinds with a member's reason, and goes in with a "No". It is the like of the flag.

## Above
- `removesForGood` rests on src/removes.ts, outside src/words, since the contract is in every page's first file.
- `remove_step_cost` said "It stays in the step's history": only the amount does, what it was for goes. Said so now.
- The line for a missing answer is "Say first whether this tells who a source is.", not the design's "Answer this first.": it stands at the foot of a dialog with other fields.
- The question comes first in the dialog and has the first focus, which chooses nothing.
- The two sentences on a source stand in one word, `screen.shell.call-sources`.
- app/plane declares the one class of `node:async_hooks` in src/async-hooks.d.ts.
- No older ui test presses a removal through the shell (searched by name in ui/*/test); `interface.ts` of ui/shell's test pages has one act more, drawn only where it is offered.

## New cases, held against what they ask
- answered, first: `flagForRedaction` by ann: page 0 and class as in withholding's flags.cases; the document is captured and settled, so in use; `confidential_source` is one of CLASSES. + 3 is exact, since the flag counts the first document before.
- answered, second: the letter goes by `follows` the first document, locked with a "No", so it is let in until the second is held back; its row has no column with an id.
- ui/shell telling: `delete_note` described as terminal with a password; refused once with `password_wrong`, which clears the password and keeps the answer.
- app/plane telling: as held.cases, which removes the same way; two at once, since each write makes the other ask again, five times at most; the third alone, without an answer.
