# nj72bxp31: a search of a larger record takes 2 to 4 seconds (b25-find, stage 1). Nothing is coded yet.
**In short:** the seconds do go to the tally, but mostly beneath `isShort`, in `textStatesOf` of `intake/acquisition`. A mend that tells every reader the same takes the reads for a paper from about 161 to about 68. It adds to three contracts between packages, so it waits for a yes.

## The count, by the code (no run was made)
For one search of passages over 769 papers, each a PDF whose text was read from the file, with one arrival, no pictures, at most 256 pages, and asked by a member. One "read" is one SQL statement. All figures are at least: every further scope of the record that is looked in adds some.

| For each paper | now | after |
|---|---|---|
| `heldDocuments` (`intake/review`), of which `textStatesOf` uses only whether the paper is held | 29 | 4 |
| `textsHeld` in `standingOf` | 35 | 32 |
| `useOf`, and the row of work | 10 | 10 |
| `repairsOf`: pages, pictures, what it lacks, calibrations | 27 | 21 |
| `kindReadersNewer`, which asks `textsHeld` a second time | 36 | 1 |
| `isShort`: `unitsHeld`, and the count in the index | 24 | 2 for each 200 papers |
| **Together** | **161** | **68** |
| **For 769 papers** | **about 124,000** | **about 52,000** |

- **Beside the statements:** the account of every page is read and unpacked four times (40,308 for 10,077 pages), and three times after. To learn one number, `unitsHeld` also fetches up to 256 units of each paper with all their text; after, none.
- **The rest of a search:** finding papers and passages goes by pages of 200 rows, and by the hits of the page. None of it asks this much of every paper.
- **What the counting can't show:** how long any statement takes, so no promise in seconds. The notice's two timings, taken as so much for a paper and so much for a page, give about 3.8 ms a paper and 0.08 ms a page. That fits reads for each paper, but two figures can't test two unknowns. Scans, pictures and papers in several scopes cost more, and were not counted.

## The mend
1. **`intake/acquisition`:** `textStatesOf` asks `documentFacts` whether the paper is held, not the whole view of it. Sight stays with `textsHeld`, which gives `null` for a paper the call can't see. `textOf` keeps `heldDocuments`, whose bytes and capture it shows. *No contract changes.*
2. **`intake/file-safety`:** `soundSince` reads the file's digest alone, not its whole row (2 reads, not 5, three times a paper after the mend). One that arrived and isn't taken up is found as now. *No contract changes.*
3. **`intake/interpretation`, contract:** `kindReadersNewer` takes, optionally, what `textsHeld` just gave the same call. `repairsOf` holds it already.
4. **`intake/text`, contract:** a new `unitsCounted(text, readings)`: how many units are held of each of at most 200 readings, in one read. Internal and without sight, as `unitsHeld` is.
5. **`intake/acquisition`, contract:** `textStatesOf` also gives `reading`, which it has worked out already.
6. **`slice/find`:** the index's units are counted for 200 papers in one gated statement and held against (4). This stays a comparison at each search, and nothing is kept between calls.

1 and 2 alone change no contract, but leave about 121 of 161, so they don't mend the notice.

## What each caller is told after
- **`search`, `countMatches`, `searchStanding`, `findInThis`:** the same answers, field for field. `whole` and `allSearched` are judged by the same rule from the same facts.
- **Someone who can't see a paper:** nothing more. Papers come through the gate first; `textsHeld` applies sight again; `unitsCounted` is asked only of readings given to that call; the count in the index keeps its gate.
- **`slice/content`, `slice/follow-readings`:** one more field from `textStatesOf`, which neither reads.
- **`slice/assistant`:** untouched. Its ten searches gain by the same share.

## Cases
- **Old:** I found none made untrue in the cases of the tally, of texts' standing and of the index's upkeep. "One lost while the document's row stands" (find, `upkeep`) must still say `index_being_made`.
- **New, in small files of their own:** (a) find: of three papers one lost part of its index, one is whole, one is hidden from the asker: 1 `index_being_made`, 1 whole, `inScope` 2, `content` not whole; (b) text: `unitsCounted` of two readings and of an unknown one; (c) interpretation: `kindReadersNewer` says the same with and without what is held; (d) acquisition: `textStatesOf` gives `null` for a limited paper to one who can't see it, and its `reading` to one who can.

## Rulings asked for
1. **Mend 1 to 6 as one change: recommended.** *Tradeoff:* three contracts grow, and five packages' suites run once. `kindReadersNewer` trusts its caller to hand over what it read in the same call.
2. **`tally: false` in `search`: not in this change.** It would spare the pickers that offer passages and never show the tally (`ui/find` choosing, `ui/question`, `ui/settings`, `ui/subjects`; also `ui/action` and `ui/matter`, which are Port's), and later the assistant. With it `tally` is `null` and `content` never whole. *Tradeoff:* without it a picker still waits for the 68 reads a paper. With it `null` means two things, and `slice/standing` and `ui/find` read `null` as "nothing lacking", so both would have to change first.
3. **Refused: going by the index's own mark that a text is owed (`owes`) in place of counting.** It is one read for all papers, but a paper whose units were lost would be called whole.
4. **Refused: keeping the tally between searches, or in the index.** It could tell something stale.
5. **Whether nj72bxp31 may close after 1 is open:** the work still grows with the record, up to the 1,000 papers a tally counts, at about two fifths of the reads. If that isn't enough, ruling 2 is the next step.
