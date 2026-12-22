# Units H and X, web pages and texts: port report

22 December 2026, branch `claude/readers-web`. Package `found/formats`, mode LIFT, from `bio-plane/src/reading-pipeline/html.mjs`, `index.mjs` (text units, windows) and `titleOfHtml`. `html`, `text`, `json` and `xml` open and are read through `openDocument`.

## What was done

- `src/text/view.ts`: a file as windows whose characters stand at the bytes' own places; the encoding, judged where a text first leaves ASCII. `runs.ts`: a long piece cut a stretch at a time into the runs `textRuns` gives. `index.ts`: paragraphs, or lines.
- `src/html/scan.ts` (tokens by windows), `names.ts` (what a name, role, class or id says), `furniture.ts` (what of the page is content, in one pass that keeps places and no text), `paragraphs.ts` (units from any paragraph's start), `entities.ts`, `title.ts`, `index.ts`.
- The open point of the integration note is solved, not stated: a text plain ASCII in its first window and windows-1252 later is read as windows-1252, wherever a piece begins.

## Tests: 36 new (22 web pages, 14 texts); the package's 169 pass

| Old file (`test/m/reading-pipeline`) | Tests | Kept, rewritten to the contract | Dropped, and why |
|---|---|---|---|
| `furniture` | 15 | 13 | 2: the reader's counts, a PDF's title |
| `text-units` | 31 | 20 | 11: chain, provenance, other formats, repeats, words said outward |
| `r10-html` | 10 | 8 | 2: the old pass's count of yields, a repeat at size |
| `r51-windows`, `r51-large` | 8 | 5 | 3: random pages (compared once, below), storage in parts, the size limit (`open.test.ts` has it) |
| `text-pieces` | 8 | 5 | 3: storage in parts, the read without pieces |
| `r10-text` | 5 | 4 | 1: the size limit, as above |
| `r49-decode` | 8 | 6 | 2: windows that disagree (question 2), an old whole-read bound |

So 61 of 85 are kept, in fewer tests, their files made smaller (30 MiB to 2-13 MiB). Added: headings and row kinds, words set aside, `markup-unterminated`, `part-partly-decoded`, white space and tags longer than a window, too many tags, hostile nesting, a source lost and given again. No refusal code of these two readers is untested. In `test/open.test.ts` the four formats left `ABSENT`; from `spine.test.ts` went the one test of `encodingOf`, which `text.test.ts` now proves through the contract.

**Against the old code:** the four saved pages give the same paragraphs, numbers and title (kept as `test/support/pages`, `.txt` so that the formatter leaves them as served). On 12,000 generated pages the old and new readers differed on 109, for the reasons under Decisions 4 and 5.

## Contract changes (user by type: `found/reading`; it type-checks unchanged)

1. `DocumentTotals` gains `encoding?: TextEncodingRead`. The head states the first window's decoding alone, so nothing could say how the rest was decoded or how much was replaced.
2. Comments: a web page opened again is gone over once more (its content is told by the whole of it, so no cursor of 2,000 characters can hold it); its title is sought in its first window; a page of more than two million tags and texts is read with its furniture.

## Notices

`nydctk4qt` (`bqenb8`), `n7p3d0qab` (`2nan1z`) and `nyyfqfv9s` (`xycnc7`) are open on the package. None bears on web pages or texts: the first is the office readers', the second unit T's, the third no unit's yet.

## Decisions (technical)

1. **Two passes over a page.** The first keeps 12 bytes a token and no text; the second reads windows. *Cost:* a page is read about twice, and once more by each opening that starts from a cursor. A caller should keep a page open between pieces.
2. **A page of too many tags is read whole, not refused.** Nothing is lost to search, but its menus are in its units. The figure is borrowed from `limit.pdf.objects`.
3. **Kept from the old rule though odd,** since paragraph numbers rest on it: two `<br>` end a paragraph, in a table's cell too; an unclosed element is not furniture; a tag that never ends makes the rest text (now stated).
4. **Changed, with no paragraph's number moved:** an empty first cell keeps its column (it was lost); a cell's text is trimmed; words on either side of a dropped tag no longer run together; Latin-1's and the common names of references are read, and `&#146;` is an apostrophe.
5. **Changed, and may move a number on a rare page:** a `<head>` inside a comment or a script is not the page's head; a template token is not a word when a block is judged; elements closed out of order keep their content when judged.
6. **Lines or paragraphs is asked of the whole text,** up to its first blank line, where the old code asked the first window of a large one. *Cost:* a large text with no blank line is read once more, by its first piece.
7. **`table-row` for every row of a page's table,** a layout table's too: nothing in the markup tells them apart surely.
8. **`structure()` reads the document to count its paragraphs.** The last piece's totals say the same for a caller that has them.

## Changes other units must make

- `found/runtime-limits`: a row of its own for the tokens of a page (recommend `reading.page_tokens`, 2,000,000), read by `MOST_TOKENS` in `furniture.ts`.
- `found/reading` (unit M): take a text's encoding from `totals.encoding` where present, else from the head; keep a web page's `OpenedDocument` between steps.
- `found/formats/CLAUDE.md` (S's): name `src/text/view.ts` and `src/html/` under The spine, and that text formats have readers.

## Questions (technical; built as recommended)

1. `6zw72x`: the furniture rules have no entry of their own (question 5 of `readers-contracts.md`, still open). Recommend folding `names.ts` and `furniture.ts` as the rule, decision 2 with it.
2. `qna2sa` asks for "the parts whose own reading disagrees". A text read by windows states one encoding and its replaced characters; mixed files are not told by place. Recommend that this suffices for plain texts and web pages, and that the entry say so.

None for Bob.

## Fixes (22 December 2026, from `readers-web-verify.md`)

Each finding was checked against the code and the canon: 14 fixed, 1 rejected here because the rows it asks for are another package's. Ten tests are new or longer and fail on the code before the fixes; an eleventh (V10) holds what the contract now states, which the code already did. The package's 177 tests pass, and the packages that depend on it type-check.

| Id | Outcome | Why, and what was done |
|---|---|---|
| V1 | fixed | Whether the paragraph ends with a tab is kept as a mark, so the growing text is never looked at. The test holds processor time to a page of the same size. |
| V2 | fixed | An unended `##LOC[` is passed over once, with the same tokens matched as before. |
| V3 | fixed | A text's part ends in no reference or template token (`textEnd` in `scan.ts`), in the text after a tag that never ends too. A token of 1,024 characters or more across a window's end can still be cut. |
| V4 | fixed | An end tag that lacks only its `>` is remembered from one window to the next, whatever its white space. |
| V5 | fixed | A text that leaves ASCII after its first window is judged by a whole window from there, as a first window is. A stray byte followed by more than a window of ASCII is still judged alone: see question 2 above. |
| V6 | fixed | The byte left over in UTF-16 is a unit, read as U+FFFD and counted. |
| V7 | fixed | New code `furniture-kept`, on the last piece and the structure. |
| V8 | fixed | A tag longer than `limit.xml.tag` is still read as markup, by its first characters, and is now counted as `tag-over-limit`. An element that holds nothing (a picture written in its tag) is not counted: nothing could be told wrong of it. |
| V9 | fixed | The host has its turn each 65,536 tokens of every pass of the judgement. |
| V10 | fixed | Stated in the contract and proved by a test. No mark: whether text shows is the page's styles' and program's to say, and paragraph numbers must not move. |
| V11 | fixed | HTML 4's whole list, and the fractions; the contract says that any other name is left as written. |
| V12 | fixed | A structure says what the last piece says was not read, of a page and of a text. |
| V13 | rejected here, owed | Real, but the rows are `found/runtime-limits`', which this unit may not edit. The figure 65,536 for judging an encoding is gone (V5: it is `reading.window_bytes`). See below. |
| V14 | fixed | `ctbwte` is cited at the plan of a page, its opening, the contract and a test. |
| V15 | fixed | The argument is named and described as bytes. |

**Contract changes.** `UnreadCode` gains `furniture-kept` (V7: a caller could not tell that a page was not judged). Comments: `tag-over-limit` (V8), and `openDocument`'s `html` (V7, V10, V11) with its citation. Contracts that use the changed type: `found/reading`, which passes `Unread` through whole and lists no code of it.

**Owed by `found/runtime-limits` (V13).** Recommended rows, each a figure in the code today: `reading.page_tokens` 2,000,000 (`MOST_TOKENS` in `furniture.ts`, borrowed from `limit.pdf.objects`), `reading.page_names` 4,096 (`MOST_NAMES`), and `reading.page_tag` 65,536 (`TAG` in `scan.ts`, borrowed from `limit.xml.tag`; the contract's comment then names it). The most characters of a name (256) and of a title gathered (4,000) refuse and lose nothing a member could want, so they may stay in the code.
