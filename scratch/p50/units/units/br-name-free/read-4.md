# Reading 4 of br-name-free (797116fecf line by line; head 8016ce8d02)
## Found, and mended
1. **`materials[].author.basis`** of a case. "Its site showed what others supplied too ...: <origins>." printed the origins unjudged. A fetched page's are hosts, but a member who says that it can't be told who issued a document types them ("What else it may come from", one on each line; `determine_authority` keeps any text), so a whole address with a street in it went out. Nobody was told: `contactsTold` passes over that field. Now each is told by `originTold`, as `origin` is. One case of its own: author-address.
2. 797116fecf itself: nothing found. `originTold` / `addressFree` / `contactCut` and `isCalledOpenly` (rows kept of a register's file) do what their words say, and `seen` ends any circle.

## The list, by the types
J = passes the one judge. T = read by `contactsTold` (the finder for texts), which the owner is told of. D = a document's, law's or list's own words. N = can hold none (digest, id, day, code, number).
### A case (slice/case-facts, case-document); its data file is the same document, its page prints the same fields
| Field | Value from | Passes |
|---|---|---|
| materials.title | `nameTold` | J |
| .origin | `originTold` | J |
| .archivedCopy; .attestations.locator | `archiveTold` | J |
| .author.basis | `authorSupplied` | **J now** |
| .author.named | host, or an issuer a member typed | no: who wrote it, a name of somebody and no document's (see below) |
| .source.named, .custody.who.named | `namedStated`, `hopsStated`, `handedStated`: host, office, a source's name that may be told | no: as above |
| .source.citation | the address where a member says the name is public, else `originTold`/`addressFree` | member's word, else J |
| .source.knows/genuine, .selfAttested.reason, .releases.reasons, signed account | members' words | T |
| .releases.found.name | the scanner's name for what it found | N |
| .travels passages_only.citedAs | a standard's citation, else `nameTold`, else digest | D / J |
| .travels rows: file.origin.address/published | `fileCame` -> `originTold` | J |
| rows: file.inside | `insideTold`, or whole where the file was public | J |
| rows: register.name/source/address | the list of public registers (`RegisterList`), no document's address | D |
| rows: cells, leftOut (headings) | the register's reader, contacts left out there | D |
| chain.legs: passages.quoted, chain, extent | the copy's text; extents hold a sheet's, part's or property's name and no file's | D |
| legs.standard, determinations.rules/norms, leftOut.rules | the norm's citation, title and text | D |
| legs.connection.from/to | `titleOf` -> `nameTold`, `originTold`, digest; of a duty, its words | J / T |
| legs.occurrence, grounds, falsifier, claim, againstOffice, statements, account, exclusions, comments, thinking, outcomes, personFacts, title, addressed | members' words, or Civicsmith's sentences over them | T |
| legs.accepted: address, team, case / missing, unconfirmed, openIssues, reason | another team's published case / words of whoever accepted it | N / T |
| published.address, relatedWork.address, leftOut published_finding.address, team.address | a published case's own | N |
| leftOut.evidence/suggestions/ends thing.title | `Naming.thing` -> `nameTold`, `originTold`; `mayStand` besides | J |
| leftOut.suggestions.claim/says/reason | a member's or the assistant's, `mayTellOf`, `mayStand` | T |
| contradictions.sides.says | words as the copy has them, or `WORDLESS` | D |
| lens.statements.citations | digest, or `publicly` (`isCalledOpenly`, `addressFree`) | J |
| searched.looks.asked | address: `originTold`/`addressFree`; capture, passage: digest; reference: the document's words; entity: its label; described, lead: a member's words (a lead's `locator` isn't told) | J / D / T |
| timeline.what, actions.what | fixed words and labels of entities | N |
| calculations.inputs.name, workbook.bindings, results.sheet | names in the recipe, sheets of the file that travels | T / D |
| previous.title, findings.claim | the edition before, as signed | T then |
### A docket entry (slice/public-docket, docket-signing)
| captured.origin | `withAddresses`; typed by somebody: kept, the owner is told (`contactsIn`, by `contactsInName`) | J |
| captured.archived | `withAddresses` | J |
| captured.original | where a member says anybody can get it | member's word, and the owner is told |
| from.name, holder, says, reason, summary | typed | the owner is told, by the finder for texts |
| new_edition.whatChanged | quoted of the signed edition | T then |
| the rest | digests, days, numbers, fixed words | N |
### A letter's and a packet's file (slice/filings, counsel-packets; put together in ui/action outgoing.ts, counsel-file.ts)
| exhibits, contestable, `[document]` of the chronology, rules' documents, pressure.held.document, blank `from` | `outsideNamed` over `calledOutside`; not read or left out: "a document" or its id | J |
| blanks.value | labels, the action's words, passages of a document, a profile's words | T-like / D; no document's name |
| words, points, statements, theories, brief, stake, account | members', or Civicsmith's statement | not a name |
| discloses, stamp | another team's name and case; credit, digest | N |
| organizations.contacts, counsel.contact | a legal aid organization's own, out of the profile; counsel's, typed for this | meant to be told |

## Said only
- **A site whose own name is a street address** ("412elmstreet.example") of a page fetched signed in: `origin` gives not even the site, while custody, source and author name that host. Not mended: a site's name is open to anybody, and other fields go by who published.
- An issuer that a member types as a web address or with a street in it stands in `author.named` as typed. It is the name of whoever wrote the document; cutting there would cut "412 Elm Street Tenants Association".
- A member's own sentence that holds a file's name or an address run together ("Deed_412_Elm_Street.pdf") isn't found by the finder for texts (left.md, "In texts").
- The published words on `author` (specification.ts) don't say that an origin may be cut; `origin` beside it does.
## Runs
`pnpm -w once test/author-address.test.ts` in slice/case-checks, once: see r4-author.txt. No suite, nothing else. Types, biome, parse.mjs pass.
