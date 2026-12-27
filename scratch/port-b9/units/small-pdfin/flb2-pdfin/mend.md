# The mend of 967 after the blind read (runs/read967.md)

All nine findings are true. The common mistake: "none" was what is left when nothing was found, not what was earned.

## The rule (src/marks.ts, files.ts)
One pass over the file's bytes, and one over each opened object stream as it is opened, notes where a name that marks a file stands:
`/EF`, `/EmbeddedFile`, `/Filespec`, in any `#xx` spelling. When the objects are walked, a mark is accounted for only where it lies in a
definition (standing or replaced) that the parser read to its close and *kept*: a kept key or name, or inside a string. Not accounted for: a
mark in a comment, after a value broke off, behind a duplicate key, in an open string, between objects, in the unread part of an object
stream, or in a stream's data after an object header (data of a told file, and data with no header before the mark, are data). One such mark =
active `unread`/`unaccounted` + note `links-unread`. Beside the marks, whatever the reader knows it skipped or cut says so too
(an object stream not opened, an object the index names and that isn't there, a value unread on second asking, the work bound).

| # | True | Mend at the cause | Else under the rule |
|---|---|---|---|
| 1 cost of labels | yes | a label named by reference is read once per object, and its characters count as work; past INFO_STRING_MAX no label | work bound |
| 2 fence in a string or comment | yes | value left open inside a string or comment at the fence is read on past it, accepted only where it closes and `endobj`/`stream` follows; bytes re-read are bounded | mark |
| 3 open string at the end | yes | what was open at its fence is no object's: an end of the file is looked for from its start | |
| 4 object streams passed over | yes | opened: any stream whose /Type resolves to ObjStm, has /N and /First, or is named by the index; else `objstm-undecodable`. Types are no longer interned past those asked for (65,536th) | named object still missing = unaccounted |
| 5 nested past the stack | yes | said over-bound | mark |
| 6 object where the scan passed over | yes | read at the index's offset; header may have NUL and comments between | mark |
| 7 trailer | yes | trailers are walked, object null | mark |
| 8 cost of re-inflating | yes | both walks go in the order the bytes stand (stream, then offset), and are held to a work bound | unaccounted -> over-bound |
| 9 after the last object | yes | bytes after the last object that are no index, with no end before them = unaccounted | |

## The like elsewhere (rule 10)
- 1/8: links.ts nameTreePairs and active.ts /Names (one array named by many nodes); listSteps' /Kids; digests of many streams; an object stream whose
  pairs all name one place (document.ts loadStreams); total inflated by opening; `endstream` searched to the end for each endless stream.
- 2/3: the second read in xrefSteps uses the same fence: one method for both. parsed() in the table reads to a fixed width, right by construction.
- 4/5: get()/peek() giving undefined on a second asking; replacedAt() giving null for unreadable; /EF or /RF that leads to neither dictionary nor stream.
- links-unread: objstm-undecodable of a replaced stream has textLost false, so links said nothing: noted now wherever active says unread.

## What 965 reads
`ActiveItem.kind === "unread"` (any detail) and the note `links-unread`: both reach it as `besideOf(...).lookedFor === false`, which holdsFiles counts as "may hold". Nothing to take.
