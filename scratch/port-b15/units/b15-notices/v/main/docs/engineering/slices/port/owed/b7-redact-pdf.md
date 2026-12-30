# `b7-redact-pdf`: a PDF's copy holds only what its pages lead to

`found/redaction` makes the copy of a PDF from what the pages, bookmarks, labels, form, structure and layers lead to and the format names, and of nothing else.

## Must act

- `found/redaction` * -> none: no type and no code is new. `redactFile` says more often that it left out `hidden_words` or `program_data`, whose words in `edge/words` say it already, and refuses by codes it had.
- `found/formats-pdf` * -> none: no type and no code is new. A Flate stream that looks back further than its header says is read, where it was told as not decoded.
