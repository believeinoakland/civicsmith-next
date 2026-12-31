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

After the findings were written, the builder's account (owed/fl22-g1.md) was read: its "A profile's word with an escape
or a group's name of its own no longer makes the finder throw" is untrue by 1a and 3. It records neither 1 nor 2.
nrwqxkb0h is met by the comment of `SeededOffice` (an earlier commit of the branch).

# Second read: `git diff 8b9bd63c9..2a36c6e31` (scripts t3.ts, t4.ts)

The five faults of the first read are mended; each input was tried again.

1. contacts.ts HOUSE (new `\d{1,3},\d{3}`): only the first number of a range may have its comma. "1,234-1,240 Oak Street"
   (also with an en dash) -> only "1,240 Oak Street" found, so the cut text reads "1,234-[street address left out]" and a
   house number stays. "1234-1240 Oak Street" is found whole.
2. contacts.ts `street.test(last.word)` (older line): a street word of two words or with "/" passes `validate` and can
   never be found, for it is tested on one word. street_words "Camino Real" or "Camino\\s+Real", "12 Old Camino Real"
   -> nothing, the address stays without a sign. Neither the contract nor `validate` says a street word is one word.
   Shipped lists have none.
3. checks.ts `readsAlike`: "fits no empty text" is tried on "" alone. parcel_words "\\b" or "(?=\\d)" pass, and then
   "call 555-0100-12" -> nothing found. Contrived.
4. contacts.ts NO_HOUSE: the contract says the end of an amount after "$" is none; "$12.5 Oak Street" -> "5 Oak Street",
   "$1,500-2,500 Oak Street" -> "2,500 Oak Street", "$12.50-15.75 Oak Street" -> "75 Oak Street". Errs on the covering side.

Not faults, as decided (in doubt covered): "12/26/26 Oak Street", "2026/12/26 ...", "12.26.2026 ...", "Section 12.34 Park
Place", "17.136 ...", "1/2 ...", "1,500,000 ...". What is lost can be more than the number and the street's name, up to
three small words between ("at 10:30 crews closed Oak Street" loses "30 crews closed Oak Street"), as "at 10 crews closed
Oak Street" did before. "10:30 Am" and "10:30 a. m." aren't told as times.
No ordinary word is refused but by a needless escape ("lot\\-no", "\\#", "\\'"), as the owed page says; all 584 composed
English words read alike and both shipped profiles validate. The contract's list doesn't name the refused "\\ud801\\udc00".
The changed comments are true, save for 3 and 4. No slow input. How other packages compose the words: not checked.
