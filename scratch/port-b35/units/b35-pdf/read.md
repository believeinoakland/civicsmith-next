# Unit A of item 1435, read (2 January 2027)
Outcome: SOUND, with two mends. Whole diff read against main before landing.md and left.md.

## Mended (9ded18b393; comments alone in b236be2f4b)
1. **Time, hostile (weighs).** `hasWords` in formats-pdf src/laid.ts went through an annotation's whole text without counting it. `textIn` keeps a text it has read, so each further annotation that names it cost a few units whatever its length: some 100,000 annotations naming one long blank `/Contents` (or `/V`, or an array of blanks) would have run for minutes to hours inside one range. The characters looked through now count toward the bound on the work. One case in laid.test.ts.
2. **Nonsense where it read right.** "Single bytes unless Type0" took in fonts with no `/Subtype`, or an odd one (a CIDFont named directly), whose two-byte map was followed until now. `Type1`, `MMType1`, `TrueType` and `Type3` are single bytes; any other is read by its map, as before. One page more in the font case.

## Looked at, nothing to mend
- **Read or blank though unread:** no new way found. Every failure in `laidWords` ends in the mark. Left: encrypted papers, looks that are a picture alone (told in landing.md). A `/V` or `/Contents` that refers to an object that isn't there is not told unless the look shows words: rare, and the sentence "what can't be reached is told" is of annotations and their looks.
- **Text worse:** no. Tier 2 takes a page by the unchanged rule.
- **A reader that can't win, round and round:** `mayBeWon` and `tier2Wins` rest on the same `admittedBy`, so nothing is asked that could never win. Halves end at one page. A laid mark alone is settled.
- **A page with text and a bare picture mark and a counted code** still sends its range; it may be won, and is not owed without a worker. As the paper.
- **work.test.ts, second case:** in both readings the links' part has spent its bound before `laidWords`, which then throws at its first step. Nothing more is parsed; the bound of 200 MiB holds.
- **A whole reading whose bound is spent** marks every later page, those without annotations too. `readPdf` whole is used by redaction and renditions, which read no marks. A range doesn't: the page begins a range of its own with a bound of its own.
- **Cost of a range:** links and annotations share one bound (32 MiB and 128 times the file), so a range may end earlier, never without a page. In a page cut out, up to 200 annotations are read through `FileSource`'s windows of 1 MiB, last of all.
- **`isLaidOn` (page-source):** a page with more than 200 links is told as laid on. As `images.ts` judges; leans toward telling.
- **`RangeAt.needed`:** `readState` checks form and digest, not fields; an older state keeps it through the spreads and nobody reads it. An older hand at the PDF worker lands as before. `FORM` rightly stays.
- **`costsWords`:** `textSha256` is of the page's exact text, null for none and for a page half landed, and halves are left out of `heldWords`. The same digest is the same words; pictures' words are carried over apart, as for a page read. No old case expects "stays" over identical words.
- **find.test.ts, four fonts:** the 1,600 "x" begin a line of their own and the pattern has no end mark; the maps are made anew as often as before, so the bound is spent as before.
- **Contracts:** each changed sentence holds. Shown words: "because its letters could not be made out" on a page with a stamp alone is not apt; unit C has it.

## Runs
- `pnpm check` of the three packages, once: 18 tasks ran, 0 failed, 1.1 minutes. Types of formats-pdf and reading before it; biome ci clean (26 files).
- `pnpm once` of redaction's find.test.ts ran NOTHING: "passed already". The record counts a contract's items, not the code behind them, and find.test.ts uses `readPdf`, whose type is as it was. So that case is held by reading alone (find.ts takes its words from its own walk and only adds from `readPdf`; `isCutShort` rests on the bound, spent by the maps). The refusal was left standing.
- Needless runs: none.
