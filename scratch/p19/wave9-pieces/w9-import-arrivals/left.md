# w9-import-arrivals, after writer 1 (part 1 of 2)
Branch claude/w9-import-arrivals, on claude/w9-import-lens (PR 820, not merged yet) with origin/main (817, 818) merged in. Not landed; no pull request.
State: slice/import-arrivals and slice/import type-check in src. RED until you are done: slice/import's tests (world and support are gone from it), app/plane, edge/words. My test files passed: bringing (20 cases), files, import-arrivals (enduring, expunging), declared, shapes. Not run: any `pnpm check`.

BUILT
- slice/import-arrivals: contract.ts is the paper, bound but for what is still `export declare const`: watchDocket, stopWatching, readDocketNow, docketWatch, docketSeen, expungeDocketEntry, entriesExpungedUnderHold. Bound beyond my sections, since my moved tests rest on them: the six item kinds and IMPORT_ITEMS, armImports, importsStandingBehind. 46,900 bytes.
- All source of the arrivals is moved (git mv), docket.ts, watching.ts and items.ts too: they compile, and declare.ts has all their ops and parsers, unbound. To bind the watch: import from declare.ts in contract.ts; five `provide(...)` and `consumer("import-dockets", docketsDue, readDockets)` in start.ts (runs are watchRun, stopRun, readNowRun, watchReadRun, entriesRun of watching.ts).
- Storage for both parts: tables.ts. `gone_entry` has a column `reason` (the member's reason of expungeDocketEntry; slice/import's history takes none, by the paper's ActAbove). `gone_said` is new: cases of which what the publisher says of itself was expunged. `entry_under_hold` is laid out; `REACHED`/`setReached` are there for its position.
- slice/import: contract cut (57,900 bytes, was 96,410), all of its paper bound. New: noteAct (telling.ts), acceptancesRaised (acceptances.ts), ArrivalsAbove with registerArrivals (handle.ts). No scheduler, items, fetch, provenance, safety, reviewing or acts in its start; no ids of its own.

FOR YOU
1. expungeDocketEntry, its feed. The old code: `git show origin/claude/w9-import-lens:packages/slice/import/src/expunge.ts` (expungeEntryRun, Clearing, groundRefused) and handle.ts (entriesExpungedUnderHold), telling.ts (keepUnderHold, nextPosition). `forgetPages` is in bringings.ts already. History by noteAct with `did: "expunged", what: "docket_entry"`. `reasonKept` is in values.ts. It asks for the password.
2. Tests. Still in packages/slice/import/test: accepting, checking, filing, flags, docket, expunging (7 cases), enduring (1 case, a docket's: "a copy put back goes on"). docket and that one go to import-arrivals (support.ts and world.ts there; ops of slice/import as I, of this one as C; scripts and turbo.json need a `docket` part). Those that prove slice/import's acts need a world of its own with no bringing in: slice/import-lens's test/workers/world.ts shows `kept`; `registerArrivals` with a stand-in, as `registerWrittenOn` there. What needs a publisher or a bringing in moves to import-arrivals.
   From "no act is taken without its member's own signed-in session" (bringing.cases.ts) I took out: fileMaterials, acceptImported, withdrawAcceptance, keepAcceptance, flagImported, clearFlag, expungeImported (put them in a case of slice/import's) and watchDocket, stopWatching, readDocketNow (put back once bound). declared.test.ts here says every act is reversible: expungeDocketEntry is terminal. Drop parts bringing and files from slice/import's package.json and turbo.json, and its unused devDependencies and references.
   New to prove: registerArrivals (empty: expunging publisher_says throws and undoes all; filled twice).
3. app/plane, edge/words (codes of slice-import.ts to a file of their own), CLAUDE.md of both packages (still says "a name alone"), package-keys, the unit's page docs/engineering/slices/port/owed/w9-import-arrivals.md, the two papers out of splits/contracts, links to them. ENTRY_KINDS, FINAL and moveOf have document_deletion and response_withdrawn already. The root's `importsStandingBehind(arrivals)`, startImportArrivals last, given `within`.
4. `pnpm typecheck` whole; checks as the task says.

CONTRACT CHANGES AGAINST THE PAPERS
- slice/import: `registerCaseWatched`/`CaseWatched` are `registerArrivals`/`ArrivalsAbove`, one slot of three answers: `watched`; `awaited` (a new check waits for keys to be read, so `importedEdition.checking` and acceptImported, fileMaterials say not_yet_checked as before the split); `forgets` (what a publisher says of itself, expunged, goes from what is being brought in, in the same commit). Why: by the paper alone the last two, kept by 811, would have been lost. Users: slice/import-arrivals alone.
- slice/import-arrivals, `Bringing`: "The last two are written nowhere" is now "How the check stands is read each time ...; and one that ended so keeps when it did". Why: checkOutcome tells the last check alone, so a later check would have told an old bringing in as newly ended and put it back in the list. `startImportArrivals` names ArrivalsAbove. No users yet.
- Must act so far: slice/import * -> app/plane alone, in step here. Items that left are taken from slice/import-arrivals by every user already.

DECIDED
- A bringing in handed to a check reads `done` from checkOutcome at once; `import-bring` then writes it with the check's time, and wants a wake for it. Tradeoff: one short run after each such check.
- completeWith: slice/import-arrivals has no record, so whether a document is released is told by file safety as it is read (any refusal but the bucket's is document_not_wanted). Tradeoff: one that goes out of use between the reading and the commit is still taken; its bytes are the case's own by digest.
- acceptancesRaised: `mark` is of the last move, the latest time anything of it stands since, and whether one is suspended. So a second finding suspended later is told anew, as the paper has it; before, only another code or move did.
- The item producer reads slice/import's raised acceptances one at a time by that package's own positions.
- checkAgain arms both schedulers (armBoth), as the paper has it.

NOTICES of slice/import-arrivals, all of the fold that divided the keys (one with item 827 on 4k6wt1, words alone), read, to close with a glance by the pull request: n15nvzjwy n5ycfrzhk n6tb87vpz n6tw9m28h n7h3q8rmc nbcx168j9 nct2zn6ym ndqayw8y4 nfkpfbhqm ns1rzscvv nt01j4y3v ntkyx28je nv971n4bf nyz0ahjs2. slice/import has none.
QUESTIONS FOR BOB: none.
