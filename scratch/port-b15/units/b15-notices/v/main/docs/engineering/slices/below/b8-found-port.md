# The foundations: what levels 4 and 5 asked of them

22 December 2026, branch `claude/s-b8-found`. Packages changed: `found/html-capture`, `found/recognisers`, `found/jurisdictions`. Every change is additive. No dependency was added to a product package; the tests of `found/recognisers` use `found/calc`.

## Done

1. **`found/html-capture`, `readListing`** (operations and following). Takes a listing page's text and its address, and answers the links with their words, a feed's items with their titles, or a sitemap's entries. An index of sitemaps says that it is one. Each entry says whether it stands in the site's furniture and whether its words were cut at 2,048 characters (`1080ds`). What cannot be followed is counted by reason. A feed or sitemap cut short says so.
2. **`found/recognisers`, `matchersOf`** (find's "find in this"). Made once from a view: `amounts`, `dates`, `periods`, `requirements`. Each match has its place, its words and what was read there.
3. **`found/jurisdictions`, words**. Nine more kinds in a language's shared list, with English held.
4. **`found/jurisdictions`, `legislativeSystems`** (following). A profile's system may say `legislative: {interface, client, basis}`. The answer gives each system's client and the identifier schemes it issues for bodies, people and seats. Profiles that disagree are withheld and reported. No procedure guide was touched; each profile file changed by one line.

## Not verified against outside documentation

*As the port left it. Feeds and sitemaps have since been read from documents: see "Fixes", V23, V24 and V27.*

**The documentation could not be opened from this session.** `rssboard.org`, `rfc-editor.org`, `sitemaps.org`, `web.resource.org` and `html.spec.whatwg.org` are outside its allowed hosts, and `webapi.legistar.com` answered 403 to both ways of asking. So:

- **Feeds and sitemaps** are read by the shapes the old reader took and its tests held. The choice among an item's links (`rel="alternate"` first) and an unprefixed item under `RDF` are this reader's own rules. Not read, for want of the documents: a feed's `xml:base`, and an item's `guid` as its address (such an item counts as `no_address`). **A relative link in a feed that sets `xml:base` would resolve to a wrong address.**
- **The table of HTML's named characters** and the list of elements that stand in a line are written from general knowledge.
- **Oakland's client** (`oakland`) repeats the path the profile already held, `/v1/oakland`, and carries `NOT_YET_REREAD`.

**Someone with those hosts allowed should read the five documents and Legistar's help page, and correct this.**

## Tests

- **Final:** html-capture 91, recognisers 122, jurisdictions 227, all passing. Packages that use the three were type-checked and not tested. Biome is clean.
- **Kept from the old code:** 1 (`link-sweep`'s reading of a seed page), its cases divided over the listing tests. Two assertions changed on purpose: `#top` is no entry, and an address has no fragment. **Dropped:** none; the rest of that suite is the sweep's own.
- **Added:** 26: 11 for listings, 11 for matchers, 4 for legislative systems.
- **One failure on the way.** Adding "fourteen", "fifty" and others to `numbers` changed what the policy reader found in one captured policy, against its recorded answers. The words moved to `other_numbers`; the record and the reader stand as they were.

## Contract changes and their users

| Item | Change | Users today |
|---|---|---|
| html-capture `readListing`, `Listing`, `ListingEntry`, `ListingForm`, `ListingRefusal`, `NotAListing`, `linkTextMax` | new | none; `slice/operations`, `slice/following` to come |
| recognisers `matchersOf`, `Matchers`, `Matched`, `AmountMatched`, `DateMatched`, `PeriodMatched` | new | none; `slice/find` to come |
| jurisdictions `languageWordKinds`, `LanguageWord` | nine kinds; `value` may be a power of ten or a currency's sign | `found/recognisers`, `found/readers-civic`, and others that read `languageWords`: no effect |
| jurisdictions `legislativeSystems`, `LegislativeSystem`, `IssuedScheme`, `legislativeInterfaces`, `LegislativeInterface` | new | none; `slice/following` to come |
| jurisdictions `ConflictCode` `systems` | wording: also a system's addressing | whoever shows conflicts |

**What others must change** (contracts only, no code stands on them yet)
- `slice/find`, `FoundAs`: `period.amount` becomes `number | null`, for "30 to 60 days" and "thirty (20) days". Money may say that brackets close it in, since "($500)" is below zero in a table and not in a sentence.
- `slice/operations`, `slice/following`: decode the bytes with `found/formats-container`'s `decodeText` first. A sweep whose page is an index of sitemaps reads no document from it, by `vvbs2x`.

## Notices taken

None was open on the three packages.

## Decisions (technical), each with its tradeoff

1. **A listing takes text, not bytes,** as `scanPage` does. *Against:* the caller decodes.
2. **A listing over 10,000 entries or 40 MB is refused whole** (`63h1kb`), by the page's own bounds. *Against:* a large site's sitemap may hold more and could not be followed. A bound of its own would be one row in `found/runtime-limits`.
3. **Text with no markup, or XML that is no listing, is refused** and not read as empty. *Against:* a page that is truly bare text can't be followed.
4. **An amount is handed on as text for `parseFigure`,** so recognisers does not depend on calc. *Against:* a caller makes one more call.
5. **`3/4/2026` is read by the view's locale;** with none it has no date. A two-digit year never gives one. *Against:* some are left to the member.
6. **"May not" is no requirement,** and "not required to" is none; "shall not" is. *Against:* some prohibitions are missed.
7. **Every length of time is found, with the limit before it beside it,** so find decides whether "30 years" alone is shown. *Against:* find must choose.
8. **A name before a currency sign ("C$500") gives a match with no figure,** but for US$. *Against:* a profile must add the name.
9. **The client is said by a profile and never worked out from a host,** as the old code did. *Against:* each new profile states it.

## Questions

None for Bob, and none technical that the canon leaves contradicted.

## Fixes

22 December 2026, after the blind verifier's report (`b8-found-verify.md`). **32 findings: 32 fixed, none rejected.** V16 is fixed in part, and what it leaves out the contract now says.

| Id | | Why, in a line |
|---|---|---|
| V1 | fixed | A magnitude after a hyphen is read: "$5-million" is 5,000,000. |
| V2 | fixed | "$5 to 10 million" and "$3 - 4 million" are ranges. "$3 or 4 million" is found with a figure that is refused; after "between", "and" makes a range. |
| V3 | fixed | "-500 dollars" and "-10 cents" are below zero. "-5 days" has no number, since the mark may be a list's. |
| V4 | fixed | "10 000 dollars" and "$10 000" are found whole, with a figure that is refused; "1 000 days" has no number. |
| V5 | fixed | Four digits after a day are its year only from 1700 to 2199, not before a unit of time, and not where they are round and a word follows with no comma. |
| V6 | fixed | A date in digits whose month lacks the day is found with no date. |
| V7 | fixed | A locale with no region, or one the machine answers by another, says no order. |
| V8 | fixed | The text's edges are found once. |
| V9 | fixed | Months' abbreviations and 38 more end no sentence. |
| V10 | fixed | A stop opens a list's entry only after a number, a letter or a small roman numeral. |
| V11 | fixed | A semicolon ends no sentence. |
| V12 | fixed | Clock minutes and calendar years are no lengths of time; a pair and a hanging hyphen ("two- to three-year") have no one number. |
| V13 | fixed | The limits named are held, and the article or "approximately" after one is left out of it. |
| V14 | fixed | "Over" after hand, carry, turn, roll, transfer, sign, take, bring or left is no qualifier. |
| V15 | fixed | "Isn't", "never", "not legally", "in no way" and "no applicant is" required to are none, nor is "shall not be required to"; "not only required to" is one. |
| V16 | fixed in part | All the task's forms are read, but parts in words ("five and a half million dollars", "half a million"): the contract says so. |
| V17 | fixed | An entry open when the listing closes is listed by what was read whole in it, or counted. |
| V18 | fixed | An end tag closes all inside its element, so an unclosed `<br>` hides nothing. |
| V19 | fixed | An entry inside another's text is not the feed's. Where that text never closes, those in it are counted. |
| V20 | fixed | A document type's brackets are passed over whole. An address that names an entity not read counts as `unresolvable`; none is expanded. |
| V21 | fixed | A template shows no words, and opens and closes no link. |
| V22 | fixed | A base over 1,024 characters without its query is joined to nothing, and its relative links are counted. |
| V23 | fixed | `xml:base` is read, on any element around a link (RFC 4287, section 2). |
| V24 | fixed | Sitemaps have their own bound, 50,000 entries (`sitemap.xsd` of sitemaps.org). |
| V25 | fixed | Spaces are run together as text is gathered. |
| V26 | fixed | Under `RDF`, the prefix is that of the first channel or item. |
| V27 | fixed | `listing.ts` names what was read. Copies were opened through allowed hosts: RFC 4287 and RSS 1.0, with notes on RSS 2.0, in the W3C Feed Validator's repository; `sitemap.xsd` in the npm package `sitemap`. By those notes, an RSS item with no `link` now has its `guid`'s address. |
| V28 | fixed | Both tests count steps. |
| V29 | fixed | `readListing`'s implementation takes the counter, and the test passes it. |
| V30 | fixed | The kinds that were measured on nothing carry the basis `UNMEASURED`. |
| V31 | fixed | `locale` is read by its type. |
| V32 | fixed | Each promise named has a test. |

**Assertion changed on purpose:** `document-words.test.ts` said that every shared word is `NOT_YET_REREAD`; the new kinds must now be `UNMEASURED` (V30).

**What the matchers' count does not show.** It counts the text each search is handed, not the steps inside a regular expression. Eighteen repeated texts of 800,000 characters were timed by hand once: none took a second.

**Still from general knowledge:** the names of HTML's characters and the elements that stand in a line; the RSS 2.0 specification itself was not reachable, only the validator's notes on it.

### Contract changes

| Item | Change and reason | Contracts that use it |
|---|---|---|
| runtime-limits `BoundNames.following` | new row `sitemap_entries`, 50,000 (V24) | html-capture; the others that name `BoundKey` need no change |
| html-capture `PageBounds.sitemapEntries` | new (V24) | none |
| html-capture `Listing`, `readListing` | wording: `xml:base`, `guid`, entries never closed, long bases, entities (V17-V20, V22, V23) | none |
| jurisdictions `languageWordKinds` | four kinds: `other_articles`, `other_abbreviations`, `other_time_limits`, `range_openers` (V2, V9, V13, V16). They stand beside the kinds the policy and section readers were measured with, which did not change | none |
| recognisers `AmountMatched`, `DateMatched`, `PeriodMatched`, `Matchers` | wording: `figure` ends in `?` where no one amount is said; what is no year; what has no one number (V2-V5, V7, V12, V13, V16) | none |

Dependents of the four packages were type-checked and not tested.

### Decisions, each with its tradeoff

1. **A figure that may be read in two ways is refused, not guessed:** "$5 to 10" may be a range or an amount and a count. *Against:* "$15 to 20 per hour" is left to the member.
2. **A year with no comma is taken when it is likely.** *Against:* "On March 3 2025 residents came" still reads as 2025.
3. **A stop after an abbreviation never ends a sentence.** *Against:* "... Acme Inc. The clerk shall ..." is given as one.
4. **Declared entities are not expanded,** as one of a few characters could be made to fill memory. *Against:* a feed that builds its addresses from them is not followed.
5. **A page or feed keeps the bound of 10,000 entries;** only a sitemap has a published one of its own.
