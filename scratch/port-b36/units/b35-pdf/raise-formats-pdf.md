What item 1435 left, by reading the code and not run; technical, none of it Bob's words. Each weight stands by itself.

1. **Weight 2.** A page of drawn lines alone (words turned to outlines, plans) still counts as blank, so that "nothing was found" can be said over it. To mark each page with no text that paints anything would mark blank pages with a ruled border too; a threshold would need a measurement, which is Bob's to allow.
2. **Weight 2.** A page whose only content is a picture in an annotation's look (a stamp or a signature as an image) still counts as blank: `showsText` is false of it.
3. **Weight 3, never seen in a paper.** The text walk reads an inline picture's data as operators (`tokenize` without `inlineImages`, src/text.ts), so a `(` in it may swallow words after it with no mark.
4. **Weight 2.** A composite font with `Identity-H` takes its codes' width from its `/ToUnicode` (src/fonts.ts), where the encoding says two bytes.
5. **Weight 2.** A map that gives U+FFFD or NUL for its codes leaves no mark, so such a page stands empty and unmarked.
6. **Weight 2.** Which box of a PDF form is ticked isn't told.
7. **Weight 1.** A page cut out with over 200 links is told as having words laid on it.
