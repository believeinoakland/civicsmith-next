# p11-textlost: whether a note costs text, and where an agenda's items stand

Step 1 of [`acquisition-split.md`](https://github.com/believeinoakland/civicsmith-next/blob/claude/p11-acquire-split/docs/engineering/slices/contracts/acquisition-split.md). It stands on `claude/p11-web-links` (pull request 404, over 398).

## Must act

- `found/formats` `Unread` -> none: `textLost` says whether words may be missing for a statement, by the statement and not by its code. `intake/acquisition` and `found/reading` both go by it, and have no list of codes.
- `found/formats-pdf` `Note` -> none: `textLost` is `true` for a loss that no marker of a page tells of, so it may be anywhere. `found/reading` counts each such note once, and `intake/acquisition` tells of it as a part unread at no known place, pages that were not found with their count.
- `found/formats-pdf` `Marker` -> none: the comment now says that every marker but `word-gap-undetermined` says words of its page are or may be missing, as before.
- `found/recognisers` `Entity`, `Stretch` -> none: an agenda's item has its `stretch`, and `stretchesAgain`. `intake/acquisition` keeps neither, so no answer to a member has them.
- `found/recognisers` `contentTypes`, `registerContentTypes` -> none: the version of the agenda's and of the minutes' reader is 2, since an item no longer takes the subject of a number read before it, nor a line of a page's head or foot for its subject or sender.
- `found/recognisers` `entity`, `readAgain` -> none: each takes a stretch last, which may be left out.
