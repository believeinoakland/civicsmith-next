# Unit 7, the paper read blind: READY TO BUILD with the changes below
1 January 2027. Read at 1d91eaa88 (claude/br-case-holds), paths under `packages/`. Nothing was run, no code changed. What stands here governs over paper.md; Arch's answer at the paper's end (a) governs over both. Where nothing is said here, the paper holds. My own list, made before the paper was opened, is `own-list.md`.

The way of the paper is right: judge the words in a place by one new question of `intake/text`, `nameOutside`, and never whether the place stands. Five things weigh (1 to 5).

## A. What weighs
**1. `intake/text/contract.ts` has 56 bytes left, and the paper adds some 16 lines to it** (99,944 bytes; the limit is 100,000, BUILDERS.md rule 1; paper §9 counts lines, not bytes).
Put the function into `src/cited.ts` beside `citedFacts`, not into a file `names.ts`, so that one import line serves both, and shorten two comments. The exact text is in `bytes.py` beside this file (it only counts, writes nothing): the contract then has **99,964 bytes**. In words:
- import `ExtentOutside` with the types of `found/passages`; import `nameOutside as nameOutsideImpl` in the line of `citedFactsImpl`;
- the comments of `CitedFacts` and `citedFacts` as `bytes.py` has them (what goes is the history of a rule, and who asks);
- `nameOutside` with a comment of two lines and the key `5fyehr` alone. `g89895` and `8ghvb1` stand in the code.
Count with `wc -c` after biome. claude/sm-b23-subjects2 changes this contract too (comments of `linesOf` and `passageText`, 99,944 there as well) and not these lines.

**2. In a PDF every name stays free, though the PDF was read** (paper §3 step 5, §11 case 7 "in a PDF without structure all pass"). `facts.parts` of a PDF is always `null`, `misfit` (`found/passages/src/bounds.ts:78`) admits a `doc-part` and an `envelope` in one, and `wasLookedAt` (`intake/text/src/missing.ts:381`) never says "whole". So `{kind: "doc-part", part: "Jane Doe", element: "confessed"}` would stand in the commonest kind of paper. Arch's answer leaves names free only where nothing was read.
No reader makes such a place in a PDF: `found/formats-pdf` has none, and `found/reading/src/machine/beside.ts:248` gives `envelope: []`. So nothing is uncertain. In `nameOutside`, first, once a text stands: `facts.container === "pdf"` and the kind is `doc-part` or `envelope` -> outside, field `part`, the value as sent, figure `null`. Do it there and not in `misfit`, or kept rows would read otherwise. Case 7 turns: in a PDF both are refused.

**3. With `facts.parts` null in an office file the paper's step 1 lets any `part` through.** Steps 1a (element is the part's own name) and 1b (a numbered name) answer `null` before anything asks about the part: `{part: "Jane Doe", element: "Jane Doe"}` and `{part: "Jane Doe", element: "footnote 1"}` pass. `parts` is null where the pictures could not be listed (`docx/index.ts:756`, `doc/index.ts:708`, `odf/package.ts:375`, `rows/structure.ts:25`, `pptx/structure.ts:415`).
Steps 1 and 2 count only where `facts.parts` has the part; else go on to step 3. (A part that a held list lacks was refused by the bounds already.)

**4. `slice/action-dates` and `slice/plan-replies` don't depend on `slice/content`.** It stands among their devDependencies alone (`action-dates/package.json:66`, `plan-replies/package.json:69`), and `ActionDatesStart` has no handle of it. So the mend that the notice and paper §8.2 tell is not one line. Besides, `placeInDocument` is the wrong question there:
- it refuses an observation as `document_unknown`, a source never captured as `nothing_captured`, and a document out of use; all three may be cited by a date today (`eyes.sees`, `src/eyes.ts:72`);
- `judgeBasis` is asked again at every read of a proposal (`src/proposals.ts:362, 430, 510`, through `judgeStating`, `src/write.ts:123`). Judged there, a proposal whose document was read anew would vanish from the list without a word and could not even be set aside.
What to build is in section B.

**5. `slice/plan-replies` needs no change of code.** What it proposes is judged already, as it is proposed: `judged` (`src/proposals.ts:62`) -> `judgeOption` -> `judgeStates` -> `judgeDates` -> `judgeClockBasis` (`slice/plans/src/options.ts:66, 81, 138, 153`). So the mend in `judgeClockBasis` serves it, and `slice/plans` too. The notice's last sentence and paper §8.2 are mistaken. One assertion in `plan-replies/test/workers/places.cases.ts` proves it.

## B. slice/action-dates: the exact change (Port's package; about 30 lines without tests)
In `slice/content` first, one new function, since `passageReader` has the very judgment and is typed as one that may wait:
- `src/passages.ts`: take the body of `passageReader` into `placeBounds(contents, document, extent): ExtentBounds | null`, at once, without sight. An observation that stands: by its own words. A document: `currentOf` ok -> bounds, and where they are ok, `nameOutside`. `null` for all else: withdrawn, gone, not read yet, never captured, no document. `passageReader` asks it for what it shares and keeps its own answers (`not_citable_yet`, `observation_withdrawn`, `NO_FACTS`).
- contract beside `placeInDocument`, some 10 lines (91,925 bytes, room enough): "Internal: it applies no sight, and who asks has seen that the call may see the document. `null`: nothing can be said." Key `5fyehr`.
Then in `slice/action-dates`:
1. `package.json`: `slice-content` from devDependencies to dependencies (the lock file moves that one link); CLAUDE.md, "Dependencies": `content`.
2. `contract.ts:301` `ActionDatesStart`: `readonly contents: Contents;` and its import. `:404` `BasisMalformed`, one sentence: "A place that lies outside a document which the call may see is told so, with what it lies outside of (`outside`)." No new code: the contract of `slice/plans` has 567 bytes left, and a new one would run through seven ops.
3. `src/basis.ts`, after `judgeBasis`: `citesOutside(eyes, basis)`, `null` or `refuse("basis_malformed", { ...inField("cites"), outside: bounds })`, from `placeBounds(eyes.state.given.contents, basis.cites.document, basis.cites.extent)`. `judgeBasis` itself stays as it is.
4. Asked at the three doors by which a place comes in, each time after `judgeBasis` has passed, so after sight: `src/bound.ts:13` `judgeClockBasis`; `src/write.ts` `stateIn`, after `judgeStating`; `src/proposals.ts` `proposeRun`, after `judged`, for `propose: "clock"`. Not in `judgeStating`, nor in `judged`.
5. `app/plane/src/compose.ts:2699`: `contents` (made at 1511). Six worlds of tests start this package and need `contents: contentsOf(w)`: action-dates `world.ts`, plan-replies `world.ts`, and `family.ts` of plans, filings, counsel-packets and escalation. One line each (and the import in three: action-dates, filings, escalation); filings and action-dates are Port's.
A kept proposal whose place lies outside by now is listed as before; taking it up is refused with the reason, and it can be set aside.

**What other units of today touch there.** claude/sm-b23-unfound (and subjects-2, which has it in it) changes `contract.ts` (27-38, 87, 215-233, after 446, 521-545, 651, 1245, 1322), `src/bound.ts` (an import after 9, a line after 14, seven after 25), `src/eyes.ts` (12, 96), `src/state.ts` (12, 59), and consumer, file, page, readers, shown, stands, teller. It doesn't touch `basis.ts`, `write.ts`, `proposals.ts`, `package.json` or `test/workers/world.ts`. So the only neighbors are `bound.ts:13-14` and the contract's list of imports: take both sides. claude/br-undo and the three branches of this session (files, late, told) touch nothing of it. In `slice/content` subjects-2 changes `surviving.ts` (the calls of `held` at 74 and 89 stand beside its hunks) and `passages.cases.ts` at 159 and 525, not the case that turns here (506-510). In `intake/text` it changes `places.ts`, `passages.ts`, `missing.ts`, `held.ts`, and not `cited.ts` or `start.ts`.

## C. What else must change
6. **A word is lacking, so `edge/words` is touched** (paper §4.4 says it isn't). A refusal tells the field by `refusal.fact.<field>`; there is `part`, `sheet` and `name`, and no `element`, so a member would read the program's own word. `edge/words/src/words/outside/refusals.ts:422`, after `part`: `"refusal.fact.element": "Name inside that part",`. Weighs a little.
7. **`intake/interpretation/src/asking.ts:28` `outsideOf`:** ask `nameOutside` only where `passageParts` answered `ok`. The paper asks it "where the place isn't outside", which takes in `document_unknown`, and the new question applies no sight. Weighs a little, one condition.
8. **Step 4's two `EXISTS` compare the stored name with both forms, as sent and trimmed.** Readers keep the white space around a name (`found/formats/src/units.ts:232`), and a page sends it back so; the comparison of a trimmed one alone would miss it. Step 3 needs nothing: `spotOf` trims.
9. **`redactDocument` with a copy that a member brings** (`intake/withholding/src/redacting.ts`, `redactRun`): its removals are kept and told to whoever sees the document, and of such a copy no redactor judges the places. Ask the same judge there, inside `judge()` after `heldFrom`, for `made: "by_member"`; `arguments_malformed`. Two lines. The paper's "a member's own copy is theirs" is overruled: the unit says "nor a hand-made request's".
10. Lines of the paper that have moved: `slice/case-document/src/content.ts` 657 and 661; `ui/published/src/rules.ts` 152 and 156-158. To the list of those served through `readPassage` add `substrate/norm-binding`'s proposals, by `actCiting` of `substrate/norms`.

## D. Looked at and found right
- **True places that the rule could refuse:** none found of those a page can send. A page of a scan, a cell, a paragraph of a web page: `nameOutside` answers `null` for their kinds and only the bounds of today judge. A header, a footnote or a comment without words passes by its number; a picture's place by `MISSED`; a link's and a named range's by `BESIDE`. A named header of a sheet without any words (`Fees header`) is refused; no page shows one. Accepted.
- **An older record:** kept rows aren't judged on their own account, but `readPassage` is asked at some reads (norms `norms.ts:235`, of a newer document alone). The paper's three consequences (§6) are all there are. Whoever sends a record again with an invented place has to cite it anew.
- **What a refusal tells of a hidden document:** nothing. In each act sight comes first; an unseen `cites` stays `basis_malformed` with the field and no `outside`, as one that is no passage. `outside` goes out only for a document that the call sees.
- **What the member reads for page 9,000:** "What this rests on is not described completely", then the passage that states the day, "The place lies outside the document", Page 9000, Limit 3 (`edge/words/src/keys.ts:143`). Enough, with no new sentence.
- **Numbers** (a run, an item's `n`, "footnote 5105551212") stay free. They are no words; nothing to build.
- A hidden field that a member names freely in a flag stays: the contract of `flagForRedaction` decides it.

## E. The paper's decisions
| | |
|---|---|
| 1 the words are judged, not the place | agreed |
| 2 refused only where the reading is sure | agreed, with 2 and 3 above: a PDF is sure |
| 3 judged where a place comes in | agreed, and the reason for the three doors in B |
| 4 a found name stays "undetermined" | agreed |
| 5 a property by the formats' own names alone | agreed (`HIDDEN_FIELDS` exported); in a PDF none at all, by 2 |
| 6 members and machines alike | agreed |
| 7 a flag outside is refused whole | agreed, and the member's own copy too (9) |
| Piece 2 (withholding) may be left off | overruled: built. The order's list of packages lacks it and `intake/interpretation`, but both take places from an AI and are told of in `n8qqnrppr`; left off, a known fault would stay |
| §8.1 b | overruled by Arch: names stay free where nothing was read |
| §8.2 `placeInDocument` for a date | overruled: `placeBounds`, at three doors |
| §8.3 a look on a step (`slice/steps/src/finds.ts:82`) | agreed, not built. Raise it as a flaw on `slice/steps` before `n8qqnrppr` is closed, since a description names no fault as left |
| §4.1 two sentences in `found/passages` | the one on `nameOutside` stays. The one on numbers of four digits goes out: asked by nobody |

## F. Cases
The paper's §11, with these changes: case 7 as in 2; one more, `parts` null with the element equal to an invented part, in a text read whole: refused. Made-up facts of an office file must give `parts`, or steps 1 and 2 never count.
`slice/action-dates/test/workers/places.cases.ts`, one new case: a page or paragraph past the end is refused by `stateClock`, by `proposeForAction` and by `judgeClockBasis`, with `outside`; an invented element in a letter read whole too; a document that isn't seen answers without `outside`; a source never captured and one not read yet are taken as today; a proposal kept before its document was read is still listed afterwards, and can be set aside.
`slice/plan-replies/test/workers/places.cases.ts`: one assertion, `proposeOption` with paragraph 9,000 -> `basis_malformed`.
To read before a run: `app/plane/test/outside.test.ts:70`, `intake/withholding/test/workers/held-places.cases.ts`.

## G. Size, in lines
| Package | Code and contract | Tests |
|---|---|---|
| `intake/text` | 65 | 75 |
| `slice/content` | 45 | 30 |
| `intake/withholding` | 38 | 40 |
| `slice/action-dates` | 30 | 50 |
| `intake/interpretation` | 6 | 15 |
| `slice/plan-replies` | 0 | 5 |
| `edge/words`, `found/passages`, `app/plane` | 4 | 0 |
| worlds of plans, filings, counsel-packets, escalation | 0 | 7 |
| **Together** | **about 190** | **about 220** |

About 410, not 300: the order counted neither `intake/withholding` nor `intake/interpretation`, nor the handle of section B. One writer, in this order: text, content, interpretation, withholding, action-dates, words. The edges of types to check: these packages, plans, plan-replies, filings, counsel-packets, escalation, `app/plane`.
