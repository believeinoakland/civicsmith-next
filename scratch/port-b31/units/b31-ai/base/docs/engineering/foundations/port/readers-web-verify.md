# `found/formats`: blind verification of the readers of web pages and texts

22 December 2026. Verifies `707f6ea` on `claude/readers-web` (units H and X: `src/html/`, `src/text/`, their tests, and the change to `contract.ts`) against the canon entries the package implements and cites, `ctbwte` and `1p1nf9`, the four standards groups (`8d8r8x`, `t0er24`, `sb2bzx`, `emxdxn`), `contract.ts`, the contracts of `found/formats-container` and `found/runtime-limits`, and the old web page reader.

The package's tests were not run, and no code was edited. Probes were run in plain Node from the session scratchpad (`readers-web/`). The builder's reasoning was not read, except that a search of the port report for limits showed a few of its lines after the findings on bounds were made; they already recommend the row that V13 asks for.

Sound, by probe:

- 40,000 random small pages against the old reader: 323 differ. The differing pages printed (4, each cut to its least markup) are cells outside a row, or a space after a tab, where the new text is no worse. The other differences were not looked at.
- 15,000 random pages in pieces of one unit and of five bytes, opened again or kept: units, totals and what was unread equal the whole reading.
- 500 random pages placed across a window's end equal the same page away from it (V3 and V4 are the shapes that sample lacks).
- Each under 2 s at 0.2 to 9 MB of hostile markup or text: nesting, crossed elements, unclosed tags, quotes and links, 1.9 million empty cells, 100,000 names, long blank runs and carriage returns. V1 and V2 are the exceptions found.
- No module state that outlives a request, clock, randomness, old id, TODO or SQL; two pieces asked at once answer rightly.

By the accepted recommendation, a page's furniture follows the old code, so these are not findings: an empty `<main>` leaves a page with no unit, and a short block named `contact` or `related` beside marked content is set aside (`<p id=contact>Clerk: J. Smith</p>`), counted in `setAside`.

## Findings

### V1 (defect)
- Where: `packages/found/formats/src/html/paragraphs.ts:222-223 (called from :176, :234)`
- What: Quadratic work on a paragraph of many tokens. `add` asks `this.held.endsWith("\t")` each time a word follows a space or a break, and that flattens the growing string, so each token copies the paragraph so far, up to a window (1 Mi characters). It needs no hostile page: a long `<pre>` of highlighted code, a log broken by `<br>`, or a wide table row does it. No yield happens inside a window.
- Evidence: Probe, one paragraph of `x<br>`: 40,000 breaks 0.2 s, 80,000 1.4 s, 160,000 8.5 s, 320,000 (1.6 MB) 36.7 s. `<span>word</span> `: 25,000 0.3 s, 50,000 2.1 s, 100,000 8.5 s. The same tokens with no space between (`<b>a</b>`) are linear (160,000 in 0.27 s). The test `a hostile page costs its size` has no case with a space or break between tokens.
- Breaks: The task's rule that hostile input is bounded everywhere; contract header ("every size and count read from them is bounded"); 56px7a (load on a copy never causes an error).

### V2 (defect)
- Where: `packages/found/formats/src/html/entities.ts:50, :56`
- What: `TEMPLATE`'s `##LOC\[[^\]]*\]##` is quadratic: every `##LOC[` with no `]` after it scans to the end of the text. The plan's pass and the reading each pay it, and a window may hold 170,000 of them.
- Evidence: Probe, `<p>` and `##LOC[` repeated: 30 KB 0.1 s, 60 KB 0.4 s, 120 KB 1.6 s, 240 KB 6.3 s; by that curve a full 1 MiB window is about two minutes, with no yield.
- Breaks: The task's rule on quadratic work; contract header; 56px7a.

### V3 (defect)
- Where: `packages/found/formats/src/html/scan.ts:101-105 (and paragraphs.ts:137-139, furniture.ts:493-498)`
- What: A text longer than a window that has no white space in it is cut at the window's end wherever that falls, also inside a character reference or a template token. Each half is then read alone, so the page's text says `&quot;` or `&nbsp;` for a character, and an unfilled `{name}` stays. Escaped JSON in a `<pre>` is the ordinary case. The plan's reading of text after a tag that never ends does not look for white space at all.
- Evidence: Probe: `&quot;k&quot;:&quot;v&quot;,` 100,000 times in a `<p>` gives `"k":"v",&quot;k":"v` in run 2 and `k&quot;:` in run 4. `&nbsp;` across the edge gives `a&nbsp;b`, one word for two. `{name}` across the edge is in the unit's text.
- Breaks: Contract `openDocument` ("an unresolved template token is no passage", "the visible text"); x48v7a (its text read whole); the task's "a window's edge inside a character or a tag".

### V4 (defect)
- Where: `packages/found/formats/src/html/scan.ts:212-217`
- What: The end tag of a script, style, template or head is lost, and with it all the rest of the page, when more than 1,024 characters of white space stand in it and a window ends there. `kept` keeps the last `<` only when it is within `AHEAD` of the window's end; else the whole window is dropped and `</script` is never seen again. The same markup away from an edge is read right.
- Evidence: Probe: `<p>a</p><script>` + 1,046,576 `x` + `</script` + 3,000 spaces + `><p>b</p>` gives only `a`, with `markup-unterminated`. With 100 `x` it gives `a`, `b` and nothing unread.
- Breaks: x48v7a; contract `UnreadCode` `markup-unterminated` ("markup that never closes", which this does).

### V5 (defect)
- Where: `packages/found/formats/src/text/view.ts:15-16, :168-174`
- What: A text that is ASCII through its first window is judged by the 64 KiB after its first other byte, and that settles the whole file. One stray byte followed by 64 KiB of ASCII makes all the UTF-8 after it mojibake. Nothing says so: `replaced` is 0 and `unread` is empty. The same bytes in a first window are judged by up to 1 MiB and read as UTF-8, so one file is read two ways by where its first such byte stands.
- Evidence: Probe: 1.1 MB of ASCII lines, one 0xE9, 72 KB of ASCII, then 5,000 lines `Café résumé São` in UTF-8. The last unit reads `CafÃ© rÃ©sumÃ© SÃ£o`, encoding windows-1252, replaced 0, unread []. The same bytes without the first 1.1 MB read `Café résumé São`, utf-8, replaced 1.
- Breaks: qna2sa ("UTF-8 with few stray bytes, is read as UTF-8"; the reading records "the parts whose own reading disagrees"); 8ghvb1.

### V6 (defect)
- Where: `packages/found/formats/src/text/view.ts:67, :70-73`
- What: The last byte of a UTF-16 file of odd length is dropped unsaid: `size` is floored, no U+FFFD stands for it, and `replaced` stays 0, while `through` says every byte was read. A truncated file therefore looks whole.
- Evidence: Probe: FF FE, `A`, LF, 0x42 as text gives one unit `A`, `{encoding: utf-16le, replaced: 0}`, unread []. A decoder gives U+FFFD, and the package's own `decodeWindow` counts one.
- Breaks: Contract `TextEncodingRead.replaced` and `UnitsPiece.unread` ("stated and never left out silently"); x48v7a; 8ghvb1.

### V7 (gap)
- Where: `packages/found/formats/src/html/furniture.ts:125-131, :501`
- What: A page of more than 2,000,000 tags and texts is read with its menus, banners and footers as content, and the answer does not say so: `unread` is empty and `setAside` is 0, the same as a page that has no furniture. The contract's prose states the rule, but a caller holding this reading cannot tell it applied, and the menus are then citable as the page's words.
- Evidence: Probe: `<nav>Menu</nav><p>x</p>` and 1,000,001 `<i></i>` give the units `Menu` and `x`, setAside 0, unread []. The test for it asserts the units only.
- Breaks: ctbwte (visible text "less its menus, banners and other furniture"); 8ghvb1 (stated with its reason). Needs a code in `UnreadCode`, so the contract's owner.

### V8 (gap)
- Where: `packages/found/formats/src/html/scan.ts:25, :90, :163`
- What: A tag's attributes past 64 Ki characters are cut off and nothing says so. A class, id or role after a long `data-` or `style` value is then not seen, so the same banner is furniture or content by the order of its attributes. The contract has a code for a tag over this very limit, `tag-over-limit` ("read as no markup; `count` is how many"); the reader never gives it and does read the tag as markup.
- Evidence: Probe: `<div data-x="70,000 x" class="usa-banner"><p>Banner</p></div>` between two paragraphs gives `Banner` as a unit, unread []. No test has such a tag with a name that matters after the cut.
- Breaks: Contract `UnreadCode` `tag-over-limit`; contract header (a bound is named with its figure).

### V9 (gap)
- Where: `packages/found/formats/src/html/furniture.ts:503-513, :228-280, :385-422`
- What: The judgement of a page is not divided. Three pairings, up to four drops and `judgeBlocks` go over all its tokens with no `breathe` between them. The code this replaces gave the turn back every 65,536 tokens.
- Evidence: Probe with a `yieldNow` that takes the time: a 9.2 MB page of 1.84 million tokens has 281 ms between two yields on this machine. No test covers `yieldNow` for a page (`open.test.ts:240` uses `text` and `docx`).
- Breaks: Contract `DocumentOptions` ("`yieldNow`, awaited between slices of long work so a host's other requests run").

### V10 (gap)
- Where: `packages/found/formats/src/html/names.ts:125-144; packages/found/formats/contract.ts:760`
- What: Text the page hides is given as its visible text, with `hidden` false: `hidden`, `style="display:none"` and `aria-hidden`. The contract promises "the visible text of the page", and neither it nor a test says that such text is read as shown. The old reader did the same, so numbering must not move; what is missing is the statement, or the mark.
- Evidence: Probe: `<p hidden>secret</p>`, `<p style='display:none'>none</p>` and `<p aria-hidden=true>aria</p>` are each a `body` unit with `hidden: false`.
- Breaks: Contract `openDocument` (`html`) and `Unit.hidden`; ctbwte ("visible text").

### V11 (gap)
- Where: `packages/found/formats/src/html/entities.ts:14-26`
- What: The named references are a part of HTML 4's own list: Greek letters, `hearts`, `loz`, `empty`, `sub` and others are missing though their neighbours are there. The text then says `&alpha;` where the page shows a letter, a search for the letter finds nothing, and no code says any was left.
- Evidence: Probe: `&hearts; &alpha; &Omega; &frac13;` stay as written. The test shows an invented name only (`&bogus;`).
- Breaks: Contract `openDocument` ("the visible text"); x48v7a (every part searchable).

### V12 (gap)
- Where: `packages/found/formats/src/html/index.ts:14-40; packages/found/formats/src/text/index.ts:137-163`
- What: `structure()` answers `unread: []` for a page whose markup never ends or whose bytes were partly undecodable, though it has just gone over the whole document and the last piece states both. A caller that asks the structure alone is told nothing was unread.
- Evidence: Probe: `<p>a</p><!-- open`: the last piece says `markup-unterminated`; `structure().unread` is []. No test asks it.
- Breaks: Contract `DocumentStructure.unread`; 8ghvb1.

### V13 (standard)
- Where: `packages/found/formats/src/html/furniture.ts:29, :31, :33; scan.ts:20-25; title.ts:10; packages/found/formats/src/text/view.ts:16`
- What: Bounds on hostile input are not `found/runtime-limits` rows of their own. The most tokens of a page is `limit.pdf.objects`, so a change to the PDF limit changes which pages lose their furniture and so their paragraph numbers. A tag's attributes are held to `limit.xml.tag`. The most names (4,096), a name's length (256), what is gathered of a title (4,000) and the bytes an encoding is judged by (65,536) are figures in the code.
- Evidence: `MOST_TOKENS = readBounds.pdf.objects.standard`. The contract then states the figure in words (`contract.ts:762`, "two million") with no key.
- Breaks: The task's rule ("bounded everywhere by found/runtime-limits rows"); contract header; package CLAUDE.md (`found/runtime-limits` is "every bound"). Needs a row such as `reading.page_tokens` from that package's owner.

### V14 (standard)
- Where: `packages/found/formats/src/html/index.ts:42, packages/found/formats/src/html/furniture.ts:486, packages/found/formats/test/html.test.ts`
- What: `ctbwte` (a paragraph of a captured web page is an indexed unit and can be cited; the visible text less its furniture, in paragraphs) is the entry this reader builds, and neither the code nor a test cites it. The code cites `6zw72x`, which names the three kinds of region and does not say what a page's text is.
- Evidence: `grep ctbwte` finds nothing in the package.
- Breaks: jjnbmj (cite a key where a change to that entry would require a change to the code; a test cites the requirement it proves).

### V15 (standard)
- Where: `packages/found/formats/src/text/view.ts:93-100`
- What: The comment on `window` says "at most `units` from `at`", but the argument is bytes: it is divided by the unit's width. In this file a unit is defined as a code unit in UTF-16, so the comment and the name are wrong there, and callers do pass bytes (`title.ts:48`, `text/index.ts:187`).
- Evidence: `Math.min(Math.floor(units / width), to - at) * width`.
- Breaks: 253mer (a comment says how the code works; this one misleads).
