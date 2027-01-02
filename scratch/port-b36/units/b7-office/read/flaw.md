What goes wrong: the time `openDocument` takes to read a Word file grows with the square of how many text boxes stand in one another. A file of 40,000 (a few tens of KB packed) takes most of a minute for each reading, and `redactFile` reads four times or more.

What it breaks: a Worker's processor time ends before there is an answer: no reading, and no refusal.

Where: `isCovered` in `packages/found/formats/src/docx/index.ts` goes up `cover.within` to the outermost cover for each text box and each picture's words, and asks `styles.hidden` of each cover anew.

What to do: keep what was found for a cover (by the `Cover` itself), so that each is told once from the one it is within; or bound how deep boxes may stand.

How likely: only for a file made for it. How sure: run by hand, 27 December 2026: `redactFile` on 5,000 boxes in one another 7 s, on 10,000 19 to 23 s, on 40,000 over 60 s; the profile of the second names `hides`, `hidden`, `of` (`office/nearest.ts`) and `isCovered`, all under this call.
