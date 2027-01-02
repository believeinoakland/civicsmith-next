What goes wrong: `passageText` doesn't say how legible a page was that a machine read (`pagesOf` has it, but is a member's op). So when a passage is cut from a sent letter whose file has machine-read pages beneath a typed letter, `slice/filings` can't tell a page on which the whole passage may stand unread from one that was read well.

What it breaks: nothing false is told. `passageElsewhere` names the letter's own document whenever such pages stayed, so a member is sent to look also where every page was read well, and isn't told which page.

What to do: `passageText` gives each machine-read part the legibility of its page, as `pagesOf` has it, and `slice/filings` (`wordsWithout`, `mayStay`) names the letter only where a page was read poorly. A line that the engine missed on a page otherwise legible stays unknown, and the copy's head covers it.

How sure: read in the code, in the blind reading of pull request 1038, 27 December 2026.
