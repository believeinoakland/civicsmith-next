# Blind check of intake/review: findings (probes: check/probe/workers/{p,q}.cases.ts)

V1 defect. src/links.ts:39,76 (verdictsSeen, linkSeen) and src/fitting.ts:87-97 (cutReviewed). After an address is cut back, another page's link to it answers target null but still tells the old verdict: `contemporaneous`, basis `timestamp`, `rests` [the cut document's digest]; linkVerdicts tells it too, and judging again never ends it (judging.ts:235 returns the last verdict where nothing is held). Probe P1. Breaks `PageLink`: a document whose address was cut back "reads in every part as nothing held"; `cutReviewed`; canon pv4be6 (the longer address stays tied to the paid result by its digest).

V2 defect. src/judging.ts:83-127 (weigh). A change that a watch found is ignored but in the last line. Watched false between the copy before and the page, that copy stamped: probe P5 gives `contemporaneous`/`timestamp` on a copy the watch shows was replaced before the page. Likewise a change found up to the copy after, with that copy stamped or the same bytes either side, gives timestamp/both_sides (P5b) and never `superseded`/`watched`. Breaks `VerdictBasis` (the strongest that held; superseded where a change was found between the page and the first copy after), canon c3bj1m (strongest first), 59fezs.

V3 gap. src/releasing.ts:154 (retireRun), src/judging.ts (readPage, line 157, judgeEdge). Only links from pages the caller sees are withdrawn, and the consumer never withdraws an edge to a retired document. A page limited to a project the retiring member isn't in keeps its live `links_to` edge to the retired document for good, though both fall due again (P3). Breaks canon gse9ge (retiring removes the links to it first), `retireDocument`.

V4 defect. src/folders.ts:20-24 (fetchedBy). The serving taken is the last unsigned one, whatever directed it; a member's own later capture (`directed: "none"`) hides the earlier serving that has an act, the archive refuses the order in the consumer's call, and the folder ends `refused` and is never read (Q2, archive down at first, then a second sighting by a member). Breaks `adjacentFrontier` ("under the act that captured the document"; "one that could be read only in part ... is read on").

V5 gap. src/folders.ts:20-24. A document captured only in a member's own call is fetched unsigned by the system, is owed a folder, and is asked for with no act by the consumer, which fetch always refuses (`fetch_not_callers`): nothing beside it is ever told, and it is tried again at each falling due (Q1). Breaks `adjacentFrontier` ("the folder a held document came from"), canon 0jk819; the contract must say it or a way be given.

V6 gap. src/tables.ts:67-73 (ACCOUNT_WORDS, exportClass "never"). The words and signature of a signed account go in no copy, a complete one included. Breaks `REVIEW_PACKAGE` ("it goes in a complete copy"), canon 5871np; `CaptureAccount` says null only after a reduced copy. kernel/store has no class for it, so it needs a notice there.

V7 standard. src/tables.ts:65: "a class for what goes in a complete copy alone is still to come" is open work in a comment (canon 253mer); it belongs in a notice.

V8 gap. src/derive.ts:234 (keepLinks), src/links.ts:80. `PageLink.address` is the resolved address, not the form two are compared in: `?b=2&a=1` is told unsorted, while `compared` holds the normalized one and is told nowhere; for an unplaced link the compared form is told, so the two differ in kind. Breaks `PageLink` ("the address as written and as compared"), canon 1aq6vs.

V9 gap. src/links.ts:110-116 (linkAt). For a page out of use, over the bound or not made yet, linkVerdicts and classifyLink answer `link_unknown`, whose meaning is "the page carries no link at that place" (Q6: linksOf of the same page says document_not_in_use). An untrue answer; the contract has no code for it.

V10 gap. src/judging.ts:193-225 (judgeFurniture). The word by the count of pages is judged only as the page itself, or what the link leads to, falls due, so the first pages of a site keep `null`, or `false` on basis `pages`, though many pages captured later carry the link (the package's own test has to make the page due again). `Furniture` says it rests on "how many pages of the site carry it".

V11 gap. src/state.ts:221 (positionRead). `String.fromCharCode(...)` over a position of 200,000 bytes throws RangeError (P6), and a digest is taken anew for each byte: an exception where `position_malformed` is promised. Canon 19f91f.

V12 gap. src/derive.ts:34,238. A link longer than 8,192 characters is told cut, as `written`, with nothing said (Q4). `PageLink`: the address as written; canon gh4hs4.

Added after the earlier readings were read, before the account:

V13 gap. src/fitting.ts:87-97 (cutReviewed; `_hold` is unused). Words kept here that are the longer address and nothing more stay after the cut: the reasons of ASIDE_ACT, ORIGIN, FURNITURE and SUGGESTION, SUGGESTION.connects, RELEASED_TOGETHER.alike; heldDocument, asideActsOf, documentStanding, originsDeclared and heldSuggestions go on telling them. Breaks canon pv4be6 (a reason that is the address and nothing more is a place that kept it). The contract's `cutReviewed` names only the addresses beside: it must say this too. By reading.

V14 gap. src/making.ts:104 (endClaim). A claim that ends whole but waits (`due`) takes 1 off `tries` and doesn't put them back to 0, so three claims cut off with whole ones between them give the page up as `page_unreadable`, and its digests are replaced by those of its bytes. `PageUnreadable` ("its reading was cut off each of three times") and state.ts table 3 ("three claims in a row"). By reading: tries 1,2>1,2,3>2,3, then given up.

V15 gap. src/matches.ts:68 (isLine). corroborateCopy refuses a reason of two lines as `words_malformed`; that code promises one line only for the reasons that REASON_MAX bounds, and this isn't one. The member is told what isn't so.

V16 gap. src/derive.ts:179-182. A page refused by beginCapture as `page_too_large` is told as `page_over_bound`, which says that it names too many parts or links (`PageOverBound`). Canon e7qaa1 (undetermined with its reason). No code of the contract fits it.

From the account:

A1 gap. src/matches.ts:49-72 (corroborateRun). A match with a document held out of use is recorded as a new edge (the page admits it). Breaks canon 81qzj2 (nothing captured is cited before its file safety verdict) and `HeldBundle` of kernel/record (a new citation of a bundle not in use is refused by the package that takes it). The contract lacks the code `document_not_in_use`.

A2 gap. src/judging.ts (judgeEdge, `standing.length > 0` returns). An edge stays on the version first linked while linksOf tells the newer one as the target, so the shown target has no edge or backlink from the page. Breaks `linkFrontier` (between two held documents a link is also an edge from the page to its target, written when both are in use, whichever came first) and canon xaka4d; the contract must say so or the edge must follow.
