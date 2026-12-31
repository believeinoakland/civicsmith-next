# Unit 15: a timestamp held over an archive (`n7jbxzpjs`), as built. 31 December 2026
Paper: notices/design-14.md §4 (30 December), checked against claude/br-6c at 300f5d8401. Readings are a worker's, not Bob's words.

## Where the paper is wrong, and what is built
1. **`over: "file" | "container"`, always there,** would make every case signed without it malformed (the shape takes no other field than its own, and a case is read by its exact text). Built: a second form of the timestamp's attestation, `{…, over: "container"}`; one without `over` is over the file, which is what every older one is. Nothing signed changes its text or its meaning.
2. **"Only where the file has none of its own."** `readyEvidence` asks for the file's own as soon as an owner presses it, and it holds afterwards. By the paper the case would then drop the archive's of the day of capture and show the file's own of today: weaker than `5amcbs` gives. Built: the archive's is shown where the file shows none, or beside the file's own where the archive's was asked for earlier. Both are true, and each says over what it is.
3. **slice/case-evidence can't tell alone whether the archive travels.** slice/case-checks keeps it back too, for the text of a standard that is sold in another file of it (`archiveWith`), and a document that holds such a text goes as its passages. So case-evidence gives the archive's timestamp apart (`ConfirmedHere.overArchive`), `lacking` counts the file's own as before, and slice/case-checks joins them once it knows how the document travels (`confirming.ts`, the one place).
4. **"The file's own timestamp is asked for" only where the archive stays behind.** It is asked for as before wherever the file has none, once somebody presses it: else a document whose archive is kept back later could never be acknowledged (`not_asked_again`), since nothing would look lacking. Nobody has to press it where the archive's stands.
5. **"A reader can then check all of it."** The checker opens no archive: it checks the token against the archive's digest, and says as before that the archive was not opened (`container_not_opened`). The reader has both files. The published page had no way to the archive file; it has now, beside such a timestamp.
6. **slice/case-judging** needs no code: `lackingVouchers` counts by who vouches, the token is a file by its material as before, and the hour of an unnamed source is judged by every timestamp. Its contract says it.
The archive's timestamp is refused in a case (`document_malformed`, at its `over`) for a document with which no archive travels, for an observation and for material of an unnamed source; so nobody signs or reads one that can't be checked.

## The table of states
"Archive's" is what stands over the digest of the very archive that travels with the document. One place each: which stamp, slice/case-evidence `stampOfArchive`; whether it goes, slice/case-checks `confirmedAs`.
| State | The case shows | Lacking | What is said |
|---|---|---|---|
| The archive's there; the file has none | the archive's, `over: "container"` | - | "of the archive file that this was taken from"; co-attested |
| Both; the archive's asked for first | both | - | each by what it is over |
| Both; the file's own asked for first | the file's own | - | as before |
| None held over the archive, or every asking failed, or it is still owed | the file's own, or none | the timestamp, where none | as before: self-attested, asked for again, acknowledged |
| Asked for later than the capture ("late") | it, with its own time | - | that time: it proves only that the archive existed by then |
| Held over another archive than the one that travels (the file came in two; an archive about the archive) | none of it | as if none | nothing |
| The archive at the address changed since | the new file is another archive, with its own digest and stamps; the case keeps to the one that travels | - | - |
| The archive travels no more, before preparing | the file's own or none | the timestamp | the want comes back |
| The same, after preparing | the case is void (`carriageLapsed`, the pin of the archive; `standard_misstated`) | | as before |
| The archive stays behind (a picture, something covered, contents unknown, not fetched by the team) | the file's own or none | as today | nothing of the archive or of its digest |
| Given by a person, or a day's end: a stamp over the archive for such a coming in | never | | it could tell that somebody gave it |
| The file also came from nobody at first, later openly (`timestamps: {since}`) | the archive's only if asked for since then | | - |
| On a day whose hours the case may not tell | by its day; left out by the owner's act, as the file's own | the timestamp, once left out | - |
| The source is withheld | never: such a file travels as a copy, without an archive | | refused by the form |
| The authority's clock differs from the team's | the time that the token itself gives | - | the checker compares with that alone |
| The token can't be read, is over the file and not the archive, or gives another time | as stated | | the checker: `malformed`, `other_bytes`, `other_time` |
| The archive's file is destroyed after publishing | the signed text stays | | the file is told as gone; the token still fits the digest that the case states |
| A case signed before | no `over`: over the file | | unchanged |

## Not Bob's to settle, tell him
A timestamp of an archive counts for each file in it, as his principle in `5amcbs` has it, and only where the archive itself is published with the case. Where it isn't, the case still says less than the team holds.
