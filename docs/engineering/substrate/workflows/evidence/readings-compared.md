# The whole readings of the large packages, compared

24 December 2026, for the choice of a measure by which a large package may merge. Read only: no test, probe or build was run, and no fault was reproduced again. Material: the reports in [`readings/`](readings/) (`claude/p11-evidence`), the older docket's three readings (`claude/p9-docket-evidence`), the code branches (blame, the mends' diffs), [`faults-splitting.md`](faults-splitting.md), [`faults-causes.md`](faults-causes.md), and `faults-on-main.md`.

**In short.** Further whole readings don't come out clean: none of 11 did, and each of their 24 checkers found something serious. Most of what later readings find is old code that earlier ones passed over. How many are left can't be said. I recommend a fixed amount of work in place of a clean result: two whole readings, everything found mended, and the mends alone read until they are clean. A second gate, on what can't be undone, stands before the first team uses the program.

## What was counted

- **89 distinct serious faults.** 75 were marked serious by a checker (78 marks, three found twice). Two were raised to serious by the older docket's tracing. Twelve are mine (*), by `BUILDERS.md`'s definition, in first readings where nothing was marked: six in the docket's and six in docket-signing's, which marked none either.
- Docket 1 to 3 and signing 1 to 3 are after the division; "docket, old" is before it. 74 faults are in the four packages now waiting, 49 of them from later readings.
- Classes, groups, likelihood and kinds are one reader's judgment, by the reports and the code. Expect several rows in ten to be arguable, though hardly the totals' direction.

## 1. Old, brought in, or badly mended

**a**: the code was there at the earlier reading, and no mend had aimed at it. **b**: a mend or a late addition brought the behavior. **c**: a fault of the same promise had been found and its mend left this case.

| Later reading | Checkers | Serious | a | b | c | a per checker | P, L or F in likely use |
|---|---|---|---|---|---|---|---|
| capture 2 | 2 | 4 | 2 | 1 | 1 | 1.0 | 1 |
| capture 3 | 2 | 5 | 5 | 0 | 0 | 2.5 | 0 |
| capture 4, after the one-holder step | 3 | 7 | 7 | 0 | 0 | 2.3 | 4 |
| acquisition 2 | 2 | 3 | 2 | 0 | 1 | 1.0 | 3 |
| acquisition 3 | 2 | 3 | 2 | 0 | 1 | 1.0 | 1 |
| docket 2 | 2 | 8 | 4 | 2 | 2 | 2.0 | 0 |
| docket 3 | 3 | 5 | 2 | 0 | 3 | 0.7 | 0 |
| signing 2 | 2 | 6 | 6 | 0 | 0 | 3.0 | 3 |
| signing 3 | 2 | 8 | 4 | 0 | 4 | 2.0 | 2 |
| **All nine** | 20 | **49** | **34** | **3** | **12** | 1.7 | 14 |
| docket, old, 2 and 3 | 4 | 8 | 1 | 5 | 2 | | 3 |

- **Sure of (a) against (b):** blame puts the lines of nearly all 34 in the first build. Less sure of (a) against (c), which turns on what counts as the same promise; the agenda (acquisition 2 and 3) and the docket's arrivals could be argued either way.
- **The one-holder step brought in none** of capture 4's seven. But three of the seven were facts with two holders that the step had not listed. It helps only as far as its list goes.
- **At least six of the docket's later faults** stood already in the old docket's code (`923b092d`), so its first two later readings had passed them too: docket 2 H1-1, H1-3, H1-4, H2-1; docket 3 H1-2, H2c-2.
- **15 of 49 come from mends** (b and c), and 7 of 8 in the old docket. A mend is where a further look pays most for each line read.

## 2. Falling, level or rising

- **Old faults by reading (a only):** capture 2, 5, 7; acquisition 2, 2; docket 4, 2; signing 6, 4. By checker: second readings 1.75, third 1.4, the one fourth 2.3. Capture doesn't fall, acquisition is level, the docket and signing fall by two each, which is within chance. **Over all: level, as far as nine readings can show.**
- **How many are left can't be estimated.** An estimate needs two independent readings of the same text. There is one such pair (docket 3, H2 and H2c: two faults each, one shared), H2c had seen the title of H2's probe for that very fault, and three distinct faults carry nothing. Between readings the text, the number of checkers, what they were told and what they marked as serious all changed. Checkers of one kind also tend to miss the same things.
- **What can be said:** some are left in each package, almost surely, since no later checker of 24 came back with none. "Few" isn't supported for any of them.

## 3. One scale for all

**P** private or withheld matter reaches somebody; **L** lost or wrongly recorded for good; **F** told something false, or a duty ends silently; **R** refused or stuck, seen, and can be tried again or worked around. Where two fit, the one that does the most harm. **Likely**: the act is used as meant and at most one ordinary circumstance is added. "No" needs two uncommon ones, or a failure at the wrong moment.

| | All | P | L | F | R | Likely | of them P, L or F |
|---|---|---|---|---|---|---|---|
| Marked serious by checkers | 75 | 15 | 11 | 37 | 12 | 32 | **27** (7, 5, 15) |
| of these, in the four packages now waiting | 62 | 8 | 11 | 33 | 10 | 26 | **22** (3, 5, 14) |
| All serious, mine and the raised included | 89 | 18 | 12 | 44 | 15 | 38 | **33** (9, 6, 18) |
| Later readings only | 49 | 6 | 7 | 26 | 10 | 18 | **14** (1, 3, 10) |

- **About a third (27 of 75) stay P, L or F in likely use.** Moderately sure: the group is mostly plain from the report, the likelihood is a guess about teams that don't exist yet.
- **But 67 of 89 would be noticed by nobody** at the time, and 30 are P or L. An unlikely one of these is no comfort when it happens.
- **The number of likely P, L or F is no measure to stop by either.** Capture's third reading had none and its fourth had four.

## 4. Kinds of cause, and the cheapest way to find them

| Kind | All | What would most cheaply have found them (by my judgment) |
|---|---|---|
| A fact with two holders | 33 | design reading 29, sequences 2, type 2 |
| A slip in code | 17 | whole reading 11, type 4, sequences 2 |
| States spread over files | 14 | table of states with a test that walks it 11, sequences 3 |
| A rule of the canon missed | 12 | whole reading 6, design reading 3, sequences 2, table 1 |
| A gap in the contract | 10 | design reading 7, type 1, table 1, whole reading 1 |
| Order of steps, failure midway | 3 | table 2, sequences 1 |
| **All** | **89** | **design reading 39, whole reading 18, table 15, sequences 10, type 7** |

- **This is hindsight, and mostly guessing.** Firm: the cause itself in some two thirds of the rows, where the report shows two functions answering one question or a missing transition. Guessed: that the cheap way would really have caught it. The 39 for a design reading are an upper figure, since capture's own holder step missed three.
- **They cluster.** Which arrival a response came by: 8 faults over the docket's four later readings, old and new. Where an agenda's item begins: 3, one in every reading of acquisition. The life of a capture's request: 5 of capture's 6 faults of states. Where one fact or one machine has had two serious faults, a further reading of the whole is the wrong tool: that place needs its one holder or its table.
- **Only a whole reading finds about a fifth** (18), and slips lead there. They don't cluster, and nothing cheaper is in sight.

## 5. Beside what is on `main`

- **One reading is all that packages on `main` had:** 80 first checks by one checker each, mended, never read whole again.
- **What one reading leaves is known only from here.** The first reading of the four found 25 of the 74 serious faults now known (capture 5 of 21, acquisition 8 of 14, docket 6 of 19, signing 6 of 20), with two checkers and not one. So about two thirds would have merged unseen by `main`'s practice. `faults-splitting.md` found the like: one check found at most a quarter (9 of 45, 12 of 46).
- **`main` holds faults that are known.** `faults-on-main.md` lists 26 (3 of private matter, 5 of loss); by its own note 15 are mended or were none, two more in part. Two of the old docket's first seven serious faults were gaps that contracts on `main` already had.
- **The old capture, acquisition and docket on `main`** were written by builders since compacted, whose work Bob doesn't trust (482). Merging the new ones replaces those.
- **The other way:** the new ones are larger (capture 748 KB of source against 545, acquisition 764 against 427), so there is more to be wrong, and their last mends are unread.
- **My view:** each of the four is better than the package it replaces. Fairly sure, for one reason: it had three or four readings and that one. That they are as good as a small package on `main` can't be said; nobody has read one of those twice.

## 6. The measure I recommend

**Merging:**

1. **Two whole readings by fresh checkers, in parts of a size one can read, and no third as a rule.** All that is found is mended, the small too (481).
2. **The mends are read, and nothing else,** by one fresh checker: each changed place, its likes in the package, and the promise it serves. This repeats until it finds nothing. It can end, since each round is smaller, which the whole readings can't show of themselves.
3. **Where one fact or one machine has had two serious faults,** its one holder is made, or a table of its states with one test that walks every transition, before the mends are read. The test takes a reading's place; it isn't added to one.
4. **The pull request says what is unknown:** how many readings, how many serious faults the last one found, and that more are likely.

**Before a first team uses it,** once and across packages: one reading by subject and not by package, of what can't be undone. Who sees what (limits, copies, orders, withdrawals), and what is destroyed or fixed for good (expunging, cutting, publishing). 30 of the 89 are P or L, and nothing is installed anywhere, so a fault that merges today harms nobody until then. This is a new check, so it is Bob's to approve (447).

**For the four in hand:** no further whole reading. Read the last mends (226 changed lines in capture, 280 in acquisition, 363 in the docket, 456 in signing; contract and source). For capture first make the table of a request's states. For acquisition give the agenda's items their holder first, as 501 has it.

**Cost.** A whole reading takes two or three checkers; the two whose size is recorded used 399,000 and 447,000 tokens. Reading some hundred changed lines with their surroundings should cost a small part of that (a guess). What is given up is what a further whole reading brings: by these figures three to eight serious faults each time, about a third of them likely to do harm.

**The strongest argument against it.** Every whole reading so far, the fourth included, has found serious faults, and capture's fourth found more than any before it, four of them likely to do harm. So by this measure we merge packages that we have good reason to believe hold serious faults, and we stop looking just where looking still pays. Bob's words in 481 are "get rid of all that we don't KNOW to be solid", which is more than "nothing merges with a known fault". My answer is that no measure on offer gives that knowledge: a clean reading, had one come, would show one lucky reading, not a solid package. The same tokens find more at the end, by subject, over packages that are joined. But that is a judgment. Since it touches the spirit of his rule, it belongs before him as a question under item 494.

**What would change my mind:** if the reading of the mends again finds serious faults that the mends brought in, in two of the four packages, the mending is the trouble and this measure doesn't hold.

## Every serious fault

Seen, undone: whether somebody would notice, and whether it can be put right afterward. The last column is a guess wherever it isn't "two holders" with "design" or "states" with "state table", and an informed one there.

| Reading | Id | Fault | Class | Group | Likely | Seen, undone | Kind | Cheapest finder |
|---|---|---|---|---|---|---|---|---|
| docket, old 1 | 1.1 | a name with a hyphen can't be filed | first | R | yes | yes, yes | slip | sequences |
| docket, old 1 | 1.2 | words of a limited filing open with its redacted copy | first | P | yes | no, no | canon rule | design |
| docket, old 1 | 1.8 | a waiting withdrawal doesn't hold a response (raised by the tracing) | first | P | no | no, no | contract gap | design |
| docket, old 1 | S1 | an item naming a hidden project; the reader loses the whole page of items | first | F | no | no, yes | canon rule | whole reading |
| docket, old 1 | S2 | a court order misses the document's other form | first | P | yes | no, no | two holders | design |
| docket, old 1 | S3 | an order by the copy's digest leaves the editions' words | first | P | no | no, no | two holders | design |
| docket, old 1 | M1 | why an address stays visible is asked and never kept (raised by the tracing) | first | L | yes | no, no | slip | whole reading |
| docket, old 2 | H1-1, H2-1 | a neighbor's withdrawal ends the subject's response | b | F | no | no, yes | two holders | design |
| docket, old 2 | H1-2, H2-2 | an old withdrawal ends a new letter | b | F | yes | yes, yes | two holders | design |
| docket, old 2 | H1-3 | a web capture of the same bytes lifts the hold of a withdrawal | b | P | no | no, no | two holders | design |
| docket, old 2 | H2-6 | an order without its copy is refused | a | R | no | yes, no | two holders | design |
| docket, old 3 | R1-1 | a neighbor's withdrawal again, by an item's arrival | b | F | no | no, yes | two holders | design |
| docket, old 3 | R1-2 | a withdrawn response is prepared, by a pulled arrival | b | P | no | no, no | two holders | design |
| docket, old 3 | R2-1 | an order by an entry or a file misses the other form | c | P | yes | no, no | two holders | design |
| docket, old 3 | R2-2 | deleting as a court ordered lifts the order | c | P | yes | no, no | two holders | design |
| capture 1 | H1-1 | what is stated of a second bringing is lost | first | L | yes | no, no | canon rule | sequences |
| capture 1 | H1-2 | a chosen archive save is dropped at a second sighting | first | F | yes | no, yes | states | state table |
| capture 1 | H1-3 | the copy's own failure is recorded as the source's | first | L | no | no, no | states | state table |
| capture 1 | H2-1 | a redacted copy tells who received the original | first | P | yes | no, no | canon rule | design |
| capture 1 | H2-2 | an archive no longer counts as holding a removed file | first | F | no | no, yes | two holders | sequences |
| capture 2 | H1-1 | one member's withdrawal ends the parts another waits for | a | F | no | no, yes | states | sequences |
| capture 2 | H2-1 | no edge to what came signed in or was brought | a | F | yes | no, yes | two holders | design |
| capture 2 | H2-2 | a waiting file's pieces go with a purge | c | L | no | no, no | order | state table |
| capture 2 | H2-3 | a cut reaches another's receipt of the same instant | b | L | no | no, no | contract gap | type |
| capture 3 | H1-1 | an address with a line break is asked and never filed | a | R | yes | yes, yes | two holders | type |
| capture 3 | H1-2 | an upload whose address holds a login is never filed | a | R | no | yes, yes | two holders | type |
| capture 3 | H2-1 | attestations told as missing to who sees another home | a | F | no | no, yes | canon rule | whole reading |
| capture 3 | H2-2 | "still held" points at the wrong document | a | F | no | no, yes | two holders | sequences |
| capture 3 | H2-3 | a cut document stays in the longer address's folder | a | P | no | no, no | slip | whole reading |
| capture 4 | H1-1 | an hour without a browser ends the capture as a "shell" | a | F | yes | no, yes | states | state table |
| capture 4 | H1-2 | an over-large file told by its compressed size | a | F | yes | yes, yes | slip | whole reading |
| capture 4 | H1-3 | each look at an archive's address is logged as the first | a | L | yes | no, no | two holders | design |
| capture 4 | H1-4 | a refused login takes the run's public request | a | F | no | no, yes | states | state table |
| capture 4 | H1-5 | cut-off calls add up across whole ones | a | F | no | no, yes | states | state table |
| capture 4 | H2-1 | a limited document's part is opened by who doesn't hold it | a | P | no | no, no | two holders | design |
| capture 4 | H3-1 | a cut address stays in, and spreads from, the run's request | a | P | yes | no, no | two holders | design |
| acquisition 1 | H1-1 | an OCR layer is told as the document's own text | first | F | yes | no, yes | two holders | design |
| acquisition 1 | H1-2 | the same for a PDF read a page at a time | first | F | yes | no, yes | contract gap | design |
| acquisition 1 | H1-3 | pages never opened told as having no links or pictures | first | F | no | no, yes | two holders | design |
| acquisition 1 | H1-4 | a copy made during a reading again loses who asked, and the tier | first | L | no | no, no | states | state table |
| acquisition 1 | H2-1 | a stopped transcription is told as a finished one | first | F | yes | no, yes | states | state table |
| acquisition 1 | H2-2 | an agenda's files tied across a page nobody read | first | L | yes | no, yes | two holders | design |
| acquisition 1 | H2-3 | text past the reader's bound told as naming nothing | first | F | no | no, yes | two holders | design |
| acquisition 1 | H2-4 | a telephone number or street handed on inside a quote | first | P | yes | no, no | canon rule | whole reading |
| acquisition 2 | H1-1 | words of a picture on a hidden slide told as shown | a | F | yes | no, yes | slip | type |
| acquisition 2 | H1-2 | a whole web page told as read in part | a | F | yes | yes, yes | two holders | design |
| acquisition 2 | H2-1 | an agenda item without its own line takes the whole page | c | L | yes | no, yes | two holders | design |
| acquisition 3 | H1-1 | a reading begun again and failed empties the text that stood | a | F | no | yes, yes | states | state table |
| acquisition 3 | H2-1 | an agenda file goes to the item before | c | L | yes | no, yes | two holders | design |
| acquisition 3 | H2-2 | pages nobody read told as differing | a | F | no | no, yes | two holders | design |
| docket 1 | H1-1 * | an expunged name matches everybody: the next is "filed already" | first | R | no | yes, no | slip | sequences |
| docket 1 | H1-2 * | a refused filing takes the item out of the inbox | first | F | no | yes, yes | order | state table |
| docket 1 | H1-3 * | a filing whose name or grant an order withholds can't be restated | first | R | no | yes, no | states | state table |
| docket 1 | H2-1 * | "not fetched signed in" once the original is expunged | first | F | no | no, no | slip | type |
| docket 1 | H2-2 * | a hidden link refuses a restating, and shows itself | first | R | no | yes, no | canon rule | whole reading |
| docket 1 | H2-3 * | what a hold stopped may never be tried again | first | F | no | no, yes | states | state table |
| docket 2 | H1-1 | a letter with the bytes of the team's redacted copy can't be filed | a | R | no | yes, no | contract gap | design |
| docket 2 | H1-2 | in a copy put back an old withdrawal ends a new response | b | F | no | no, yes | states | sequences |
| docket 2 | H1-3 | a response in place of a receipted statement is refused | a | R | yes | yes, no | slip | whole reading |
| docket 2 | H1-4 | no response to a deleted edition can be filed as the subject's | c | R | yes | yes, no | contract gap | design |
| docket 2 | H1-5 | a register's part told as supplied by nobody | c | F | no | no, no | slip | type |
| docket 2 | H2-1 | a purged copy's words open to who sees the original | a | P | no | no, no | canon rule | sequences |
| docket 2 | H2-2 | in a copy put back a claim's reason can't be expunged | a | R | no | yes, no | states | sequences |
| docket 2 | H2-3 | a response restated as another's keeps the first one's link | b | L | no | no, yes | slip | whole reading |
| docket 3 | H1-1 | a neighbor's withdrawal again, by the only arrival | c | F | no | no, no | two holders | design |
| docket 3 | H1-2 | a grant an order withholds: its holder's letters can't be filed | c | R | yes | yes, no | contract gap | state table |
| docket 3 | H2-1, H2c-1 | a giver corrected later: a withdrawn response may be published | c | P | no | no, no | two holders | design |
| docket 3 | H2-2 | a copy made of two originals is refused for the second | a | R | no | yes, yes | slip | whole reading |
| docket 3 | H2c-2 | restating on a limited copy takes an owed filing out of sight | a | F | no | no, yes | canon rule | design |
| signing 1 | H1-1 * | a disclosure never closes what it answers | first | F | no | yes, no | canon rule | state table |
| signing 1 | H1-2 * | no warning of a person named in the origin | first | P | yes | no, no | slip | whole reading |
| signing 1 | H1-3 * | "a cleaned copy goes" where the file itself goes | first | F | yes | no, no | slip | whole reading |
| signing 1 | H1-4 * | an address without its scheme isn't told as leading to the original | first | F | yes | no, no | slip | whole reading |
| signing 1 | H2-2 * | an item names a document its reader can't see | first | P | yes | no, yes | canon rule | whole reading |
| signing 1 | H2-3 * | owners get no item when a cited document is expunged | first | F | yes | no, yes | states | state table |
| signing 2 | H1-1 | an undisclosed conflict read as disclosed | a | F | no | no, no | contract gap | design |
| signing 2 | H1-2 | "no copy apart" where that couldn't be looked for | a | F | yes | no, yes | contract gap | design |
| signing 2 | H2-1 | "compared" said where nothing was compared | a | F | yes | no, yes | slip | type |
| signing 2 | H2-2 | "not refused" said of material refused by its bytes | a | R | no | yes, yes | two holders | design |
| signing 2 | H2-3 | the same signed entry sent twice: "refused", though public | a | F | yes | yes, yes | order | sequences |
| signing 2 | H2-4 | a reason expunged by who may not see its document | a | L | no | no, no | two holders | design |
| signing 3 | H1-1 | an entry on unseen conflicts closes one that was seen | a | F | no | no, no | contract gap | design |
| signing 3 | H1-2 | "nothing untold" though a copy of a copy is | c | F | no | no, yes | contract gap | whole reading |
| signing 3 | H1-3 | stood "as signed" judged at the publication | c | F | no | no, no | slip | whole reading |
| signing 3 | H2-1 | who is told of a deletion is worked out twice | a | F | no | no, no | two holders | design |
| signing 3 | H2-2 | other holders of an unlawful photo aren't told | a | F | yes | no, no | two holders | design |
| signing 3 | H2-3 | "not refused" said again, by the text or a covered copy | c | R | no | yes, yes | two holders | design |
| signing 3 | H2-4 | "deleted from what was published" said of what never was | a | F | yes | no, yes | slip | whole reading |
| signing 3 | H2-5 | a digest lets an expunged name be found by trying | c | P | no | no, no | canon rule | whole reading |
