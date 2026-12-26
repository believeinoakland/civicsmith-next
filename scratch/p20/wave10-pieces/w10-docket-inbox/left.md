# slice/docket-inbox: what the next writer must know (after part 1 of 2)

## Built (packages/slice/docket-inbox)
- src/declare.ts: package, constants, 7 ops with PARSE (subjectsOf, standingOf, docketDoor, sendToDocket, fileSubmission,
  setClaimAside, claimsSetAside). `ArgsOf`, `Result` type a handler. `act`, `look` make ops; an act has no `asksPassword` yet
  (expungeFromDocketInbox needs neverUndone + asksPassword: add as in tools/template/src/declare.ts; a `propose` maker too).
- src/tables.ts: ALL tables, yours included: SUGGESTION (never; open ones), DECIDED, DECIDED_WORDS, DECIDED_OVER
  (administrators_only: hidden run's project), ACT_SESSION (administrators_only; keepSession in state.ts), UNDER_HOLD
  (administrators_only), KEPT (secret; your feed position). Not merged, so change step 1 freely where part 2 needs it.
- src/state.ts: head has the state table of a suggestion and the table of facts; State, add, runIn, keep, keepSession,
  isSession, actRefused, owns, caseOf, projectOf, limitOf, sealed positions (positionAt/orderOf).
- src/sent.ts: the two kinds, `MOVED_FROM` (what becomes of what was sent, as data), `sentItem`, `asideAt`.
- src/outside.ts, src/filing.ts: handlers. src/stated.ts: `filingStated` (use it for takeUpResponse), `from`, `fileStated`.
- src/start.ts: `registrations` is an empty list to fill: consumer `docket-expunged`, item producer, and
  registerFilingExpunged (then startDocketInbox does all its comment says). src/readings.ts done.
- test/: world.ts, sending.cases.ts (4), filing.cases.ts (4), shapes.test.ts; test/workers/tsconfig.json lists references by hand;
  turbo.json. workOf/itemsOf in world.ts are given [] : name RESPONSE_WORK and DOCKET_ITEMS there.

## Not run yet over the real slice/docket
startDocket was `later` on claude/w10-docket-pieces and origin/claude/w10-docket wasn't pushed, so NO workers case runs in the
tree as committed: all 8 of sending.cases.ts and filing.cases.ts wait for slice/docket's code (startDocket, subjectsNamed,
judgeOutline, foreseeFiling, fileFor, filingOfItem, fileToDocket, filings, readFiling, takeBackFiling). All 8 passed over a
stand-in of slice/docket in ./fake (a copy of its contract with src/fake.ts). To use it:
`ln -sfn <this folder>/fake packages/slice/docket-inbox/node_modules/@civicsmith/slice-docket`, run a file, then put it back:
`ln -sfn ../../../docket packages/slice/docket-inbox/node_modules/@civicsmith/slice-docket`. It is untracked; never commit it.
shapes.test.ts runs and passes. Type check and Biome pass. Merge origin/claude/w10-docket first if it is there.

## For part 2
- To-do (DOCKET_ITEMS): raise it for each item of either kind whose inbox status is `new`, one already set aside or filed whose
  mark was cut off included, so that the same call again finishes it.
- expungeFromDocketInbox `claim`: CLAIM_REASON's bundle is the case's project, so askHold of that; `over` is that project.
  pv4be6: beginsWithAddress of kernel/provenance on its reason. A claim's words may go though its item isn't held.
- The walk of the table: filing.cases.ts shows waits -> filed, found_filed, set_aside, discarded -> returned -> filed, and
  waits_as_document -> set_aside. Not shown: expunged, and a file that stayed behind (`file_stayed`), which needs a copy put
  back; nor a stop between the filing and the mark, which nothing injectable causes.
- fileSubmission never waits inside its transaction; setClaimAside waits for nothing after sentItem.

## Contract: only bound; no item or comment changed. No question, no fault.
## Notices taken: na5typa2r, nz2gdxf2h, nafjzt039, nzyemasvp, n9w9wk5np (not marked done: no pull request yet)

## Technical decisions
1. How a suggestion stands is told by which table holds it, since open ones never travel. Tradeoff: deciding moves a row.
2. What was filed is asked again after any refusal, so the second of two members is answered the filing. Tradeoff: one read more.
3. A sender whose request told no address is counted with every other such one. Tradeoff: they share a bound of 5.
4. A sent file is made a document for no question and no project, limited to nobody. Tradeoff: its purpose isn't told; the
   filing names the case.
5. standingOf walks the public docket 200 entries at a time to find the next grant. Tradeoff: a long docket is read through;
   nothing is kept twice.
6. A filing's form is read here too (src/stated.ts), since slice/docket offers no parser. Tradeoff: a new field is added in both;
   a kind or a word of a listed set left out doesn't compile.
7. An owner may set aside a claim whose file stayed for another reason than `file_stayed`. Tradeoff: none is checked; the
   contract bars only the reverse.
Questions for Bob: none.
