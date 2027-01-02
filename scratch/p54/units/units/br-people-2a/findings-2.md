# Second blind reading of br-people-2a: the mends 15ca338cf and 50921f898
My own mends, read by nobody else yet: 15305c515 (redaction) and 8a0a64aab (jurisdictions). pnpm check of both, key lists and biome pass.
1. HIDDEN NAME, mended (15305c515). html with mayStand: a name in `<p hidden>`, style display:none / visibility:hidden, `<noscript>`, `<datalist>` stayed and nothing told. Now still_shown, or stillShown under allow. src/page.ts unseenOf, src/text.ts unseenIn; tested. Only one passage's own hidden part counts, so "Maria <span hidden>x</span>" is not refused.
2. Headings, mended (8a0a64aab). Told as who: OFFICERNAME, JUDGENAME, OFFICERNUMBER, BADGENUMBER, PAGENUMBER, Officer Serial No.; Vendor/Company/Supplier/Contractor No., Business License No.; Purchase Order, Statute, Law, Rule, Motion, Bid, Vote, Allegation No. Now null; tested.
3. Search: 4,000 lists of 12 passages, with and without 140 more (under and over MANY), several scripts, surrogates, % codes, past 64 letters: 0 different.
4. Tried without a fault: csv (four delimiters, codes, base 64, quoted-printable, over two cells), txt, json, xml, docx, xlsx, pptx, odt, ods, odp, PDF; overlapping, touching and part-of-one-another places, six pairs by five texts in txt and docx. A formula, validation, defined name or number format with "Black" doesn't refuse; it is emptied and told as hidden_words.
Left as it is, and why:
a. In sight by the contract, not told: hidden rows/columns, hidden words in a shown Word paragraph (and OpenDocument's hidden-text field), what a style sheet hides, a PDF page's invisible, off-edge, clipped or switched-off-layer text. The contract now names the PDF and style sheet ones. A caller that sets mayStand must look at what findPlaces gives there.
b. A name that may stand, shown glued to a code ("Wexford%41"), makes slack for one more of the same name in codes in the same file, since it vanishes once codes are undone. The name is in sight there by leave already.
c. Plural headings that may stand over counts ("Persons Stopped", "Employees Terminated", "Voters") and money papers' numbers (invoice, check, payment) are who: one too many rather than one too few (decision 7).
d. `null` for no list and `both` can't be mistaken: the reader itself is null, by its type. Nobody calls it yet.
Scripts in try2/ (m.ts, m2.ts, m3.ts, m4.ts, fuzz.ts, h.ts).
