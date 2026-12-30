# `tool/browser-capture`: blind verification

23 December 2026, branch `claude/s-browser-tool` at `6750b980`. Judged against the canon entries the package implements and cites, `contract.ts`, the contracts of `intake/fetch` and `kernel/grammar`, `../contracts/browser-tool.md` and the four standards groups. The build's report was not read. No code was changed and the package's tests were not run. "Probed" means a case of mine, run in the installed Chromium over the package's own `test/chromium.ts`, or in Node over `test/hosts.ts`; "read" means by reading alone.

**In short.** No path was found by which a page is taken without the member's `give`, by which the copy goes to a window other than the kept team's origin, or by which a website is heard as the team's page or as the tool. Cookies, other tabs and script content were found in no copy, and no permission beyond the three is asked for. The defects are in how the page is judged: words that show are lost (V2, V3), hidden words are kept untold (V4, V7, V8), one kind of typed text is kept (V5), and some pages can't be copied at all (V1). There are nine defects, nine gaps and two points of standard.

Firefox, Safari and Edge were not tried.

## Defects

**V1** (defect). packages/tool/browser-capture/src/page/take.ts:134, :859 (`editable`, `isTypedIn`), reached from :1077
*Wrong:* A page holding one element of a namespace other than HTML, SVG or MathML can't be copied at all. `isContentEditable` is read by `HTMLElement.prototype`'s getter, which throws on a plain `Element`. `takePage` rejects, and the member is told `page_gone`, though the page is still there. XHTML pages with elements of their own namespace are the ordinary case.
*Evidence:* Probed in Chromium: `document.body.append(document.createElementNS('urn:x','x:foo'))`, and an `application/xhtml+xml` page with `<x:meta>`: both `TypeError: Illegal invocation` at `isTypedIn`. No test gives an XHTML page.
*Breaks:* `takePage`'s promise (it answers an outcome of three codes); `PageGone`; `startTool` "Never throws for what a page ... holds" is kept only by a wrong code.

**V2** (defect). packages/tool/browser-capture/src/page/take.ts:1037-1057
*Wrong:* Words that show are dropped where a clipping or scrolling part stands in a scaled one. `getBoundingClientRect` is after `transform` and `zoom`; `clientWidth`, `clientHeight`, `scrollWidth`, `scrollTop` and `clientLeft` are before them, and the two are added together. Enlarged, visible words are left out and counted `hidden`; shrunk, words that are cut off are taken.
*Evidence:* Probed: a 300x100 `overflow:hidden` box in `transform:scale(2)`, with a line at 58 px: the line is lost, `hidden:1`. The same with `zoom:2`. In an `overflow:auto` box under `scale(2)` the end is lost. Under `scale(.5)`, a line at 138 px of a 100 px box, cut off on screen, is in the copy with nothing told.
*Breaks:* `AlwaysTaken.words_shown` ("All the words the page shows, down to its end"); `r3y9ev` (hidden text left out, and how much is told).

**V3** (defect). packages/tool/browser-capture/src/page/take.ts:448-451, :1046-1056
*Wrong:* A scrolled part that begins at its bottom, or at its right by `row-reverse` or `writing-mode:vertical-rl`, loses all that must be scrolled to. `back` is read from `direction` alone, and never for the vertical side. Message lists are commonly laid out by `column-reverse`.
*Evidence:* Probed: a 100 px `column-reverse` list with `overflow-y:auto` and four lines gives only the last one, `hidden:3`. `row-reverse` gives the first of three. A `vertical-rl` scroller loses its end.
*Breaks:* `AlwaysTaken.words_shown`; `LeftOutKind.hidden` (only what is "placed where no scrolling reaches").

**V4** (defect). packages/tool/browser-capture/src/page/take.ts:1059-1069 (`turned`)
*Wrong:* Hidden words are taken, and nothing is told, where a part clips children placed `absolute` or `fixed` and is their containing block by `will-change:transform` or `contain:paint`/`content`/`layout`/`strict`. Only seven properties are looked at, so the clip is not passed on to those children. Slide shows are commonly made so.
*Evidence:* Probed: `<div style="will-change:transform;overflow:hidden;height:50px;width:200px">` with a child at `position:absolute;left:210px`: its words are in the copy, and `left` is empty. The same with `contain:content` and an absolute child, and with `contain:paint` and a fixed one.
*Breaks:* `r3y9ev` (leaves out what the page hides, and says how much); `LeftOutKind.hidden`.

**V5** (defect). packages/tool/browser-capture/src/page/take.ts:858-861 (`isTypedIn`)
*Wrong:* What a member typed is taken where the part is made editable by the style `-webkit-user-modify`, or has a `role` of more than one word whose first is a field's. Chromium answers `isContentEditable` false for the first; the second is matched whole, though `role` is a list of words.
*Evidence:* Probed: text put by the browser's own input into `<div style="-webkit-user-modify:read-write">` is accepted, `isContentEditable` is `false`, and such a part's text is in the copy with nothing told. `<div role="textbox group">SECRET</div>` is copied too.
*Breaks:* `r3y9ev` (leaves out what stands in its fields); `LeftOutKind.field_entries` ("any part of the page that can be typed in").

**V6** (defect). packages/tool/browser-capture/src/page/take.ts:183-188 (`place`), :302-307 (`classOf`), :1233-1240
*Wrong:* A picture used by a style is left out as too large when it isn't. Each element counts one use, but elements with the same rules share one class, so the picture is written once. The false cost is also taken from what is left for the other pictures. Icons cut from one sheet are the ordinary case.
*Evidence:* Probed, at the 100 MiB limit: a 400 kB sheet as the background of 10 elements gives a copy of 535,394 bytes with the picture in it once; of 300 elements, a copy of 7,227 bytes without it, `parts_unread:1`.
*Breaks:* `LeftOutKind.parts_unread` (only what "would pass the size limit"); `AlwaysTaken.pictures_and_styles`.

**V7** (defect). packages/tool/browser-capture/src/page/take.ts:757-768 (`formulaOf`)
*Wrong:* A formula's own hiding is not looked at, and HTML within one is lost. No opacity and no clip of a part is read, so hidden words are taken untold. Everything not in `FORMULA` is answered `HIDDEN`, so words shown in `<mtext>` are dropped as hidden, and a field there is not counted as one.
*Evidence:* Probed: `<math><mrow style="opacity:0"><mi>SECRET</mi></mrow>...` and `<mrow style="display:block;height:0;overflow:hidden">` both give SECRET with nothing told. `<mtext><input value=SECRET><b>bold shown</b></mtext>` gives neither, `hidden:1` and no `field_entries`. No test has a formula.
*Breaks:* `r3y9ev`; `AlwaysTaken.words_shown`; `LeftOutKind`.

**V8** (defect). packages/tool/browser-capture/src/page/take.ts:676-704, :822-823
*Wrong:* What a drawing repeats by `<use>` is judged by the original's styles and never by its place, so hidden words are taken untold. The browser's worked-out visibility of the `<use>` is not passed on, and a `<use>` outside the drawing's box still gives its words. The same words are then counted `hidden` once for the original, which reads as if they had been left out.
*Evidence:* Probed: `<defs><g id=q><text y=20>SECRET</text></g></defs>` with `<use href="#q" visibility="hidden"/>`, and with `<use href="#q" y="900"/>` in a 50 px drawing: SECRET is in both copies. With the `<use>` in view the words are copied and `hidden:1` is told.
*Breaks:* `r3y9ev`; `LeftOutKind.hidden`; `LeftOut` (what was left out of the copy).

**V9** (defect). packages/tool/browser-capture/src/page/take.ts:985-995, :1204-1229
*Wrong:* The tool asks hosts for pictures the browser itself never asked for. A picture set to load only when scrolled to is fetched by its `src`, so another party (a picture's host, which need not be the source) sees the member's address because of the tool. The member is told only that the source may be asked again, "as reloading would"; reloading would not ask for these.
*Evidence:* Probed: `<img loading=lazy>` 20,000 px down at another host: the browser alone asked 0 times in 1.5 s after loading, and `takePage` asked once.
*Breaks:* contract.ts head and `CLAUDE.md` ("asks the network for nothing but the source again"); `GivingCost.source_may_be_asked_again`; `n22xc8`.

## Gaps

**V10** (gap). packages/tool/browser-capture/src/page/take.ts:454-490 (`cutOf`), :945-947
*Wrong:* Other ways a page cuts words to nothing are taken as shown and not told: a `clip-path` of `path()` or with `calc()`, a mask that is wholly transparent, the back of a turned card (`backface-visibility:hidden`), and generated words placed off the page (`generated` looks at `text-indent` and size only). A box up to 2 px high counts as room for its words.
*Evidence:* Probed: `clip-path:path('M0 0')`, `clip-path:inset(calc(50% + 1px))`, `mask-image:linear-gradient(transparent,transparent)`, `transform:rotateY(180deg);backface-visibility:hidden`, `i::before{position:absolute;left:-9999px}` and `max-height:1.5px;overflow:hidden` each give SECRET with nothing told.
*Breaks:* `LeftOutKind.hidden` ("what is wholly transparent", "cut to a point or placed where no scrolling reaches"). If some can't be judged, the contract should say so, as it does of covered words.

**V11** (gap). packages/tool/browser-capture/src/page/take.ts:646, :936, :757-768
*Wrong:* The guard against depth stands at 1,000, and the stack ends before it, so the page can't be copied and the member is told `page_gone`. `formulaOf` has no guard at all. An engine with a smaller stack would fail sooner. No test reaches the guard.
*Evidence:* Probed in Chromium 1243: 900 nested `<div>` made by a script are copied; 990 and 1,500 throw `RangeError: Maximum call stack size exceeded`. Markup alone is held to 512 by the parser and passes. A formula 6,000 deep did not end in two minutes; whether the tool or the browser's layout was slow was not told apart.
*Breaks:* `takePage`'s outcome; `LeftOutKind.parts_unread`; `2nzkzj` (the guard is unproven).

**V12** (gap). packages/tool/browser-capture/src/page/take.ts:498-529 (`textOf`)
*Wrong:* A long text partly cut off is measured word by word, and each measure costs in proportion to the whole text, so the time grows with its square. The page stands still throughout, and past ten minutes the member gets `copy_too_slow`. Asking first which lines are cut would do.
*Evidence:* Probed, a `<pre>` with `overflow:hidden` and one long line: 500 lines 0.08 s, 2,000 lines 0.7 s, 6,000 lines (200 kB) 4.6 s; not cut, 6,000 lines take 0.02 s. By the same growth 60,000 lines (2 MB) would take 7 to 8 minutes. For measure: a table of 40,000 rows and 200,000 cells took 23 s, in proportion to its size.
*Breaks:* `WAIT_LIMITS.copy` and `largestOf` (a page well under the size told beforehand can't be given).

**V13** (gap). packages/tool/browser-capture/src/page/take.ts:330-335, :603-610, :742
*Wrong:* A clip or gradient that a style names in a drawing is told as taken and is not written, where no shown drawing comes after it. What is owed is written only by the next `wholeDrawing`, and the drawing that holds such a clip is commonly of no size and so hidden.
*Evidence:* Probed: `<svg width=0 height=0><clipPath id=c>...</svg><p style="clip-path:url(#c)">`: the sheet says `clip-path:url("#d0")`, nothing in the copy has that id, and `parts_unread` is not told.
*Breaks:* `LeftOutKind.parts_unread` (a drawing that could not be taken is counted).

**V14** (gap). packages/tool/browser-capture/src/tool.ts:348-352, :366
*Wrong:* The tool says `given`, and lets its copy go, when the team's page was passed only the last piece. `passed` is the furthest byte reached, not what was passed, and `have_it` is believed on it.
*Evidence:* Probed with a copy of three pieces: `next` 2, then `have_it`: the view is `given`, one piece was sent, and the page's copy is gone. The receiving side here always asks in order, so it takes another release or a faulty page to meet it.
*Breaks:* `ToolView.given` ("The team's page has the copy"); `PageSays.have_it` ("It has the whole copy").

**V15** (gap). packages/tool/browser-capture/src/tool.ts:417-425 (`#used`)
*Wrong:* The copy is told as `savable` after it has gone. When the hour of `WAIT_LIMITS.unused` ends during a giving, the tool's own timer does nothing and is not set again, so a later ending still says a copy is here. Reached when the team's page is made ready and loaded again, since `sign_in`'s half hour begins afresh after each `ready`.
*Evidence:* Probed: `here`, `sign_in`, 30 min, `ready`, `here`, `sign_in`, 30 min, `ready`, `here`, `sign_in`, then nothing: the view is `stopped`, `not_signed_in`, `savable: true`; `saveCopy` answers `no_copy`.
*Breaks:* `ToolView.stopped` ("a copy was made and is still here"); `WAIT_LIMITS.unused`.

**V16** (gap). packages/tool/browser-capture/src/says.ts:58-78 (`readOffered`)
*Wrong:* An offer that contradicts itself is read as ours: `as_shown` with a type other than a web page's, such as `application/pdf`. The team's page would then state a file as one the tool made. The release named in the offer is also not held to the one in `hello`, so `TOOL_OLDEST` is judged on one and the other is recorded.
*Evidence:* Read: `copy` and `mediaType` are each checked alone, and `receive.ts:139-144` never compares `offered.tool` with the version greeted. No test offers either.
*Breaks:* `CopyKind.as_shown` ("one HTML file"); `NotOurs` ("not in this shape"); `TOOL_OLDEST`.

**V17** (gap). packages/tool/browser-capture/src/manifest.ts:107-116
*Wrong:* Firefox's manifest has no `browser_specific_settings.gecko.id`. Mozilla requires an id for a tool of manifest version 3, and signs none without it. The contract doesn't say that the entry adds it.
*Evidence:* Read. The requirement is from my own knowledge of Mozilla's rules and its linter (`EXTENSION_ID_REQUIRED`); its pages were not opened here, and Firefox was not tried. If the id is `app/browser-tool`'s to give, the contract should say so.
*Breaks:* `toolManifest` ("returns the manifest of the tool's build for it").

**V18** (gap). packages/tool/browser-capture/test/page.test.ts, test/tool.test.ts, test/pressed.test.ts:47
*Wrong:* Promises no test shows: a page of `application/xhtml+xml`; a formula; the counting of a closed part the tool can't read; the half minute for one picture and five for all (`take.ts:1200-1210`); a canvas that is typed in; a host that throws or rejects in `kept`, `keep`, `save`, `closed` or `say` (`tool.ts:177`, `:189`, `:253`, `:448`, `:465`). The one test in the installed tool binds a `readAddress` that accepts anything.
*Evidence:* Read, by looking for each in `test/`. V1 and V7 stand where the first two are missing.
*Breaks:* `2nzkzj`, `gjgwft`.

## Standards

**V19** (standard). packages/tool/browser-capture/test/pressed.test.ts:15
*Wrong:* A test reaches into another package's source: `@civicsmith/intake-fetch`'s `src/address.ts`, by rewriting the path its contract resolves to. It breaks without notice when that file moves, and the use is in no index.
*Evidence:* `import.meta.resolve("@civicsmith/intake-fetch").replace("contract.ts", "src/address.ts")`. `hosts.ts` takes the same function from the contract.
*Breaks:* `pg6v0z`, `rzqj80`.

**V20** (standard). packages/tool/browser-capture/src/tool.ts:48 and contract.ts:136
*Wrong:* `GIVE_PATH` is stated twice, and the contract's is not bound to the one the tool uses, unlike every other value here. A change to one compiles and leaves the team's page and the tool at different paths. (`TEAM_MARK` and `SAVED_PAGE_MARK` have to be written again in the functions given to the page, and tests hold them.)
*Evidence:* `export const GIVE_PATH = "/give"` in both; `tool.ts` uses its own.
*Breaks:* The layout of the merged packages (`export const name: <type> = nameImpl`); `pg6v0z`.

## Looked at and found sound

- Names of files: 400,000 made-up titles and addresses, for three types, each gave a name the team's page accepts.
- `clip-path` of `rect()`, `xywh()`, `circle(0 at ...)` and `inset(0 100% 0 0)`; `hidden=until-found`; `content-visibility:auto` far down a page; a slide moved out by `transform`; a collapsed table row; a modal over a page that can't scroll; an unscrollable frame; the newer styled `<select>`; a filled-in password field.
- Module state: none that changes. The clock and randomness come from the host; the functions in the page use the page's own timers, which nothing can pass in.
- Nothing of the old code, its ids, its comments or a `TODO` was found, and no SQL.
- An editor that draws typed words in ordinary parts beside a field of one pixel (as some code editors do) has them copied as words shown. No browser tells these apart, so it is not listed as a fault; the contract's "any part of the page that can be typed in" promises slightly more than can be kept.
