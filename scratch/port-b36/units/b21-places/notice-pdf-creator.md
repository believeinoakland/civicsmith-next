A PDF's author can stay in a redacted copy that says it was taken out.

`Place` takes a property "by the name the file gives it". A PDF gives its author twice: `Author` in its own list (`/Info`), and `dc:creator` in its second record (XMP). `removeFields` (src/pdf/redact.ts) accepts any name that its own list has, or that merely stands somewhere in the text of the second record. So for `{ "at": "metadata", "field": "creator" }` it finds "creator" in the second record, refuses nothing, and takes nothing out of `/Info`: the second record goes, as it always does, but `Author` stays in the copy, while the copy's list of removals says that `creator` was removed. `title` beside `Title` is the same.

Who can meet it: `intake/text` tells a PDF's `Author` as `creator` (`DocumentProperties`), to the assistant too, so an AI's flag may well name it so, and a member who covers what was flagged is then given a copy that still holds the name. `flagForRedaction` tells the assistant that a PDF's own name for it is `Author`, but doesn't know the document's format, so it can't refuse the other.

Found by reading the code, not by a run; no real AI works for a team yet.

One mend: where a name stands only in the second record, take out what `/Info` holds of the same thing (`creator` and `Author`, `title` and `Title`, `description` and `Subject`, `CreatorTool` and `Creator`, `CreateDate` and `CreationDate`, `ModifyDate` and `ModDate`), or refuse it as `place_absent` while `/Info` has it under its own name. About ten lines and one case in test/pdf.test.ts, where a file has both.
