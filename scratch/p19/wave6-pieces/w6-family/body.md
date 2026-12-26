Wave 6 of the splits of the packages over 100 KB (harvest map §6 items 525, 528, 529 and 530; `docs/engineering/slices/splits/ORDER.md`). The old `intake/acquisition` is gone. Three packages take its place, each written anew from its contract, and land together with their users in step.

## What it does

- **`intake/text`** holds what was read of a document: its readings, units, pages, lines and pictures; what was not read, judged in one place; what stands beside the text; the words at a cited place; and what follows a reading.
- **`intake/interpretation`** says what the text means: what the reader of the document's kind found, and which documents name something; the parts interpreted and for whom; the readings a machine proposes and members state; and what changed between two captures of one address.
- **`intake/acquisition`** reads: it drives the ladder of `found/reading` over this program's readers and the workers, lands each piece in the other two, says how far a reading has come and what holds it up, reads again or has a page transcribed when a member asks and has seen the cost, and keeps how faithful each engine was measured to be.
- `app/plane` and every test's world start the three in order; `edge/words` has a vocabulary for each; `ui/document`, `ui/find`, `slice/find`, `slice/content`, `slice/inquiry` and `slice/registers` take each item from the package that has it.
- **What `found/formats` (#690) and `found/reading` (#699) newly tell is used.** An attempt that ended in nothing names whom it was tried with. A workbook's hidden sheets, rows and columns are listed as its reader found them. A PDF's links, attached files, active parts and properties are listed as any document's.
- Each package's `src/state.ts` says which states it goes through and which place answers each fact; its `CLAUDE.md` says which file does what.

## How it was checked

- `pnpm check` passed on the three packages, `slice/registers`, `slice/find`, `slice/inquiry` and `edge/words`. After main was merged in, it passed on what both sides changed (`app/plane`, `edge/words`, `slice/restore`; `edge/words` once more after #714 changed three files that this branch changes too), and every package type-checks (176 tasks). The one conflict was in the words of `edge/words`, where both sides' lines are kept.
- Each package was read blind twice, 80 findings in all, and the three joined once more, 11 findings: all are fixed, but for two halves that the contract itself answers.
- `intake/capture`, `intake/withholding`, `slice/content`, `slice/projects` and `substrate/ties` changed in comments, or in types and imports, alone; their tests are `ci`'s.
- **No case covers,** and it was mended by reading alone:
  - in `intake/text`, that `readText` hands on the releases of a hold (the tests' scanner clears every file); the cost of judging whether a whole reading loses words isn't measured;
  - in `intake/interpretation`, that a run whose document went out of use or was read again counts no try and frees its claim; that a claim is taken only where the row is as it was read; that dates owed to a new reason wait since that reason; that a stated reading's names are freed as rows that ended;
  - in `intake/acquisition`, `unread` after a second version of the program gained a reader; why a register's file or a first reading ended otherwise, in the log; that the content hash is stated on the document.
- The cases for `followWords` and for pages read again in place were not run without their mends.

## Contract changes

Sizes: `intake/text` 89,898 bytes, `intake/interpretation` 82,276, `intake/acquisition` 68,760. The three contracts are new. Beside their items' move, and who must act (all of it on `docs/engineering/slices/port/owed/w6-family.md`):

- `intake/text` `PassageText`, `passageText`, `passageParts`: whether a place was read is told by `read`. **Must act:** `slice/find`, `slice/content`, `slice/contradiction`.
- `intake/text` `UnitShown`, `UnitIndexed`: `hidden: false` doesn't say that words show. **Must act:** `slice/find`, `slice/content`.
- `intake/interpretation` `Named`: the fact `leftOut` may stand in any thing named, and a key may be `null`. **Must act:** `slice/find`.
- `intake/interpretation` `compareCaptures`: `undetermined` is not settled, and never a confirmation. **Must act:** `slice/operations`.
- `intake/acquisition` `transcriptionCost`, `TranscriptionQuote`: what a transcription costs is shown from `quote`. **Must act:** `ui/document`.
- Must act, none, since the users are brought into step here: `NoChain`'s `not_transcribed`, `UnreadItem`'s `picture-partly-legible`, `RereadCost`'s `null` pages, `MeasurementMalformed`, `MeasurementMisdated`, `PlaceMalformed`, `TextWaiting`, `followWords` (new: acquisition calls it as words land).
- `intake/review` `linksOf` admits the scheduler too. **Must act:** none.
- `slice/registers` `rowPlaces`: `holds` is true from the filing on, and `size` is `null` meanwhile. **Must act:** none.
- `slice/registers`, `slice/projects`, `slice/content`, `intake/withholding`, `intake/capture`, `substrate/ties`: comments alone. **Must act:** none.

`canon merged --dry-run` raises the eight notices of the first five lines, all meant for `claude/w6-after`, and names no change for which who must act is unstated.

## Technical decisions, as the text of §6 items

All of 25 December 2026, by the sessions that built it, under Bob's delegation (items 208 and 243); readings are marked, and none of it is Bob's words.

**How `intake/text` keeps and gives what was read.** (1) What was read stands in two tables of one shape, one for a text still landing and one for the text held, and is moved at the end, since a table travels in a copy whole or not at all. *Tradeoff:* each change to one is made to both. (2) An engine that finds nothing on a page that had words costs it them, so the reading held stays (*reading* of `ksyp4z`). *Tradeoff:* a document may keep an older reading. (3) A rectangle gives the engine's lines that lie inside it and says `in_part` where a line crosses its edge or can't be placed. *Tradeoff:* more places are called partly read than are. (4) `readText`, asked for a place without words, begins with what follows it, and at the start where nothing tells where the place lies, as of an empty sheet. *Tradeoff:* the answer has no field that says so; each unit shows its place. (5) A reading given up is compared by its own pages, and one without pages as of another stretch. *Tradeoff:* nothing finer is told of an office file. (6) An office picture has a place in the text only where one image is shown at one place, and only JPEG and PNG go to an engine. *Tradeoff:* the words of several pictures stand at the end, tied to no place. (7) What a reader doesn't say it looked for is told as not looked for, never as absent. (8) A place that can't be read is refused with its field and the reason, for `ktanx7`.

**How `intake/interpretation` finds, ties, proposes and compares.** (1) What a machine read is told from the publisher's own by running the kind's reader again without the machine-read words. *Tradeoff:* a second run for such a text. (2) A web page's calendar and registers are read from its markup, to 8 MiB, and a budget's cells from its file. *Tradeoff:* what is found in markup has no place. (3) A PDF's link is tied by the words it shows, only where links and words agree in number; a page with a picture nobody read counts as text not read. *Tradeoff:* more agendas say `links-unread`. (4) A part of a page counts all the names of that page, since a name's place is a page. (5) With text missing on either side no kind claims a meaning; a difference of words alone in a report, regulation or policy is told as significant. *Tradeoff:* it may be a footer. (6) What is proposed or stated is judged for telephone numbers in its numbers too (reading of `vkn739`). *Tradeoff:* a ten-digit sum there must be written as money. (7) A number that a reader gives is a sum, a count or an id, and isn't judged (reading). *Tradeoff:* a telephone number typed as an amount in a budget would stay. (8) A machine's step carries no letter, so its cap is undetermined. (9) A claim lasts 20 minutes; what failed three times is tried daily or when somebody asks.

**How `intake/acquisition` reads, waits and measures.** (1) The ladder's state is saved before every landing, so no engine is asked again whatever dies. *Tradeoff:* each piece is written twice. (2) A claim lasts 20 minutes, the waits between tries are 2 and 15, and a run takes up no step after 20 seconds. *Tradeoff:* a reading whose run died waits up to 20 minutes. (3) A run that throws is a try, `program_failed`, and not the consumer's failure. *Tradeoff:* the scheduler's report names no defect here. (4) Requests go in turns, a page or a picture each. *Reading:* what serves an objective goes first only among those not begun or equal in turn. *Tradeoff:* a PDF is opened again at each turn. (5) What was waited for in vain through one step is asked once for each later step, without a wait, until it answers. *Tradeoff:* a short early outage may leave later pages owed, to be read when a member asks. (6) A cost shown is sealed for the member who saw it, without its seconds; a transcription's holds for one request. (7) An engine whose version another's measurement overtook is owed one since that was recorded. (8) An overdue measurement is told only where calibrations are listed (`q8vg3sxr5`).

**How the three stand together.** (1) Words' keys go by the package that has the code, and codes carried as text are listed by hand. *Tradeoff:* a new code of that sort needs its line. (2) While pages are read again in place, `contentOf` answers `text_waiting` and `documentsNaming` leaves the document's own names out. *Tradeoff:* a long request leaves the document out of name searches until it ends; its text stays searchable. (3) A document filed as a register's part whose reading never goes on is told as register rows with no size. (4) Pages are counted from one on the screen. (5) `slice/restore`'s test world starts none of the three. *Tradeoff:* what each does as a copy is put back is shown in its own tests and `slice/find`'s. (6) A row of who asked may stand for a request nobody has, where the program ends between the two. (7) Whom a reading asked for its pages is kept as each piece lands, and goes once the text is held. (8) A hidden part is given the cells it covers as far as its sheet is used. *Tradeoff:* a citation of that place covers only those. (9) What a workbook hides counts as looked for only in a text read since its reader tells it. *Tradeoff:* an earlier one says it was not looked for, and isn't read again. (10) *Reading:* a picture counts as hidden by a hidden sheet, not by the hidden row or column its corner stands in.

<details><summary>Smaller ones, for the record</summary>

`intake/interpretation`:

- A kind that only the fallback matched is told as none, with `no_reader`. Roster, chart and table things have no key.
- `documentsNaming` lists by when the document entered, and stops short only after 2,000 documents the call sees.
- `compareCaptures` reads both captures anew; one judged of another kind is told as changed, undescribed; `readersDiffer` goes by the program's build too.
- Of an agenda's files, `found` counts linked files, held here or not; what an earlier reading tied stays, marked once the new reading no longer gives it.
- Nothing is proposed, taken up or stated before the first reading has ended. In an edited proposal, a name left as proposed stands on the text and any other on the member's word.
- `proposedParts` ranks by all the words of the question, so a long one lists nearly every part, the best first.

`intake/acquisition`:

- The queue is ranked whole at each run: exact, at a cost that grows with a backlog. While nothing can be landed, neither feed is read.
- A landing that fails three times gives the reading up with what landed; a member can ask for the rest.
- A range on which the PDF worker was ended is tried next by halves, a page alone three times: more calls, and no other page's text lost.
- Once a PDF can't be opened here, that reading goes a page at a time to its end; a page that can't be cut out goes to the PDF worker. That a PDF opened is written once a reading.
- While file safety judges the bytes, it is asked again every 5 minutes.
- A text's digest is over the document's own words, a line feed between units; a table's over each sheet's name and rows; none without a word.
- A capture that Google Drive converted begins its chain with `convert` by `google-drive`, without a letter.
- The frontier's channel `held` is made from the record's own feed, so it knows what is held out of use too.
- How long a reading takes is told by averages of all this copy ever read: a faster worker shows slowly.
- A model is given 16 MB of pictures a call, and a picture file at 2,400 pixels at most: a step of more is several calls, and pages that another version answered are dropped, as the contract says.
- `unread` of a document refused whole reads it whole only where its file wasn't given, or this copy now has the reader it lacked, a PDF worker for an encrypted one included.
- A page with its own text is refused as `page_not_a_picture`. A request for pictures is told as stopped short where any gave no words.
- Since when a measurement is owed is worked out at each reading. A signal due before it was given counts from when it was given, and its `probeBy` is told as sent.
- `Drift` goes by the letters alone, and only by one probe and one meaning of the figures; two versions of an engine are compared.
- Any `regrade` but `null` or `false` is refused, and a signal with a letter or scores of any value, `null` too.
- `restingOnWorse` is ordered by a digest, so that a position tells no count; all that rests is read for each page.
- In a copy put back, what a lost reading rested on goes with each document's first coming into use.
- The log is told the first reason a text could be read better; `textOf` tells them all.

</details>

## Left open

- `claude/w6-after`: what "Must act" names, and `intake-acquisition` going from `dependsOn` of `slice/operations` and `slice/following`.
- `registerWorkOrder` and `registerTranscriber` of `intake/acquisition` are filled by nobody until the packages that keep objectives and the assistant are there. Meanwhile what waited longest is read first, and a transcription is refused as `no_transcriber`, as the contract says.
- `InterpretStands` gives the code of a package that refused without naming the package, until a screen needs it.
- `RereadCost.about` of a document refused whole goes by its bytes, since nobody knows its pages, and says so.
- Nobody meets `registration_refused`, `above_registered`, `purpose_words_registered`, `work_order_registered`, `work_lost` or `transcriber_registered`.
- The words of the method `reader:<kind>@<version>` come with the first screen that shows them.
- An older helper of `slice/inquiry`'s tests (`readOtherwise`) still writes raw SQL.

**Known faults:** none. The five flaws of `found/reading` and `found/formats` that stood beneath the three (`n71k0pxpy`, `nwb4c9mzn`, `n8ktw71e9`, `nzqtje306`, `nse0zh31b`) are mended on main, and used here.

**Questions for Bob:** none new. `q8vg3sxr5`, on `153d8a`, was raised as the package was built, and decided by its recommendation while he was away: who is told that an engine's measurement is overdue (only whoever looks at the calibrations). It holds nothing up.

## Notices

**Met,** each read, to close by this pull request's number:

- `intake/text`: nkjmwtz1a, n29rdg0dz, n3jc3t3vb, nbs09pxrx, nhr1jhs38, nm5sxraqa, nmtf0g3gw, nn21brz42, nnx6csvfh, npfnty8qa, ns1zftr11, nwjv0pbqz, n4xkf0tr7, nvtq8jc54, nb5jyhfky, n5rcpsnxe
- `intake/interpretation`: nf9yehsb4, n286kmfyc, n2dsxymen, n3ec45zjm, n3y8gyrc7, n7ew9xpbm, n7j5zk36k, n9xgr4svz, n9z39cw1c, na3v7dy9v, ncg7yh7c5, ncrrwb9n9, nj190f7e7, nmqdxgxfq, np3hc0qhv, npjxhbwzj, nt8deptd8, nx6bshbqg, nyk9znq5d, nah9vxkje
- `intake/acquisition`: ndm92jdry, nr3kac6vw, nnht6tt7j, n0zwtcdgs, n16wwxr31, n1n934d00, n1vx0023r, n3cx6qkb4, n3fb9sseh, n5k92fahz, n736zarn5, n7zyr13hm, n9k6705yy, na52qc09t, ngg835nez, nh24jx2ad, nh6w8rn87, njvvn30w9, nkcfmkmbt, nnhw9c918, nqekvn6rt, nt0sv4cvt, nt7g2rpeq, nvye54je8, nw7cv1jk9, nyt1p95n2, nz97qgqbb, nzg5cefm2, n3k6yxaec, ncpt13z1x, n1sxg5ee8
- On other packages, asking nothing of the code, since the change keeps what is built (every note about a text is shown): `slice/content` ngt89ybk1, `ui/document` nz79cyn1b

Those that asked something: `nr3kac6vw` (telephone numbers are left out of what any document names), `nnht6tt7j` (a refusal tells the field, the reason, the cell, the size and its bound), `ndm92jdry` (no table here says who a source is), `n3k6yxaec` (lines left unread are counted among the facts), `ncpt13z1x`, `n5rcpsnxe`, `n4xkf0tr7`, `nvtq8jc54` and `nb5jyhfky` (what the readers newly tell), and `nah9vxkje` (who asked is kept before anybody is asked). The rest are the folds that divided the packages: entries reworded as the contracts say, or a link alone.

**Passed** (item 533): `canon notices --below` names these too, and the branch lands past them. Of packages the branch changes, in what it doesn't touch:

- `slice/registers`: n5xgxk5p4, new10q472, nrn5g6s3d, n2363re3q, nz270fskv, n1h7danhm, nxtynbw0y, ndq3mkvfv, ne3tezdp4, n4df3fj3s, nkd028mj3, ns51gq5c6. The branch changes when `rowPlaces` tells of a filing, comments and a type; eight flaws and `kernel/work`'s `n4df3fj3s` come with the code of wave 9, `nkd028mj3` and `ns51gq5c6` (item 713, two states of a register) too, and `ne3tezdp4` is a reworded entry of a fold.
- `slice/inquiry`: nwzbapbnm, nwn652cc4, n0x4kyta4, nsebscrpg, nh6bnf90p, nc31fb0qs, nb2csc3hn, nv84d3xgn, nhcsqv9qm, n67v3w6ae, npgfr9p8z, np5jffa8d, naadn3r54, na4266p6x. Only its test's world, one case and an import change; the flaws come with the family of wave 8. `naadn3r54` asks a new thing told of a published finding, `npgfr9p8z` and `na4266p6x` are reworded entries.
- `slice/projects`: nmy3fmpgq, np0pkbn1t, ntmdza55t, nbp0kcj25, nw6w06rjn, nyj7mze7j, nn956x4st, n54cfz117, ne8490zra, n4hr82v4d, n5431r6pq, nabg7kym7, njmekaycm, nk35bb00p, nqdsbg4f1, nsnvkcmt9, nvm6dcc9k, nxkr7k89v, n5h8atqx1, n8h18r1bq, ncy91n66e, nds5cd6yc, nkdx0yz21, nnvjhraev, npf1yjmjx, npmcvxdwk, nqpje641a, nr3qv5asf, nrh2fjn0w, nt0kjwbmh, ny34jjad7, nz7h51e02, ndqwb1yt1, nx4d5j91g, nxwawgvxg, njcqem18t. One comment changes; the flaws come with wave 12, the rest are entries reworded or relinked.
- `slice/content`: nnvqx8dy3. The copy that covers a passage is not touched; the branch drops a type and changes imports.
- `slice/restore`: n049b2t3n, neqnpx95g, nrm72yf4t, n6c5b8h02, nym8gakj0. One list of its test changes; claude/tc-restore closes them, on the kinds of a copy.
- `substrate/ties`: n4s3fgvhm, n22krbfhd, n2r32qqjj, n5czg3ynh, n5zz8f7gj, n6hgweb9n, ngnpxts4p, nj4my3p1z, njdab79hc, nk93tq2ty, nq8w13fs6, nxt0gj9ym, nz806360t, nqabjbp3p. One comment changes; all are the rules on figures (item 714), not built yet, and the list of an administrator's powers.
- `ui/document`: nd2ht9d8p, nnak31929. How a contradiction is settled, by item 714; the branch changes where the reading's types, words and costs come from.
- `ui/find`: n8069cb71, ny06faz37. The screens of registers, by item 713; the branch changes the source of a code's words.
- `intake/capture`: nfbztdag1, n21ezc6dk, nrnjhygqn, nshqa39fs. One comment changes. Of `nfbztdag1` the part of `intake/acquisition` is met here, and other packages still hold a copy of that clock; the others are items 713 and 715, not built yet.

Of packages that the changed ones only use, in which this branch changes nothing. Each asks for a change of its own package, or is an entry reworded. `vkn739` (streets stay in the lists of agendas, minutes and staff reports) is what `intake/interpretation` already does:

- `slice/public-read`: nkj0kn8ec
- `kernel/record`: n0bhe129h
- `intake/source-parts`: n16rq51sf
- `kernel/instance`: n6s83n6zx
- `kernel/provenance`: nc81j0dzq, nzc2vycb5, ng5b8q78a
- `slice/bias`: n3nphjad9
- `slice/contradiction`: n0febwv3y, np4yqcjs2, nvjy63jwf, n8r6sp0a0, n0fcppb25, nc85fdcgd, nqn2wz9ev
- `slice/docket`: nc2c5ew9c, nw64wzkr0, ng4vytzhb, ne7b6y98g, nmkxs8sep
- `slice/following`: n78qx3m7p, nakhwgshs, nvxazjeqv, npsqh258p, nm7bt8c7x, ncayvgnvg
- `slice/import`: nwyam7e8z
- `slice/network`: nhznt452y
- `slice/operations`: npecr7ev7, nka9vbk56, nhdkf31v4, naj2pg6qt
- `substrate/entities`: nxztk9rnq
- `substrate/money`: nzc6x7mf5, n14t40wmy, n1t7s6dg0, n30564cdd, nge3j8k0e, nk8rfxazz
- `substrate/organisations`: nn7qbwwnb
- `kernel/record-declared`: n2jkf3f68
- `slice/case-facts`: njmxs004w, nce1g47p3
- `slice/case-document`: nacsc5zn1, npm2gc6pc, nd747wqt2
- `found/recognisers`: nb0khfxcs
- `tool/case-checker`: nq2hqr0zk
- `slice/action`: nrc1mh7ag, nneeqyyyj
- `slice/case-judging`: ntq7z3j2m, natfn8enq
- `slice/determinations`: np71q4whx
- `slice/filings`: nycr84pmv, nn26qb5gn, nd769mwqm, npkrne1nr, n4n4mt5xs, nb42zqkk4, nhhkz177h, n5vtqatjy, n04wdshqh
- `found/readers-civic`: nkbysawzf
- `slice/understanding`: nczwdz661, n9afjn1h6, naez1mmka, ngk368b6t, njr0p8ns4

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emo7ZpmN9Vde1ZVC14
