# Which names one property goes by, and what the redactor took out

| Format | Reading gives (`DocumentProperties`) | The file's own name | Where else the file says it |
|---|---|---|---|
| PDF | creator, title, created, modified (from `/Info` alone) | Author, Title, CreationDate, ModDate | XMP: dc:creator, dc:title, xmp:CreateDate, xmp:ModifyDate; also CreatorTool=Creator, dc:description=Subject, dc:subject=Keywords |
| docx, xlsx, pptx | creator, lastModifiedBy, created, modified, title, revision | the same, in the core part that the package's relationships name | app.xml, custom.xml (a member's own `Author`, `Title`) |
| OpenDocument | creator, lastModifiedBy, created, modified, revision | initial-creator, dc:creator, creation-date, dc:date, editing-cycles | user-defined; `Object N/meta.xml` of an embedded object |
| Pictures | none | any | all details go together |

Before: PDF took the exact name out of `/Info`, and passed any name that stood anywhere in XMP's text ("owner", "tor"). Office took the exact name out of four fixed parts. OpenDocument `creator` took the last editor and left the author, whom the reading calls `creator`.
Earlier revisions of a PDF, XMP, and metadata of pages and pictures never stay (a copy is written anew from the last revision).

After: a name must still be one the file gives (contract unchanged). Then it goes under each name it goes by, or the copy is refused.
