# `w6-text`: the code of `intake/text`

Written in four parts on `claude/w6-text`, and whole. Every item of the contract is bound to its code, and `src/later.ts` is gone.

## Owed by others

- `found/reading` `PageRecord` (`nwb4c9mzn`): it doesn't say which engine a page was tried with where that gave no text. *Blocks:* `readingsOf` of `intake/text` names no engine of an attempt in which one found nothing (`ReadingPast.producers`).
- `found/reading` `ReadingPiece` (`n71k0pxpy`): a PDF's links, attached files, active parts and properties are read by `found/formats-pdf` and not handed on. *Blocks:* `besideText` and `besideOf` list pictures alone of a PDF, and say of every other kind that it was not looked for.
- `found/formats` `EnvelopeRead` (`nzqtje306`): hidden sheets, rows and columns don't come with a workbook's structure. *Blocks:* `besideText` tells a hidden sheet by its rows alone, no hidden row or column, and says of a workbook's envelope that it was not looked for.
- `found/formats` `Unit` (`nse0zh31b`): a tab inside a cell reads as the seam between two. *Blocks:* where such a row has no more cells than its block has columns, `passageText` gives a cited cell after the tab its neighbour's words; where it has more, the whole block is given.

## For the landing (`claude/w6-family`)

- `app/plane`, `tools/world-acquisition`: `startText` takes `TextStart` as the contract has it, after `startFileSafety`; `TEXT_PACKAGE.name` stands in capture's `forgetters`; `TEXT_READINGS` among the readings; `textRebuild(text)` first of the three rebuilds; `registerTextIndex` and `registerReadingListener` before anything lands; `registerRegisterFiles`; `textReader(text)` goes to `registerTextReader` of `substrate/ties`, and `captureAsked` to the log's `textStates`. It takes `slice/looks`' `LOOKS_PAGE_MAX` as a value.
- `edge/words`, the acts: `unread_of`, `pictures_of`, `picture_tries_of`, `pages_of`, `readings_of`, `read_text`, `lines_of`, `beside_text`.
- `edge/words`, the codes a member can meet: `text_not_read` "This document has no text here."; `text_waiting` "Nothing of this document has been read yet."; `picture_absent` "The document's current reading shows no picture at that place."; `place_malformed` "That place can't be read.", with the facts `field` (a value) and `reason` (a code of `found/passages`: `extent_unreadable`, `extent_unproduced`, `extent_not_user_space`, `extent_ref_missing`, `missing`, `not_whole`, `not_a1`, `not_rect`, `blank`, `not_listed`, `unknown`); `place_outside` "That place isn't in this document.", with `outside`, whose codes are `extent_outside`, `extent_wrong_container`, `extent_not_a_container` and `extent_no_image_painted`; `nothing_captured`, `document_not_in_use` with `heldFor`, and `position_malformed`, as they have them. In answers: `no_ocr_worker`, `picture_not_readable`, `never_read`, `no_text`, `not_transcribed` "because none of its text was read", `picture-partly-legible` "A picture was read only in part.", and the other codes of `UnreadItem` and `PictureUnread`.
- `slice/find` (`contract.ts`, `src/tally.ts`) and `edge/words` (`src/words/codes/intake-acquisition.ts`): `NothingReads` comes from `intake/text`; `intake/acquisition` uses it and doesn't export it. Neither type-checks until then.
- Codes nobody meets: `landing_over`, `reading_under_way` of `citedFacts` (`slice/content` answers its own), `place_not_text`, `passage_over`, `reading_replaced`, `text_index_absent`, `reading_listener_absent`, `text_index_registered`, `reading_listener_registered`, `register_files_registered`, `registration_refused`.

## Must act

- `intake/text` `NoChain` -> `edge/words`: a third value, `not_transcribed`, of a text of which no word was read and some may be missing, as of a scan that no engine read; it said `no_text`, "it was read and holds no text" (`6jpmbz`, `33jd38`). The words' type asks for its sentence, given above.
- `intake/text` `UnreadItem` -> `edge/words`: a part's code may be `picture-partly-legible`, of each place of an office file that shows a picture, once all are read and one has under four-fifths of its words legible; it said `picture-unread` (`vv4y3c`, `x48v7a`). Its comment says too that a page's `partlyLegible` counts a picture's words. The words' type asks for its sentence, given above.
- `intake/text` * -> none: only the landing's comment is clearer beside: a page unread in a first reading begun again has to have as many words as before; and "failed" takes in an engine that found nothing (`ksyp4z`).
