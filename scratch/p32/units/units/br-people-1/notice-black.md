On a page of a PDF, where words that a program found are covered, the black area drawn in their place is exactly as wide as the words were. A home address or a telephone number that somebody knows as one of a few can be told by that width, on the page and in the file: each candidate, set in the font and size of the words beside it, is measured against the area.

What it breaks: Bob's item 756, "The home address or phone number of a person must never be published" (`vdyj3p`, `vkn739`). The letters themselves are gone.

What to do: the black is drawn so that it doesn't tell how wide the words were. This is written and waits: commit 516a39275 on `claude/br-people-2b` (some 250 lines in `packages/found/redaction`), which comes by a pull request of its own after pull request 1208. An area that a member marked by hand is as wide as they drew it, and isn't concerned.

How sure: read in the code, first when pull request 1208 was read; nothing was run for this notice.
