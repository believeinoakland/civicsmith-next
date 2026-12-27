Jobs 1 and 2 of [`repeated-reads.md`](docs/engineering/slices/port/owed/repeated-reads.md) (items 992, 993; `jc5qp7`): `kernel/store` tells whether anything was written since, and `kernel/ops` keeps for each call what a package worked out in it. No package keeps anything there yet, so nothing answers otherwise than before; `slice/determinations` is the first to use it.

**What is ruled here**

1. **The writes are counted where the store meets the engine, not by each writer.** `writesSoFar` grows with every statement that changed something, whichever part of the store ran it, and again when what was written is undone. *Tradeoff:* it says that something was written, not what, so a write about anything at all empties what every call has kept. A finer count could keep an answer too long, which would show a determination as standing when it doesn't.
2. **The store's making of a view does not count.** It makes one where another package's exposed table is first read, and a view holds no row. Dropping a table does count, though the engine reports no row for it. A failed statement that writes counts too, since it may leave half of what it did.
3. **A call is one admission of its caller.** What was worked out is found by that call's context alone: never by another call of the same member, by another member, or by another package. The assistant's context inside a handler is the same call as the one outside it. *Tradeoff:* two requests for one page work everything out twice.
4. **Nothing is kept under the scheduler's class,** whose one context many runs share, nor without a context. *Tradeoff:* what is worked out over the whole record is spared only where the package hands on the call it is for.
5. **It ends with the call.** The door lets everything go once it has answered, and keeps nothing more under that context, even for work still running. A context made outside the door takes it along when it goes.
6. **What is kept is plain data, frozen where it stands.** A promise, a `Map`, bytes or a handle in it throws, as does work that writes, and whether or not the answer would have been kept, so that a test finds it. *Tradeoff:* a package gives a list of pairs where it would have given a `Map`; copying instead would cost more and hide who alters what.
7. **At most about 8 MiB for one call.** Past that all of it goes and keeping begins anew; one larger answer is given and not kept. *Tradeoff:* the size is reckoned from the texts and the number of things, not measured. Letting all go is what keeps the bound true, since answers share parts.
8. **The composition root registers the count** (`registerWriteCount`), and until it does nothing is kept. So `createOps` is unchanged for its many users. `app/plane` and the three test worlds with a kernel of their own register it. *Tradeoff:* a world that forgets to works everything out each time, and shows no error.
9. **That an answer doesn't turn on the time of day is the package's to keep,** since nothing here can see it. The contract says so.

No new handle type, so `tools/lint/handles.grit` stands as it is. No flaw is open on either package.

**Run:** `pnpm check` of both packages and of `edge/words`; the typecheck of everything; the tests of `kernel/record`, `kernel/scheduler` and `slice/determinations`. The rest is for `ci`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcedioVDbsu6ue5ZyAux
