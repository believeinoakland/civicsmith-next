What goes wrong: a PDF of 4 KB ends the process that opens it for want of memory. One object of under 4 MiB, packed in an object stream, may hold two million empty strings (`[()()()…]`), and each weighs about 200 bytes once it is parsed: some 400 MB. The ceiling on one object (`limit.pdf.direct_object`, 4 MiB) counts the bytes it is written in, not what it becomes. Empty dictionaries weigh as much (195 bytes for 4), lists of one figure 111 for 3; lists of figures and of references, which ordinary files hold, 10 and 43 each.

What it breaks: a Worker has 128 MB in all (`pwc60v`), and one that runs out of memory gives no answer about the file, not even that it couldn't be read.

Where: `parseWindow` in `src/values.ts`, called for every object as the document is opened (`scanSteps`, `loadStreams` in `src/document.ts`), so `readPdf`, `readPdfRange` and `openPdfRange` too. Not where parsed objects are kept: those are weighed (`weightOf` in `src/object-table.ts`) since the pull request that mends `nv0f7djw4`.

What to do: count what a value weighs while it is parsed, and stop at a ceiling as at the ceiling on bytes: the object isn't placed, the note `over-bound` and the active part `unread` say so. The ceiling has to stay far above what ordinary files hold, which the 1,388 PDFs compared for 982 can show.

How likely: only a file made for it. How sure: run by hand on main, 27 December 2026, with a heap of 110 MB: `[` + `()` two million times + `]` as the only object of an object stream.
