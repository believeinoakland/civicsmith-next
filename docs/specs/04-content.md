# Content: the unit the record points at

## Standing

Distilled 17 December 2026.

| Source | Status | How it was read |
|---|---|---|
| `BIO_Content_Framework_v0_10.md` Part II (§14 to §19, Appendix A) | The single authoritative content design. Bob reviewed it at v0.12 on 14 September 2026 and closed his review with "those are the only comments I have on Part II"; his comments were folded in at v0.12 and v0.13. Passages added after that review (among them §18.1 on versions and the dated "as built" records) were not part of it: they restate later rulings or record design and build. It rules nothing itself: it restates rulings made between 3 August and 25 September 2026, and is amended in place as they arrive | Whole |
| `BIO_Content_Framework_v0_10.md` Part I §1, §1.1, §2, §3 | Architecture approved by Bob, 30 July 2026; frozen since | Whole. The rest of Part I was not read; other specs cover it |
| `CONTENT-EXTENT-DESIGN-SPACE.md` | A design study. Its eight doctrine questions (§5) were answered by Bob on 14 September 2026. Its mechanism (§6) was decided by the architect under Bob's delegation, and is built | Whole |
| `CONTENT-SEARCH-DESIGN.md` | A draft design by the architect under Bob's delegation, not reviewed by Bob. Built, with corrections recorded in place | Whole |
| `STORE-AS-CACHE.md`, `OBSERVATION-LOG-DESIGN.md`, `RETRIEVAL-SUBSTRATE.md` | See `09-retrieval.md` | Whole |
| `build/requirements/content.md` | The old module's requirements | "Purpose" whole. Rules R7 and R49 were read by the corrector for rules 20 and 34a; R60 for rule 2a on 17 December; the rest was not read |
| `build/requirements/connections.md` R9, R16 | Approved 26 September 2026, amended to 26 October | Read for rule 58 on 17 December |
| `build/rulings.md` K4636, K4831 | Bob's rulings of 22 and 23 October 2026 | Read whole for rule 2a on 17 December |
| `docs/specs/verification/RECENCY-VERDICTS.md` | The dated verdicts on contradictions, 17 December 2026 | Rows naming this spec, and the general verdicts |
| Bob's decisions of 16 and 17 December 2026 | Decided | From `HARVEST-MAP.md`, `SPLIT-DESIGN.md` and `PRINCIPLES.md` |

The framework's opening status block is several thousand characters per bullet. I read the first part of each bullet and all of the body text it summarises.

Not read: `EXTRACTION-BREADTH-DESIGN.md` (tables, images and the assistant's extraction), `MEMBER-KNOWLEDGE-DESIGN.md` (the lead and the firsthand observation), `BIO_Case_Making_v0_1.md` (the claim), the interface contracts, and any module's code. Where this spec states something those documents own, it says so and gives only what Part II says of it.

Part II §16, how text is produced from bytes, belongs to construct 5, document profile and extraction. This spec keeps only the rules of §16 that decide what a piece of content may claim.

## What it is

Content is a reference to a part of a captured document, up to and including the whole. It is the unit everything else in the record points at: a leg, a citation and a connection each point at content, never at "a document" as such.

Bob ruled this on 3 August 2026, reversing a provisional under which every reference addressed a whole capture:

> a target can be a document — but it can also be a piece of content extracted from a document… a piece of content can be broad enough that it refers to the entire document.

The canon's own summary of why: "pointing at a 300-page PDF is not pointing."

## Why it matters

- The canon calls content "the heart of the system". "Documents are what is harvested; content is what is extracted; meaning derives from both, and neither one alone." A store of captured documents nobody has read is "a pile of noise with good provenance".
- It is where a grade becomes specific. What a finding may claim depends on which passage it rests on and how that passage's text was produced.
- It is what makes a published case checkable: a stranger is shown the passage, not told which file to read.
- The canon's two measures of success both pass through it: raising the grade of connections, and removing the work of chasing references between documents by hand.

## Terms

| Term | Meaning |
|---|---|
| Capture | Bytes, a hash, an address, an authority, an instant and a grade. Never changed. "The document" in this spec means a capture |
| Content | A reference to a part of one capture, up to the whole, with the two properties below |
| Extent | Which part of the document: the whole, a page, a region of a page, a paragraph, a cell, a range of cells, a table, a shape on a slide, an image |
| Extraction method | How the text at that extent was produced: the publisher's own text layer, a machine reading, OCR, a format conversion, a member's typing |
| Chain | The extraction method written out as its ordered steps, each naming its engine and version |
| Derivation cap | The strongest fidelity the chain can support. The weakest step governs |
| Capture grade | How the bytes' provenance was established. A fact about the document, not about any part of it |
| Attestation | A member's statement that text matches the page over a stated extent. Verification, not extraction. The word is used in other senses in specs 02, 11, 13 and 17a |
| Reading | What the machine believes a whole capture contains: entities with stable keys, and facts. One of the forms content takes |
| Reference | Anything in the record that points at content: a leg, a citation, a connection. The canon's word is "edge" |
| Content address | The identity of a piece of content, computed from the capture, the extent and the chain |
| Stale | Said of content whose capture has since been read under a different chain. It still resolves |
| Narrow | A member's act that replaces a reference to more of a document with a reference to less of it |
| On-point mention | Where a document mentions something more than once, the mention a member chooses as the one that bears on the point being made |
| Calibration | A dated measurement of how faithful a named engine and version is |
| Content type | The kind of document (an agenda, minutes, a staff report). A different thing from content, and always written with the qualifier |

## Rules

**What content is**

1. Content is the unit the record points at. A whole document is its widest extent.
2. Documents are harvested. Content is extracted. Meaning derives from both, and from neither alone.
2a. Every document a member supplies or captures is held whole and its text read whole, every part of it searchable and citable, each result marked with its kind. Interpretation of structured data (a sheet's typed cells, figures, entities) is selective, never all at intake, and what is interpreted, and for which investigation, is stated on the document page. A reading that is not yet whole says how far it was searched. A limit that keeps a document from being read whole is stated to members with the file's size and the limit, and the document is never shown as read.
3. Every piece of content belongs to exactly one capture. The capture is part of its identity.
4. Content carries two intrinsic properties: its extent and its extraction method.
5. Every reference points at content. There is one target vocabulary: a reference to a whole document points at content whose extent is the document.
6. A reading is a form content takes. It is not what content is.
6a. A reader that is absent, cannot run, or finds nothing yields a failed reading, recorded as such with its reason. A document is never emptied, and a failed reading is never backfilled with invented entities.
7. Derived values about a capture are dated opinions, revisable, and never authoritative over the bytes. Raw bytes are never rewritten.

**Extent**

8. There is one extent grammar. Attestations, the page sets inside a chain, and references all use it, with one checker and one test of whether one extent covers another.
9. An extent names its kind and carries a form a person can read ("page 14", "cell C7"). Both are required. The human form is produced by the reader that knows the container.
10. An extent of an unknown or unreadable kind covers nothing, and no content is made from it.
11. An extent outside its document is refused by name, with the figure in the refusal: a page past the last page, a slide past the deck, a paragraph past the count, an unknown sheet.
12. An extent inside its document is accepted, including a cell that exists and is empty. In this product an empty cell is routinely the finding.
13. A sheet is bounded by what the format can hold, never by the range the capture happens to use. The used range is kept beside the bound under its own name, so "empty at capture" and "outside the grid" stay two facts. A format that fixes no size carries no bound, stated as such.
14. Where the record cannot check a bound, the reference is admitted and says so in one fixed shape: undetermined, at which level, and why.
15. A word-processing document (DOCX) is addressed by paragraph, never by page: its bytes hold no pages, so a page reference "would claim something the captured bytes do not say". The canon states this for DOCX; extending it to every container whose bytes hold no pages is this spec's reading, not the canon's.
16. An extent inside a web page is refused by name while no reader produces one.
17. A citation that names no part means the whole document. There is no "unstated" extent, and an extent is never empty.
18. A count the record does not hold is undetermined and stated. It is never read as zero and never as an error.

**Identity and lifetime**

19. The content address is computed from the capture, the canonical extent and the chain. Nothing allocates it. Two members who cite the same passage get the same content.
20. Content comes into being on the first reference to it, by a member's transcription, by the machine marking a passage as citable, or by the system itself where a path's promotion requires a row (the old module mints a whole-document row when an authored testimony is promoted). Searching creates none.
20a. A search hit is an address, never content. A candidate list withholds the whole row across the confidentiality fence: even a nameless hit is not shown, because it would disclose that something mentioning the subject sits in a project the viewer was not invited to.
21. Content is never rewritten. It is removed only when its record is purged.
22. A new capture of the same address is a new document, and its passages are new content. "The same passage across versions" is a derived relation between two pieces of content.
23. Reading a capture again under a different chain yields new content for the same extent. The earlier content is marked stale. Stale is one-way.
24. When a capture is read again, a reference keeps pointing at the content it pointed at. Moving it is a member's act.
24a. Narrowing is a member's act. It writes a new version of the basis, one leg narrower, and keeps the old version. The narrowed leg carries no grade until it earns one.
24b. The machine may propose candidate passages for narrowing, labelled as machine work. It never narrows.
25. An image, figure, map or signature cited as itself has no chain and no cap, by meaning. Asked for either, it answers "does not apply", which is a different answer from "undetermined".

**The chain**

26. A chain, never a token. "OCR" as a label loses which engine, and an engine is what a calibration is of.
27. Every derivation step weakens and none strengthens. The cap is the minimum over the steps.
28. The cap is computed. A caller never declares it.
29. A step whose fidelity was never measured makes the cap undetermined. Undetermined is stated and never resolved into a letter. A letter claimed on an unmeasured step is refused.
30. A document read by more than one method has a chain in parts, each part scoped to its pages. Its cap as a whole is undetermined. A question about one page is answered from the chain.
31. Any one-figure summary of a mixed document takes its weakest page. It is a floor, and says nothing of any particular page.
32. Confidence is recorded where the engine supplies it and stated as "none" otherwise. A self-reported figure is refused.
33. A region read below the floor is undetermined. Its text is discarded: not kept beside a flag, and not indexed.
34. A document that never reached a text surface carries no chain. "Its text provenance was never recorded" and "its text was not transcribed" are different facts, and neither absence stands in for the other.
34a. A text extent narrower than the whole document is refused over a capture that has no chain, and an embedded image cited as text is refused: a chain covers a container's text parts, never its media.
35. Machine-read text is never presented as the publisher's text. This is structural, not a convention.
36. A conversion made at fetch time, such as an office suite's export of a hosted document, is a step in the chain, ahead of the text layer.
37. Calibration is the content axis's staleness rule. Reading held bytes again under a better engine is the one place where deriving again is a real improvement.
38. A fidelity figure taken across many documents is agreement between engines, not accuracy, unless it says accuracy. "Where both engines are wrong the same way, the agreement figure reads high and nothing notices."

**Grades on the content axis**

39. Two graded facts, and neither is the other: the document's capture grade and the content's derivation cap. A leg citing the content may claim no more than the weaker.
40. There is no third scale. Fidelity bounds the capture grade as its weakest link.
41. OCR never raises a capture grade.
42. Attestation is verification. It sits outside the cap arithmetic, is scoped to its extent, and is a member's act.
43. A covering attestation raises what a leg citing that extent may claim to B. A is the record's own proof from the bytes and is never reached by a person's word.
44. Nothing outside an attested extent inherits the attestation. A page's attestation does not cover a leg on the whole document.
45. An attestation needs an extent. A machine credential cannot attest.
46. When the chain moves, an attestation becomes stale. It is not deleted.
47. A leg resting on OCR'd text that names its page and region can be checked against the pixels and can be attested. A leg that names no region is admitted, capped at the engine's measured letter or at undetermined, and inherits no attestation. It is never refused for the missing region: the requirement "is met by a cap, never by a refusal", because a gate that demanded a region would press a member to invent one.
48. A leg is refused for claiming a letter it has not earned, never for being unmeasured.

**A member's transcription**

49. A member may select a part of a document and type what it says. Nothing is prefilled.
50. The typing is authored text. Its fidelity is undetermined and stated, and no machine's letter on other text bounds it.
51. A second member's attestation raises it, as any attestation does. The typist's own attestation is refused. "Fidelity rises through people and never through a machine's confidence in itself."
52. An attestation of the capture's machine text does not raise a typing, and a typing's attestation does not raise the machine text.
53. Where reading ends and interpreting begins, such as what an archaic term means, is meaning: derived over the transcription and graded separately.

**A portion means only that portion**

54. A citation that points at a portion refers only to that portion, "just as an HTML highlight link refers to specific content in that document" (Bob, 14 September 2026). It earns, on every axis, only from what is in its portion.
55. A connection points at the specific mention in each document that established it. Either end may be narrowed by a member.
56. A portion's connection grade is answered from the mention inside it. A portion that does not contain the mention earns nothing from the connection, and is told so by name. It is not silently dropped.
57. Where the record cannot place the mention, or where a definite answer would rest on the machine's choice among several mentions, the portion's connection grade is undetermined and stated. It is never borrowed from the whole document.
58. The machine's pair of mentions is the strongest-graded one, and says so. Which mention is on point is a member's choice. A standing member choice on the cited end answers instead of the machine's mention: its position is tested in the same way, and its grade is the weaker of the chosen mention's grade and the other end's (that end's choice where it has one). A choice never rewrites the connection's own pair: both are kept, the member's beside the machine's.
59. Only a signed-in member chooses. A machine credential is refused by name. A second choice keeps the first on record.
60. A choice whose place a later reading no longer finds lapses. It never slides to another occurrence.

**The machine's part**

61. The machine may extract: turn a document into content, and resolve what it names.
62. The machine may mark a passage as citable. Bob, 14 September 2026: "yes, an assistant may mark passages as citable on its own."
63. Machine-made content is labelled as machine work wherever it is shown. The machine never attests it.
64. Machine-made content is part of a finding only when a member cites it. Until a member's leg names it, it is absent from what the record counts as earned content.
65. A connection the machine proposes carries the grade the record can earn for it: the source's own link between two held documents earns A; the same identifier in both earns B; a name or a date in common is C, flagged for a member. So a machine-proposed connection is A, B or C; the machine never mints D. "An explicit link or an explicit textual reference is therefore not a hunch."
66. A proposal the record cannot ground is held as a hunch, ungraded, and labelled as one. A hunch has no grade and never moves one: a leg resting on a hunch counts for nothing and is named as resting on a hunch. A hunch is cleared before anything is published.
67. Specificity is worked for, not merely allowed. Where a reference points at a whole document, a member, the assistant or another means tries to find the passages. The machine's proposal of relevance is labelled machine work; the member's choice is the authored act.

**A member's own knowledge**

68. A member's firsthand observation is evidence: authored content that stands on that member's trust, graded as testimony. That is grade D: it rests on a person's word alone, with no captured document to check it against. It is recorded with an author, a date and the stated basis.
69. How it is attributed in a published case is the attesting member's choice among four: the team, the project, the member's cover, or the member by name. The record keeps the chosen level with the act. The cover is the member's one distinguishing label (spec 01), published only when the member chooses attribution by cover.
69a. What the observation counts for follows the level chosen (spec 13): attributed to the team or the project, it counts only beside an independent corroborating leg that shares no origin with it; by cover or by name, it counts at testimony's grade, D. In a published case a confidential source's grade never equals a named source's.
70. A source who spoke off the record to stay anonymous is valid.

**When the document changes**

71. "The record never moves an authored edge's target without a member's act, even when the passage is byte-identical" (Bob, 14 September 2026).
72. Every reference is pinned to the capture it was made against. A reference whose capture cannot be known reads "version undetermined" and is never guessed.
73. Whether a cited passage survives into a newer capture is computed when asked and stored nowhere. A proposal that cannot be stored cannot be mistaken for a move.
73a. The answer is asked for on demand, by a member at the citation. Nothing is asked when a page is drawn: asking on load would be the surface telling everyone.
74. The relation is graded: A, the text at the extent is byte-identical; B, the identical text is at another position; C, similar text; not found; or undetermined, with its reason.
75. The grade is computed from the text held for both captures, never from whether the extent still exists. Page 3 exists in a revision that rewrote page 3.
75a. That the extent exists in the newer capture is a sufficient signal for a candidate, never evidence that the passage is the same.
76. "Unaffected" is said only on positive evidence. "Not found" is said only where the newer capture's text is held whole. Anything else is undetermined, by name.
76a. An undetermined answer names its cause. "The version chain could not be read" is its own state, never read as "no newer capture". Within undetermined, "the extent is outside the newer capture" (a fact about the document) and "nobody has read the newer capture" (a fact about the record) are kept apart.
77. A and B are unaffected, and raise no notice. C and not found are affected. Undetermined is notified as undetermined, never passed over in silence.
78. One notice goes to each holder for each pairing of a reference and a newer capture. It can be muted.
79. For a published case, the case's owners (in the canon's words, "the members who can publish a new edition") are told once, when a cited part is affected or undetermined. Other members and the public are not told. The published case is never marked or altered.
80. The member chooses. Adopt writes a new version of the reference pinned to the newer capture, and the old one stays readable. Keep records that the reference stays on the earlier version, with who, when and an optional reason. Either act closes the notice. A machine may do neither.
81. "No newer version" is said only where the version history was read. Where it could not be read, the answer says that.
82. A newer version inside a project the caller cannot see is not in the history that caller reads, and the answer says its history is the one visible to the caller.

**Goals and collection**

83. A goal may direct what is sought. It never filters what is recorded, kept or shown about what was found.

## How it works

### The model

A capture is extracted into one or more pieces of content. Each carries its extent and its chain. A member may attest that a piece matches the page over a stated extent. The record's references (a leg grounding a question, a citation, a connection between two documents through something both mention) point at content.

### The forms content takes

Part II lists what the record holds that is content-shaped, and at what grain.

| Form | What it is | Grain | Can a reference point at it |
|---|---|---|---|
| Reading | What a capture contains. A failed or empty reader is recorded as failed, never filled in | Whole document | No |
| Mention | A name or identifier as it appears, not yet resolved, with where it was read where the container itemises its own text | Document; a position for PDF pages and office paragraphs; none for web pages | Through a connection's pair |
| Term index | Every normalised term of a mention, so a name is never matched by a mix of two strings | Whole document | No; it returns documents as candidates |
| Chain | How the text was produced | Per capture; per page for a mixed document | No |
| Attestation | A member says the text matches the page | Region, page or document | It verifies text; it is not citable content |
| Calibration | A dated measurement of an engine | None | Not content; content's staleness rule |
| Structured dataset | A data file, hashed whole | Whole file | At the file only |
| Structure | What a container yields when read: pages, paragraphs, cells, shapes, links, and the evidentiary envelope (tracked changes, comments, formulas beside values, hidden rows, sheets and slides) | Page, paragraph, cell, shape | Partly stored; the rest is produced again on demand |
| Table | A table as content | A range of a workbook, a sheet, or a word-processing table and optionally one cell | Yes. Office containers only; a table on a PDF page is a page region |
| Image | A figure, map, signature or photograph cited as itself | The embedded part's hash, or a page and region | Yes, cited as its bytes |
| Indexed text unit | One searchable unit of a capture's text | Page, paragraph or slide | It is an address; content is made when someone cites it |
| Content | The piece itself | Any extent | Yes |

A captured web page's own stylesheets and images are separate captures, and the rendered view is a rendition that says it is derived. Neither is content. A captured page runs no script when viewed.

### Reading provenance

A reading says who read what: for each page, which method and which reader produced the text, and a digest of the exact text that was classified. Every distinct reading of a capture is kept, in order; none overwrites another. When a second reading disagrees with the first, the difference is attributed, for example that the OCR reader returned different text for page 1. A reading from before this was recorded reads "provenance undetermined" and is never inferred. The detail is construct 5's.

### How a reference becomes more specific

A reference may start at the whole document. The machine proposes candidate passages, labelled as machine work. A member narrows: a new version of the basis, one leg narrower, with the old version kept. The narrowed leg carries no grade until it earns one.

### How content is organised and reached

Part II describes five things done to content, at three grains.

| | At document grain | At the grain of mentions and meaning | At content grain |
|---|---|---|---|
| Add | Capture, receipt, then admission | Readings, mentions and chains written at admission; connections by their own acts | Made on first reference, by transcription, or by the machine's marking |
| Search | The query language over record items | Legs and resolved mentions by query; the rest by fixed key | Passages by their text; content by kind, staleness, who made it, cap, last step and whether cited |
| Refer | Item to item | A connection keeps the pair of mentions that set its grade | A leg points at content; a portion answers a connection grade where the mention is inside it |
| Consume | The item's page; the rendered view | Fixed-key reads; a document's chain and attestations | A passage shown as content, with its human form; attested extents shown |
| Observe | The observation log | The observation log | The content-axis state of each capture |

Search, the states and the log are specified in `09-retrieval.md`.

### The central gap, and the six pieces

Part II names one gap as central: "The address exists. No edge carries it." Every reader already produced an address inside a document, and every reference still pointed at a whole document. The schema left the column out on purpose: "a nullable extent column nothing writes would be the record advertising a precision it does not have." The rule drawn from it is that a column arrives with its writer.

The gap's twin is the claim: "a claim that could cite a passage is exactly what neither layer can express."

Bob asked that content be understood, then architected, then inventoried, and its missing pieces designed, before any build plan. The canon records that condition as met and the gap as closed on 22 September 2026; the closing was recorded by a design session, not by Bob's own ruling. Six pieces were named to close it:

| # | Piece | Where it stands in the canon |
|---|---|---|
| 1 | The content object and the reference that carries an extent | Designed and built: content with its address, the extent grammar across containers, legs and their versions pointing at content, a connection keeping its pair |
| 2 | Search at content grain | Designed and built: one indexed unit per addressable part, searched through the one query language. See `09-retrieval.md` |
| 3 | The general observation log | Designed and built. See `09-retrieval.md` |
| 4 | Extraction breadth: more readers, tables and images as content, the machine's extraction, reading again by OCR on request | Designed. Office tables and images are built; PDF tables were measured and rejected; the record's half of the machine's extraction is built and no assistant calls it. Its design document was not read for this spec |
| 5 | Homes for a member's lead and firsthand observation | The doctrine is ruled (rules 68 to 70). The design lives elsewhere and was not read |
| 6 | The claim | Designed elsewhere as a field of a question, not an object. The standard of proof attaches to what is produced, and is set by the project's bar and the audience's needs |

Part II §18's own table of the six pieces is stale: it still says pieces 2, 3 and 4 are "none built", while §18's opening paragraph, §14.5 and the framework's status block record them as built. This table follows the later passages.

## Who does what

| | Does |
|---|---|
| A member | Cites; narrows; types a transcription; attests another's text; chooses the on-point mention; adopts or keeps when a document changes; records what they saw firsthand and chooses how it is attributed |
| The assistant, where enabled | Extracts; marks passages as citable; proposes candidate passages and connections. Never attests, never narrows, never chooses, never adopts or keeps |
| The system | Reads documents into text and readings; computes the content address, the cap and every grade; refuses an extent outside its document; marks content stale; keeps every reading; grades the relation between versions; notifies holders |

## Settled and open

**Settled, by Bob's rulings:** what content is (3 August 2026); that the machine may extract and the member concludes; that OCR text is never passed off as the publisher's and never raises a capture grade; rules 17, 49, 54, 55, 62, 67 to 71 (14 September 2026); that a linked hosted document keeps its link and the open-format export is what is captured (14 September 2026); the version rules 72 and 77 to 80 (24 and 25 September 2026); rule 58, the member's choice of the on-point mention as the content requirements state it (approved 26 September 2026, amended later); rule 2a, every document read whole and searchable with interpretation selective (22 and 23 October 2026).

Bob's words on versions, 25 September 2026:

> When content from a document is referenced by a basis, claim, or other construct, that reference continues to refer to that version of the content/document. If an updated version of the document is found, the member should be notified that an update exists when the update affects the referenced content, but it's up to the user as to whether they want their reference updated to the new version or to stay referring to the earlier version.

**Grading of a transcription, rules 50 to 52: settled.** Bob ruled the capability on 14 September 2026. The design study called its grading "the provisional"; the later framework text records it as ruled that day, and the content requirements approved on 26 September 2026 carry it. The later entries govern. Whether the approval's "for now" means Bob expects to revisit it is not stated.

**Decided by the architect under Bob's delegation:** the mechanism of the content address and lazy creation; the indexed unit; the bounds on indexed text; the reading of the OCR region rule as a cap; the one-figure summary of a mixed document; that a missing page count is never backfilled. These are entries in force. The canon marks several of them "ruled" under a session's name; they are recorded here as delegated, so Bob can see them. The bounds on indexed text are now read under rule 2a: a bound that keeps a document from being searched whole is a stated limit, not a design choice.

**Firsthand observation's grade:** grade D, rule 68. D rests on a person's word alone, with no captured document to check it against. A covering attestation raising a transcription to B (rule 43) fits this: an attested extent can be checked against the page.

**The on-point mention, rule 58: closed.** Bob ruled on 14 September 2026 that the connection's reference pair is the on-point pair, chosen. The later content requirements (approved 26 September 2026, amended 26 October) answer it: a standing member choice on the cited end answers instead of the machine's mention, and the choice never rewrites the connection's own pair. Rule 58 states that.

**Hunch: closed.** A hunch has no grade and never moves one (rule 66). This holds both for a member's suspicion authored with no captured basis (spec 07) and for a machine proposal the record cannot ground (spec 06): each is held under the label "hunch", with no grade, and a leg resting on one counts for nothing.

**The axes of strength: closed.** Strength has three axes: capture, connection and testimony. Rule 39's bound on a leg by the capture grade and the derivation cap sits on the capture axis; a firsthand observation is graded on the testimony axis.

**"Cover": closed.** It is one label, published at the member's choice (rule 69).

**Open, as the canon records it.** Each is a gap no entry addresses, or a shortfall of the build against a rule, not a contradiction:

- Not every reference is pinned yet. A case's citation, an action's basis leg and a run's suggested legs name only a record item and have no place for a capture.
- A web page yields no positions, so a mention read from one cannot be placed, and no extent inside a web page can be cited.
- A workbook has no indexed unit and is searchable at document grain only. A deck's speaker notes have no indexed unit at all. Rule 2a requires every part searchable; the alpha ships with its limits stated and the beta meets the rule. Whether the build has since closed these was not read.
- A workbook's own defined tables are not offered as units. The crop of an image on a PDF page cannot yet be fetched.
- The surfaces for transcribing and for narrowing are not built; the acts exist beneath them.
- The owners' notice for a published case is ruled and not built. Narrowing a leg that is not yet in a basis version is not built.
- Human ground truth exists for one page. Buying more is not funded. It is reopened when a decision needs accuracy and agreement at once, or when an image-only document becomes load-bearing evidence.
- Whether a page whose only text is a page number drawn over a full-page image wants OCR has no rule.
- A hosted office document's export is not reproducible byte for byte: three exports of one unchanged document gave three hashes. A stable digest is built for spreadsheet exports. One for text documents is built and, by the canon's account, not yet usable on real exports. Slide decks are out of reach.
- Rules 73 and 78. Rule 73 says the cross-version answer is computed when asked and stored nowhere; rule 78 says a notice goes to each holder, which is a push. Both come from the same rulings of 24 and 25 September 2026, so recency does not settle them. The canon records the push as not built ("Nothing is pushed yet"). How a notice is raised without storing the answer it rests on is not designed: a gap.

**Contradictions inside the canon, each settled by the later passage:**

- Part II §15 opens "none is an object with an identity of its own that an edge could hold", and its own table then records the content object as built. The opening sentence describes the gap as it was. This spec states the later position.
- Part II §17's table still marks the observation of looks as absent at document and content grain. The level-2 design records both as built. This spec follows the later document.
- `CONTENT-EXTENT-DESIGN-SPACE.md` §6 says in one paragraph that an old leg reads "unstated", and in the next that Bob ruled there is no "unstated". It also says a firsthand observation's "publication names the member", which Bob replaced the same day with the member's choice among four. This spec states Bob's rulings.

**Open, a gap:** the content-search design chose its mechanism partly because "text is stored once". As built, the text is stored twice. The canon records this as an open gap, not closed; no entry decides it.

**Added by the decisions of 16 and 17 December 2026, and where they change the canon's design:**

- **The record is global and a project is a focus.** Content is group-wide. A project holds the content that bears on its objective by reference, never by copy. The canon's fence, by which a hidden project's interest in a passage is not disclosed, stays: focus decides what is shown first, confidentiality decides what may be seen at all.
- **Five storage scopes, no transaction across two: stays open.** This is a proposal in `SPLIT-DESIGN.md`, not a decision; Bob decided that the split is designed before the kernel contracts and leaned towards committing each write in its owning scope ("I tend to favor"). In the proposal, content, readings and text are placed in the corpus scope. Legs and connections are in the meaning scope; a project's stance is in its own. In the canon, content is created inside the same write as the reference that first points at it. Across two scopes that is no longer one transaction. How the first reference and the creation of its content are kept consistent is not designed. The later side is only a proposal, so recency does not settle it; the harvest map lists "whether any write must stay atomic across scopes" as open.
- **"Not all content is interpreted": settled by Bob's ruling of 22 October 2026.** Every document is read whole and searchable, and a means is designed by which not all content is interpreted (rule 2a). An uninterpreted document is an intended state, not a backlog. That this belongs in the intake contract "as a stated choice, not as an optimisation" is the harvest map author's wording of the same point. The canon's index, which holds a large document only up to a bound and reports it "partial", and the missing units for workbooks and web pages, are limits of the build, stated to members under Bob's ruling of 23 October 2026, not a competing rule.
- **Nothing captured is used before a file safety verdict.** In the canon, text is read at capture and indexed at admission, and Bob's reading architecture of 23 October 2026 let reading run ahead of the scan for the alpha. The capture gate of 17 December 2026 is later and governs: reading and indexing wait for a clear verdict. **Stays open:** the content-axis states have no word for "held, awaiting a verdict", and which state such a document reads is not decided (a gap).
- **Measurement only where it is a unique and valued input to a material decision.** The canon holds that "a rule requires a measurement" and that an unmeasured step's cap is undetermined. Under the new discipline many caps will stay undetermined by choice, and each calibration names the decision it informs. The canon's own refusal to fund hand transcription already follows this pattern. The two do not conflict: one says what a rule must rest on, the other says when a measurement is worth taking.
- **How grades are reached.** Bob decided on 17 December 2026 that a hunch or bias may be part of an investigation, and "is graded as true only when the evidence supports it through solid reasoning"; that "a confidential source's grade in a published case cannot equal a named source's" (rule 69a); and the new wording of Design Requirement 12, under which no tool and no person gates a member's work or who takes part, the one gate being the record's own evidence check. In this construct attestation, transcription, narrowing and choosing a mention are authored acts, and what a leg may then claim is computed. None of these acts is an approval by another person; a refusal here (an extent outside its document, a letter not earned, the typist attesting their own typing, a machine credential choosing) is a mechanical precondition and stands.

## In the new architecture

- **Package and tier:** `slice/content`, a slice, with a "small sharp contract: extent grammar and content address". The reading ladder that produces text and readings is `intake/acquisition`. The chain rules are the foundation `found/text-chain`.
- **Wave:** 3.
- **Storage scope:** corpus, for content, readings, extracted text and the text index. The map places references to content in meaning and project scopes.
- **`kernel/work`:** extraction is one of the four kinds of looking that may be routed to a member or to the assistant. The assistant's marked passages are proposals. The map's never-routed list names attestation among others; that narrowing, choosing a mention, adopting and keeping are also never routed is this spec's reading of the canon, not the map's.
- **`kernel/ops`:** the map makes the canon's limits on the assistant admission rules on its caller class, and names "it never attests". Placing the refusals in rules 59 and 80 there too is this spec's reading, not the map's.
- **Exposure:** the old `content` table is read directly by many modules. The map lists it among the first cases to decide: a read function, or a declared exposed table.
- **Not placed by the map:** the cross-version relation and its notices; calibration is deferred to "later" under `intake/acquisition`.

## In the old code

- **Modules:** `content` (the extent grammar, the address, the content row, transcription, the cross-version answer); `extraction` and `reading-pipeline` (readings and the method ladder); `text-chain` (the chain rules); `calibration`; `citation` (the citing act). The module registry and the harvest map are the source for this list.
- **Built, by the canon's own account:** content and its address on all extent kinds; legs and their versions pointing at content; staleness; office tables and images, and PDF images; the machine's door for marking passages and its label; narrowing and transcription beneath the interface; the member's choice of mention (the same row of Part II records its surface both as built and as still owed); reading provenance and kept readings; the cross-version answer, its grade, and the surface for asking; pinning at the citing act.
- **Designed, not built:** the owners' notice; the surfaces for transcribing and narrowing; the assistant's own extraction run.
- **Absent:** positions inside web pages; a unit for workbooks and for speaker notes; pinning on a case's citation and an action's leg.

No module's code was read for this spec.

## Sources

- `docs/architecture/BIO_Content_Framework_v0_10.md`: Part I §1, §1.1, §2, §3; Part II §14 to §19 and Appendix A.
- `docs/development/CONTENT-EXTENT-DESIGN-SPACE.md`, whole; §5 for Bob's eight answers.
- `docs/development/CONTENT-SEARCH-DESIGN.md`, whole; chiefly §2 (the fence), §3, §4.1, §4.3, §4.5.
- `docs/development/STORE-AS-CACHE.md`, whole; chiefly the three-axis section. `docs/development/OBSERVATION-LOG-DESIGN.md` and `docs/development/RETRIEVAL-SUBSTRATE.md`, whole (see `09-retrieval.md`).
- `build/requirements/content.md`, "Purpose", R7, R49 and R60; `build/requirements/connections.md` R9, R16; `build/modules.json`.
- `build/rulings.md` K4636 (22 October 2026) and K4831 (23 October 2026).
- `docs/specs/verification/RECENCY-VERDICTS.md`, the grade and strength, authority and file safety sections.
- `docs/harvest/HARVEST-MAP.md` sections 2, 4 and 6, `docs/harvest/SPLIT-DESIGN.md` sections 2, 2a and 4, and `docs/harvest/PRINCIPLES.md` in this repository, for the decisions of 16 and 17 December 2026.

## Corrections

### 17 December 2026, from verification

| Where | Change | Why (source) |
|---|---|---|
| Standing, Part II row | Bob's review was of v0.12 on 14 September 2026; later passages (§18.1, the as-built records) were not part of it | Framework status block, line 3 |
| Standing and Sources | `CONTENT-SEARCH-DESIGN.md` and `STORE-AS-CACHE.md` listed as read whole, with the sections chiefly cited; `OBSERVATION-LOG-DESIGN.md` and `RETRIEVAL-SUBSTRATE.md` added to Sources; the requirements file's rules R7 and R49 named | Digest: Standing and Sources did not match |
| Rule 6a | New: a failed reading is recorded as failed, never emptied or backfilled | Framework §16, lines 1995-1997 |
| Rule 15 | Stated for DOCX, as the source does; the generalisation marked as this spec's | `CONTENT-EXTENT-DESIGN-SPACE.md` §1, line 51 |
| Rule 20 | "Three ways only" dropped; the system's own mint at a testimony's promotion added | `build/requirements/content.md` R49; design study §5.7 provisional |
| Rule 20a | New: a hit is an address; a candidate list withholds the whole row across the fence | `CONTENT-SEARCH-DESIGN.md` §2 |
| Rules 24a, 24b | New: narrowing as rules | Framework §18, lines 2570-2572; design study §5.3 |
| Rule 34a | New: a narrower text extent over a capture with no chain is refused, and an image part cited as text | `build/requirements/content.md` R7; design study §4 |
| Rule 64 | Machine-minted content is absent from earned content until a member's leg names it | Framework status block, line 9 |
| Rule 65 | "Never grants D" made "a machine-proposed connection is A, B or C; the machine never mints D" | Framework §14.4, lines 1872-1880 |
| Rule 68 | Testimony is grade D on the member's stated basis | Framework Part I §8.1, lines 697-702 |
| Rules 73a, 75a, 76a | New: asked on demand, never on load; extent match is a candidate signal, not identity; an undetermined answer names its cause | Framework §18.1, lines 2441, 2491-2495, 2515 |
| Rules 79, 80 | The case's owners defined in the canon's words; adopt or keep closes the notice | Framework §18.1, lines 2454-2456, 2474 |
| Terms, Attestation | Note of other senses | Cross-cutting matter 11 |
| How it works, six pieces | Closing of the gap labelled as a design session's; §18's stale table noted | Framework §18, lines 2360-2382 |
| Settled and open | Rules 50 and 51 removed from Bob's settled list; the canon's contradiction on transcription grading stated | Design study §5.2; Framework §14.2 |
| Settled and open | Rule 58 against Bob's on-point ruling; rule 73 against rule 78; firsthand observation's grade closed; hunch, axes of strength and "cover" stated as open | Design study §5.4, §5.6; Framework §14.5, §18.1, §8.1; cross-cutting matters 2, 3, 5 |
| Settled and open, 16 and 17 December | Five scopes labelled a proposal; "stated choice" labelled the map author's suggestion on Bob's October ruling | `HARVEST-MAP.md` lines 391, 404 and section 6 items 21, 25; `SPLIT-DESIGN.md` §2 |
| In the new architecture | Never-routed list and `kernel/ops` placement marked as this spec's reading | `HARVEST-MAP.md` lines 306, 326 |

### 17 December 2026, by recency

Bob's instruction of 17 December 2026: where entries contradict, the most recent governs.

| Where | Change | Earlier entry (date) | Later entry (date) |
|---|---|---|---|
| Rule 2a | New: every document read whole and searchable, every part, each result marked with its kind; interpretation selective and stated on the document page; a reading not yet whole says how far it was searched; a limit is stated, never shown as read | `CONTENT-SEARCH-DESIGN.md` bounds on indexed text, "partial" index state (architect under delegation, September 2026, document date) | K4636 (Bob, 22 Oct 2026), K4831 (3), (7) (Bob, 23 Oct 2026), `content` R60 (on K4831), dated in `build/rulings.md` |
| Rule 58 | Rewritten as `connections` R9 and R16: a standing member choice on the cited end answers instead; its grade the weaker of the chosen mention's and the other end's; the choice never rewrites the pair. Open item closed | Bob's on-point ruling as the design study words it (14 Sep 2026, document date) | `connections` R9, R16 (Bob-approved 26 Sep 2026; amended in build tranche T51, 26 Oct, so the latest wording is a builder's), status line; verdict "On-point pair" |
| Rule 66 | "Held at a hunch's grade" made "held as a hunch, ungraded"; a leg resting on a hunch counts for nothing and is named | Framework §14.4 "held at the hunch's grade"; Bob 1 Aug "a temporary high enough grade"; DEC-104 (1 Oct) | K1467, K1487 (Bob, 5 Oct 2026); `connection-grammar` R1, `explore` R6; `strength` R9 (~20 Oct); verdict "A hunch's grade" |
| Rule 68 | D restated: rests on a person's word alone, with no captured document to check it against | Framework Part I §8.1 label (design session, 23 Sep 2026) | DEC-82 (Bob, 29 Sep 2026); verdict "What D means" |
| Rule 69 | "The group" made "the team" (a level a reader sees in a published case); cover stated as the one label, published at the member's choice | Membership §3 cover as admin-only label (on or before 26 Jul); brand-and-voice "group" (on or before 8 Oct) | Bob 14 Sep attribution levels, Publication §3 r7 amended by Bob 1 Oct; K3472 (Bob, 15 Oct) "team" in member-facing text; verdicts "Cover", "Word members read" |
| Rule 69a | New: an observation's weight follows the attribution level (spec 13 r69); a confidential source's grade in a published case never equals a named source's | DEC-102 (Bob, 1 Oct), `strength` R29, R30, R34 | HARVEST-MAP §6 item 32 (Bob, 17 Dec 2026); verdicts "13 r69", "Off-the-record grades" |
| Settled and open, transcription | Rules 50 to 52 moved to Settled; today's earlier correction reversed | Design study §5.2 "as the provisional" (14 Sep 2026) | Framework §14.2 "RULED 2026-09-14"; `content` R21, R25 (approved 26 Sep 2026); verdict "Transcription grading" |
| Settled and open, architect's decisions | Stated as delegated entries in force, not a question for Bob; bounds on indexed text read under rule 2a | Architect under delegation (September 2026) | No contrary entry; K4636, K4831 (22-23 Oct) for the bounds |
| Settled and open, firsthand grade | D's meaning restated; attestation to B noted as fitting it | Framework §14.2 (~14-18 Sep) | DEC-82 (Bob, 29 Sep 2026) |
| Settled and open, hunch | Open question closed: a hunch has no grade, in both uses | Framework §14.4; spec 06 theme proposal "graded C" (23 Sep) | K1467, K1487 (Bob, 5 Oct 2026) |
| Settled and open, axes | Open question closed: three axes, capture, connection, testimony | Case Making R2 two axes (Bob DEC-21, 2 Aug; file non-authoritative) | `strength` R1, R10 (Bob-approved 26 Sep); DEC-82 (Bob, 29 Sep 2026) |
| Settled and open, cover | "Two senses" closed | Membership §3 (on or before 26 Jul) | Bob 14 Sep; Publication §3 r7 amended by Bob 1 Oct 2026 |
| Settled and open, rules 73 and 78 | Stays open: both sides from the same rulings of 24-25 Sep 2026, and how a notice is raised without storing its answer is a gap | Framework §18.1 (24-25 Sep) | Same date |
| Settled and open, text stored twice | Stays open: a gap between the design's reason and the build; no entry decides it | `CONTENT-SEARCH-DESIGN.md` (September) | None |
| Settled and open, the canon's gaps | Stay open: each is a gap or a build shortfall, not a contradiction; the workbook and speaker-notes item now notes rule 2a's requirement | Framework Part II (Sep 2026) | K4831 (7) (Bob, 23 Oct 2026) for the requirement |
| 16 and 17 December, five scopes | Stays open: the later side is a proposal (`SPLIT-DESIGN.md`); Bob's "I tend to favor" (item 25) does not decide atomicity | `promotion` one transaction (26 Sep) | SPLIT proposal; item 25 (Bob, 17 Dec); verdict "Atomic writes" |
| 16 and 17 December, "not all content is interpreted" | Settled by Bob's ruling; the "partial" index and missing units restated as stated limits of the build. Amends today's earlier row, which called the point the map author's suggestion: the substance is Bob's (K4636), only "in the intake contract as a stated choice" is the map's | HARVEST-MAP L404 (proposal, 16-17 Dec); canon index bound (Sep) | K4636 (Bob, 22 Oct 2026), K4831 (Bob, 23 Oct 2026) |
| 16 and 17 December, capture gate | The gate governs reading and indexing; K4831 (6)(a), reading ahead of the scan for the alpha, is superseded. Which content-axis state a held document reads stays open (gap) | K4831 (6)(a) (Bob, 23 Oct 2026) | Bob 17 Dec, HARVEST-MAP §6 item 7, §2 Fig 6; verdicts "Does capture wait", "Gate covers profiling" |
| 16 and 17 December, "Nobody sets a grade" | Removed as an attribution to the decisions of 17 December: it is the harvest map's proposal (§2 L419) and `PRINCIPLES.md`'s writer's text. Replaced with Bob's items 20, 32 and 36; mechanical refusals in this construct stand under Design Requirement 12 | HARVEST-MAP L419 (proposal) | HARVEST-MAP §6 items 20, 32, 36 (Bob, 17 Dec 2026); misattribution verdict |
| Corrections, 17 December from verification | Row "Rules 50 and 51 removed from Bob's settled list" reversed; row "Rule 58 against Bob's on-point ruling ... hunch, axes of strength and 'cover' stated as open" superseded: all four closed | Today's corrections | Verdicts above |
