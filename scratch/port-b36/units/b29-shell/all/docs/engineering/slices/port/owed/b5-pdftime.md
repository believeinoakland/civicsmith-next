# `b5-pdftime`: a PDF that costs too much to read, or weighs too much once parsed, is answered at a bound

What a reading may cost, and what one object, or several that are held together, may weigh in memory, are held to two new bounds, and an answer cut short for either says so.

## Must act

- `found/formats-pdf` * -> none: no new code. A range may end sooner for the work too, and every caller goes on from `from + count`; the rest are comments.
- `found/runtime-limits` `BoundNames` -> none: `pdf.work_bytes` and `pdf.object_weight` are new, and their words are in `edge/words`.
- `found/redaction` `findPlaces` -> none: no new code. More pages are said to be unread: those of a file of which the reader lost objects, and those with a note or a stamp whose drawing can't be read.
