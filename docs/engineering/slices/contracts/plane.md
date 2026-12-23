# `app/plane` and `e2e/journeys`: choices

The contract is `packages/app/plane/contract.ts`. How it was built and measured is in [`../port/e-plane-port.md`](../port/e-plane-port.md).

## Choices, with their tradeoffs

1. **The program is what `mainProgram(release)` answers,** and the entry a release writes is three lines over it. So the contract stays the only export, and the walks run what a team will. *Against:* `dist/bundler` must write that entry.
2. **The interface is files beside the program (`ASSETS`), and imports this contract's types.** The root imports no `ui/*` package, so no circle forms. *Against:* a public page is drawn by a script in the reader's browser from its data form, so without scripts it shows nothing. A drawing function given with the release would change that in one place (`published` in `src/door.ts`).
3. **One address calls every op** (`/api/ask`), and answers a refusal with status 200. *Against:* a log that reads statuses alone sees no refusal.
4. **An op's file goes as a line of JSON and then the bytes.** Base64 would add a third. *Against:* a form of our own, which the interface must write.
5. **The session is a cookie no script can read,** and its secret is taken out of `sign_in`'s answer. The old program kept it where the page's scripts could read it. *Against:* the door knows two ops by their handles; and the cookie names no end, so a browser that is closed forgets it (below).
6. **The store's migrations are bound first, one package at a time, each kept before the next.** A first start took 7.6 to 8.8 seconds here, and the platform starts an object over that is not ready in 30. Started over, it goes on from there. *Against:* one more pass at each start, of milliseconds.
7. **A copy nobody has claimed runs no clock.** `substrate/analysis` writes a row that travels as its consumer first fires, after which no copy could be put back. Packages arm the alarm by their own holds, so it is withheld where the scheduler sets it. *Against:* the list of AIs is fetched only after the claim.
8. **The alarm is healed after every request, one that failed too, and once more 5.5 seconds later,** and again while requests go on ending, since the scheduler heals at most once in five seconds, and many packages leave work for another that knows nothing of it. *Against:* the object stays awake up to 11 seconds longer.
9. **The team's stated zone takes the place of the profiles' in the view every package is given** (`a7dtpp`). They read the view's `time_zone` alone. *Against:* where a team states another zone than its profile's, that profile's zone can't be confirmed as a local fact.
10. **A row of a slice named by a member's connection or a frozen set can't be told** as a document is limited (`standsOutside`), so the limiting is refused. The substrate's own rows are each told by their owner. *Against:* the member is told `rests_elsewhere`, though that row may not rest there.
11. **A hypothesis is told by its id's form (`HYP-`),** as `slice/understanding`'s contract says its own test will. With the slot empty, no event, amount, line, duty or calculation could be written. No package makes such an id yet, so nothing is let through.
12. **A project is `open` or `deactivated`** to `slice/operations`. None can be closed before `slice/projects` has code.
13. **Errors are logged by name and place, without their message,** which may quote a member (`p762cz`). *Against:* a defect is harder to read.
14. **A start that failed is tried again, at most once in ten seconds,** in the same object, whatever the reason: a storage that was away passes, and telling that from a lasting fault would be a guess. An alarm that fires meanwhile throws, so that the platform fires it again. *Against:* a program put together wrongly starts over and over while it is asked.
15. **The program does not start without a sound `SEAL_KEY`,** though `kernel/credentials` would, so that an installer that drops it learns so at once. *Against:* the length, 32, is written here too, since credentials' contract exports none.
16. **The interface's files state their own build,** in a file at `Release.interfaceBuildAt`, and the report reads it. They are put up beside the program and could be another release's. *Against:* the bundler writes one more file; until it does, both parts are reported unhealthy.
17. **There is no test kit made here.** The canon asks for one per package, in place of a world built by importing the product. The packages that run in Workers have their own already, in `test/workers/support.ts`, over its dependencies' contracts, and none imports this one. A second here would copy them.

## What a person would meet that the canon does not state

- *Settled:* while a copy is put back everybody else is told so (`slice/restore`'s contract).
- *Decided by the session:* bodies over 16 MiB are refused (parts are 8 MiB); a request from another site's page is refused; producers of items are waited for 8 seconds.
- *Built from Bob's ruling:* how long a member stays signed in (`cagrsg`). The server ends a session 15 minutes after its last use on a shared computer and 12 hours after it on the member's own, whose cookie outlives a closed browser; the page locks an own one after 30 minutes away.
- *Decided by the session:* no more than 256 KiB of a body is read before it is known who asks, and that is all a stranger may send, but for a file of 8 MiB with an act open to strangers; an address that sends the program's own addresses over 60 requests a minute with no credential waits, 10 seconds at most, and is never refused (`src/strangers.ts`). What is published is read without waiting, since a newsroom or a school may read from one address; so the public's reading itself is not slowed.

## What others must do

| Package | What |
|---|---|
| `dist/bundler` | Write the entry; give `Release` (the checker's facts, the signed list and its keys, `edge/words`' `FEED_WORDS` as `feedWords`, `interfaceBuildAt`); put the checker among the interface's files, and at `interfaceBuildAt` a text file that holds the build and nothing more |
| `dist/installer` | Bind what `Installed` names and set `mainConfiguration`; draw the three keys once and keep them; leave `PROFILES` out of a copy meant to be put back |
| `ui/shell` | Give each of `PlaneCode` a sentence in `edge/words`' `src/words/screens.ts`; speak `Asked`, `ItemsAsked`, `FileAskedOf`; send no session secret; ask `?as=data` for public pages |
| `kernel/store` | Read the schema less often as migrations run: `schemaOf` reads all of it twice for each statement, which is most of a new copy's first start and grows with the square of the tables |
| `substrate/analysis` | Write no `patterns_run` row in a record with nothing in it, or keep the table from leaving |
| `slice/projects` | On its start take out `recordOf(CASE_DRAFTS_PACKAGE)`, which binds the record in projects' scope until then; join its stage to `registerProjectStanding` |
| `slice/understanding` | Its `isHypothesis` in place of `src/own.ts`' |

Six pairs of items share a name between two contracts, one or both without code. An op is usually named for its item, and a program with both would not start: `readText` (acquisition, filings), `releaseHold` (file-safety, action), `markPressure` (action, docket), `answerWait` (assistant, inquiry), `readPlan` (plans, registers), `wordsKept` (projects, understanding).
