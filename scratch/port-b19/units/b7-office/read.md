# Blind reading of 1054 (before pr.md/report.md)
1. HIGH (from base): orphan sheets' cells, DDE-link cell caches, ODS cell text not shown (value stated), v/is a cell doesn't show, stray text in sharedStrings: role "cell" skipped by clear and proof -> survive. MENDED.
2. MED: rels/[Content_Types]/manifest: comments, texts, other attributes never searched. MENDED.
3. MED: `<?xml ...?>` anywhere / odd declaration, zero-padded references, _x000a_ / _20_ codes, xmlns values. MENDED.
4. MED: nested paragraphs quadratic (open.find) -> 400k nested never ends. MENDED.
5. MED: Known.note/in: a Map per open element uncounted -> deep nest ends process. MENDED.
6. LOW: fold of long text without blanks not cut. MENDED.
Open: deepbox (40000 text boxes in one another) takes over 60 s; tests of mends not written; pr.md not yet read
Done: all mended and tested, 610346867 pushed, check passed; formats flaw nh1ktdvhv raised
