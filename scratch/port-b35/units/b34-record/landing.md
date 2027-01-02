# A pass that the shared record refused for now waits, and is handed up by a later run

Cloudflare's API answered 429 to 98 and 196 writes in one run each, so 31 and 84 passes never reached the shared record, and `ci` would have run those tests again (item 1191; asked by Arch #47 and #48).

## What changed (tools/build-cache alone)

- **A refused write waits and is made again** (`src/relay.ts`, `src/stores.ts`): after a 429 or a 5xx of Cloudflare's API for as long as `retry-after` says; without one a second, doubling to half a minute. Two are given at once meanwhile, not 16. A 429 to a write no longer counts towards leaving the cache alone for lookups; a 5xx still does.
- **What is lacking at the end is noted** in `.turbo/owed` of the main checkout (`src/owed.ts`), by its hash alone. The next `check`, `test`, `typecheck`, `part`, `these` or other run offers it once its lookups are done; `pnpm once` offers it as it ends. A second `pnpm check` of the same packages runs nothing and only hands up.
- **The totals** say how many passes the record lacks, how many the next run offers, and how many of earlier runs were handed up.
- README brought up to it. `ci` behaves as before: its store (the Worker) never says "for now", and it notes nothing.

## Held against Cloudflare's documentation

- `developers.cloudflare.com/fundamentals/api/reference/limits/`: 1,200 requests in five minutes per user; past that every call is blocked for the next five minutes with 429; `retry-after` is "the number of seconds, rounded up, until more capacity is available", sent only when the limit is exceeded. So whole seconds are read, and a date, which Cloudflare doesn't send, counts as no time given.
- `developers.cloudflare.com/r2/platform/limits/`: the 1,200 are shared by all R2 REST operations of the account, lookups included; and more than one write a second to the same key gets a 429 too.
- So a refusal may outlast the 30 seconds at a run's end, and the note, not the waiting, is what saves most passes. No real 429 was provoked to see its header.

## Decisions

1. **A run never lasts longer for a refusal.** Where the refusal outlasts the bound at the end (30 seconds, and 0.2 more for each waiting pass, as before), the run ends at once and notes the rest. Tradeoff: until someone runs a command here again, `ci` doesn't know those passes.
2. **Only a pass the relay itself kept is noted,** so `changed` and `barred` have stood before each. What is offered is read from this machine's passes under that hash; what the machine no longer holds, or what is no pass, is dropped from the notes. Tradeoff: a pass of `pnpm once` that was refused is not noted; `once` says so at once, as now.
3. **A run with `--behind-main` notes none of its own.** It still gives its passes to the record as it did before, and hands up older notes. Type checks are not asked whether they are behind main, before this change or after, so theirs are noted.
4. **Two commands that hand up the same note** may both give the same pass: each looks first, the first stands, and both read the same file of this machine. A note goes only once the record has the pass or this machine doesn't. One written after that costs the next run one request. No lock: it would cost more than that request.
5. **At most 300 notes in one run,** the same bound as for passes of single files. Tradeoff: a longer list takes several runs; without the bound a hand-up could use the whole account's requests and stop other workers' lookups.
6. **A run that got no answer from the record offers nothing.** `carry`, `canon` and dry runs offer nothing either.

## For the folds (item 1408)

- Canon entries changed: none. `6arkxn` stands as it is; this carries it out better.
- What the code doesn't do of it: nothing new.
- Packages that still owe something: none.

## What ran

- Dry run of the tests of slice/inquiry and kernel/store before and after the change, on the same base: all four hashes the same.
- Types; `test/owed.test.ts` once by `pnpm once`: 5 of 5; then, with main (f123c615a) taken in, `pnpm check tools/build-cache` once: 2 tasks, 0 failed.
- `biome ci --changed`: no errors. `canon merged --dry-run`: the merge would raise no contract notice.
- Needless runs: none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcedwpaGKxcgNhqsnih8
