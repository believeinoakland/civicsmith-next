# keptFrom along a line of copies (nzyzy66w2)

D = the document asked of. O = the one an entry was declared from.

| way (how capture tells it) | text the other's? | places the other's? | up (O is what D came from) | down (O came from D) |
|---|---|---|---|---|
| same bytes (`copiesOf`; expunged: KEPT_COPY_OF, GONE_SAME) | yes | yes | by place | by place |
| redacted copy, made here, by a member, or a letter/register file that gave way (`redacted`) | yes, but for what was covered | not told: capture doesn't say who made it, a member's own may drop pages, a covered passage may move the rest | whole | whole |
| kept part of a register's file (`register_part`) | yes, some rows | no: rows were left out | whole | whole |
| page's part (`with_page`) | own text, that may be the page's (what the source served, a frame) | no | declared from the page: whole | declared from the part: page whole |
| archive's file (`unpacked`) | own text, inside the archive | no | declared from the archive: whole | declared from the file: archive whole |
| two parts of one page, two files of one archive | no | - | not followed | not followed |
| a file of a redacted copy of an archive/page, against the files of the original | may be the covered form of any of them, but not of one that stands in both unchanged | no | whole | whole |
| `arrivalsUntold` (came again, no arrival says so) | as the way would be, which isn't told | no | whole; followed on as an archive while held, as an original once gone | whole, by `cameAgainFrom` of intake/capture; from a register's part it is followed as a kept part |
| another page/archive that has a file of D too | nothing says so | - | not followed | - |
| fetched, given, in person, pulled, imported, cited | came from no document | - | - | - |

Any other file of the same text: can't be known until declared from.

Walk from D. States: free (D, its copies) -> any way; inside (gone down into a page/archive) -> copies and further inside;
outside (gone up) -> copies and further up, and down only once at a redacted twin of the page/archive. Whole at the first
document met that has any kept text. More than LINE_MAX documents: whole. Each document's neighbours read once a call.
Nothing is read where no text at all is kept.

Expunging G in the middle: `Arrived.from` of what was made of G, and `madeFrom(G)`, answer still. What G was made from goes
with its arrivals -> GONE_FROM (gone, source, came), ids, travels to administrators. Who had its bytes -> GONE_SAME, never
travels (as KEPT_COPY_OF); so what hung on that alone is marked KEPT_COPY, whole in a copy put back. No digest.

A copy whose bytes were held already: `cameAgainFrom` names it, beside `madeFrom`, which goes by first arrivals.
