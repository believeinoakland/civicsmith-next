# Findings on 90176bccc and 4024e3c8e (scripts: t.ts, t2.ts; "old" = bcf284f2f)

1. src/localities.ts:91-101 `wordPiece` (90176bccc): a word whose pattern has the flag `u` is composed without it.
   The comment "A profile's word is checked without the flag `u`" is false: checks.ts `compile` compiles with the
   word's own flags, `u` allowed. `validate` passes every word below.
   a. Throws, though `contactFinder` and `localityReader` "never throw":
      parcel_words {re:"lot[\\u{61}-\\u{7a}]",flags:"u"} -> contactFinder throws "Range out of order in character class"
      (old: worked, "lota 555-0100-12" -> none). Same for "[𝐀-𝐙]lot" with u. REGRESSION for parcel_words.
      street_words {re:"[\\u{61}-\\u{7a}]weg",flags:"u"} -> contactFinder and localityReader both throw (old too).
   b. Missed without a sign:
      parcel_words {re:"\\p{L}+-lot",flags:"u"}, "tax-lot 555-0100-12" -> found as a phone (old: none). REGRESSION.
      unit_words {re:"\\p{L}+amt",flags:"u"}, "Bauamt 3 Oak Street" -> "3 Oak Street" found (old: none). REGRESSION.
      street_words {re:"\\p{L}+weg",flags:"u"}, "12 Quay Ringweg" -> nothing found, address left visible (old too).
   No shipped word has a flag. Neither contract nor validate says a composed word may not need `u`.

2. src/contacts.ts HOUSE, `(?<!\\d[./:])` (90176bccc): a street address after a digit and ":" or "/" is not found.
   "Item 3:1234 Oak Street", "Owner 1:1234 Oak Street", "Unit 4:12 Quay Street", "Lot 7/12 Quay Street" -> nothing, so
   the address stays uncovered. The contract names no such exception. Not a regression: the old class reached ":" by an
   accidental range "/-‐"; this commit writes it on purpose. (";" was mended.) A time, "10:30 Oak Street", is what it spares.

3. src/contacts.ts `anyCase` (unchanged line, but 90176bccc says a profile's words can't break the finder, and the new
   test says words "of any sound pattern find what they name: escapes"):
   organization_words {re:"[\\]a(]rust"} (valid) -> contactFinder throws.
   organization_words {re:"Soci\\u00e9t\\u00e9"}, "12 Quay Street Société" -> found as an address (with the letter é
   written itself: none). Hex letters in \\u00e9 / \\x4b are turned into classes. Old the same.

4. src/contacts.ts `parcelsHider` (90176bccc): the test for a whole word now follows the match, so a match that begins
   inside a word hides a whole one later in it. parcel_words + {re:"lot(?:\\s+parcel)?"}, "pilot parcel 555-0100-12"
   -> found as a phone (old: none), though "parcel" stands right before it. REGRESSION; errs on the covering side; not
   reachable with the shipped words.

5. src/checks.ts `refersBack` (4024e3c8e): refuses escapes that refer to no group where the pattern has none:
   "boo\\k" (= "book"), "sec\\8" (= "sec8"), "lot\\1" (= U+0001) -> pattern_invalid. The contract refuses only a word
   that "refers back to a group". Trivial: nobody writes these.

Sound: back-references by number and name refused, in groups' lookarounds and after [^]; "\\\\1", "[\\1]", "[\\]\\1]",
"\\0", "\\x31", "\\u0031" and named groups let through; phrases let through. 629 shared English words and both shipped
profiles hold no back-reference and validate. Telephone and parcel rules of the contract hold in some 65 cases tried.
A disputed `initial` template is withheld from both places, one agreed stays. No slow input found.
np7wpnqy5 is met (555-0100-12, 555-0100-123 found unless named); nw709wcjr's comment is there. nrwqxkb0h is not touched
by these two commits.
Not checked: how other packages compose the words; the package's suite (as told).
