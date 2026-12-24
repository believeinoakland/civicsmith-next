# What `intake/acquisition`, written anew, leaves for others

## Met
- `intake/acquisition`: a register behind a fee is read as one where Civicsmith fetched it signed in at a member's act (records-4; known fault 13).
- `intake/acquisition`: `passageText` gives the lines a reading places in a rectangle, and the whole page only where it places none (s-content).

## Owed by others
- `slice/looks`: the log keeps the words of each name looked up (`ReferenceSubject.reference`), and expunging the document doesn't reach them, nor are they withheld while it is out of use; a forgetter there.
- `found/formats`: a web page's links with the paragraph each stands in, as for Word (`lists.links`, `null` for html); without it a web agenda's files are tied to no item. Also which of several pictures stands where in an office file.
- `found/formats-pdf`: a link's words where its font states no widths or no `/ToUnicode`; without them links on a page of several items are tied to none.
- `slice/assistant`: `registerTranscriber`; whoever keeps objectives: `registerWorkOrder`. Nothing fills either yet.
- `slice/inquiry`: after a copy is put back, hand its citations over again (`interpretCited`), or dates still owed then are never drawn.
- `found/reading`: a letter for a transcribed page whose model is calibrated; pages the PDF worker failed on read as settled though a later try may read them.
- `found/runtime-limits`: a figure for the OCR confidence floor, once the canon has one; every call here passes none, so a line the engine is least sure of is text, searched and cited.
- `intake/file-safety`: a way for a reader to say that stored bytes are no longer those captured. The PDF worker answers `digest-mismatch`, and nothing takes it, so this program's own text of those bytes still stands. Possibly serious.
- `found/readers-civic`: "Bo Birch, Harbour Master" is read as "Bo Birch," with the comma, and goes to entities so.

## Owes
- `intake/acquisition`: a PDF still over 24 MiB without its pictures ends `not_read` if its index is lost, or if it is encrypted and its page count can't be read; the links of an agenda that large end `over-limit`.
- `intake/acquisition`: after a copy put back in the midst of pages read again, what the kind's reader named is still from before those pages.

## For the canon

- `r90enf`, `vvz646`: text below the OCR floor is discarded and never indexed, and no entry says that none is set. Words to add, by harvest map §6 item 392 (b): "Until a floor is measured there is none: what an engine read above the legibility limit is kept, shown and labeled."

## Must act

- `found/readers-civic` `RegisterPage`, `RegisterNoMatchCode`, `RegisterFailureCode` -> `slice/following`: state `memberCapture` as `true` only for a page that came by a member's own act (their own browser, fetched for them signed in, or a file they gave), and as `false` in every unattended turn.
- `found/readers-civic` * -> none: words alone.
- `intake/acquisition` `contentRead`, `TextWaiting` -> `slice/find`: `contentRead` refuses `text_waiting` until a document's first reading has ended, where an empty list was possible; treat it as not yet known, never as nothing found. `text_not_read` is answered for a register's kept file too.
- `intake/acquisition` `Named` -> `slice/find`: telephone numbers, and streets of a line that may name a person, are left out of a thing's label, key and facts, so its fact `leftOut` may stand there and a key may be `null`.
- `intake/acquisition` `UnitShown`, `UnitIndexed`, `PassagePart` -> `slice/find`, `slice/content`: where `hidden: false` is told to a member, don't say that the words show; the shape is the same.
- `intake/acquisition` `compareCaptures` -> `slice/following`, `slice/operations`: versions that read alike, but where text is missing or a picture's words differ, are no longer told as unchanged but as `undetermined`; take that as not settled, never as a confirmation, and see that it doesn't flag what cites the document at every look.
- `intake/acquisition` `interpretCited`, `acquisitionRebuild` -> `slice/inquiry`: hand your citations over again after a copy is put back.
- `intake/acquisition` `passageText`, `passageParts` -> `slice/content`, `slice/find`, `slice/contradiction`: where a place gives no text, ask `unreadOf` before saying that it holds none; it may be a page nobody read.
- `intake/acquisition` `startAcquisition`, `BesideItem`, `besideText`, `TextRepair` -> none: how a PDF over 24 MiB is read, an encrypted one too, and that of a file attached to one its name alone is told; every shape is the same.
- `intake/acquisition` `InterpretStands` -> none: `text_given_in_part` is new, and has its words in `edge/words`.
- `intake/acquisition` `cellsIn`, `ASSISTANT_READS`, `RestsOnWorse`, `CalibratedEngine` -> none: words alone.
- `found/formats-pdf` `pageSource` -> none: it also answers who made the text layer, and how many pages an encrypted file has.
- `intake/acquisition` * -> none: no other package need change for the rest.
