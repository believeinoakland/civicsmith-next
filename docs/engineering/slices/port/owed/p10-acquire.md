# What `intake/acquisition`, written anew, leaves for others

## Met
- `intake/acquisition`: a register behind a fee is read as one where Civicsmith fetched it signed in at a member's act (records-4; known fault 13).
- `intake/acquisition`: `passageText` gives the lines a reading places in a rectangle, and the whole page only where it places none (s-content).
- `found/reading`: what a reader stated unread is counted by its `textLost` and not by its code, as `intake/acquisition` does (asked by `p11-textlost`).

## Owed by others
- `slice/looks`: the log keeps the words of each name looked up (`ReferenceSubject.reference`), and expunging the document doesn't reach them, nor are they withheld while it is out of use; a forgetter there.
- `found/formats`: which of several pictures stands where in an office file; until then all their places are listed as unread till every one has words, and the words of one are said to be hidden only where every place that shows a picture is.
- `found/formats`: `readCells` reads a delimited file only whole, so of one with more cells than `limit.table.cells` not even a small range can be read, and of a sheet or delimited file over `limit.table.bytes` none, though both are within the published limits; a range of a delimited file, and a source read by parts, would mend it.
- `found/formats-pdf`: a link's words where its font states no widths or no `/ToUnicode`; without them links on a page of several items are tied to none.
- `slice/assistant`: `registerTranscriber`; whoever keeps objectives: `registerWorkOrder`. Nothing fills either yet.
- `slice/inquiry`: after a copy is put back, hand its citations over again (`interpretCited`), or dates still owed then are never drawn.
- `found/reading`: a letter for a transcribed page whose model is calibrated; pages the PDF worker failed on read as settled though a later try may read them.
- `found/reading`: a step of the transcriber takes one model and version (`TranscriberAnswer`), so where a later part of its pages is answered by another, that text is dropped though it may have been paid for, and the pages stay unread; an answer that names the model for each page would keep it.
- `found/runtime-limits`: a figure for the OCR confidence floor, once the canon has one; every call here passes none, so a line the engine is least sure of is text, searched and cited.
- `intake/file-safety`: an act by which a reader that was told by a worker that stored bytes are no longer those captured has the file judged and held (`file_altered`) at once: `judgeBytes(safety, ctx, document, file)`, answering `captured`, `altered` or `under_way`; its design isn't read yet. Until it is there `intake/acquisition` judges by itself and holds back its own text, while `fileSafetyOf`, `captureReader` (`substrate/analysis`) and what cites the document learn of it only by the next scan. Possibly serious.
- `intake/capture`: how altered bytes are put back in storage. No contract says that bringing the same file again replaces them, so a member is told to tell an administrator (`tell_administrator`).
- `found/readers-civic`: "Bo Birch, Harbour Master" is read as "Bo Birch," with the comma, and goes to entities so.

## Owes
- `intake/acquisition`: a PDF still over 24 MiB without its pictures ends `not_read` if its index is lost, or if it is encrypted and its page count can't be read; the links of an agenda that large end `over-limit`.
- `intake/acquisition`: what a member had an engine read of a picture beside the text, or a model of a page, is given up with the rest once stored bytes were altered, though an engine's reading of a file held to its digest was sound; it is asked for again.
- `intake/acquisition`: a web agenda's links after the line of its last item's number are tied to nothing and told as `links-unread`, since nothing says where that item ends; most web agendas read so.
- `intake/acquisition`: a link between two numbers of an agenda with no subject line between them, or two, is tied to no item, and the part of a PDF or an office file says `done` all the same.
- `intake/acquisition`: `picturesOf`'s `undetermined` tells of pages whose pictures could not be listed, and not of a page nobody opened, which `unreadOf` lists and `besideText` says was not looked at.
- `intake/acquisition`: what was lost of a file at no place that its reader knows is told at every place that has text (`read: "in_part"`), since it may be there.
- `intake/acquisition`: a file that comes in has every interpreted agenda with links not yet held opened again, since no address is kept to compare; it is done in `text-reading`, so it holds up no member's request, only first readings.
- `intake/acquisition`: a street stays in what is taken from an agenda, minutes or a report, though the line names a person beside it (`Named` says so); it may be a planning matter's place or somebody's home (`vkn739`), and nothing tells which.
- `intake/acquisition`: after a copy put back in the midst of pages read again, what the kind's reader named is still from before those pages, which `contentOf` and `kindsTold` say.
- `intake/acquisition`: a page of a PDF's own text that landed only in part is unread and not owed: only reading the document whole again mends it. One an engine or a model read is owed, and is read again among the unread, with the whole, or by a model.

## For the canon

- `r90enf`, `vvz646`: text below the OCR floor is discarded and never indexed, and no entry says that none is set. Words to add, by harvest map §6 item 392 (b): "Until a floor is measured there is none: what an engine read above the legibility limit is kept, shown and labeled."

## Must act

- `found/readers-civic` `RegisterPage`, `RegisterNoMatchCode`, `RegisterFailureCode` -> `slice/following`: state `memberCapture` as `true` only for a page that came by a member's own act (their own browser, fetched for them signed in, or a file they gave), and as `false` in every unattended turn.
- `found/readers-civic` * -> none: words alone.
- `intake/acquisition` `contentRead`, `TextWaiting` -> `slice/find`: `contentRead` refuses `text_waiting` until a document's first reading has ended, where an empty list was possible; treat it as not yet known, never as nothing found. `text_not_read` is answered for a register's kept file too.
- `intake/acquisition` `Named` -> `slice/find`: telephone numbers, and streets of a line that may name a person, are left out of a thing's label, key and facts, so its fact `leftOut` may stand there and a key may be `null`.
- `intake/acquisition` `UnitShown`, `UnitIndexed`, `PassagePart` -> `slice/find`, `slice/content`: where `hidden: false` is told to a member, don't say that the words show; a picture's words are `hidden` now where the file hides the place that shows it, and with `anchor` `null` they may be so untold; the shape is the same.
- `intake/acquisition` `compareCaptures` -> `slice/following`, `slice/operations`: versions that read alike, but where text is missing or a picture's words differ, are no longer told as unchanged but as `undetermined`; take that as not settled, never as a confirmation, and see that it doesn't flag what cites the document at every look.
- `intake/acquisition` `interpretCited`, `acquisitionRebuild` -> `slice/inquiry`: hand your citations over again after a copy is put back.
- `intake/acquisition` `PassageText`, `passageText`, `passageParts` -> `slice/content`, `slice/find`, `slice/contradiction`: a passage's answer now has `read`, so read that one word: say that a place holds no text only where it is `whole` and there are no `parts`; where it is `not_read`, that it was not read; and where it is `in_part`, that more of it may be missing.
- `intake/acquisition` `TextRepair` -> none: how a PDF over 24 MiB is read, an encrypted one too, and that of a file attached to one its name alone is told; every shape is the same.
- `intake/acquisition` `InterpretKind`, `InterpretStands`, `InterpretedPart` -> none: a web agenda's files are tied now, and `links-unread` is also told where some links could not be placed at one item though others were; `text_given_in_part` is told of a part whose text was not read whole too, and what was drawn there before isn't marked as gone; an agenda's item begins and ends where its reader says; `edge/words` has the words for all.
- `intake/acquisition` `TextState`, `TextShown`, `textStatesOf`, `startAcquisition` -> `slice/find`, `slice/content`: a document that was `read` may go `held` (`file_altered`) with no change in file safety's feed, and then `waiting`, its text read from its start: ask `textStatesOf` at each use, and don't take a document once read to stay so.
- `intake/acquisition` `UnreadItem`, `UnitShown`, `BesideItem`, `besideText` -> none: `deleted-words-untold` leaves a document whole and is listed, as `hidden-words-untold` is, both with words in `edge/words`; a web page's links are said not to be looked for, as before; a web page with a tag too long to judge, and a deck with more links than are held, are whole now, the code still listed, and links said not to be looked for in all of the deck; `unreadOf` lists every place of an office file's pictures until all are read; `textLost` is each reader's own word; `lookedFor` is `false` too where a page or a part was never opened, an embedded object or a document's unread comments among them, or was lost, whether or not text is missing for it; a page of whose words only some have landed is listed as unread (`reader-ended`), also while the reading goes on, and is owed where an engine read it; every shape is the same.
- `intake/acquisition` `contentOf`, `transcribePages`, `readText`, `WorkOrder` -> none: words that say what was done already (when the longest facts are left out; a page another model answered for); units, pictures and what is unread stand in their place though no text stands there; and all that is due is weighed.
- `intake/acquisition` `acceptReading` -> none: it also refuses with `NoText` where the document's text cannot be judged now, which had been told as `quote_not_there`; `edge/words` has the codes.
- `intake/acquisition` `DocumentProfile`, `Progress`, `ChangeShown`, `recordCalibration` -> none: `by` and `declared` of a format nobody could tell are said to be `null`, as they were; no time is estimated while a reading stands still; `pages` is `null` where any text of either is missing; and a measurement of another version leaves the one owed as it is.
- `intake/acquisition` `cellsIn`, `ASSISTANT_READS`, `RestsOnWorse`, `CalibratedEngine` -> none: words alone.
- `intake/acquisition` `RereadWhat`, `PageHasText`, `transcribePages`, `transcriptionCost` -> none: a page of whose words only some have landed is asked of the OCR worker anew by a whole reading, and keeps them where that gives none; a model may be asked for it too; and a model is not asked again by itself where its answer went with a saved state that no longer reads.
- `found/reading` `ReadingPurpose` -> none: a held page told as unread, though an engine or a model gave some of its text, is asked for anew by a whole reading and may be asked of a model, and stands where that gives nothing; `intake/acquisition` alone uses it, and does so.
- `found/reading` `Counters` -> none: what a document's reader stated unread is counted only where it says that text may be missing for it, so a list's numbers, a symbol font's signs, a deck's order and a web page's long tag no longer make a document `partial`, and links that may hide text do; `intake/acquisition`, which uses it, judges so already.
- `found/formats-pdf` `pageSource` -> none: it also answers who made the text layer, and how many pages an encrypted file has.
- `intake/acquisition` * -> none: no other package need change for the rest.
