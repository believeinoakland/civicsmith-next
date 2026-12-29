# w6-text, for the description of `claude/w6-family`

## What it does

`intake/text` holds what was read of a document: its readings, units, pages, lines and pictures; what was not read, judged in one place; what stands beside the text; the words at a cited place; and what follows a reading (the index, the listener, the feed). Its code is written from the contract. Every item is bound, and `src/later.ts` is gone. `src/state.ts` says which states a text and a page go through and which place answers each fact; the package's `CLAUDE.md` says which file does what.

## How it was checked

- `pnpm check packages/intake/text` passed after the last edit of code (its tests run in workers, 89 s); only a page of documents changed since. No other package was tested.
- Two rounds of blind reading gave 34 findings; all are fixed, each against the contract and the canon.
- The key list matches the canon. `canon merged --dry-run` against the ground of the three pieces raises for `intake/text` only what "Must act" names.
- Not tested: that `readText` hands on the releases of a hold, since the scanner of the tests clears every file. Not measured: the cost of the judgement whether a whole reading loses words, which walks the units held where parts are stated unread.

## Contract changes

`contract.ts` is 89,848 bytes, 152 below the 90,000 past which it is cut again. Beside what `w6-pieces` tells:

- `NoChain` has a third value, `not_transcribed`: no word was read and some may be missing, as of a scan that no engine read. Before, it said that the document holds no text (`6jpmbz`, `33jd38`). **Must act:** `edge/words`, "because none of its text was read".
- `UnreadItem`: a part's code may be `picture-partly-legible` (`vv4y3c`), and a page's `partlyLegible` counts a picture's words too. **Must act:** `edge/words`, "A picture was read only in part."
- The landing's comment: "failed" takes in an engine that found nothing (`ksyp4z`), and a page unread in a first reading begun again needs as many words as before. Nobody must act.

The landing brings these two users into step itself, or their lines stay on the page. Acts, codes with their sentences and the starts: `docs/engineering/slices/port/owed/w6-text.md`, "For the landing".

## Technical decisions (text for harvest map §6)

**How `intake/text` keeps and gives what was read** (a session, under Bob's delegation, items 208 and 243; none of it Bob's words). (1) What was read stands in two tables of one shape, one for a text still landing and one for the text held, and is moved at the end, since a table travels in a copy whole or not at all. *Tradeoff:* each change to one is made to both. (2) An engine that finds nothing on a page that had words costs it them, so the reading held stays (*reading* of `ksyp4z`). *Tradeoff:* a document may keep an older reading. (3) A rectangle gives the engine's lines that lie inside it and says `in_part` where a line crosses its edge or can't be placed. *Tradeoff:* more places are called partly read than are. (4) `readText`, asked for a place without words, begins with what follows it, and at the start where nothing tells where the place lies, as of an empty sheet. *Tradeoff:* the answer has no field that says so; each unit shows its place. (5) A reading given up is compared by its own pages, and one without pages as of another stretch. *Tradeoff:* nothing finer is told of an office file. (6) An office picture has a place in the text only where one image is shown at one place, and only JPEG and PNG go to an engine. *Tradeoff:* the words of several pictures stand at the end, tied to no place. (7) What a reader doesn't say it looked for is told as not looked for, never as absent.

## Known faults

Four. Each is a flaw of a package beneath, raised on it, and each keeps a promise of `intake/text` from being kept. `intake/text` never says that the missing thing is absent, but for the last, where a member can be shown wrong words.

- **`n71k0pxpy`, `found/reading` `ReadingPiece`:** a PDF's links, attached files, active parts and properties are read and not handed on. `besideText` and `besideOf` promise them and list pictures alone, with `lookedFor` `false` for the rest. `intake/interpretation` finds an agenda's files by them. `intake/text` needs no change once they come.
- **`nzqtje306`, `found/formats` `EnvelopeRead`:** hidden sheets, rows and columns don't come with a workbook. `besideText` tells a hidden sheet by its rows alone, and no hidden row or column. Once they come, `hiddenSheets` and `WORKBOOKS` of `src/beside.ts` go.
- **`nwb4c9mzn`, `found/reading` `PageRecord`:** an engine that found nothing on a page isn't named. `readingsOf` promises who an attempt was made with (`ReadingPast.producers`) and names no engine there. Once told, it is taken into `ReadingPast.producers`.
- **`nse0zh31b`, `found/formats` `Unit`:** a tab inside a cell reads as the seam between two. Where such a row has no more cells than its block has columns, `passageText` gives a cell after the tab its neighbour's words, so a figure may be cited under the wrong column; where it has more, the whole block is given. `intake/text` can't tell the two apart.

## Left open

- `slice/find` (`contract.ts`, `src/tally.ts`) and `edge/words` (`src/words/codes/intake-acquisition.ts`) take `NothingReads` from `intake/acquisition`, which doesn't export it now. It is `intake/text`'s. They don't type-check until the landing changes the import.
- The starts of `app/plane` and `tools/world-acquisition`, in the order the unit's page gives.

Questions for Bob: none, and none was decided for him.

## Notices

**Met,** each read, to close by the pull request's number. All stand on `intake/text`, from the folds that divided the packages:

- `nkjmwtz1a` (`ybn987`), `ns1zftr11` (`1cfzcf`): the package's place in the family and what it holds; the contract and key list say the same.
- `n29rdg0dz` (`d9hd76`), `n3jc3t3vb` (`1q6wfe`), `nbs09pxrx` (`npj4vz`), `nm5sxraqa` (`dwprqp`), `nmtf0g3gw` (`m1s26h`), `nn21brz42` (`hptb16`), `nnx6csvfh` (`ex1kd2`), `npfnty8qa` (`602wa6`), `nwjv0pbqz` (`t9nges`): only the link that this package implements them went.
- `nhr1jhs38` (`r90enf`, the one that asks something of the code): no floor until one is measured. The code sets none: it keeps what lands, and only knows `below-floor` as a reason a page may be given.

**Its share met of notices on `intake/acquisition`,** which close once the other two pieces have met theirs:

- `ndm92jdry` (`j69h1r`, what leaves in a copy): every table names its export class; what is still landing never leaves.
- `nnht6tt7j` (what a refusal tells): `place_malformed` carries `field` and `reason`, `place_outside` carries `outside`.

**Left:** `n71k0pxpy`, `nzqtje306`, `nwb4c9mzn`, `nse0zh31b`, the four faults above. Their packages, `found/reading` and `found/formats`, are not this unit's, and `canon notices --below` counts them in the way of the landing.
