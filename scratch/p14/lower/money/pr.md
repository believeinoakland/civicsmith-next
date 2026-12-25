What the approved designs ask of `substrate/money` before the packages that ask it are written (harvest map §6 items 208, 243, 528, 531, 533; `splits/ORDER.md`, "Not counted").

## What it does

- **`Noticed` says its detector's version and when it was found.** Both are read from the result's row, so results already held state them too; both are `null` for an amount check.
- **`acceptMoneyProposal` lists only what a proposed fact can meet.** `ContactInText` and six more codes go. `recordFact` keeps every refusal.
- **What an act takes has types** in place of `unknown`: `PassageAsked`, `PeriodAsked`, `PartyAsked`, `BuysAsked`, `SourceAsked`, `CitesAsked`, `PopulationAsked`, `ConditionAsked`, `ParameterAsked`. Each is judged as before, and what is refused is the same.
- **`factLabelsOf`**: what a short name is made of, for up to 500 ids; an id that isn't held and one the call may not see are told alike.
- **`factsChangedAfter`**: a feed of facts recorded and withdrawn, for `slice/contradiction`, with facts held before it in it.
- **Mended on the way:** a detector's result follows a changed fiscal year without waiting for an unrelated fact, and is held anew when it answers otherwise over the same facts; a fact from a table whose currency has a column of its own keeps its figure as the cell prints it ("2.1M", where it read "USD 2.1M").

Tables: two columns and their indexes on the facts' table, for the feed's positions; a new table `detectors_read` of one row, never exported.

## How it was checked

- `pnpm check packages/substrate/money` before the merge of `main`: 25 tasks passed, none failed. The merge had no conflicts and brought no change to money.
- After the merge, `pnpm check packages/edge/words`, the one package both sides changed: 131 tasks passed, none failed.
- The 21 packages that depend on money type-checked before the merge. Their tests weren't run here; `ci` does that.
- A blind verifier made seven findings; all are mended.

## Contract changes, and who must act

`canon merged --dry-run` would raise no notice. **Must act: none.** Changed: `Noticed`, `acceptMoneyProposal`, `recordFact`, `writeFactsFromTable`, `moneyOf`, `factsFromPassage`, `setFundType`, `stateCheckParameter`, `defineDetector` (their arguments' types, or as above); `BoundRow`, its comment alone. New: `factLabelsOf`, `FactLabel`, `SideLabel`, `factsChangedAfter`, `FactChanged`, `FactPosition`, and the types above.

Other packages touched: `edge/words` lists `FactChanged` as told between packages; `slice/contradiction` and `slice/inquiry`, the type of one test helper each.

## Technical decisions, as the text of a harvest map §6 item

**What money tells the packages above it** (24 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (1) *Reading of "when each was found":* `found` is when a run first raised a result as it stands. One over other facts, one that answers otherwise, and one that comes back are found anew. *Tradeoff:* that a result was raised before and went is not kept, since keeping every one would grow without bound. (2) A position in the feed is the clock's milliseconds times 1,000, or the last plus one, so a copy put back goes on past what its readers have read. What was done before the feed is numbered as it is read. *Tradeoff:* a position tells nearly when. (3) The feed's limit counts to 500 and has no refusal: one below 1 gives an empty page. (4) A side's short name is its entity, else its fund, else its account; else its words, else its identifier. *Tradeoff:* one that states several shows one; `readFact` has the rest. (5) Closed lists (kind, precision, a population's subject) stay `string` in the types, and the act judges them. *Tradeoff:* the compiler doesn't catch a wrong word. (6) The detectors keep a digest of the fiscal years they read, and run again once it differs, so no other package must signal it. *Tradeoff:* the digest is worked out each time the scheduler asks, where some fact's period is undetermined.

## What is left open

- An alias added to a body in `substrate/entities`, by which a profile's year comes to fit a held label, doesn't bring on a run of the detectors by itself. A read of the fact places it at once; the detectors' results follow at the next run. Money's contract promises nothing on when a run comes, so no promise fails. Asked of entities in the page of what is owed.
- A fact written from a table by a development copy before this keeps "USD ..." in its held text: it can't be told from a cell printed so.
- Owed by others (`docs/engineering/slices/port/owed/money.md`): `ui/find` uses `factLabelsOf`; `slice/contradiction` reads `factsChangedAfter`; `slice/understanding` uses `version` and `found`.

Known faults: none. Questions for Bob: none.

## Open notices it lands past (item 533)

None is on money or `edge/words`, and it met none.

- `slice/contradiction`: n0febwv3y; `slice/inquiry`: nwzbapbnm, nwn652cc4, nmrthqe10, n0x4kyta4, nsebscrpg, nh6bnf90p, nc31fb0qs, nb2csc3hn, nv84d3xgn, nhcsqv9qm, n67v3w6ae. Only the type of a test helper changed in these two packages, nothing the notices are about; each names the wave that mends it.
- On items that `edge/words`, `slice/contradiction` or `slice/inquiry` use of packages not changed here: njc92xw4h, nrqxn8dxj, ne2r2j8zp (the fleet and AI accounts); nee07ts06, n9n5sk9q0, njh20b4hs (`intake/capture`); nt24c0r7d (`kernel/provenance`); nrc1mh7ag (`slice/action`); nc2c5ew9c, nw64wzkr0, ng4vytzhb (`slice/docket`); nycr84pmv, nn26qb5gn, nd769mwqm, npkrne1nr, n4n4mt5xs, nb42zqkk4, nhhkz177h (`slice/filings`); n115fsra4, n78qx3m7p, nakhwgshs, nvxazjeqv, npsqh258p (`slice/following`); njkw330j4 (`slice/looks`); nsge677kq, n66wnxbqy, n8a83rg7f (`slice/publication`); n5xgxk5p4, neef2n7at, new10q472, nrn5g6s3d, n2363re3q, nz270fskv, n1h7danhm, nxtynbw0y (`slice/registers`); ndr821k2t, n6a7ev269 (`substrate/analysis`); nq7rqpe67 (`substrate/norms`). None of those packages' code is changed.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhceeaP173JYcjbhbhiCz
