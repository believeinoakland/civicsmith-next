# Refused citations, log tools, the readers' limits and list numbers: verification

22 December 2026, branch `claude/s-b5-sub` at `08e3436`. Read-only for code; the package tests were not run. New probes only, against LibreOffice's own output where numbers are concerned.

## Findings

**V1, defect. An OpenDocument text's outer list can get a wrong number after an item that holds only a list of another style.** `packages/found/formats/src/odf/lists.ts:284,286` (`next`).
- The levels above are filled with `first(n)` read from the inner list's style, not the style of the list that level belongs to.
- Evidence: list `M` (level 1 starts at 3), first item only a list of style `L`, second item "then". Read as `2. then`; LibreOffice shows `4. then`. With the styles exchanged: read as `4. then`; LibreOffice shows `2. then`. Nothing is stated as unread.
- Found by 260 random texts put through LibreOffice: 6 differed. Five of those differ in the same way (four of the files read, `f109` by its numbers alone); the sixth, a third level that goes on (`B.`, `C.`) where LibreOffice begins again (`A.`, `B.`), was not traced to its cause.
- Breaks: `openDocument`'s promise that an `odt`'s numbers are as LibreOffice counts them; `8ghvb1` (a number is wrong, not undetermined).

**V2, defect. `text:numbered-paragraph` is neither numbered nor stated.** `packages/found/formats/src/odf/lists.ts:134,248` (`open`, `number`).
- Evidence: two such paragraphs at levels 1 and 2 of a numbered style. Read with an empty `lead` and an empty `unread`; LibreOffice shows `1. a` and `a. b`.
- The silence was there before this change; the promise it breaks is new.
- Breaks: `list-numbers-unread` and `openDocument` in `packages/found/formats/contract.ts`; `8ghvb1`.

**V3, gap. Small files far within 100 MB are still refused for their size.** `packages/found/formats/src/docx/story.ts:466,1039`; `packages/found/formats/src/office/parts.ts:119`.
- Evidence: a DOCX of 813 KB with 130,000 field links, and one of 1.3 MB with 251,000 tracked insertions, one a paragraph, are refused: `over-limit`, `limit.office.retained_objects`, 500,001.
- The report's "Left" names this class, and a workbook whose shared strings pass 64 MB, and leaves it. The contract states the limit, but the entry allows none.
- Breaks: `63h1kb`, "A file within its kind's limit is never refused for its size". If it is to stay, it needs a ruling, not a line in a report.

**V4, gap. A generic log tool is still held to the sample-sharing rule.** `packages/fleet/file-scanner/src/tools/check.ts:98,179-180`; `src/tools/catalog.ts` (`syslog-tls`, `https-webhook`); `contract.ts:765`.
- Both are sent counts only, yet they show `sharing: not-stated`, are refused `handling-not-stated` (`sharing`) until the administrator says what is done with samples, and are refused `shares-samples` if the answer is `third-parties` or `public`. `ToolStatement.sharing` cannot say `no-sample-sent`. From reading, not run.
- Breaks: `vzbf9v`, "A log tool is sent counts only, so it is not held back by this rule", which makes no exception for a generic one.

**V5, gap. A PowerPoint slide's numbers that come from its layout or master are missing, and nothing says so.** `packages/found/formats/src/pptx/slide.ts:99-141`.
- Evidence: a slide whose placeholder takes `buAutoNum` from its layout is read with no `numbers` and an empty `unread`. This is an ordinary way for a template to number.
- The contract says they are "not looked for", so a caller of the contract knows; a reader of the document does not.
- Breaks: `8ghvb1`; and the task's "list numbers of decks".

**V6, gap. A deck's number is not LibreOffice's where an item and its style both state a start.** `packages/found/formats/src/odf/lists.ts:312` (`inShape`).
- Evidence: a style starting at 3 and an item starting at 8. Read as `8.`, `9.`; LibreOffice shows `10.`, `11.`. Of 50 random decks 16 differed; those looked at were of this form, or were text that ran off the page or lost a space in the PDF.
- LibreOffice's figure looks like its own fault, and the file does say 8. Either the number or the contract's "for an `odp` LibreOffice" has to change.

**V7, gap. The numbers of a unit stop at the next contract.** `packages/intake/acquisition/contract.ts:668,1811` (`UnitShown`, `UnitIndexed`).
- `Unit.numbers` is said to be "for a search or a reader who needs it", but neither type has a field for it, though both have `lead`. So a slide's, a note's or a box's numbers reach neither, and `list-numbers-unread` no longer says that they are missing.
- Breaks: `x48v7a` once intake is built. The contract is not this unit's: it needs a notice or a change there.

**V8, gap. PowerPoint's counting is promised and was not checked.** `packages/found/formats/contract.ts` (`openDocument`, "as PowerPoint counts them"); `packages/found/formats/src/pptx/slide.ts:99-141`.
- The builder's report says that it rests on knowledge of the program alone. The contract does not say so to those who rely on it.

**V9, standard. The report asks for a canon change already made.** `docs/engineering/slices/below/b5-sub-port.md`, "Question" 1.
- `vzbf9v` has said since change `cb5vf3fhr` (22 December 2026) that a log tool is not held back. The question should go, so that it is not put to anyone.

**V10, standard. Two doc comments in the norms contract are untrue of its own ops.** `packages/substrate/norms/contract.ts:536,762-763`.
- They say an op's refusal carries no detail, while `CitationRefused` in the same file promises `items` and `heldFor`, and law's, policies', standards' and judgments' ops now pass them on. What an op has no place for is a layer's own code, as `standards/src/incorporate.ts:72` now says. Not touched by this change.
- Breaks: `xh1y8s`.

## Checked, and nothing found

- **Refused citations.** Every act of the four layers that takes a passage passes on `items`, `heldFor` and `outside`: `relateLaw`, `recordImplements`, `recordOverride`, `incorporate`, `linkJudgment`, `recordTreatment`, `registerProceeding`, `correctProceeding`. Each has a case that holds the whole refusal. `passages_unreadable` has nothing more to say. `substrate/obligations` and `substrate/analysis` do not write through these functions.
- **The four makers' log tools.** Each adapter sends the checked counts record and nothing beside it; the existing case holds the exact body of each. They are offered, and what their makers leave unstated shows as `not-stated`. The two address tools stay held.
- **Windows.** An ODT of 560,000 paragraphs is read whole, each paragraph once and in order. A piece late in it is the same from a document opened again, and when it is asked for together with the first piece or with the structure.
- **List numbers of texts.** 254 of the 260 random texts agree with LibreOffice, leaving out that it writes the `.` of a level that shows no number.
- **Small heaps.** `found/formats`, `found/readers-civic` and `found/runtime-limits` start a program with its own flag; no other package's test sets a small heap.
- **Workers and foreign matter.** No state between requests, no clock or randomness, no old ids, no TODO and no SQL in what was added. No citation title of the seven packages is stale.

## Not checked

- No deck was compared with PowerPoint, and none was at hand.
- The memory figures of the report were not measured again.
- Whether a `.doc` of very many table rows is refused (each open row counts for two) was read and not run.
