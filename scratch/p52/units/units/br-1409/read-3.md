# Third reading of item 1409's e-mail half, and of 127c800406. Mended in 00dad1451e (claude/br-1409), which nobody but its writer has read

No test ran, and nothing of the finder was tried out: the new code and every case were read against each other only. Type checks clean: found/jurisdictions, slice/review-copies, slice/case-checks. Biome and package-keys clean. Not checked again: packages that only use `detailFinder` (same type).

## A1. The finder: was it built so that it catches new ways of writing? No, so it is built anew (src/details.ts)
Before, every pattern (name, domain, last part, break) listed the encoded and laid-out spellings itself, so each new one was a new exception, and only e-mail had them.
Now **one plain form** (`plainText`): what shows nothing goes; each sign that a web address writes by its bytes, once or again over, is decoded; hyphens, points and signs of full width are the keyboard's. A map leads each place back to the words as they stand. The patterns know one way of writing each sign.
- **An address ends** where its domain does: two parts at least, the last of one script and with no figure first; a file's endings, several too, come off and the rest is read again as a domain.
- **Known domain:** as before (the view's hosts and what is beneath them, and addresses that it gives).
- **Telephones and streets** now go through the same form in `detailFinder`. Missed until now, weight 2: "412 El<soft hyphen>m Street", "510-<direction mark>555-0134", a soft hyphen within digits, "510-" at a line's end with CR LF or an indent, "412%20Elm%20Street" within a text. A sign that shows nothing may part or not, so such a text is read both ways.
- `contactFinder` itself is as it was, since what is taken in rests on it in many packages; it still has those gaps.
- **Found now too:** a break within the domain's first part with no hyphen; a break before the sign, where the name is no word ("jane.doe", "jane7"); a blank after the sign. **No longer held back:** "tool@18.2.0-beta.js", an office's "...-signed.docx.pdf".
- **Time:** every repeat is bounded, or runs over signs once; reading, not measured. Mended: contacts were held against all addresses each time (many times many in a long staff list); now both are walked once.
- Size: some 220 lines touched in details.ts, more than the 150 named, since the old patterns went; the file is some 210 lines.

Left, weight 3: "jane" alone before a line's end and then "@mail.example" (can't be told from an account beneath a name; the contract says it); `&#64;`; quoted names; `jane@[10.0.0.1]`; a break after the domain's second point (the address up to there is found, and a known office's is then held back); an account beneath a name such as "J.Doe" is held back.

## A2. 8fe82427c7
- `ownWords` goes by the judge that holds a case back. **Missed, 2, mended:** a member's account quoted before a rule or to show an act undone (`determinations[].rules[].answers`, `by`, `outcomes[].shows`, `dated`), where only a leg's quotation was covered.
- **Mended, 2, older than the commit:** `namesCut` cut a name told by title alone from a claim, and left it in the side of a contradiction that repeats the claim. Both now go by one function (`wordsPut`). No case of its own covers the names' half.
- **Mended, 2:** `cutByForm` cut only e-mail by `detailFinder`; telephones and streets with hidden signs stayed in words that may repeat a list. It cuts all three by it now.
- Parts by the type: statement, words, disclosures, people, their facts, open words: covered as the draft's. Evidence: own words, accounts, sides: by `ownWords`. Documents' own words and titles, and rules' texts: as in a case. `missing` loses `said` outside; `covered` lists only the draft's places and why. The stamp reads the covered evidence. Nothing says what was covered.
- **The two acts of claim-covered:** `writeDraft` refuses a doubled or empty part list, no session, no contribute, published, aside, a stale stamp; `offices` only an empty, doubled or many-lined entry. `exportReviewCopy` refuses no session, an unknown draft, a counsel matter, evidence not drawn, bar or stakes undrawn, another's credit. The case passes all: bo writes their own draft, the stand-in composer gives bar and stakes, credit is null.
- Cases of details, own-words, email-told, claim-covered: read line by line, nothing wrong found. Added to details and own-words.

## B. 127c800406: true in every state, nothing to mend
- `check_fails`, both sentences: a check that fails, an older form, older checks, the record's refusal. What can't be told goes by `untold`, not by this.
- `stated_borne_out`: shown only where `says` is null and `otherwise` names an entry of that edition; true for "over", "undetermined" and "removed".
- `edition_names_nobody`: given only after `names` found the name in no text and `subjectsOf` is empty; both halves true.
- The contract's rule: `answeredOn` asks by key and not by edition, so the sentence on later editions is right. The two fixtures fit.

## Read by nobody else
00dad1451e.

## Due when it lands
details.test.ts, own-words.test.ts, email-told.test.ts and claim-covered.test.ts first by `once`, then the packages' one check. Contract changed: found/jurisdictions, a comment on `detailFinder` (whose meaning is wider).
