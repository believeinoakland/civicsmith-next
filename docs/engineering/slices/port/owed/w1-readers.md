# w1-readers: the older office files, a web page's links and `textLost`, joined

It joins `claude/p11-textlost` (pull request 411, over 404 and 398) and `claude/p10-older-files` (398's last commit). What those units leave stands in their own pages, brought up to date here.

## Owes

- `intake/acquisition`: three comments of its `contract.ts` no longer say all that is so, and were left because this unit was not to change that contract. `unreadOf` and `TextComplete` say that of a document that is `whole` nothing is listed: what its reader states without any text being lost is listed now (`hidden-words-kept`, `hidden-words-untold`, `styles-untold`, `links-unread` and others), and the document stays `whole`. `UnitShown`, `PassagePart` and `UnitIndexed` don't say that `hidden: false` leaves untold whether the words show where `unreadOf` lists `hidden-words-untold` or `styles-untold`. The contract of `claude/p10-acquire` has words for each.
- `found/reading`: the comment of `Counters` says that `skipped` counts what a document's reader stated unread; it counts that only where text may be missing for it (`textLost`), and a PDF reader's notes of that kind, each once. Its shape is the same. It was left for the same reason.
- `intake/acquisition`: an agenda's `stretch` is not used. `agenda_files` ties a file to the item whose link stands above it on the page, by rectangles, as its contract says; a stretch is a place in the text, which has none. The search by stretches comes with `claude/p10-acquire`.
- `found/reading`: the form of its stored state is `reading-state/5`, the number `claude/p10-acquire` gives another form, which must take the next one when it lands.
