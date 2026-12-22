# The foundations: what levels 4 and 5 asked of them

22 December 2026, branch `claude/s-b8-found`. Packages changed: `found/html-capture`, `found/recognisers`, `found/jurisdictions`. Every change is additive. No dependency was added to a product package; the tests of `found/recognisers` use `found/calc`.

## Done

1. **`found/html-capture`, `readListing`** (operations and following). Takes a listing page's text and its address, and answers the links with their words, a feed's items with their titles, or a sitemap's entries. An index of sitemaps says that it is one. Each entry says whether it stands in the site's furniture and whether its words were cut at 2,048 characters (`1080ds`). What cannot be followed is counted by reason. A feed or sitemap cut short says so.
2. **`found/recognisers`, `matchersOf`** (find's "find in this"). Made once from a view: `amounts`, `dates`, `periods`, `requirements`. Each match has its place, its words and what was read there.
3. **`found/jurisdictions`, words**. Nine more kinds in a language's shared list, with English held.
4. **`found/jurisdictions`, `legislativeSystems`** (following). A profile's system may say `legislative: {interface, client, basis}`. The answer gives each system's client and the identifier schemes it issues for bodies, people and seats. Profiles that disagree are withheld and reported. No procedure guide was touched; each profile file changed by one line.

## Not verified against outside documentation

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
