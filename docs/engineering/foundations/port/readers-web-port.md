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
