# The foundations: what levels 4 and 5 wait on, verified blind

Code read: commit ad3029f8. The packages' tests were not run. Evidence is from new probes only, in plain Node, with an English view and locale en-US unless said.

## V1 (defect)

- **Where:** `packages/found/recognisers/src/content/matchers.ts:187`
- **Wrong:** An amount whose magnitude is joined by a hyphen is read without it and given as exact, a million times too small. The magnitude is only looked for after an optional space.
- **Evidence:** Probe: 'a $5-million bond' gives words '$5', figure $5 = 5 USD exact; '$1.5-billion' gives $1.5. Nothing marks the figure as doubtful.
- **Breaks:** recognisers contract AmountMatched / Matchers.amounts; canon:r36beb ('with a magnitude'); canon:8ghvb1

## V2 (defect)

- **Where:** `packages/found/recognisers/src/content/matchers.ts:188-191`
- **Wrong:** A range with one sign and a joiner other than a tight dash is cut to its first number, and the magnitude at its end is lost.
- **Evidence:** Probe: '$5 to 10 million', 'a $3 to 4 million project', '$3 - 4 million', '$3 or 4 million' each give a single exact $5 or $3. '$2-3 million' is read rightly, and is the only one-sign form tested.
- **Breaks:** recognisers contract AmountMatched / Matchers.amounts; canon:r36beb ('and as a range'); canon:8ghvb1

## V3 (defect)

- **Where:** `packages/found/recognisers/src/content/matchers.ts:89,134`
- **Wrong:** The number reader drops a minus sign before a number whose currency or unit is a word.
- **Evidence:** Probe: 'a change of -500 dollars' gives '500 dollars' = +500 USD exact; '-10 cents' gives +0.10; '-5 days' gives 5 days. '-$500' is read as negative.
- **Breaks:** recognisers contract AmountMatched / Matchers.amounts; canon:r36beb (the figure is the amount written as parseFigure takes it); canon:8ghvb1

## V4 (defect)

- **Where:** `packages/found/recognisers/src/content/matchers.ts:89`
- **Wrong:** A number grouped by spaces is read from its last group only, so another language's (and the SI) number form is misread, not left undetermined.
- **Evidence:** Probe: '10 000 dollars' gives '000 dollars' = 0 USD exact; '1 234 dollars' gives 234; '1 000 days' gives 0 days.
- **Breaks:** recognisers contract AmountMatched / Matchers.amounts; canon:r36beb; canon:8ghvb1

## V5 (defect)

- **Where:** `packages/found/recognisers/src/content/matchers.ts:269`
- **Wrong:** Any four digits after a day are taken as its year, with no comma and no check, so a count becomes the year of a whole date.
- **Evidence:** Probe: 'On March 3 2500 residents came' gives 2500-03-03; 'By June 30 1200 permits' 1200-06-30; 'May 1 1400 hours' 1400-05-01; '4 May 1000 people' 1000-05-04.
- **Breaks:** recognisers contract DateMatched ('null where the words do not name one whole day'); canon:8ghvb1

## V6 (defect)

- **Where:** `packages/found/recognisers/src/content/matchers.ts:303,312`
- **Wrong:** A date in digits naming a day its month lacks is dropped, though the contract says such a date is found with a null date. The same date in words is found.
- **Evidence:** Probe: '2026-02-30', '02/30/2026', '31/04/2026' each give []; 'February 30, 2026' gives null. The test covers only the form in words; its 13/13/2026 case, which no order reads, is a different matter.
- **Breaks:** recognisers contract DateMatched ('null where ... a day its month lacks'); canon:8ghvb1

## V7 (defect)

- **Where:** `packages/found/recognisers/src/content/matchers.ts:152-165`
- **Wrong:** The order of day and month falls back to the running machine's default locale. Intl.DateTimeFormat with a well-formed tag it holds no data for uses the default, and the validator passes such a tag.
- **Evidence:** Probe: with locale 'xx', 'qq-ZZ' or 'tlh' (supportedLocalesOf gives []) '3/4/2026' gives 2026-03-04. The answer therefore depends on the host. Bare 'en', which names no region, is also read month first. Neither case is tested.
- **Breaks:** canon:g518jn (never by a default); canon:0qst79; DateMatched ('null ... in a view whose locale does not say which is meant')

## V8 (defect)

- **Where:** `packages/found/recognisers/src/content/matchers.ts:209`
- **Wrong:** The amounts matcher is quadratic: for each bracketed amount it trims the whole text again, and with space at the text's edges each trim copies or scans it.
- **Evidence:** Probe: spaces then '($1)' repeated: 80,000 characters 298-375 ms, 160,000 1.0 s, 320,000 3.9-5.2 s; with space at both ends 480,000 took 10 s. Controls of the same size with no space (33 ms) or with '[$1]' (35 ms) are fast. The linearity test repeats '(1' and never a bracketed amount.
- **Breaks:** recognisers contract Matchers ('Work is linear in the text')

## V9 (defect)

- **Where:** `packages/found/recognisers/src/content/matchers.ts:370-372`
- **Wrong:** A sentence is cut at an abbreviation the lists lack, first of all a month's, though the view holds month_abbreviations. The requirement loses its date or its object.
- **Evidence:** Probe: 'The report shall be filed by Sept. 30 of each year.' gives 'The report shall be filed by Sept.'; also 'by Jan.', 'pay approx.', 'under Ord.', 'comply with Gov.'; 'The owner of 5 Main Ave. Oakland shall fix it.' gives 'Oakland shall fix it.'
- **Breaks:** recognisers contract Matchers.requirements ('each whole sentence')

## V10 (defect)

- **Where:** `packages/found/recognisers/src/content/matchers.ts:368`
- **Wrong:** A wrapped line that starts with a short word and a stop is taken for a list entry, so the sentence is cut at the line break. The entry mark allows any one to three letters.
- **Evidence:** Probe: 'The City shall follow Rule\nNo. 5 of the Code.' gives 'The City shall follow Rule'; 'Payment shall be made to Acme\nInc. by June.' gives 'Payment shall be made to Acme'. PDF text wraps like this everywhere.
- **Breaks:** recognisers contract Matchers ('one line break reads as a space'; 'each whole sentence')

## V11 (defect)

- **Where:** `packages/found/recognisers/src/content/matchers.ts:368`
- **Wrong:** A semicolon before a bracket, digit or capital ends the sentence, so an inline list of duties is cut after its first and the rest are not found.
- **Evidence:** Probe: 'The clerk shall (1) post it; (2) mail it.' gives 'The clerk shall (1) post it;'. '(2) mail it' is in no match.
- **Breaks:** recognisers contract Matchers.requirements ('each whole sentence')

## V12 (defect)

- **Where:** `packages/found/recognisers/src/content/matchers.ts:89,331-336`
- **Wrong:** Clock times, years and the last number of a pair are read as lengths of time.
- **Evidence:** Probe: 'At 7:30 minutes of the last meeting were approved' gives 30 minutes; 'the 2025 year-end report' gives 2025 years; 'FY 2026 year' 2026 years; 'between 30 and 60 days' and '30 or 60 days' give 60 days; 'two- to three-year' gives 3 years. '30 to 60 days' is rightly null.
- **Breaks:** recognisers contract PeriodMatched ('null where the words name no one number (a range ...)'); canon:8ghvb1

## V13 (gap)

- **Where:** `packages/found/recognisers/src/content/matchers.ts:336`
- **Wrong:** Common limits read as none: `limit` is null, which the contract gives the meaning 'none'. An article is also kept in the limit.
- **Evidence:** Probe: 'not more than 30 days', 'no less than', 'not less than', 'no fewer than', 'at most', 'up to' all give null; 'within approximately 30 days' too. 'within the 30 days' gives 'within the'. Words are in en.ts:435 time_limits.
- **Breaks:** recognisers contract PeriodMatched ('null for none')

## V14 (gap)

- **Where:** `packages/found/jurisdictions/src/languages/en.ts:506`
- **Wrong:** The qualifier 'over' is matched as the end of a verb, so an exact amount is called approximate.
- **Evidence:** Probe: 'handed over $5,000 to the clerk' and 'carried over $1,200 from last year' both give 'approximate'.
- **Breaks:** recognisers contract AmountMatched / Matchers.amounts; canon:r36beb; canon:8ghvb1

## V15 (gap)

- **Where:** `packages/found/jurisdictions/src/languages/en.ts:520`
- **Wrong:** Only 'not' directly before 'required to' is taken as laying nothing on anybody; other plain negatives are returned as requirements.
- **Evidence:** Probe: "isn't required to file", 'is never required to', 'is not legally required to file', 'is in no way obligated to file' are each returned.
- **Breaks:** recognisers contract Matchers.requirements ('says somebody shall or must do something')

## V16 (gap)

- **Where:** `packages/found/recognisers/src/content/matchers.ts:187-200`
- **Wrong:** Usual forms of amounts, dates and periods are missed or found in part, and the contract does not name them.
- **Evidence:** Probe: [] for 'five thousand (5,000) dollars', '3 hundred thousand dollars', 'five and a half million dollars', 'a million dollars', '30 (thirty) days', '3-Mar-2026', '6/1/2025-6/30/2026' (with spaces round the dash both are found). '$5 hundred thousand' stops at '$5 hundred'; 'March 3 and 4, 2026' and 'March 3 to 5, 2026' give only 'March 3'. '$500 K-12 stipend' takes 'K-12' into the amount.
- **Breaks:** canon:r36beb; recognisers contract Matchers

## V17 (defect)

- **Where:** `packages/found/html-capture/src/listing.ts:288-291`
- **Wrong:** An entry still open when the root closes is dropped without a count and with `endless` false, so the listing says it was read whole when an entry was lost.
- **Evidence:** Probe: '<urlset><url><loc>https://e.org/a</loc></url><url><loc>https://e.org/ab</urlset>' gives one entry, leftOut all 0, endless false. '<rss><channel><item>...</channel></rss>' with its item unclosed gives no entry at all and says the same.
- **Breaks:** html-capture contract Listing ('A listing read whole. leftOut counts what it lists that cannot be followed')

## V18 (defect)

- **Where:** `packages/found/html-capture/src/listing.ts:321`
- **Wrong:** An unclosed element inside an item (a <br> or <img> in an unescaped description) leaves the depth raised, so the item's later link and title are not seen. The item is then counted as having no address.
- **Evidence:** Probe: '<item><title>A</title><description>x<br>y</description><link>a</link></item>' gives no entry and no_address 1. xml.ts:2-3 says a feed one character wrong still lists its documents.
- **Breaks:** html-capture contract Listing.leftOut, readListing

## V19 (defect)

- **Where:** `packages/found/html-capture/src/listing.ts:301`
- **Wrong:** An element named entry, item or url at any depth starts a new entry. Content quoted inside an entry therefore adds entries the feed never listed, and cuts off the real one.
- **Evidence:** Probe: an Atom entry whose xhtml content holds '<entry><title>In</title><link href="in"/></entry>' lists 'in' as an entry. An RSS item with '<item>z</item>' in its description before its link loses its address (no_address 2).
- **Breaks:** html-capture contract readListing (an entry's address is its own link); canon:vvbs2x

## V20 (defect)

- **Where:** `packages/found/html-capture/src/xml.ts:70`
- **Wrong:** A document type ends at its first '>', so an internal subset that holds markup is read as the document and the root is misjudged. A declared entity is left as text in an address, which then resolves to one the feed does not list.
- **Evidence:** Probe: a feed whose DOCTYPE declares an entity holding '<rss>...' is refused not_a_listing; '<link>&a;x</link>' with a declared gives the followable address https://e.org/d/&a;x, counted as nothing.
- **Breaks:** html-capture contract ListingForm ('told by its first element'), Listing.leftOut (unresolvable)

## V21 (defect)

- **Where:** `packages/found/html-capture/src/listing.ts:179`
- **Wrong:** Text inside a template that stands in a link is added to the link's words, and a link inside such a template ends the outer link.
- **Evidence:** Probe: '<a href=o>one<template>hidden</template>two</a>' gives 'one hidden two'; '<a href=o>one<template><a href=q>x</a></template>two</a>' gives 'one'. A browser shows 'onetwo'. The test covers only a template outside a link.
- **Breaks:** html-capture contract ListingEntry ('its words: a page's link as it shows')

## V22 (defect)

- **Where:** `packages/found/html-capture/src/listing.ts:118-122`
- **Wrong:** A long <base> is copied into every entry's address: up to 10,000 copies of 8,192 characters. The file says that no address is copied more than a bounded number of times, and ADDRESS_MAX does not bound the product.
- **Evidence:** Probe: a page of 157,985 characters (a base of 8,000 and 9,999 short links) returns 80,151,984 characters of addresses and about 100 MB of heap, of a Worker's 128 MB. No bound on the total and no test.
- **Breaks:** html-capture contract readListing ('Work is linear in the text')

## V23 (gap)

- **Where:** `packages/found/html-capture/src/listing.ts:357`
- **Wrong:** xml:base is not read, so an Atom feed's relative links resolve to addresses it never listed.
- **Evidence:** Probe: '<feed xml:base="https://z.org/k/">' with link href 'x' gives https://e.org/d/x, not https://z.org/k/x. The contract honors a page's <base> and is silent on this. RFC 4287 section 2 requires xml:base (from the reviewer's knowledge: the site is not reachable from here).
- **Breaks:** canon:b3kt11, canon:vvbs2x

## V24 (gap)

- **Where:** `packages/found/html-capture/src/listing.ts:358`
- **Wrong:** Sitemaps are held to the 10,000 bound of an archive's members. The sitemap protocol allows 50,000 addresses in one file, so a conforming portal sitemap is refused whole.
- **Evidence:** Probe: 10,001 '<url>' give too_many_links, bound 10000, key limit.archive.members. (50,000 is from the reviewer's knowledge: sitemaps.org is not reachable from here.) The key also tells a member about archives.
- **Breaks:** canon:b3kt11

## V25 (gap)

- **Where:** `packages/found/html-capture/src/listing.ts:82-85,167`
- **Wrong:** Words standing after 16,384 characters of space are lost with no sign in a page's link: text null, cut false.
- **Evidence:** Probe: '<a href=x>' + 17,000 line breaks + 'Minutes</a>' gives text null, cut false. The same in a feed's title gives cut true.
- **Breaks:** html-capture contract ListingEntry ('null where it has none'; cut); canon:1080ds

## V26 (gap)

- **Where:** `packages/found/html-capture/src/listing.ts:255`
- **Wrong:** RSS elements written with a prefix under RDF are not known, and the feed is answered as read whole with nothing in it.
- **Evidence:** Probe: '<rdf:RDF ...><rss:item><rss:title>T</rss:title><rss:link>x</rss:link></rss:item></rdf:RDF>' gives entries [], leftOut all 0, endless false.
- **Breaks:** html-capture contract ListingForm (RDF is a feed)

## V27 (gap)

- **Where:** `packages/found/html-capture/contract.ts:227-229`
- **Wrong:** The statements about RSS, RDF, Atom and sitemaps name no document they were read from, in the contract or the source. The task asked that each be from its own opened documentation. The xml:base and 50,000 findings are what those documents would have shown.
- **Evidence:** No specification is named in contract.ts, src/listing.ts or src/xml.ts. The Oakland client (oakland-alameda.ts:199) does say NOT_YET_REREAD, as wenq8a allows.
- **Breaks:** The task's sources rule

## V28 (standard)

- **Where:** `packages/found/html-capture/test/listing.test.ts:184-203; packages/found/recognisers/test/matchers.test.ts:187-212`
- **Wrong:** Both linearity tests assert CPU milliseconds, which vary with the machine and its load, while citing the entry that forbids it. The limits (4 and 5 s) are also too wide to show quadratic work at the sizes used.
- **Evidence:** The package already counts steps (`Work`) and linear.test.ts asserts them. V8 is not caught.
- **Breaks:** canon:56px7a

## V29 (standard)

- **Where:** `packages/found/html-capture/src/listing.ts:155,253; packages/found/html-capture/src/xml.ts:16`
- **Wrong:** The `work` counter is a parameter of pageLinks and xmlEntries that no caller passes, so it is dead code.
- **Evidence:** readListing calls pageLinks(src, links.bound) and xmlEntries(src, root, form, links.bound), and no test reaches them.
- **Breaks:** canon:56px7a (it would let the test count steps); canon group 8d8r8x

## V30 (standard)

- **Where:** `packages/found/jurisdictions/src/languages/en.ts:2-5,474-522`
- **Wrong:** The file says its words are those the readers were measured with, over the first profile's documents, and every word carries that list's basis. The nine new kinds were not measured so; the comment on other_numbers itself says that they are not in the measured list.
- **Evidence:** File header and the doc comment of `en` beside lines 473-522.
- **Breaks:** canon:twx33c, canon:dt1s1b

## V31 (standard)

- **Where:** `packages/found/recognisers/src/content/matchers.ts:153`
- **Wrong:** The view is cast through unknown to read `locale`, which View's index signature already types as JsonValue. The cast turns off the check at the one place outside data is read.
- **Evidence:** jurisdictions contract.ts:46-53: `readonly [section: string]: JsonValue | undefined`.
- **Breaks:** canon:z4kz1j

## V32 (gap)

- **Where:** `packages/found/recognisers/test/matchers.test.ts:35-160`
- **Wrong:** Contract promises with no test: a limit other than the three listed, a year-first or unknown locale, a negative amount in words, a one-sign range joined by a word, a magnitude after a hyphen, a digit date its month lacks, and a requirement cut by a month's abbreviation.
- **Evidence:** Read against the probes above: V1-V3, V6, V7, V9 and V13 all pass the present tests.
- **Breaks:** canon:2nzkzj, canon:gjgwft

## Found sound

`legislativeSystems`, its validation and its merge across profiles; relative, repeated, `javascript:` and script-written links; the first `<base>`; links in comments, `noscript` and raw text; CDATA; `source` inside an Atom entry; words inside other words ("Marshall", "someone"); no state kept between calls, no clock and no randomness.
