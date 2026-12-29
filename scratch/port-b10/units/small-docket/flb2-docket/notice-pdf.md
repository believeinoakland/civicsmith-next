What goes wrong: a file attached to a PDF isn't told where the PDF names it otherwise than by the catalog's list of embedded files (`/Names /EmbeddedFiles`) or a file attachment annotation. `readPdf` then gives no link, no active part and no note. Three ways are seen: a file named by `/AF` of the catalog or of a page alone; one that a `/GoToR` action names by a file specification with the file's own bytes in it (`/EF`), of which only `unsupported-action` is told; and bytes that follow the PDF's end, such as a ZIP archive joined to it.

What it breaks: `pkj8qz` (embedded files are recorded by their hash) and, through `slice/case-checks`, `86xy7f` and `z2ae71`: where the team holds a standard that is sold, a member is asked to look at a PDF with files in it. One whose file isn't told goes out in a case or on a docket with nobody asked, and a whole copy of the standard may be that file.

What to do: tell every stream that a file specification embeds, wherever the specification stands, as a link and an active part `embedded-file`; and tell that bytes follow the end of the last revision, by a part or a note that `intake/text` passes on. `slice/case-checks` goes by `embedded-file` and `intra` as they come, and needs no change for the first; for the second it takes what is told.

How sure: run with `readPdf` over small PDFs made for it, 26 December 2026.
