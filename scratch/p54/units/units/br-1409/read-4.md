# Last reading of item 1409's e-mail half (00dad1451e). Mended in 78e9d095e6, which nobody but its writer has read

## Runs
- `found/jurisdictions` test/details.test.ts by `once`, one time, on 78e9d095e6: 6 of 6 passed (once-details.log). It is the package's only test file that this branch changed. Main (not merged in) has changed nothing in that package since the branch left it.
- Type checks, one at a time: found/jurisdictions, slice/case-checks: clean (types-4.log). Biome clean. Nothing else ran.
- NOT run: slice/case-checks test/own-words.test.ts, which has the new case; email-told and claim-covered.

## Mended, each weight 2
1. **A dash before an address.** The third reading made U+2012, U+2013 and U+2212 a hyphen everywhere, so in "510-555-0134–harbour.ward@port-ellery.example" the number became part of an office's own address and was passed over. Before, it was found. Now a dash is a hyphen's in the first part of a domain alone ("jane@free–speech.example" is still found). Case for each; contract comment says it.
2. **Time.** `BREAK` could read a row of lone CR, VT, FF or U+2028 in some ten ways, three times over in one address: about a thousand readings of a long domain for each sign. Now one way. And the look-back for ".zip" in a name read the whole domain from every place; now one part of it. By reading, not measured.
3. **The missing case** of a name in a contradiction's side: `namesCut` moved unchanged from src/composer.ts to src/own-words.ts, so that the case asks the function itself.

## The map, followed by hand: right
Sign taken out at the beginning, end, within, and two side by side; "%EF%AC%83" that becomes three letters; a pair of surrogates, written and by its four bytes; "%2540"; CR LF within; a find at 0 and at the text's end; a hidden sign next to an encoded one. Each covers the detail and no hidden sign beside it.
Office's domains, file's endings, handles, `given`: right. The three gaps in slice/case-checks: right by the code. Older cases of found/jurisdictions and of slice/review-copies, docket-signing, case-checks: none has a text that is now read otherwise, but those written for it, which hold.

## Left, weight 3
- A zero-width space (U+200B) as the only thing between an address and its neighbour: "office@port-ellery.example<U+200B>The" is read as one domain and held back; a telephone number so joined before an office's own address is passed over with it. As before the third reading. Telephones and streets are read both ways, e-mail one way.
- "412%C2%BD Elm Street": the half is written out as "1/2", and the find begins within it.
- "%41"-like text by chance right before a house number ("100%412 Elm Street").
- "mail.example.Then" without a blank; two addresses joined by a point or a hyphen.
- Those of read-3.md.

## `contactFinder` with hidden signs: a flaw, weight 2, raised
No notice stood on it. Raised on `found/jurisdictions` `contactFinder`, kind flaw (text: flaw-hidden.md): what is taken in keeps a home address with a soft hyphen in it.

## Due when it lands
As read-3.md, but for details.test.ts, which has passed: own-words, email-told and claim-covered first by `once`, then the packages' one check. Main has to be taken in first.
