fl23-m2: built and committed on claude/sm-22-m (3f541c6c0, after 069cf3eaa; not pushed). The fault that held 940 is mended: no key of an expunged table stays. origin/main had nothing new to merge in; item 925 is not on main yet, so I built by the task's words of it. The new commit has had no blind check.

**What was done** (design.md beside this; docs/engineering/slices/port/owed/fl23-m2.md)
- substrate/datasets: src/stand-in.ts. A table has its stand-in from the time it is first held: a digest, under a secret of the copy, of its key and of the number of its first declaration. It is kept in `data_table.stand_in`. The secret is in a new table `stand_in_key`, for administrators, as registers' `bar_key`. `tableStandIn(datasets, key)` answers it.
- As the last document goes, and in the transaction that takes the rows: money's facts go first (money knows them by the key), then the stand-in takes the key's place in the declarations, in the columns of tables read through it as a crosswalk, in adoptions and in draws. A new visit holds the row's number, not table:row.
- substrate/analysis (src/noted.ts): `calc_input`, `behind` and `proposal.made` hold the stand-in from the start. slice/contradiction: `side.data_table` too.
- `tableSources` with no call, and `countedThrough`, answer by either name, before and after the expunging. A call is answered by the key alone.
- substrate/money: no code changed. It keeps the key only until datasets lets go of the facts.

**Where I departed from the task's words, for the checker**
- "Puts the stand-in in the key's place as its consumer lets go": instead they name it so from the start. So no order of consumers matters, and a hold on one leaves no plain key in it.
- The digest is of the key and the number of its first declaration, not of the key alone. So a table that comes in again gets another stand-in, and two expungings of the same cells don't join.

**The like, found and mended**
- Keys of a binding and an ingest (digests of column names and row numbers): made under the secret.
- A draw's key: over the stand-in, since its random id stands in the store's ledger.
- The key of a table read through a crosswalk: its canonical bytes name the crosswalk by its stand-in. Else anyone who sees that table could try the expunged crosswalk's cells.
- slice/contradiction `lost_side`: digests of passage addresses, now under that package's own secret; both stay out of copies, as before.
- Rows of a table held without a declaration's number are numbered first, so no tombstone holds a key.
- Not mended, flaw notice `njqwzy8gz` raised on substrate/organisations `expunge`: `line_removed.source` is a plain digest of a source row's system and key. It is of a line, not of a document. The lander looks at it (organisations is in 940).

**Checks.** `pnpm check` passed, once each: datasets, analysis, slice/contradiction (105 tasks); app/plane, tools/world-analysis (179). Biome is clean on what changed.
- The one new case (analysis, resting.cases.ts) looks for the key in every table of the store after an expunging. It then declares the same table again, and has analysis hear of a second expunging only after datasets has finished.
- datasets' own case: one assertion is turned round (a frozen table's key is now gone from `data_table`), and some were added.
- No case shows: a hold that lets datasets go on and not analysis, or the reverse; a team's copy put back; contradiction's new digests by name (its own cases pass).

**Contract changes** (`canon merged --dry-run`: no notice more than 940 had)
- datasets: `DatasetsStart.randomness` (app/plane, tools/world-analysis and the test supports are in step); new `tableStandIn`; `TableSource.standIn`; comments of `TableKey`, `BindingKey`, `DrawKey`, `IngestKey`, `TableSourcesReader`, `countedThrough`, `startDatasets`. Nobody else must act.

**Decisions with tradeoffs**
- The secret goes along in the team's own copy, for administrators. Tradeoff: whoever holds the whole copy can try what an expunged table was. Stand-ins stand beside the tables in that copy, so nothing falls silent there.
- The key of a table read through a crosswalk is the same within one team's copies alone. Tradeoff: two teams' keys of such a table differ.
- Rows written before this commit keep what they held (plain keys in analysis and contradiction, `table:row` in visits). Nothing is installed, as 940 says; if a copy is to be kept from before, it needs a migration.

**For the lander**
- In 940: strike the first known fault and the sentence above it; add these decisions, the contract changes and this page. "A visit keeps that row's number" stays true.
- slice/contradiction is now a changed package. Its open notice n175gtpax (`nh6ewp`, the published form of a finding) asks nothing of it: no code or citation there touches that form.
- `nxxtarr6c` and `nyvvgkc2t` on kernel/passages are open on items this branch uses; `canon notices --below` names them and others that aren't this unit's.

**Questions for Bob:** none. **Notices closed:** none (the landing's).
