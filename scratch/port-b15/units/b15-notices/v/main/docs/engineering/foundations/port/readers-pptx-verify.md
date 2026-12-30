# Verification: unit D, the PowerPoint reader

Read against the canon, the contracts and the four standards groups. The builder's tests were not rerun; every result below is from probes run in plain Node outside the repository, except where it says "by reading". Paths are under `packages/found/formats/`.

## Findings

| Id | Severity | Where |
|---|---|---|
| V1 | defect | `src/pptx/deck.ts:143-144` |
| V2 | defect | `src/pptx/structure.ts:148`, `:37`; `src/pptx/index.ts:20-22` |
| V3 | defect | `src/pptx/slide.ts:151-160` |
| V4 | defect | `src/pptx/index.ts:81-90`, `:57-66` |
| V5 | defect | `src/pptx/structure.ts:149-150` |
| V6 | defect | `src/pptx/structure.ts:81-84` |
| V7 | defect (minor) | `src/pptx/slide.ts:129-132` |
| V8 | gap | `src/pptx/deck.ts:226-228` |
| V9 | gap | `src/pptx/slide.ts:112-128`; `contract.ts`, `Unit.hidden` |
| V10 | gap | `src/pptx/slide.ts:112-128`, `:144-146` |
| V11 | gap | `test/pptx.test.ts` |
| V12 | standard | `CLAUDE.md:31`, `:33`; `src/units.ts:163-165`; `src/pptx/side.ts:22`, `:28`, `:33`, `:39` |

**V1. An entry of the deck's list lost to an over-long tag renumbers every slide after it.** `readOrder` rejects a list only for `markup-unterminated`. A `<p:sldId>` over `limit.xml.tag` is read as text, so its slot vanishes, and the list is still taken as whole. *Evidence:* three slides, the first `sldId` carrying a 70,000-character attribute: slide b is given as `slide 1`, slide c as `slide 2`, slide a has no number, and `facts.slides` is 2. The only statement is `tag-over-limit` on the main part. A true citation of slide 3 is then refused as past the deck. *Breaks:* the file's own rule (a slot counts whether or not its slide is found, `deck.ts:210`; a short list is not taken, `:111-112`), `UnreadCode` `slide-order-unread`, `vf3zdg`, `5fyehr`. Any `tag-over-limit` in the main part must make the order unread.

**V2. A deck whose units are all read has its structure refused as over the limit.** The sections each count alone, so that a deck "is never refused for the number of its slides"; `readStructure` keeps one `Gathered` for all slides, links, notes, authors and comments. *Evidence:* three slides, each with notes of 100,000 empty paragraphs and one of words: `units` answers all six units and nothing unread; `structure()` answers `over-limit`, `limit.office.retained_objects`, 250,001. Each link is also counted twice, in `readSlideUses` (`slide.ts:206`) and in `linksOf` (`structure.ts:37`), so by reading about 125,000 links are enough. *Breaks:* the contract, where a `DocumentRefusal` is the whole document's; `63h1kb`. The two halves must agree on one rule.

**V3. Shapes left open are kept without a count.** `ShapeCount.standing` grows by one for each nested shape element and nothing in `Gathered` counts it. *Evidence:* one slide of 90 MB of `<a:sp>` never closed, a file of 132,640 bytes: the heap peaks at 500 MB. The same size of `<a:sp/>` peaks at 62 MB and of another unclosed element at 48 MB. It is answered as read. A Worker has 128 MB. *Breaks:* the contract's head ("every size and count read from them is bounded by a limit of `found/runtime-limits`"), `kr2j97`'s aim of running on Workers. Count each open shape as an object, in both readers of a slide.

**V4. Pieces after the slides read slides again, with no bound by the piece.** What a slide told is kept only in memory (`known`). In a document opened again at a cursor, `boxes()` scans every slide for text boxes, and `hides()` scans the slides that notes or comments hang on.
- *Evidence, boxes:* 40 slides and no text box, one unit a piece, opened again each time: pieces 1 to 40 read about 25 KB each; piece 41 reads 1,000,989 of the file's 1,005,845 bytes and answers no unit. For the largest deck that is up to 100 MB of markup in one step, and as `boxes` states `bytes: 0`, `through` stands at `total` meanwhile.
- *Evidence, notes:* notes hanging on 60 hidden slides and cut in three runs: each run's piece reads 1,663,550 bytes, more than the whole file (1,526,704), so the cost is runs times slides.

*Breaks:* the `UnitsCursor` promise ("a later piece reads its own bytes and not the file from its start") and `PieceBudget`'s purpose. The report's decision 2 says that a slide with boxes is scanned twice; it does not say that reopening scans those with none.

**V5. `structure()` does not state the parts it lacks.** It begins from the relationships that could not be read and leaves out `deck.unread`. A slide that is present and damaged is stated in both answers; one that is missing only in the units. *Evidence:* a deck whose second slide, first slide's notes and first slide's comments are absent from the package gives `structure().unread` `[]`, with an envelope that is empty and links that may be short. With no order, `facts.slides` is `null` and `unread` is `[]`, so no reason is given. By reading, a comment whose author the authors part does not hold, or whose authors part is absent, has a `null` author and no statement either. *Breaks:* `8ghvb1` (stated with its reason); the contract's `Unread` ("never left out silently") and `structure()` ("neither needs the other").

**V6. Links in notes, masters and layouts are listed only when external.** A jump to a slide, or a link naming a relationship that is not there, is neither listed nor stated outside a slide. An address linked twice in notes is one link, though on slides it is one at each use. *Evidence:* notes linking to slide 2, to one web address twice and to a missing relationship give a single `deferred` link and `unread: []`. *Breaks:* `2c79mb` (every link is put in a partition); the contract's `DocumentLink`. The old reader dropped the internal ones too.

**V7. A paragraph left open in a text box is given as the slide's body.** At a shape's end the shape is let go while the paragraph in hand is not ended, so its words are added to whatever shape stands open later. *Evidence:* a text box holding `<a:p><a:r><a:t>Boxed</p:sp>`, then a shape with "next", is one body unit "Boxed\nnext", no `text-box`, nothing unread. *Breaks:* the contract's `text-box` ("in no other unit"). Only damaged markup reaches it. End the paragraph before the shape closes.

**V8. A slide taken out of the deck is given as the document's own text, unmarked.** A slide part the order does not reach, where the order was read whole, is a `body` unit, not hidden, and nothing is stated. *Evidence:* a deck of one slide with a stray `ppt/slides/deleted.xml` gives "withdrawn words" as `body`, `hidden: false`, `unread: []`. Its place is a `doc-part` whose element is `slide`; nothing says that the deck does not show it. The text must be read (`x48v7a`), but `body` is "the document's own running text", and the envelope is what the file holds and does not show. *Breaks:* `pzyr5w`, `vkfdk1` ("what was hidden"). The contract settles the place and not the standing: a question for the coordinator. The old reader also said nothing in the unit, but gave it `slide: null`.

**V9. Words in a hidden shape are given as shown.** `hidden="1"` on a shape's `cNvPr` (PowerPoint's Selection Pane) is not read. *Evidence:* a visible shape and a hidden one give one body unit "seen\nsecret", `hidden: false`, an empty envelope, nothing unread. *Breaks:* `vkfdk1` ("what was hidden"), `k0f1cb`. The contract names only hidden slides and sheets, so it needs a contract item or a stated `Unread`. The old reader did not read it either.

**V10. Two kinds of text are left out with no statement.**
- A picture's or shape's alternative text (`descr`): a picture described "A map of Oakland showing parcels" beside words gives no unit, no field and nothing unread.
- A slide that is a scan with its slide number: the number field makes the text "7", so the picture is not stated unread. Decks of scanned pages usually carry one.

*Breaks:* `x48v7a`; the contract's `Unread` ("never left out silently"). The second follows the letter of `picture-unread` ("a place whose only content is a picture") if the place is the slide, and not if it is the picture's shape, which the code itself gives as the place.

**V11. Behaviour with no test.**
- Notes and handout masters as `master-text`: the change adds the promise to the contract, and removing both from `MASTERS` and `MASTER_KINDS` (`deck.ts:152,154`) would pass every test. The behaviour is right today (probed).
- `tag-over-limit` in the main part or on a slide (V1), and `part-partly-decoded` on a slide and its effect on `facts.shapes`.
- A refusal by limit from `structure()` (V2), and `decoded_chars` for a deck in either half.
- The work of a piece opened again (V4): the pieces test compares answers only.
- A comment on a hidden slide being `hidden`.

*Breaks:* `2nzkzj` (a promise the contract makes), `gjgwft`.

**V12. The package's own notes are now false.** `CLAUDE.md:31` and the comment at `src/units.ts:163-165` say that one `PartPlaces` is kept for a whole document; `side.ts` makes a new one for each place, and `slideOf` (`deck.ts:87-92`) makes a `doc-part` place with none. `CLAUDE.md:33` says that one `Gathered` is kept for a document. No two places collide today, since the names differ within a part. *Breaks:* `253mer`, `rgtx4a`. The report hands on the `Gathered` line and the element strings, not `PartPlaces`; `CLAUDE.md` and `src/units.ts` are the spine's.

## Looked at and found sound

Slides in declared order and never by file name; hidden slides by either mark; notes apart from slides in unit, place and envelope; text boxes once, in groups too; one branch of `mc:AlternateContent`; both comment forms; repeated slots; case and escapes in part names; truncated and encrypted files (`format-differs`, with `eocd-not-found` and `legacy-office`); pieces equal to the whole; no module state, clock or randomness; every refusal a code; nothing brought from the old code that the contract excludes; comments and citations in form. Biome is clean on `src/pptx`.
