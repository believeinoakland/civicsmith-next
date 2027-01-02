# w6-interpretation, for the description of `claude/w6-family`

## What it does

`intake/interpretation` says what a document's text means: what the reader of its kind found and which documents name something; the parts interpreted and for whom; the readings a machine proposes and members state; and what changed between two captures of one address. Its code is written from the contract. Every item is bound, and `src/later.ts` is gone. `src/state.ts` says which states a part goes through and which place answers each fact.

## How it was checked

- `pnpm check packages/intake/interpretation` passed after the last edit of code. Since then only comments of `contract.ts` and the unit's page changed; biome is clean. No other package was tested.
- Two blind readings gave 26 findings; all are fixed, each against the contract and the canon.
- The key list matches the canon. `canon merged --dry-run` names no change of this package or of `linksOf` for which who must act is unstated.
- Not tested, and mended by reading alone: that a run whose document went out of use or was read again counts no try and frees its claim; that a claim is taken only where the row is as it was read; that dates owed to a new reason wait since that reason; and that the untrue facts are gone from `contentOf` (pages read and unread, image tables unread, a table's method and engine).

## Contract changes

`contract.ts` is 81,076 bytes. The page is `docs/engineering/slices/port/owed/w6-interpretation.md`; its "Must act" holds these:

- `Named`: a fact that its reader gives as a number (a sum, a count, a system's id) is no text and isn't looked through for a telephone number. **Must act:** none.
- `askForReading`, `ReadingProposed`: where the program ends before the asking is answered, the request may stand in the members' list, and no proposal is told as answering it. **Must act:** none.
- `intake/review` `linksOf` admits the scheduler too. **Must act:** none.

What `edge/words`, `ui/document`, `app/plane` and `tools/world-acquisition` are owed (acts, codes with their sentences, the starts and their order) is on the same page, under "Owes".

## Technical decisions (text for harvest map §6)

**How `intake/interpretation` finds, ties, proposes and compares** (a session, under Bob's delegation, items 208 and 243; none of it Bob's words). (1) What a machine read is told from the publisher's own by running the kind's reader again without the machine-read words. *Tradeoff:* a second run for such a text. (2) A web page's calendar and registers are read from its markup, to 8 MiB, and a budget's cells from its file. *Tradeoff:* what is found in markup has no place. (3) A PDF's link is tied by the words it shows, only where links and words agree in number; a page with a picture nobody read counts as text not read. *Tradeoff:* more agendas say `links-unread`. (4) A part of a page counts all the names of that page, since a name's place is a page. (5) With text missing on either side no kind claims a meaning; a difference of words alone in a report, regulation or policy is told as significant. *Tradeoff:* it may be a footer. (6) What is proposed or stated is judged for telephone numbers in its numbers too (reading of `vkn739`). *Tradeoff:* a ten-digit sum there must be written as money. (7) A number that a reader gives is a sum, a count or an id, and isn't judged (reading). *Tradeoff:* a telephone number typed as an amount in a budget would stay. (8) A machine's step carries no letter, so its cap is undetermined. (9) A claim lasts 20 minutes; what failed three times is tried daily or when somebody asks.

Smaller ones, for the record beside it:

- A kind that only the fallback matched is told as none, with `no_reader`. Roster, chart and table things have no key.
- `documentsNaming` lists by when the document entered, and stops short only after 2,000 documents the call sees.
- `compareCaptures` reads both captures anew; one judged of another kind is told as changed, undescribed; `readersDiffer` goes by the program's build too.
- Of an agenda's files, `found` counts linked files, held here or not; what an earlier reading tied stays, marked once the new reading no longer gives it.
- Nothing is proposed, taken up or stated before the first reading has ended. In an edited proposal, a name left as proposed stands on the text and any other on the member's word.
- `proposedParts` ranks by all the words of the question, so a long one lists nearly every part, the best first.

## Known faults

None of this package's own. The four flaws of `found/reading` and `found/formats` that `w6-text` names stand beneath it. Of them, `n71k0pxpy` (a PDF's links aren't handed on) doesn't touch an agenda's files here: a PDF's links are read from its file.

## Left open

- `InterpretStands` gives the code of a package that refused without naming that package. Left until a screen needs it.
- The starts of `app/plane` and `tools/world-acquisition`, and the words of `edge/words`, by the unit's page.
- Nobody meets `registration_refused`, `above_registered` or `purpose_words_registered`.

Questions for Bob: none, and none was decided for him. The streets kept in three kinds of document are his ruling (item 596).

## Notices

**Met,** each read, to close by the pull request's number. Nineteen on `intake/interpretation`:

- From the folds that divided the packages, asking nothing of the code: `nx6bshbqg` (`ecaq8q`, this package's own entry) and `nf9yehsb4` (`ybn987`, the family): the contract and `CLAUDE.md` say the same as the entries.
- `nyk9znq5d` (`r90enf`): no floor until one is measured. None is set or asked for here.
- An `implements` link alone changed: `n286kmfyc` (`c25vbg`), `n2dsxymen` (`0r6ytc`), `n3ec45zjm` (`b29evm`), `n3y8gyrc7` (`6x5p7p`), `n7ew9xpbm` (`dnts7c`), `n7j5zk36k` (`mnhdeq`), `n9xgr4svz` (`syd3dk`), `n9z39cw1c` (`t9nges`), `na3v7dy9v` (`62xrte`), `ncg7yh7c5` (`y8tgfr`), `ncrrwb9n9` (`e4cfh9`), `nj190f7e7` (`s4czbj`), `nmqdxgxfq` (`m7p351`), `np3hc0qhv` (`pgnakq`), `npjxhbwzj` (`ka4v3v`), `nt8deptd8` (`da01nk`).

On `intake/acquisition`:

- `n3k6yxaec`: how many lines a roster or a chart left `unread` stands among the document's facts. Met whole.
- `nr3kac6vw` (`vkn739`): telephone numbers are left out of what any document names, before it is kept. This package's part, which is all the notice asks of the code.
- `nnht6tt7j`: `cells_unreadable` tells its reader's code as `reason`, `table_malformed` the cell as `row` and `column`. Closes once `w6-text` and `w6-acquisition` have met their parts.

**Left,** on packages beneath, which `canon notices --below intake/interpretation` counts in the way of the landing:

- `nse0zh31b`, `nzqtje306` (`found/formats`), `nwb4c9mzn`, `n71k0pxpy` (`found/reading`): flaws to mend there first.
- `nkm9b30wj` (`found/jurisdictions`), `nb0khfxcs` (`found/recognisers`), `nkbysawzf` (`found/readers-civic`), `nxztk9rnq` (`substrate/entities`): `vkn739` as item 596 changed it, on packages this unit doesn't change. This package keeps to the new text: streets stay in the lists of agendas, minutes and staff reports alone.
