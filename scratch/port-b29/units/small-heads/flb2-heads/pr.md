Closes the flaw notices `nqh5zx0ct`, `n45qf3qcc`, `nq7gh8sab` and `ny9y1cxte`, the last by telling the member, as the task decided: no table is read out of a PDF.

A telephone number written just as a figure is ("612 345 678", "5550142") that only the heading over it names was found in some tables and not in others (`vkn739`). Now every place that holds a table's cells hands the headings over, by pull request 945's one rule: a heading only adds a reason to look, never clears a number found without it, and what counts as a telephone's word is `found/jurisdictions`' alone.

**What it does**
- `found/formats`: a slide's text says which stretches of it are cells of a table, with table, row and column (`Unit.cells`); so do a deck's notes and masters, and a header, footer, note, comment or text box of a Word or OpenDocument text. A web page's row says which of its cells are over several columns or rows (`Unit.over`). No text and no place of any unit changes.
- `found/redaction`: takes these; reads the tables of a web page's menus and footer too, and each value of JSON and XML under its name. `tableDown` offers the rule on headings to whoever holds a table's cells itself. `look` is told what the text is of (`at`). Mended with it: a slide's characters couldn't be taken out where notes or boxes hang on the slide (`place_unknown`), so a number found there couldn't be covered.
- `found/register-files`: `rowCutter` takes the columns' headings; `slice/registers` gives them.
- `substrate/analysis`: a workbook's text cells, cached texts and the differences of a recompute are searched with the headings over them and their row's words. A numeral kept as text goes by its column's heading alone, so "Telephone, 45000" keeps its sum.
- `slice/renditions`: `PrintedDetails.unheaded` names each page of a PDF, picture read by a machine, or paragraph of a plain text with figures of seven digits or more that a heading could name, by the code `heading_unread` (words in `edge/words`). It is told only of a document that somewhere has a word that would name a telephone. `slice/case-evidence` hands it on, and `slice/docket` counts such a document as one that may have something to cover.

**How it was checked:** `pnpm check` on the nine changed packages; `found/redaction` again after its last change; `substrate/analysis` and `edge/words` again after merging main; the type-check of everything; biome. New: rows for slides, a web page with wide cells, its footer, a Word header, JSON and XML in the test of `found/redaction`; one case each in `found/formats` (docx; more is asserted in three others), `substrate/analysis` and `slice/renditions`; an assertion in `found/register-files`. What `slice/registers`, `slice/case-evidence` and `slice/docket` hand on has no test of its own. No blind check was made.

**Contract changes, and who must act:** nobody; each is on `docs/engineering/slices/port/owed/flb2-heads.md`, and `canon merged --dry-run` says that no notice would be raised. Changed: `Unit`; `findPlaces`, `Place`, `LookedAt`, `CellBeside`; `rowCutter`, `PHONE_LEFT_OUT`; `addWorkbook`; `PrintedDetails`, `PrintedDetail`; `HomeDetailsShown`. New: `UnitCell`, `CellOver`, `TableDown`, `tableDown`, `HeadingUnread`. The contract of `substrate/analysis` is shorter than before: two sentences of its head that its items repeat went.

**Decisions, as the text of a §6 item** (technical, by a session under Bob's delegation, items 208 and 243; readings, none of it Bob's words)

> **Every table's cells are searched with their headings, and where none can be read the member is told** (26 December 2026). For `vkn739`, item 881 and pull request 945. (1) A slide's cells are told beside its text, and a web page's wide cells beside its row, so no address moves. (2) The rule on headings has one holder, `found/redaction`, which `substrate/analysis` asks too. (3) The name of a value in JSON or XML counts as its heading. (4) A page of a PDF, a picture and a plain text tell no cells: a member is told where figures of seven digits or more stand that a heading could name, if the document has a telephone's word anywhere. *Tradeoff:* rows of figures with blanks alone between are told too, a budget's among them; figures with commas, points or signs, and years alone, are not. (5) In a workbook a numeral kept as text goes by its column's heading alone. *Tradeoff:* "Phone" beside "5550142" in one row stays. (6) A register's cell is searched with its column's heading, not with other cells of its row, which are data. *Tradeoff:* a row "Phone, 612 345 678" under "Kind, Value" stays. (7) *Reading:* no team holds register rows yet, so none reads as amended by the new cut; a heading respelled in its capitals alone could cut a cell otherwise.

**Left open, each a flaw outside what this changes, with its own notice, found by going through every caller of `contactFinder`, `contactCutter` and `findPlaces`**
- `nft64y7cd` (`found/recognisers` `Reading`): a staff directory keeps an entry's line, searched without the headings over it.
- `nk34awmqs` (`intake/interpretation` `Named`): a fact is searched without the name that the document writes beside it.
- `n9v8469zv` (`slice/case-checks` `startCaseChecks`), its second report: a review copy quotes a cell without its heading until a member has looked. The first report is another matter.

**Other open notices on these packages or beneath them, not touched here**
- The changed words of `vkn739` (item 881), left to their own jobs: `n4v1a2xx0`, `nrcjc7ryx`, `nqtfgkrv0`, and on packages beneath `n990hegzh`, `nb021mxsq`, `n5bvm445r`, `ny0rka9bc`, `n04n9c37c`, `nvvxm9m1n`, `nja4j5qwd`, `nrbc6ntyd`, `n63npa5s1`.
- A sold standard's text: `n45k6r0ge`, `nteejx6fw`, `nsf5fd8xc`. A text kept inside the team: `nzyzy66w2`, `nydta7erw`, `n9mqv0s0c`.
- What goes with an expunged document or a file that gave way: `nyvvgkc2t`, `nxxtarr6c`, `nedtcxjvg`, `nxh1d8dm8`, `nzqt6b68z`, `nzxggwxxq`, `ndy655zg6`, `nd40xjwgh`, `nesz30c95`, `npcgem4bx`, `n4fh9ga3g`.
- The keys in a team's copy (item 936): `nfrv3a7h8`, `nf8wpzdf7`, `ndtz921bd`, `n0djzesdy`, `nz0rwrx20`. Closed days of offices: `nnnrew9xp`.
- The rest that `canon notices --below` names stands on `slice/filings`, `slice/determinations`, `slice/case-checks` and other packages that use these or are used by them, on their own subjects.

No question for Bob.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
