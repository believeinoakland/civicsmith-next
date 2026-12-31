# n8qqnrppr: the texts of a passage's place. Paper, 31 December 2026
Read in /home/user/read-provision at 95cca86afa. No code written, no test run. The counts are a script's (count-made-up.mjs beside this, 8 s, reads the source only).

## Short
- **Build step A, in found/passages: `readExtent` keeps a `ref` only if the place's own other fields bear it out, and else writes it anew.** About 60 lines there, and one or two in each of five packages that keep what was sent and not what was read. No type changes, no kept row is touched.
- **The trap is small.** 83 packages use found/passages and 35 call `readExtent`, but only 7 have a test helper whose `ref` disagrees with its own page: one line each. About 15 suites, not 53.
- **Step B (`element`, `name`, `part`) isn't in found/passages' reach.** It needs one new question to intake/text, asked by slice/content's passage reader. Its own landing, or a notice.
- **Not urgent, but before the first real AI run for a team.** Today only a hand-made request by a signed-in member can do it, and members can write free words elsewhere under their name. The harm that is new: the words carry nobody's name.

## 1. Which texts are free
| Text | Kind | Held today | From the other fields? |
|---|---|---|---|
| `ref` | all ten; also inside an envelope's `at` | not blank, nothing else | **yes** |
| `sheet` | sheet-cell, sheet-range | to the workbook's list. `undetermined` only where no facts are held (a source cited and never captured, a reading without facts) | no; bounded, but for that |
| `part` | doc-part, envelope, image in a file | to the file's list where held. A doc-part or an envelope item of a **PDF** passes the kind check with no list, so any words pass | no |
| `element` | doc-part | never (`part_elements`) | no; readers' own names vary too much for a pattern (a page style's name, a sheet's, a note's id) |
| `name` | envelope | never (`envelope_items`). No reader writes one: all give `null`; only a core property must have it | no |

Numbers (`n`, `run`, a rectangle where no page box is held) are unbounded too. They can't hold words; left.

**What `undetermined` does today:** the place is admitted and kept, marked `unchecked` with level and reason; a page adds a doubt beside it and still says the text. Canon g89895 requires the admission, so refusing every undetermined place would need a fold.

## 2. Who writes them
| Writer | What it writes in `ref` |
|---|---|
| Readers (formats, reading, intake/text) | `page 3`, `p. 3`, `¶4` (no run told), `slide 2`, `Fees!B2`, `table 1, B2`, `image on page 1`, `image 3f2a…`; a doc-part's = its `element`, in a deck `slide 3 (notes)` |
| Pages | the reader's place, handed back; or `page 3`, `table 1`, `the document`, `document`: all borne out |
| slice/content | **already works it out** (`refOf`, src/places.ts:46, applied in `parsePlace`): nothing the caller wrote is kept, and a sheet or part is named only if the file is known to hold it. So a piece of content has no free `ref` |
| intake/interpretation | the reader's; for an agenda's link `p. 4 · 5.A`, the item's number added (filing.ts:131) |
| The substrate packages' acts and proposals (member, AI run, hand-made request) | **whatever is sent**. These are the hole |
| Copies put back | rows as they were; no door is passed |
| Another team's case file | that team's words, under its signature; slice/case-document checks the shape and changes nothing |

**Two sorts of door.** Most keep `read.extent`, so a change in `readExtent` reaches them. **Six only ask `.ok` and keep what was sent:** substrate/ties, entities, time, calendar (`asJson(value.extent)` in src/shapes.ts), slice/registers (src/settling.ts:135, a standing's `place`), slice/action-dates (src/basis.ts:38, **Port #40's**). The notice and the table don't say this: with `readExtent` alone changed, these six would still keep the invented words.

**Beside this:** slice/looks (src/shapes.ts:88) takes any JSON as a passage's extent, held to no grammar. Its tests use extents that are none (`{page: 1}`), so it is a flaw of its own: raise a notice.

## 3. Who is told what
| Where | Today | After A | After A and B |
|---|---|---|---|
| ui/subjects (parts, choosing, due-date, timeline, person-says), ui/matter plan-dates, ui/case review-file | the sent `ref` as the passage's name | borne out or worked out | same |
| ui/published and the case document: "labeled {label}" | content's own `ref` for pieces; a rule's passages (`readAt`) carry a substrate `ref` | that one mended too | same |
| The same two: "element {element} of {part}", "named {name}" | as sent | **as sent** | only what the reader gave |
| Answers of an op, exports, what an assistant reads: the whole extent as JSON | all five texts | `ref` mended, the rest as sent | only what the reader gave, or a place in a source nothing was read of |
| Kept rows | as kept | **as kept** | as kept, but see decision 5 |

## 4. The change
**A. found/passages, src/extent.ts, in `readPlain`** (so an envelope's `at` has it too):
1. `ref` missing or blank is refused as before (tests and canon ca9j12 hold).
2. `borneOut(ref, extent)`: is it one of the forms the readers, pages and slice/content write for exactly these fields? A closed list per kind, about 25 lines: `page N`, `p. N`, each with `, region` or a run's `, part N`; `the document`, `document`, `the whole document`; `S!C` or `C`; `¶N`; `slide N`, `slide N, shape M`; `table N`, `table N, C`, `C`; `image`, `image on page N`, `page N, image`, `image <first 12 of part>`; `envelope: comment at ¶N` and its like.
3. A doc-part's `ref` is borne out only if it equals an `element` of a numbered form (`¶4 (picture)`, `slide 3 shape 2`, `footnote 3`, with `(notes)`, ` #2`, `, part 2`). Otherwise the free `element` would simply be told as the name.
4. Else the worked-out form is written, in the readers' spelling. For a doc-part or an image in a file: `part`, `image`, with nothing of the free text.

**The five keepers of ours:** `extent: read.extent` in place of the JSON sent. The rectangle's corners are then ordered and nulls dropped, as elsewhere. action-dates: a notice to Port.

**B. `element`, `name`, `part`:** intake/text offers `placeStands(text, document, place): boolean | null` (it has the parts: `unitsAt`, `envelopeAt`; no call's sight needed, as `citedFacts` needs none). `passageReader` in slice/content asks it for a doc-part or envelope place of a document that was read, and answers `extent_outside` with the field on `false`. An existing code and shape; the bound can then be checked, so g89895 holds without a fold. What stays open: a source nothing was read of.

## 5. Seals, fingerprints, equalities that take a place
| Taken over | Holds `ref`? | After A |
|---|---|---|
| `canonicalExtent`, content addresses | no | unmoved |
| A signed or published case: its text prints the label; its digest covers it | yes, frozen | **unmoved**: `document-shape.ts:243` only checks and returns no new extent; nothing re-reads a frozen one |
| `unit.place.ref === extent.ref` in ui/subjects (parts.ts:598, 630; standard.ts:475) and ui/matter (things.ts:491) | yes | unmoved, because borne-out forms are kept as sent. **Rewriting every `ref` to one spelling would break these** ("begins with these words" said wrongly) |
| Whole-passage keys: obligations `passageKey`, bias `passageKey`, time `sameAttestation` and `sameRelation`, datasets' `extent`, norms `sameJson` | yes | new against new: the same. New against an old row whose `ref` isn't borne out: they differ, so a second attestation, or a passage judged anew in an edit (refused if its document isn't in use now). Only rows with invented words or an odd old form |
| Case-checks `asCovered`, case-judging `sameJson` | yes | both sides are content's: unmoved |

Not followed to the end: the fingerprints that substrate/analysis takes of a calculation's inputs. For borne-out refs nothing changes; the builder looks at the rest first.

## 6. The trap, counted
- 570 places written out in tests; about 280 surely fit their fields. Most of the other 290 are in found/* or in fake readers' units, which never pass `readExtent`.
- **Helpers that disagree with their own page, in packages whose door keeps what it read or will:** `onPage` writes `page ${page}` for index `page` in time, calendar, money, money-sums, organisations, people; `region` in contracts writes `page N, top`. Mend: `page: page - 1` in the helper (a search found no case that calls it with 0), and `, region`. **7 lines.** Not `page ${page + 1}`: some 23 lines search the store for "page 7" after an expunging and would then look for the wrong words, and a search meant to find nothing would pass for the wrong reason.
- **Asserted after passing the door:** intake/interpretation parts.cases.ts:333 (`a picture`), 1 line. To be read, not run: slice/find (`whole`, `paragraph 1`), intake/text (`x`, ``), slice/registers evidence and files cases: at most 6 lines more.
- slice/content: 26 made-up places, none to change: its `ref` is worked out already. ui/*: made-up answers, no door.

**Suites for A: 15.** By the tool, 6: found/passages, ties, entities, time, calendar, registers. By hand (rule 6), 9: money, money-sums, organisations, people, contracts, intake/text, interpretation, find, acquisition. (ci runs those with a changed helper by itself.) The other callers have only borne-out places, or use the reading for a yes or no: no run. **For B: 2 more** (intake/text again, slice/content), and app/plane's types.

## 7. New cases, in one small file each
A, found/passages `ref.test.ts`: (1) for each kind an invented `ref` comes back worked out, and none of its words are in the answer; (2) every form in the list comes back as sent; (3) in an envelope's `at` too; (4) a doc-part's free `element` isn't told in `ref`; (5) two readings of one place share a canonical form. One case in each of the five keepers: the invented `ref` isn't in the row. B: an element the file doesn't have is refused, one it has is taken, a source nothing was read of stays undetermined.
**Lines:** A about 60 code, 90 tests, 15 changed. B about 40 code, 60 tests.

## 8. Decisions, worded as rulings
1. **`ref` is kept where the place's fields bear it out, and else worked out.** Against always working it out: one spelling, 10 lines fewer, but it breaks four equalities in pages, changes the names members know and brings the trap back. Against refusing: an honest caller with another spelling is turned away, and every made-up test breaks. Against not telling at the screens: some 14 places in six packages, and the JSON still tells.
2. **One function in found/passages, with no facts of the document.** slice/content's `refOf` stays: it has the facts and tells less. Two lists of forms then stand; the test of (2) names content's forms.
3. **Rows kept already are told as before.** No real AI has written one. Working them out at each read costs a change in some 20 packages, and what a hold or an expunging finds by its words would no longer match.
4. **A name lost:** an agenda link's `p. 4 · 5.A` becomes `p. 4` where substrate/ties keeps it (interpretation keeps its own); a cell note's `Fees!C4` becomes `part`. Taking them in would mean taking free text.
5. **B on its own.** A passage kept before is judged again by the same reader: one whose element a later reading no longer names would be told as outside, and no longer as undetermined. True, but it changes what members see, so it wants its own reading.

## 9. Worth building?
- **By a member through a page:** nothing to mend; pages hand back the reader's place.
- **By a hand-made request of a member:** any words, any length, shown to whoever sees the document, not cut for a home address or telephone number, and with no name on them. Real, but small: the same member can write notes and reasons.
- **By an AI's run:** words read in a limited document come out in a passage, and `FreeWords` counts them as none. That is the reason to build, and it needs a real AI at work.
- **So:** A when 15 suites fit, surely before the first real run; it needn't hold LE. B after it, before the same date. A alone closes what screens show as a name, not what the case page and the JSON tell. Neither touches what items 1306 to 1313 keep closed.
