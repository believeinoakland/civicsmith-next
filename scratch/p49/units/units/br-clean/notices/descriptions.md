(flaw, found/images, item `cleanDocument`; asked for by Arch on claude/br-clean, 1 January 2027; weight 3)

A cleaned copy of a PDF keeps none of its descriptions for people who can't see the page (`Alt`, `ActualText`, `E`, a form field's `TU`), since any of them can name whoever gave the document. So a published PDF serves those people less well than the one that was supplied. The screen of the case's documents says that they are gone.

To mend: show each description to the member who looks through the document, with the page and the picture, words or field it belongs to. Keep in the copy those that they let stand, each looked through first like the page's own words: for where a person lives, for telephone numbers, and for what is covered. One that nobody looked at goes, as now.
- `cleanDocument` is then given the descriptions that stand, and the copy is made from them too: what it is said to be made from (`CLEAN` in slice/renditions src/copies.ts) changes as they do, so that an older copy no longer stands.
- `found/redaction` (src/pdf/kept.ts) leaves out the same ones, and must keep the same ones.
- The sentence `screen.case.cleaned-without` then says which went.
