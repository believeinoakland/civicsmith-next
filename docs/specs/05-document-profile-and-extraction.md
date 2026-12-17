# Document profile and extraction

## Standing

Distilled 17 December 2026.

| Source | Status | How it was read |
|---|---|---|
| `BIO_Content_Framework_v0_10.md` Part I, §1 to §7, §9, §9.1, §10, §11 | Architecture approved by Bob, 30 July 2026. Amended in place since by dated rulings, which are applied here | Whole |
| The same document, Part II §14.2 and §16 | Reviewed by Bob, 14 September 2026. It "rules nothing new of its own"; the front matter calls Part II "a draft with an explicit frontier". §16 describes the extraction path as built | Whole. The front-matter status paragraphs were skimmed |
| `docs/development/DOCUMENT-PROFILES.md` | The design of record for profiling, written 30 July 2026 with two of Bob's rulings of that day. Built. Its own front matter lists what is stale | Whole |
| `docs/development/OFFICE-FORMATS.md` | Research of 31 July 2026 that became the plan of record for the format axis. Built. Superseded in four places, each named in its front matter | Whole |
| `docs/development/EXTRACTION-BREADTH-DESIGN.md` | A draft design of 14 September 2026, written under delegation and not yet reviewed by Bob. Parts are built and say so | Whole |
| `docs/architecture/CONSTRUCTS.md` | A dated inventory of 30 July 2026. History wherever the Content Framework differs | Whole |
| `build/requirements/` for `docprofile`, `doctypes`, `site-profiles`, `format-registry`, `reading-pipeline`, `extraction` | Their status lines were not read | "Purpose" only |
| `build/requirements/text-chain.md` | Status line not read | "Purpose", the first third of "Provides", and "Invariants" |
| `build/requirements/calibration.md` | In force; approved by Bob, 26 September 2026 | Whole |
| Bob's decisions of 16 and 17 December 2026 | Decided, except where the map marks a call as leaning | From `HARVEST-MAP.md` and `PRINCIPLES.md`; `SPLIT-DESIGN.md` for proposals only |

Not read: Part II §14.1, §14.3 to §14.5, §15 and §17 to §19 of the Content Framework, which belong to the content spec; `CLIENT-RENDERED.md`; `CONTENT-EXTENT-DESIGN-SPACE.md`; the measurement files the sources cite; any module's code.

This spec covers construct 5. Entities, connections, progressions, identifier spaces and themes are construct 6, in `06-meaning.md`. Content, its extents and attestation are construct 4. Intent (Content Framework §12) and declared bias (§13) have their own specs.

## What it is

The document profile is the record's dated opinion of what a captured document is: how it was built, what kind of thing it is, and what format its bytes are in. Extraction is how those bytes become readable text and a reading of what the document contains, with a stated account of how each piece of text was produced and how far it can be trusted.

Every judgment here is derived, revisable and attributed to the rule that made it. None rewrites the captured bytes.

## Why it matters

- Nothing can be cited, searched or connected until a document has text and a reading. Everything from content upward rests on this construct.
- It is where the record is most easily made to claim more than it holds: a scan read as if it were the publisher's text, a failed reader reported as an emptied page, a byte difference reported as a change of substance.
- The domain is not finished revealing itself. "The measure of this framework is not coverage. It is the cost of absorbing the next surprise." The construct exists to keep that cost small.

## Terms

| Term | Meaning |
|---|---|
| Capture | Bytes, their hash, where they came from, on whose authority, when, and a grade. Immutable |
| Profile | What the record believes a capture is. A dated opinion, stored on the capture, with the recogniser, version, confidence and signals behind it |
| Reading | What the record believes a capture contains: entities with stable keys and named facts, and document-level facts. Derived, never authoritative over the bytes |
| Observation | What the record believes happened between two captures or at one moment: a change, a confirmation or a connection. Dated and attributed. The word is used in other senses in `02` and `09` |
| Recogniser | A rule that answers one question about a capture and says how sure it is |
| Axis | One question recognisers answer. Three are built: host stack, content type, format. "Axis" is used in other senses in `08` (the three axes of strength: capture, connection, testimony) and `09` |
| Region | A part of a document by its role: evidentiary, presentational or mechanical |
| Digest | A hash of a document after some regions are set aside. There are three |
| Fidelity (of a rendition) | The claim the record can make about showing a capture: faithful, degraded or insufficient |
| Monitoring contract | What a content type says should be watched: substance, membership, or nothing |
| Confirmation | A dated first-party statement that a source still serves what the record holds. "Confirmation" is used in another sense in `17a` (a member confirms a fact) |
| Format entry | The one place a document format is known: how to detect it and how to get its parts, structure and text |
| Envelope | What an office file carries beyond its body: formulas, tracked changes, comments, speaker notes, hidden parts, file properties |
| Tier | One of three places text is produced: the main program, the PDF worker, the OCR worker |
| Chain | The ordered list of steps by which a piece of text was produced |
| Derivation cap | The strongest fidelity a chain can support: the weakest of its steps |
| Calibration | A dated measurement of how faithfully a named engine and version reads |

"Grade" has three senses in the canon and they are kept apart: a capture's grade says how its provenance was established; a derivation cap says how faithfully its text was produced; a connection's grade (`06-meaning.md`) says how the connection was established.

## Rules

**Invariants**

The Content Framework calls these "the short list of things that have not changed" and says "a proposal that violates one of these is wrong, not novel."

1. Raw bytes are never rewritten. A capture's identity is the hash of exactly what the source served. Every classification and normalisation happens on copies and derived values.
2. A classification is reversible. Every one is a judgment with a basis and a date, never a deletion.
3. The failure asymmetry governs every default. Reporting a change that did not happen costs a member attention. Failing to report one that did puts a false claim in the record. When uncertain, be noisy.
4. A rule requires a measurement. No pattern, region, type or expectation is written from what a document probably looks like. Each rule names the page it was measured on.
5. Uncertainty is carried, not resolved. Every judgment records how sure it was and on what signal. Confidence below the bar changes the answer.
6. Technical complications are the system's problem. A member is never asked to arbitrate one.
7. A goal may direct what is sought. It never filters what is recorded, kept or shown about what was found. A finding that cuts against a goal is shown as prominently as one that supports it.
8. Derived things inform; authored acts bind. A measure, a grade, a confidence and an assistant's proposal all report, and none decides.
9. The negative result is a finding. "Nothing changed" is dated first-party evidence and is stored.

**The capture gate**

9a. Nothing captured is profiled, digested beyond its identity hash, read or extracted until it has a clear file safety verdict. The identity hash is part of capture itself and is computed at once. A threat found, or no verdict, leaves the bytes held as evidence and out of use, and the member is told why.

**Recognisers**

10. Every axis uses one shape. A recogniser returns whether it matches, its confidence and the signals it saw. It carries a version, a machine name and a label a member can read.
11. There is one confidence ladder for every axis: certain (a signal only this thing produces), likely, possible, none.
12. A recogniser that is not certain declines to narrow, and the conservative default applies.
13. A registry holds the recognisers for one axis in order, most specific first. The first certain match wins. Each registry ends in a fallback that never matches and is reached only by falling through. The fallback is always the conservative one.
14. Adding a stack, a content type, a format or a new axis is the same act: write a recogniser and register it. A new axis is one more registry of the same shape.
15. Every classification records which recogniser, which version, what confidence, on what signals, when, and what it normalised or extracted. It is written onto the capture.
16. A recogniser's version changes whenever its judgment could change, so that every capture it touched at a version can be found and every observation derived from it recomputed.
17. The stack recognisers detect technology and name no place. Each content type recognises a document by the vocabulary a jurisdiction's own clerks, staff and systems write, and takes that vocabulary from the active jurisdiction profiles, never from code.
17a. The stack axis is a question about the served bytes. Run over extracted text, its answer is advisory context for the content-type pass, never a verdict about the document and never a substitute for the capture's own profile.

**Regions, digests and fidelity**

18. A document has three kinds of region. Evidentiary is the substance a member would quote. Presentational is furniture: really on the page, not the document's claim about its subject. Mechanical is per-render machinery such as page state, tokens and session ids.
19. A stack recogniser declares regions either by listing what to discount or by naming the document's own boundary. The boundary is preferred: listing means anything unlisted silently counts as substance.
20. A boundary that does not match normalises nothing and records that it missed. It is never read as a document with no content.
21. Three digests are kept: identity (nothing set aside; which capture is this), rendition (mechanical set aside; would it look the same), evidentiary (mechanical and presentational set aside; has the substance changed).
22. Digests beyond identity are computed only when the stack was identified with certainty.
22a. Two captures are compared by evidentiary digest only when the earlier one recorded that digest as determined and the new bytes normalise under the same handler, key and version, with certainty.
23. An unrecognised document gets the conservative handler, which treats almost nothing as machinery and nothing as decoration, and so reports any difference.
24. Fidelity has three levels. Faithful: everything needed to render is held. Degraded: only decoration is missing, and the shortfall is named on screen. Insufficient: something needed to render is missing, and the render is refused.
25. Which parts are needed to render is the stack recogniser's judgment. Under the conservative handler, all of them are.
26. A client-rendered shell is asked for first, because any stack can serve one. A shell is reported to the member as a frame and not the content.

**Change**

27. Change between two captures of one address is assessed by one entry point, in layers. Each layer is cheap next to the one after it and may settle the question.
28. Every result carries a trail saying where the reasoning stopped.
29. Identical bytes are recorded as a confirmation. This layer is not a shortcut; it produces most of the record's evidence about a watched source.
30. A confirmation survives a change: on a list, what did not move is still reported.
31. When only machinery moved, the answer is "unchanged". When only furniture moved, it is "restyled". Both are confirmations.
32. When the stack was only likely, the answer is "undetermined". The record declines to say the substance is unchanged.
33. A shell whose bytes are stable and whose content is absent is "unwatchable", and the record says so. A check on a shell grades no change, whether its bytes moved or not. A shell address that is gone still reads as removed.
34. An outcome is graded once as an event (a member should look), a notice (recorded, shown on request) or routine (the source doing its normal business). Whether it is meaningful is derived from that grade and never stored beside it.
35. Event types come from one shared catalogue, never from names invented inside a content type.

**Content types**

36. A content type is a recogniser plus three functions: one reads what the document contains, one assesses the change between two readings, one names the connections the document makes.
37. An entity in a reading carries a key that is stable across fetches (an id in an address is a key; a position in a list is not), a kind, a label and named facts. Named facts let an observation say which thing moved.
38. A reading that finds nothing is a failed reader, never an emptied document. It is recorded as failed with its reason, claims no change, and is never filled with invented entities.
39. A fact about the document can make an absence expected. A calendar's window is relative to now, so a meeting that left the window is not a delisting.
40. An absence is a delisting only when the item's own date falls inside the range the new capture shows. When the range cannot be read, the answer is "possibly delisted", and says so.
41. A content type is written only from a page that was fetched and read.
42. A file's name is not evidence of a document's kind.
43. A document may be more than one kind at once. A reader must be able to say so.
44. A document's naming of its own kind is judged by how often it recurs, as a masthead does on every page, not by whether the word appears. A reference to another kind is not membership of it.
45. References in a reading are carried as they appear. They are not resolved to entities here.
46. A content type declares its monitoring contract. The stack does not decide it.
47. The contracts are: substance, for a record, where any change to the evidentiary digest is an event and furniture moving is a notice; membership, for a list, which watches which entries are present and whether each still says what it said; and unmonitorable, for a shell.
48. Under membership, a removed entry and an altered entry are events, and an added entry is routine. A document swapped under an unchanged heading counts as altered.
49. A list whose entries cannot be read falls back to a substance check and says it is degraded.
50. An address's own authored frequency governs how often it is checked. Otherwise the contract of its current version does: membership daily, substance weekly.

**Formats**

51. A format is known in one place, its registry entry. No other code names a format.
52. A format is detected by its leading bytes first and its declared type second, because a declared type is often wrong.
53. A format with no identifying bytes is claimed from its declared type alone. CSV is the case: prose wears its shape, so its bytes are never sniffed. A CSV captured with no declared type is undetermined, and the reader does not run.
54. Each entry answers the same questions: is this my format, what are its parts, what structure and links does it hold, what is its text and what could not be decoded.
55. Every piece an entry emits carries a reference in the format's own terms: a page and rectangle, a sheet and cell or range, a paragraph, a table, a slide and shape, an image. An address outside the container's own extent is refused by name.
55a. An image addressed by part is a member of an office container's own bytes. A part reference on a capture of any other format is refused by name; an image served beside a web page is its own document, captured and cited whole.
56. A sheet's bound is the format's capacity, never the range in use at capture. The range in use is recorded beside it and fences nothing. A format that fixes no maximum carries no bound, and says so.
57. The envelope is extracted and kept apart from the body. A formula is held beside its cached value, and the record says which is which.
58. Office documents a public body published are public records. Who edited one and when is evidence. The envelope is to be surfaced, not redacted.
59. Text from the envelope is never presented as the document's own text. This is designed, not built: envelope text is extracted today and never indexed or projected. The design is a design session's, 23 September 2026.
60. A document over the measured size bound is recorded as text undetermined, with the reason. It is never silently truncated. The bound is measured on real documents, never picked.
61. A format the system cannot read is still captured. The record says its content could not be inspected.
62. Embedded files are recorded by their hash and never opened.
63. A decoding choice made before any text exists, such as a CSV's delimiter and encoding, is found by signature and recorded on the reading as a fact of its own. When it cannot be determined the reading says so and nothing is guessed.
64. In a CSV, row 1 is row 1. A header is a reading and is never assumed.
65. Where an encoding is undetermined, the grid is kept and only the cells that hold an undecodable byte are undetermined, each named by its address with no text.
66. A link to a Google Drive file keeps the link as the document's address. The capture is the OpenDocument export, with the hop recorded: the export address, the format, and Google as the producer. The conversion is a step in the chain.
66a. The Drive export keeps capture grade B for the fetch path. Its conversion step's cap is undetermined until the step is calibrated, so a leg on a Drive export claims no more than that. A Drive shell, the page and not the export, is refused by name.

**Tiers**

67. Text is produced in up to three tiers. Tier 1 runs in the main program, always. Tier 2, the PDF worker, runs when tier 1 left more undetermined than it decoded. Tier 3, the OCR worker, runs when a page has no text layer and the file is not encrypted.
68. Whether a page holds text, and how much, is counted in glyphs: characters that are not whitespace. A page of whitespace holds no text and is attributed to no tier.
69. A page has a text layer when something on it shows text. A font declared with nothing drawn is not a text layer.
70. Tiers merge page by page. Tier 2 wins a page only when it admits fewer undetermined characters and decodes more glyphs. A tie keeps tier 1.
71. A character count never promotes a page. It may only prevent a page being replaced by a worse reading.
72. **Withdrawn 17 December 2026.** A design lesson, not a rule; it is kept under "How it works" as the reason for rule 71.
73. Each later merge composes from the per-page statement the earlier merge made, never from one tier for the whole document.
74. The OCR worker reads one page per call and answers in lines, each with its rectangle on the page image.
75. A page the OCR worker did not reach, refused, or answered under a different engine build keeps its "no text layer" mark. The reading says so, and the capture stays listed for a later read.
76. An instance with no OCR worker claims nothing about a scan's text.
77. A reading's document-level tier is a floor: the highest tier that contributed. It says nothing about any one page. The chain answers per page.
78. Re-reading a held capture to tier 3 happens only at a member's explicit request, with the cost stated. With no OCR worker it is refused by name. It is never a silent sweep.
79. A re-read writes a new chain, marks content that rested on the old chain as stale without moving it, and records who asked, when and under which engine.

**Reading provenance**

80. A reading records, per page, which tier and which worker produced it, the pages each produced, and a hash of the exact text it classified.
80a. An empty text or page is not digested: two empty strings agree on nothing. A reading that classified no text carries a null digest with its reason. Text read at intake, such as an HTML page, is on no tier and names the main program as its producer.
81. Every distinct reading of a capture is kept. A new reading never overwrites the one before.
81a. The current reading is persisted when the capture is promoted, in the same transaction. The capture's previous references, terms and text-source record are removed first, so a revised reader never leaves a stale reference behind, and no record of a text source is written for an absent or malformed chain.
82. A re-read that returns different text is attributed: which page, which tier and worker before, which now.
83. A reading made before provenance was kept reads as undetermined. Its provenance is never inferred.
84. No absence stands in for another. "The text's provenance was never recorded" and "the text was not transcribed" are different facts. A missing page count means not known, never zero.
84a. A container's extents (sheet list, paragraph count, slide list) have three states: present and null when the reader ran and itemised nothing, absent when nothing tried, and never zero. A level a container has no notion of is not an empty level in it.

**The transcription chain**

85. A chain, never a label. "OCR" alone loses which engine, and a calibration is of an engine.
86. Every derivation step weakens and none strengthens. A step works on the output of the one before and cannot recover what that lost.
87. The cap is computed from the chain. No caller declares it.
87a. A leg citing content may claim no more than the weaker of the capture's grade and the content's derivation cap.
88. A step's confidence is recorded where the engine supplies one, and stated as none otherwise. A confidence the engine did not compute is refused.
89. A region below the confidence floor reads as undetermined. Its text is discarded, not carried beside a flag.
90. A chain stays empty until some text surface answers. A document that never reached one has no chain.
91. A mixed document's chain is its parts joined, each step scoped to its pages. Its document-level cap is undetermined unless every part is measured. One part's letter never stands for another part's missing measurement.
92. A step whose pages cannot be read off makes the cap undetermined. It is never taken to cover nothing, or everything.
93. A conversion step sits ahead of every step that read the converted bytes. While it is unmeasured the document's cap is undetermined, whatever later steps measured.
94. A conversion step or an AI transcription step carries a letter only with a calibration behind it.
95. A machine reading of a page image carries the rectangle of the image it read.
96. An AI step names its function and its version. Text an AI cleaned or normalised is a further derivation: it weakens, never raises a cap, and is not a transcription.
97. OCR never raises a capture's grade.
98. A member's typing of what a page says is recorded in the chain as a step of its own kind, typed by that member. Its cap is undetermined by the kind's own declaration and stated, and a letter on it is refused. The typing is the member's authored act; the step it leaves in the chain is a derivation. These are two senses, not a conflict.
99. Attestation is verification, not derivation. A member states that text matches the page over a stated extent. It sits outside the cap arithmetic, covers only its extent, and is refused to any machine credential.
99a. An attestation raises what a leg citing that extent may claim to B, the ceiling for an earned act. A is the record's own byte proof and is never reached by a person's word. Nothing outside the extent inherits it.
100. A member cannot attest their own typing. A second member attests it.
101. Fidelity rises through people, never through a machine's confidence in itself.
102. An image cited as itself, for what it shows, is bytes. It has no chain and no cap, and that absence is recorded as a fact, not as undetermined. Text read off it is separate content with its own chain.
103. A crop shown to a member is a derived rendition and says so. The evidence is the capture's bytes and the extent.

**Calibration**

104. A calibration names the engine and its version, is dated, records who measured it as the system saw them, and carries the probe inputs and scores that produced it. Its cap is a letter or an honest undetermined.
105. An engine has one live calibration. A later one supersedes it and the earlier stays in the record.
106. Recording a calibration re-grades nothing, in either direction. A request to re-grade is refused.
107. A newer calibration that is worse raises an obligation over the transcriptions that relied on the earlier one. It changes none of them.
108. A signal that an engine may have changed can bring the next probe forward and nothing else. It carries no measurement and stands in for no probe.
109. An engine never probed is due at once. Otherwise a probe is due within a fixed interval of the last, thirty days in the old code.
110. Asking which engine is live for a version answers that calibration or nothing. It never answers the nearest one.
111. A fidelity figure taken across many documents is agreement between engines unless it says it is accuracy against a person's transcription.

## How it works

### From capture to reading

The path is capture, then a file safety verdict, then profile, then reading, then observation. Only a clear verdict releases a capture to profiling and reading (rule 9a). A capture is profiled on each axis: the stack recogniser says how it was built, the format entry says what its bytes are, and the content type says what kind of thing it is. Text is produced by the format entry and, where needed, the two workers. The content type's reader runs over that text and produces the reading. A later, better recogniser can find every judgment a worse one made and revise everything downstream of it.

### The three axes

| Axis | Question | Members in the old code |
|---|---|---|
| Host stack | How was this built? | Client-rendered shell, ASP.NET WebForms, WordPress, and the conservative fallback. A Google Drive address is recognised by a separate recogniser on the capture side |
| Content type | What is this? | Meeting calendar, meeting minutes, meeting agenda, staff report, ordinance or resolution, policy, staff directory, and the generic fallback |
| Format | What are these bytes? | HTML, PDF, DOCX, XLSX, PPTX, ODT, ODS, ODP, CSV |

Axes the Content Framework names as candidates and that are not built: authority class (the issuing body's own publication or a mirror) and access mode (public, paywalled, behind a login, rate-limited).

The framework's own specification is the cost of each kind of new thing: one recogniser and one registry line for a stack or a content type, one entry for a region rule or an event type, one registry for a new axis, and a revision of the framework for a new invariant. The format axis was the test of that claim, and adding the office formats, OpenDocument and CSV each cost one entry.

### How change is assessed

| Layer | Question | Settles when |
|---|---|---|
| 1 | Which stack? | Never; nothing below is trustworthy without it. A shell exits here as unwatchable |
| 2 | Is any byte different? | Identical bytes: a confirmation |
| 3 | Is the difference noteworthy? | Only machinery or only furniture moved; or the stack was not certain |
| 4 | What type of content? | Never; it selects who answers layer 5 |
| 5 | Is the change meaningful for that type? | Usually |
| 6 | What does it connect to? | Terminal |

Most checks on a watched source end at layer 2 or 3, and each of those ends in a confirmation. Monitoring itself, and what ages an expectation, belong to construct 10.

### What the measurements showed

Three real sources gave three different situations, and no single comparison serves all of them. On a Legistar calendar, 31.4% of the page was page state that changed on every fetch while the rest was byte-identical. A WordPress news site returned identical bytes twice. A client-rendered budget site returned stable bytes holding no links and no prose: "a technically perfect capture that is evidentially worthless, and the only failure here that is silent."

### The meeting calendar

The calendar is the worked example of a content type. Its visible range is "This Month", read from the page. Its events are graded: a meeting delisted, cancelled, rescheduled or moved, and a document replaced or withdrawn under an unchanged heading, are events; a body renamed is a notice; a document published or a meeting scheduled is routine.

### Why a character count never promotes a page

The first per-page rule let the decode with fewer undetermined characters win. Measured on real pages, tier 2 reported none on every page: both producers publish a field of the same name, and they count different things, so the comparison compared nothing and degraded pages tier 1 had read better. Two figures that share a name are not thereby comparable, and a rule whose two sides cannot disagree compares nothing. The shipped rule (rules 70 and 71) adds a guard that can only withhold an award.

### Office and open-document formats

DOCX, XLSX and PPTX are one container (a ZIP of XML parts) and three maps of its parts. ODT, ODS and ODP are the same shape with different part names. The container is read in the main program with no outside dependency. Office text is XML text, so it needs no second tier.

The envelope is where these formats add evidence that a PDF or a print removes: how a total was reached, who changed what, what a reviewer said, what was hidden.

An OpenDocument file keeps its properties and its list of embedded objects in parts the reader does not open. Both absences are stated: a count of zero there means not looked, never none present.

A measured census of one city's published files found legacy binary office files to be 0.32% of assets and found no native OpenDocument files. Legacy binary formats are not read, with a stated trigger: a group needing one inspected. OpenDocument is read because of the Drive ruling, not because bodies publish it.

### Tables and images

Office tables and sheet ranges, and images in office files and on PDF pages, can be addressed as content. A table on a PDF page cannot: the one recognition step that could run was measured, recovered an unruled table and missed a ruled one, and was not adopted. Until an engine is measured, a table on a PDF page is a rectangle whose text is the page's, with no claim about its structure.

### What the assistant may produce here

The extraction half of the assistant's Extract role is stated in the draft design: a proposed citable passage over existing text; a candidate for the on-point passage of a connection; a proposed reading, carrying an AI step in its chain; a proposed table structure, once an engine is measured; and cleaned text as a further derivation. Each is labelled, held apart, and never counted as extraction coverage. The role's rules are in `11-assistant-and-ai-roles.md`.

### Where the framework expects to bend

The Content Framework names these so that each is met with a registry entry and not a rewrite: documents that are not pages, where a region is a page range or a table; documents assembled in a browser, whose captured bytes never existed on the wire; content types that overlap; and change that is not between two captures of one address, such as a regulation superseded at another address.

## Who does what

| | Does |
|---|---|
| A member | Asks for a re-read; types a transcription; attests that text matches the page; opens an unreadable file in their own application |
| The system | Profiles each capture; computes digests; produces text through the tiers; composes the chain and computes the cap; keeps every reading; assesses change and stores confirmations; refuses what it cannot support, by name |
| The assistant, where enabled | Proposes passages, readings and structure, each labelled and carrying its own chain step |
| Whoever measures an engine | Records a calibration with its probe and scores. The system stamps who they were |

## Settled and open

**Settled:** the invariants; the recogniser shape and the one confidence ladder; three regions and three digests; fidelity levels; change in layers with one entry point (Bob, 30 July 2026); monitoring as a contract per kind (Bob, 30 July 2026); that a failed reader is never an emptied document; the format axis and its entry shape; that an office file's envelope is evidence to surface; the Drive ruling (Bob, 14 September 2026); the three tiers; the four chain rules; attestation and typing as members' acts; that a calibration re-grades nothing; the document-level tier as a floor; reading provenance and kept readings.

On the scope of the reconciliation that produced the one recogniser shape, Bob, 30 July 2026: "we must do the work upfront in order to end up with the results we need."

**Decided and not funded,** by a design session under Bob's delegation, 14 September 2026: an OCR tier above the built one. It is reconsidered only when a scanned document is load-bearing in a real case and its cap is below that project's bar. Hand transcription to turn agreement figures into accuracy figures is not funded on the same reasoning; it is reopened by that same trigger or by an engine comparison that would change a deployed tier.

**Draft:** `EXTRACTION-BREADTH-DESIGN.md` has not been reviewed by Bob. Rules 71, 73, 78, 79, 102 and 103, and the tables and images section, rest on it. Rule 59 rests on a design that is not built.

**Open, as the sources record it:**

- Whether the recogniser engine itself should report a document of several kinds. Today a second pass beside it does.
- A staff directory with no email addresses is not recognised.
- Content types for a budget or dataset and for a financial report are counted and have no reader. A design session decided, 24 September 2026, that a budget is a plan and an audited statement reports actuals, so they are two types.
- An address-level check frequency has nowhere to be stored.
- A shell is recognised and not captured as evidence. Content rendered in a browser is the content and must be captured at the same grade.
- Only three host stacks are measured.
- The CSV size bound is reused from the office formats and not settled. A CSV declared as text is read at intake by a lossy decode, not through the CSV entry.
- The envelope as searchable content is designed and not built.
- Positional text for tier 1, from which an agenda item's membership in a file could be derived, is designed and not built.
- Reading the pages the OCR worker did not reach, on a later request, is not built.
- The PDF worker reports no version.
- Restricted material (statutory redactions, confidential-source material, a document published in error and withdrawn) is a stated limitation, not a design.

**Slips in the canon, noted and not resolved:**

- Content Framework §3 says "Only four" core objects and lists five: capture, profile, reading, entity, observation.
- §6 cites "invariant 7" for the rule that nothing changed is a finding. In the current numbering that is invariant 9.

These are slips in the text, not contradictions between entries, and are kept as noted.

**Strength** has three axes: capture, connection and testimony. This spec's sources bound what a leg citing content may claim by two graded facts, the capture's grade and the derivation cap (rule 87a).

**Decisions of 16 and 17 December 2026 that bear on this construct:**

- **Naming,** which the harvest map records as leaning, not yet firm, and so stays open. What the old code calls reading and extraction is "acquisition": the parsing half of the intake package. The old code's `capture` and `acquisition` are both the transfer half.
- **Nothing captured is used before it has a file safety verdict.** Capture is unconditional and keeps evidence; only a clear verdict releases a document to acquisition, where it is read. This governs over the Content Framework's §16, which has the path from bytes to a stored reading run at acquire with the profile stamped at the same moment, and over the old code, which scans afterwards. Profiling, digests beyond the identity hash, text and readings all wait for a clear verdict (rule 9a). That digests count as reading is inferred; the identity hash is part of capture itself.
- **Grades.** "A hunch or bias may be part of an investigation; it is graded as true only when the evidence supports it through solid reasoning." "A confidential source's grade in a published case cannot equal a named source's." Design Requirement 12 now reads that no tool and no person gates a member's work or who takes part, and that the one gate is the record's own evidence check. The canon already has the cap computed by the chain and never declared, and has a calibration re-grade nothing.
- **Open, a design question:** a calibration is recorded with a cap letter or an honest undetermined beside its probe scores, and the calibration requirements do not say that the letter is computed from the scores. No entry requires the system to compute it.
- **Not all content is interpreted.** Bob ruled in October 2026 that every document is held whole and searchable, but not all content is interpreted. The harvest map makes that a stated choice in the intake contract. The sources read here do not say which documents are left uninterpreted or how that is shown.

## In the new architecture

- **Foundations:** `found/recognisers` (the stack and content-type recognisers and the change layers), `found/formats` and `found/formats-pdf` (the format registry and readers), `found/formats-container` (the ZIP and XML container reader, wave 0), `found/text-chain` (the chain rules), `found/images` (decoders and page-to-pixels), `found/readers-civic` (readers that arrive with their dimensions). Foundations hold no storage, no clock and no words.
- **Fleet:** `fleet/pdf-worker` and `fleet/ocr-worker`, each already its own package.
- **Intake:** `intake/acquisition` runs the tiers, composes the chain, and stores readings. It is the parsing half of the intake package and sits behind the file safety gate.
- **Wave:** 3, with content. `found/readers-civic` members arrive later, each with its dimension.
- **Storage scope:** extracted text and readings are in the corpus scope, keyed by the capture and carrying no project.
- **Not placed by the map:** where a capture's profile and digests are stored; where calibrations are stored.
- **Gap at the beta:** the map places the `calibration` module in `intake/acquisition` and defers it until after the beta. Until an engine is calibrated, every step of a kind that needs a calibration for its letter keeps its cap undetermined.
- **To reconcile:** a recogniser carries "a label a member can read", while the new rule is that packages return codes and words are bound at the edge. The old `extraction` tables are read directly from 27 places; each is a read function or a declared exposure.
- Change assessment is used by monitoring, which is construct 10 and after the beta.

## In the old code

- **Modules:** `site-profiles`, `docprofile`, `doctypes` (recognisers and change); `format-registry`, `ooxml`, `pdf-reader`, `office-readers`, `odf-reader`, `csv-reader` (formats); `text-chain`; `image-codecs`, `pdf-pixels`; `pdf-worker`, `ocr-worker`; `reading-pipeline`, `extraction`, `calibration`.
- **Built, by the sources' own account:** four stack handlers, three measured; the six change layers with their trail; three digests; seven content types and the fallback; nine format entries; the office envelope; office tables and images, and PDF images, as addressable content; the three tiers and the page-wise merges; the chain rules with their refusals; member typing and attestation, without their screens; reading provenance and kept readings; the opt-in re-read to tier 3; calibrations and their probe schedule.
- **Designed, not built:** the envelope as searchable content; positional text; readers for budgets, datasets and financial reports.
- **Measured and declined:** table recognition on PDF pages; two vision-model OCR routes.
- **Absent:** legacy binary office formats; capture of browser-rendered content; any gate between capture and reading.

No module's code was read for this spec.

## Sources

- `docs/architecture/BIO_Content_Framework_v0_10.md` Part I §1 to §7, §9, §9.1, §10, §11; Part II §14.2 and §16.
- `docs/development/DOCUMENT-PROFILES.md`, whole.
- `docs/development/OFFICE-FORMATS.md`, whole.
- `docs/development/EXTRACTION-BREADTH-DESIGN.md`, whole.
- `docs/architecture/CONSTRUCTS.md`, whole.
- `build/requirements/`: `docprofile.md`, `doctypes.md`, `site-profiles.md`, `format-registry.md`, `reading-pipeline.md`, `extraction.md` ("Purpose"); `text-chain.md` ("Purpose", part of "Provides", "Invariants"); `calibration.md`, whole.
- `build/modules.json`, for the module list.
- `docs/harvest/HARVEST-MAP.md`, `docs/harvest/SPLIT-DESIGN.md` and `docs/harvest/PRINCIPLES.md` in this repository, for the decisions of 16 and 17 December 2026.

## Corrections

### 17 December 2026, from verification

| Where | Change | Why (source) |
|---|---|---|
| Standing | Part II's status adds "a draft with an explicit frontier"; decisions row names `SPLIT-DESIGN.md` as proposals only and notes leaning calls | Content Framework front matter, line 3; reading notes |
| Terms: Observation, Axis, Confirmation | Note that each word is used in another sense in another spec | Cross-cutting matter 11; reading notes |
| Rule 17a | New: the stack axis over extracted text is advisory | `DOCUMENT-PROFILES.md` line 12 |
| Rule 22a | New: when two captures are compared by evidentiary digest | `DOCUMENT-PROFILES.md` line 357 |
| Rule 47 | Under substance, furniture moving is a notice | `DOCUMENT-PROFILES.md` line 191 |
| Rule 55a | New: an image part reference only on an office container | `EXTRACTION-BREADTH-DESIGN.md` line 82 |
| Rule 59 | Marked designed, not built, and by a design session | `OFFICE-FORMATS.md` line 134 |
| Rule 66a | New: Drive export keeps capture grade B; conversion cap undetermined until calibrated; shell refused | Content Framework §16, lines 2067-2071, 2083 |
| Rule 72 | Withdrawn; its reasoning moved to "How it works" as the reason for rule 71 | `EXTRACTION-BREADTH-DESIGN.md` §5.2, line 130 |
| Rule 80a | New: empty text not digested; null digest with reason; intake text on no tier | Content Framework §16, line 2241 |
| Rule 81a | New: promote replaces the previous projection; no text-source record for an absent chain | Content Framework §16, lines 2309-2315 |
| Rule 84a | New: container extents have three states, never zero | Content Framework §16, line 2316 |
| Rule 87a | New: a leg claims no more than the weaker of capture grade and cap | Content Framework §14.2, lines 1789-1794 |
| Rule 94 | Narrowed to conversion and AI transcription steps (was "a machine step") | `build/requirements/text-chain.md` R3, R10 |
| Rule 98 | Typing is a typed step, cap undetermined by declaration, letter refused; both framings stated | Content Framework §14.2, lines 1796-1822; `text-chain.md` R3, R11 |
| Rule 99a | New: attestation raises what a leg may claim to B, never A, only over its extent | Content Framework §14.2, lines 1804-1809 |
| Who does what | Removed "declares where a document came from"; no source read supports it | Verifier digest; not found in the sources |
| Settled and open | OCR tier and budget decisions attributed to design sessions, not Bob; added the second hand-transcription trigger; draft list adds rules 71 and 73 and notes 59 | `EXTRACTION-BREADTH-DESIGN.md` status, Incomplete sections, §6; Content Framework §16, line 2203 |
| Settled and open | Added the §16 table contradiction, the typing framings, and the axes of strength as open | Content Framework §16, line 2325; §14.2; cross-cutting matter 3 |
| Settled and open | Naming of acquisition marked as leaning | `HARVEST-MAP.md` §6 item 42 |
| In the new architecture; In the old code | Added `found/formats-container` and `ooxml`; the map places `calibration` in `intake/acquisition`, deferred, stated as a gap at the beta | `HARVEST-MAP.md` §4, lines 523, 577 |
| Rule 63 | Not changed: the dialect as its own key on the reading is already stated | `OFFICE-FORMATS.md` line 261 |

### 17 December 2026, by recency

Bob's instruction of 17 December 2026: where entries contradict, the most recent governs.

| Where | Change | Earlier entry (date) | Later entry (date) |
|---|---|---|---|
| Rule 9a (new); How it works, From capture to reading; Decisions, file safety | Profiling, digests beyond the identity hash, text and readings wait for a clear verdict; the open point on whether profiling counts as reading closed. That digests count as reading is inferred | Content Framework §16, reading and profile at acquire (Part II, reviewed by Bob 14 Sep; document date); old code scans after capture | HARVEST-MAP §6 item 7 and §2, figure 6, the capture gate (Bob, 17 Dec) |
| Decisions: "Nobody, member or machine, sets a grade" | Replaced: the words are a proposal in the harvest map (§2, line 419) and the writer's text in `PRINCIPLES.md`, not Bob's. Quoted his decisions instead: §6 items 20, 32, 36 | Misattributed in this spec's first pass (17 Dec) | Bob, 17 Dec, HARVEST-MAP §6 items 20, 32, 36 |
| Decisions: calibration cap letter | Stays open: restated as a design question with no attribution to Bob. A gap: no entry requires computing the letter | `calibration` R1, R13: a letter or null, "no machine mints a grade" (approved by Bob, 26 Sep) | None |
| Strength paragraph; Terms, Axis | Three axes, capture, connection, testimony; the open item on axes removed. `PRINCIPLES.md` and the product brief's pair are writer's text | Case Making R2, two (Bob DEC-21, 2 Aug) | `strength` R1, R10 (approved by Bob 26 Sep, amended to about 20 Oct); DEC-82 (Bob, 29 Sep) |
| Rule 98; Slips in the canon, member typing | Not a contradiction: an authored act and a derivation step are two senses. Rule stands; slip removed. Reverses the 17 December verification row that listed it as open | Content Framework §14.2 (14 Sep), authored act | REC-87 (18 Sep), `text-chain` R3 `typed(member)` step |
| Slips in the canon, §16 table | Not a contradiction: the Content Framework's own front matter corrects the §16 table's ABSENT row (tier-3 re-read built, CPDF-19; per-page tier-2 rule landed, CPDF-20, REC-98) and keeps the table as the as-built snapshot. Removed. Reverses the 17 December verification row that added it | §16 closing table (14 Sep) | Content Framework front matter, "CORRECTED 2026-09-18 by CPDF-19" (builder corrections recorded in the canon, 18 Sep); `EXTRACTION-BREADTH-DESIGN.md` §5.1, §5.2 status |
| Slips in the canon, §3 and §6 | Kept as textual slips; recency does not apply | — | — |
| Decisions, naming of acquisition | Stays open: the later side is a leaning, not a decision | Old code's use of `capture`, `acquisition`, `reading-pipeline` | HARVEST-MAP §6 item 42 (17 Dec, leaning) |
| Decisions, not all content interpreted | Stays open (gap): no entry says which documents are left uninterpreted or how that is shown | Bob, October 2026 | None |
| Open, as the sources record it (all twelve items) | Stay open: each is a gap or unbuilt part, not a contradiction between entries | — | — |
| Decided and not funded (OCR tier, hand transcription) | Stands: no later entry. A decision by a session under delegation (DEC-74) | DEC-74 (14 Sep) | None |
