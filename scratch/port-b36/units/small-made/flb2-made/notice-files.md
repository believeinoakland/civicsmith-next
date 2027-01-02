`namingOf` tells which documents name a file, by its digest. Nothing here tells the other way which files a document names, so whoever has a page can't find the held documents that are its parts where no arrival of them says so.

What it breaks: `keptFrom` of `intake/text` (`5cajqx`). A document came in by itself, and a page names the same file as its part. (1) A text kept inside the team is declared from that document: the page, whose text may be that part's, is given to the assistant. (2) The text is declared from the page, and the document is kept; the page is expunged, by which its names go, and nothing could be written down of the tie, since a `DocumentForgetter` has no call's context and the page's parts can't be asked for. From then on the document is given to the assistant.

To do: an item beside `namingOf` that answers, for several documents at once and from either side, which held document's own file a page or an archive names as its part or entry. `tiesOf` of `intake/capture` then asks it in the place of `namingOf`, once for each file, and `leaveLine` of `intake/text` writes down the parts of a page that goes.

How sure: tried in workerd on claude/sm-b4-made, each of the two. The mend is written and tried too, and waits as a patch with that branch's unit, since it changes a package that the unit doesn't name.
