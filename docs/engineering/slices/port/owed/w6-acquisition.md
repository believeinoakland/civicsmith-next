# `w6-acquisition`: the code of `intake/acquisition`

Written in four parts on `claude/w6-acquisition`; it lands with `claude/w6-family`. Parts 1 and 2 are written: the ground, the start, the consumer `text-reading`, the order of work; and what the workers read, large PDFs, and the pictures beside a text, in the consumer `text-asked`.

## Owed by others

- `found/reading`: `FinishedReading.facts.pageBoxes` holds the boxes of the first range alone, so of a PDF read a page at a time a rectangle on any later page is told as `undetermined` (`n8ktw71e9`, raised by this unit). Doesn't wait.

## Owes

- `app/plane`, `tools/world-acquisition` (`claude/w6-family`): `startAcquisition` after `startInterpretation`, with `landing` of `startText` and `kinds` of `startInterpretation`; `registerWorkOrder` with the reader of the package that keeps objectives and aspirations. It takes `slice/looks`' `LOOKS_PAGE_MAX` as a value, and gives that log the channel `held` of the content level.
- `edge/words` (`claude/w6-family`): what a member can meet as `code` of `Stalled`: `program_failed` "Reading it failed. It is tried again.", `reader-ended` "The program ended while it read it. It goes on.", `files_unavailable` "The team's storage didn't answer.", `file_absent` "The team's storage doesn't have the file.", `text_index_absent` and `reading_listener_absent` "This copy can't keep any text yet.". As `code` of a reading refused with `reader-failed`: `program_failed`, `files_unavailable` and `file_absent`. In the log, `text_tried` "Its text was read", `text_indexed` "Its text was made searchable", with the values `stands`, `read`, `unread` and `pictures`; the bounds `document_over_limit` and `step_tries`.
- `app/plane`, `tools/world-acquisition` (`claude/w6-family`): `pdf` and `ocr` are `pdfWorker` and `ocrClient` over the bindings, `null` where there is none, and `ocr` of `startText` is whether there is one.
- `edge/words` (`claude/w6-family`): more a member can meet as `code` of `Stalled`, or as the code of a page or a picture that a worker failed on: `under_way` "The file is being checked against what was captured.", `worker-unreachable` "The program that reads it didn't answer.", `answer-unreadable` and `route-unknown` "The program that reads it is of another version than this one.", `digest-mismatch` "The program that reads it took the file for another. It is tried again.", `file-not-found`, `part-not-found`, `file-unreadable` and `store-not-bound` "The program that reads it couldn't get the file.", `reading-failed` "Reading it failed.", `engine-absent` "The program that reads scans can't start.", `request-malformed` "The program that reads it didn't take the request.". As `code` of a reading refused with `reader-failed`, or of a page: the codes of `PageSourceWhy` of `found/formats-pdf`, for a PDF too large to open whose parts can't be found: "The file is too large to open whole, and its pages can't be found one by one.".
- Codes nobody meets: `registration_refused`, `work_order_registered`, `work_lost`.

## Must act

- `intake/acquisition` * -> none: no item has changed but in what it is bound to.
