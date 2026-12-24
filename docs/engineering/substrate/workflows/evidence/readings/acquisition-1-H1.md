# acquisition, reading 1, part H1

As the checker returned it.

## H1-1

- Marked serious by the checker: yes (severity given: defect)
- File: /home/user/wt/p10-acquire/packages/intake/acquisition/src/units.ts:71 (readByMachine), used at units.ts:155; reading/land.ts pageLands and unitOf; kinds/source.ts:152 (hasMachineText); kinds/reading.ts placesOf and content.factsMachineRead
- Source: contract.ts UnitShown, Named, contentOf (factsMachineRead), DocumentNaming, UnitIndexed; canon 0xnnfv

SERIOUS. In a PDF whose own text layer was made by an OCR program (a scan put through ABBYY FineReader or Tesseract, very common), every unit, name and fact is told as not read by a machine.

Evidence: I ran the ladder over a one-page scan with /Producer (ABBYY FineReader 11). The finished chain is [layer, ocr engine 'ABBYY FineReader 11'], but the page's producers are only [{tier:1, program:'main'}], so readByMachine answers false.

What follows, read from the code:
- UnitShown.machineRead (readText, unitsNamed) is false.
- UnitIndexed.machineRead is false, so a search labels it as the document's own.
- Named.machineRead, factsMachineRead and DocumentNaming.named.machineRead are false.
- passageText's machineRead is false. The machineRead that digestsOf gives is false too (I did not follow it into compareCaptures).
- Only textOf.reading.machineRead is true, because units.ts readingByMachine also looks at the chain's machine steps. So two answers about one document contradict each other.

The contract says a unit tells 'whether a machine read it from a picture', and that Named tells it 'so that it is never shown as the publisher's writing'. The chain's machine step, with its page extent, is known only as the reading goes on or ends, so the fix has to take it from there. It must not touch pages an engine did not read.

## H1-2

- Marked serious by the checker: yes (severity given: defect)
- File: /home/user/wt/p10-acquire/packages/intake/acquisition/src/reading/pdf.ts:141 (inPages) and :160 (placed)
- Source: contract.ts startAcquisition (a PDF larger than is read inline), ReadingHeld.chain and machineRead; canon 0xnnfv, 7kjcr1, e9kdw0

SERIOUS. This is in the change just made. A PDF read a page at a time loses the record that its text layer was made by an OCR program.

Each page is cut with pageSource and opened as a file of its own, and that cut file has no /Info. Probe on the same FineReader PDF: opened whole, the range's producer is {determination:'ocr', engine:'ABBYY FineReader 11'}. Cut with pageSource(..., {withoutPictures:true}) it is {determination:'undetermined', why:'no-producer-metadata'}. placed() passes that producer on unchanged.

So the ladder composes a chain of a plain 'layer' step with no 'ocr' step, and even textOf.reading.machineRead becomes false. A machine's reading is recorded and shown as the publisher's own text, with a wrong chain.

The contract warns only that such a file's links are not looked for and its title may not be told. It says nothing of this, and says the file is read 'by this program as any other'. Either the maker is read from the file's own trailer by ranges, or it must be stated that it could not be told.

## H1-3

- Marked serious by the checker: yes (severity given: defect)
- File: /home/user/wt/p10-acquire/packages/intake/acquisition/src/reading/end.ts:324 (aboutAtEnd), with reading/steps.ts:215-233 (fromPdf) and :247 (keepRange)
- Source: contract.ts besideText (`lookedFor`); canon 8ghvb1, 2j973e

SERIOUS. besideText answers lookedFor: true for a PDF's links and pictures although some pages were never opened, so a page not read is told as having none.

`missed` is filled only in keepRange, which runs only for a range that was read. A page whose reading ended the program at every try, whose storage failed for good, or that could not be cut (pdf.ts inPages) goes through the 'failed' branch, which adds nothing to `missed`.

Probe of the ladder: with page 1 of 3 failing as reader-ended, the reading finishes 'partial' with stated null, cut null and facts for 3 pages. aboutAtEnd then writes lookedFor ['image','link'], since the container is pdf, cut is null and nothing is in `missed`. In pages mode 'link' is marked as missed by any page that was read, but 'image' still is not for the pages that failed.

The contract says `false` means not looked and never none present.

## H1-4

- Marked serious by the checker: yes (severity given: defect)
- File: /home/user/wt/p10-acquire/packages/intake/acquisition/src/standing/held.ts:109-138 (documentAgain); reading/land.ts:290-303 (putBatch); documents.ts:182 (readingsBefore); standing/shown.ts:173-205 (readingHeld)
- Source: contract.ts acquisitionRebuild, readingsOf, ReadingHeld (asked, tier); canon 7kjcr1, s4czbj

SERIOUS after a restore. When pages are read again (OCR or a transcription), the new reading becomes the document's current one as its first page lands (standsNow). Its row has `ended`, `tier`, `asked`, provenance, producers and compared unset until complete().

If the copy is made in between, the request and the ladder don't travel. acquisitionRebuild removes only readings that stand 'landing', and never finishes this 'current' one. From then on, for good:
- readingsOf lists only rows with `ended` set, so it never lists the reading whose text stands, now or once it is past.
- textOf gives reading.asked null, which the contract defines as 'null for one the system made', though a member asked. Who asked, when and why is lost.
- tier and compared are null and provenance is missing, so the next comparison has nothing to go by.

The contract says that where a reading again was under way 'the reading held stands', and that readingsOf answers 'every distinct reading it has had'.

Without a restore, the same row is told while a long re-read of pages goes on: textOf.reading has tier null and asked null although pages have text, and readingsOf shows no current reading. Read from the code, not run.

## H1-5

- Marked serious by the checker: no (severity given: gap)
- File: /home/user/wt/p10-acquire/packages/intake/acquisition/src/kinds/reading.ts:300 (readersNewer); standing/shown.ts:104 (betterOf)
- Source: contract.ts TextRepair, TextShown.better; canon cacyfj, wcnrqy

An encrypted PDF that opens without a password, in a copy with no PDF worker, is refused whole as {why:'encrypted'} (probe: the ladder ends so with workers.pdf false, and asks the PDF worker with it true). Once the team installs a PDF worker this copy can read it, but nothing says so.

readersNewer returns false for every refusal whose why is not 'no-reader', and the other repairs need a body, which a refused document has not. So TextShown.better is [], and the frontier's repair reader never names it.

The contract promises `readers_newer` for a document 'refused for want of a reader this copy now has', and cacyfj says the document stays listed for a later read. The refused reading's kept producers say whether the PDF worker was tried, which tells this case from a password.

## H1-6

- Marked serious by the checker: no (severity given: gap)
- File: /home/user/wt/p10-acquire/packages/intake/acquisition/src/reading/begin.ts:155 and reading/pictures.ts:329 (confidenceFloor: null); also reading/again.ts:93, reading/transcription.ts:51
- Source: canon vvz646 (cited at linesOf), r90enf (cited at UnreadItem and PictureUnread); contract.ts PictureUnread

No OCR confidence floor is ever applied. fleet/ocr-worker's contract says 'No confidence floor is applied: that is the caller's', and found/reading takes `null` for none. Every call here passes null, for pages and for pictures.

So a line the engine rated at 0.01 lands as text, is indexed and can be cited. 'below-floor', which PageUnread and PictureUnread promise ('none above the floor'), can never arise.

I found no row for a floor in found/runtime-limits and no figure in the canon search. The value itself may therefore be a question for the entry; as it stands the rule is not met and nothing says so.

## H1-7

- Marked serious by the checker: no (severity given: gap)
- File: /home/user/wt/p10-acquire/packages/intake/acquisition/src/reading/pdf.ts:110 (openedPdf, toPages) and :133-138 (codeOf)
- Source: contract.ts startAcquisition (larger PDFs), StatedWhy 'encrypted' as TextState uses it; canon jnzxdh

An encrypted PDF still over the inline bound without its pictures is never given to the PDF worker, the one program that could read it.

pdfWithoutPictures keeps encryption and answers 'over-bound', so the file goes to pages mode. pageSource then answers 'encrypted' for every page, and inPages turns that into a failed step with code 'encrypted'. After the first pages fail, the ladder ends the reading as failed before anything was read (probe with the first pages failing: 'stated' after two pages), so the document is told as a reader's failure.

The same document under the bound opens as encrypted, and its pages are asked of the PDF worker. The contract says a larger PDF is read 'by this program as any other'. Read from the code and the contracts; I did not run it with a file of that size.

## H1-8

- Marked serious by the checker: no (severity given: gap)
- File: /home/user/wt/p10-acquire/packages/intake/acquisition/src/reading/pictures.ts:340-365 (endRequest, `bound: null`)
- Source: contract.ts TextLookBound, startAcquisition ('Every attempt at a document's text is given to the log of looks'); canon arfq6z

The look recorded as a request for pictures ends never names the bound that stopped it. A picture whose step was tried STEP_TRIES times and given up (land() after beginTry answers 'spent', or failTry answers 'spent'), and a request ended by the worker's `end`, are both told with bound null.

The ladder's own ending says { bound: 'step_tries', limit: 3 } for the same event (end.ts boundOf). The contract says a look carries the code of the bound that stopped it short, 'a step was tried as often as STEP_TRIES' among them.
