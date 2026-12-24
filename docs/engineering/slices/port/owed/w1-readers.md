# w1-readers: the older office files, a web page's links and `textLost`, joined

It joins `claude/p11-textlost` (pull request 411, over 404 and 398) and `claude/p10-older-files` (398's last commit). What those units leave stands in their own pages, brought up to date here.

## Owes

- `intake/acquisition`: `agenda_files` ties a file to the item whose link stands above it on a page of a PDF. Of an agenda of any other kind it now says `not_done`, `no_reader`, where it said that it was done and found none. An agenda's `stretch` would tie them; `claude/p10-acquire` does it.
- `found/reading`: the form of its stored state is `reading-state/5`, the number `claude/p10-acquire` gives another form, which must take the next one when it lands.

## Must act

- `intake/acquisition` `UnreadItem`, `unreadOf`, `TextComplete` -> none: a part listed says whether text may be missing for it (`textLost`), and what costs no text is listed too, of a document that is `whole` as well, so that a member is told that nobody can tell which words of an older Word document are hidden or deleted. `ui/document`, the one that shows them, sets it apart from what was not read.
- `intake/acquisition` `UnitShown`, `PassagePart`, `UnitIndexed` -> none: the comments now say that `hidden: false` does not say of such a document that the words show; the shapes are the same.
- `found/reading` `Counters` -> none: the comment now says that `skipped` counts what a reader stated unread only where text may be missing for it; the shape is the same.
