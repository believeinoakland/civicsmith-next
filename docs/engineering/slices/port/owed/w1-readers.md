# w1-readers: the older office files, a web page's links and `textLost`, joined

It joins `claude/p11-textlost` (pull request 411, over 404 and 398) and `claude/p10-older-files` (398's last commit). What those units leave stands in their own pages, brought up to date here.

## Owes

- `intake/acquisition`: no answer tells a member that it can't be known which words of an older Word document are hidden or deleted, or what styles it has (`hidden-words-untold`, `deleted-words-untold`, `styles-untold`). Its contract has `unreadOf` list nothing of a document that is `whole`, and an item of that list doesn't say whether text is missing for it, so the page of a document would call such words unread. It takes a change of the contract: `textLost` on `UnreadItem`'s part, with the comments of `unreadOf` and `TextComplete`, as `claude/p10-acquire` has it, and then `ui/document` showing apart what costs no text.
- `intake/acquisition`: `UnitShown`, `PassagePart` and `UnitIndexed` promise whether the file hides a unit, and in such a document `hidden: false` can't say so; their comments must.
- `found/reading`: the comment of `Counters` says that `skipped` counts what a document's reader stated unread; it counts that only where text may be missing for it (`textLost`), and a PDF reader's notes of that kind, each once, and pages it did not find by their number. Its shape is the same.
- `intake/acquisition`: `agenda_files` ties a file to the item whose link stands above it on a page of a PDF. Of an agenda of any other kind it now says `not_done`, `no_reader`, where it said that it was done and found none. An agenda's `stretch` would tie them; `claude/p10-acquire` does it.
- `found/reading`: the form of its stored state is `reading-state/5`, the number `claude/p10-acquire` gives another form, which must take the next one when it lands.
