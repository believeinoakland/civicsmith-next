# Retrieval: the store as a read-through cache

## Standing

Distilled 17 December 2026.

Construct 9 has no level-1 document of its own. The canon says so: its adopted tables live in the Content Framework, and its design lives in the level-2 documents below.

| Source | Status | How it was read |
|---|---|---|
| `BIO_Content_Framework_v0_10.md` Part II §14.3, §17, and Part I §2 | Part II was reviewed by Bob in full on 14 September 2026. §14.3 carries Bob's two corrections of 4 August 2026 as ruled, and is the authority to cite for the three axes and the four levels | Whole (all of Part II) |
| `STORE-AS-CACHE.md` | A research note of 4 August 2026, at Bob's direction. It carries no ruling of its own. It records Bob's corrections of that day as authoritative text, and marks parts of itself superseded or withdrawn. Its status line, dated 23 September 2026, is stale: it still says the observation log and the authored frontier are unbuilt, where `OBSERVATION-LOG-DESIGN.md` records both built. Its other build recommendations (the harvest-rate gate, planning) are unbuilt | Whole |
| `RETRIEVAL-SUBSTRATE.md` | A measurement study of 25 July 2026 carrying five design questions Bob settled that day. Its status says everything it recommends is built, but its own list of incomplete sections says one part is not: the generated columns and expression indexes for the long tail of per-kind fields were never made. Its figures are from a test harness on 20,000 synthetic rows and were never taken again on the shipped system | Whole |
| `CONTENT-SEARCH-DESIGN.md` | A draft design by the architect under Bob's delegation, not reviewed by Bob. Five of its six build items are done, with corrections recorded in place; item 3, the measurement that was to set the per-capture bound, is outstanding. Its per-capture bound of 2 MiB in the store cannot fire through the product's own route (a 1 MiB per-file limit refuses the whole promotion first); it is kept as a backstop, and the bound that binds is a budget at the capture wire | Whole |
| `OBSERVATION-LOG-DESIGN.md` | A draft design by the architect under Bob's delegation, not reviewed by Bob. All four build items are done. It carries several later rulings, some Bob's own and some the architect's | Whole |
| `CONTENT-EXTENT-DESIGN-SPACE.md` | See `04-content.md` | Whole |
| `build/requirements/` for `retrieval`, `query-language`, `retrieval-browse`, `observation-log`: "Purpose" | The old modules' stated purposes | Those sections only |
| Bob's decisions of 16 and 17 December 2026, and the proposals of those days | Bob's decisions are those `HARVEST-MAP.md` §6 records as his. `SPLIT-DESIGN.md` and `STORAGE-ASSESSMENT.md` are proposals on paper, except where the map records Bob accepting a part | From `HARVEST-MAP.md`, `SPLIT-DESIGN.md`, `STORAGE-ASSESSMENT.md` (searched, not read whole) and `PRINCIPLES.md` |

Not read: `INVESTIGATIVE-SESSION.md` (the assistant's run and the graded options for search at meaning grain), `MEMBER-KNOWLEDGE-DESIGN.md` (the member's lead), `RETRIEVAL-PROBE.md`, the membership document's rules on what a viewer may see, and any module's code. Statements about the lead and about a viewer's sight are given only as far as the sources above state them.

Terms defined in `04-content.md` (content, extent, chain, cap, capture, reference) are used here without being defined again.

## What it is

Retrieval is how anything in the record is found, and how the record says what it could not find. Bob's framing, 4 August 2026:

> An instance's data store should be viewed (and used) as a read-through cache of documents and content. The full set of information that's ultimately available for analysis is what's ready in the data store together with any additional content that can be identified and added to the data store that directly or indirectly relate to the objective of an inquiry.

The research that followed fixed how far the metaphor goes: "read-through acquisition over a write-once archive — a cache in mechanism, an archive in policy." Material enters as into a cache. Nothing leaves as from one.

## Why it matters

- Search is the entry point to the work. "Searching is mining, and mining is the workflow."
- It is where the record is most likely to claim more than it knows. An empty answer reads as "there is nothing" unless the record can say which of several different absences is true.
- It is what lets a look that found nothing count as a finding, and stops a silence that cost nothing from being read as one.
- A member's next move depends on it. "We have nothing on Y" is three different claims: nothing was ever fetched about Y; documents about Y are held and unread; they were read and nothing was derived.

## Terms

| Term | Meaning |
|---|---|
| Axis | One of three altitudes at which the store is a cache: document, content, meaning. (Spec 05 uses "axis" for a question recognisers answer; spec 08 for what a grade measures) |
| Level | One of four places a search may look: meaning, content, documents, the open internet. (The harvest map uses "level" for the three service levels of a deployment, used in this spec's "Settled and open") |
| Miss | The thing sought is not held at this axis. A fact, not a failure |
| Repair | What turns a miss into a hit: fetch, extract or derive |
| Frontier | For one level, every subject known or believed to exist, with its current state and the look that last set it |
| Look | One attempt to find something, at one level, under a named authority |
| Observation | The record of one look. Append-only, and kept apart from the record. (Specs 02 and 05 use "observation" in other senses) |
| Authority | Why a look was made: a run, a sweep, a link found in a document, a ratification, a capture, an extraction, a derivation, a member's lead, an objective |
| Lead | Something a member was told or has reason to believe exists. Somewhere to look, never evidence. (Specs 08 and 08a use "lead" in other senses) |
| Governed | Said of a look our own pacing held back. A fact about us, not about the source |
| Query language | The one grammar a member types to search the record |
| Arm | One part of a query that selects on one kind of thing: the team's own text, a field, passages, content, legs, resolved mentions |
| Viewer | The caller a search is run for, with what they may see |
| Gate | The condition, built from the viewer, that every search statement carries. (Spec 03 uses "gate" for the checks run before a write lands, and the product brief's Design Requirement 12 for the record's own evidence check) |
| Indexed unit | One searchable unit of a capture's text: a page, a paragraph, a slide |
| Selection | A set of results held by the system under a published time limit, so an act lands on the set the member chose. (`SPLIT-DESIGN.md` uses "a project's selection" for what bears on a project's objective, the sense used in "Settled and open" below) |
| Tally | Counts of a scope's captures by content-axis state, carried on a search answer |

## Rules

**What the store is, and is not**

1. The store is entered as a cache is and kept as an archive is.
2. Nothing is evicted. A citation resolves to the exact bytes cited, for good.
3. A hit is not a revalidation. Serving from the store proves nothing about the source now, and fetching identical bytes again is an equality that costs nothing to produce.
4. Freshness is not the property maintained. Provenance is.
5. A miss is a fact, not a failure. It is recorded, not retried away.
6. The record never changes to make room for any of this. Looks are kept in a log of their own.

**Three axes**

7. The store is a read-through cache at three altitudes, and the same pattern holds at each: a question, a repair, a frontier and a set of stated states.

| Axis | The question | A miss repairs by | Who can repair it | Its states |
|---|---|---|---|---|
| Document | Do we hold the bytes? | Fetch, from outside | Only the outside world | Never looked; looked, absent; looked, indeterminate; partial; present |
| Content | Have we extracted what is in the bytes? | Extract, over bytes held | The system alone | Not extracted; partial; extracted; unextractable |
| Meaning | Have we resolved and connected what was extracted? | Derive, over content held | The system alone | Unresolved; resolved; undetermined |

8. A statement that information is missing names its axis.
9. A state is recorded as data. It is never inferred from a missing row.
10. On the content axis, the engine version is what makes a held result out of date. Reading held bytes again under a better engine is a real improvement, where fetching the same bytes again is not.
11. "Unextractable" is a property of the document. "Not extracted" is a limit of a run, which a later run may lift. They are never merged.

**Four levels**

12. Four levels may need to be searched: meaning, content, documents and the open internet. The internet is the fourth level, not something outside the model.
13. They may be searched in any order. They are not a hierarchy to be exhausted from the top.
14. Absence at one level is not evidence of absence at the next. Nothing derived may only mean nothing was extracted. Nothing extracted may only mean the document was never read. No document may only mean nobody looked.
15. An answer that found nothing names the level at which it found nothing. Meaning-grain and passage answers also name the level they searched. "Saying *which* of those is true is a first-class obligation."
16. A search that returns documents has not finished.
17. It is one process. The searching that grows the set of documents is the same searching that finds content in them and connects it.
18. A searcher that finds nothing in meaning concludes that nothing has been derived yet and goes down, to content, to documents and out to the internet. It does not report the empty answer as a finding.

**Absence**

19. "Never looked" is never stored. It is read, under rule 22.
20. An absence with no authority behind it is not recordable. A look the record cannot say why it made is not recorded.
21. A member's lead is an authority. "We went looking for the contract this tip described, across these sources, on this date, and there is none" is a finding with a name behind why it was sought. The same search with no lead behind it is silence.
22. A subject with no recorded look has three possible causes, read in this order: the look happened before looks were recorded; the record of it was purged; nobody looked. "Nobody looked" is said only where the first two can be excluded.
23. Where they cannot be excluded, the answer is undetermined and names which causes it could not rule out. That set is published on the row.
24. Where the only trace an earlier look would have left is a positive result, the record can confirm that a look happened and can never confirm that one did not. For such subjects the answer over the earlier period is undetermined, naming all three causes. No absence may be used to infer that a look took place.
25. A subject whose entry falls within the stored precision of the first recorded look is undetermined, by name. The reader does not pick.
26. "The source could not be reached" and "our own pacing held us" are different facts. A definite state on a governed look is refused.
27. A captured page that is only an application shell is "looked, indeterminate". It never reads as present.
28. A look recorded as present names what it found. Without that reference it is refused.
29. A summary row over a run's looks reads present only if one of those looks did, and points at that look, as a reference to a row of the log and not to anything obtained.
30. An indeterminate result never inherits a definite result's lifetime.
31. An absence is never generalised ("nothing exists under this path") without an authority for the generalisation.

**The observation log**

32. The record and the observation log are separate, with different lifetimes. The record is write-once. The log is append-only events about looking.
33. There is one log, one shape for every level, and one place where a row is appended. Every refusal lives there.
34. A row is never updated. Nothing is deleted from the log except by purging the whole store.
35. A row carries: when; the class of actor and the actor; the kind of authority and the authority; the level; the kind of subject and the subject; the state; whether governed; the condition; which bound stopped it; whether it ends a run; what the look produced and a reference to it; and a detail such as "unchanged" or "changed".
36. Purging one record item leaves its observations. A reference to a purged capture is marked as purged when read, never rewritten.
37. First looks and transitions are logged. A routine revisit that finds a subject present and unchanged updates a counter and a last-seen date, and writes no row. A change, a disappearance, an indeterminate result, a governed hold or a first look each writes one.
37a. A re-fetch at ratification that was not attempted writes no row: a look not taken is "never looked", and the budget that stopped it is recorded on the ratification.
38. The log is never written into a record item's own document. Its value is the failure path.
39. The log is not a transcript, not a measurement of the system's own cost, not a capture, and not a record of a member's browsing.
40. A member's ad hoc search, view or read is not an observation. Members' searches are not logged; what they rely on is captured. A member who wants a search on the record states it as a lead.
41. A look made by the machine for a run is recorded with the run as its authority. A model's own judgement that something was "present", with nothing it can name as found, is recorded as indeterminate.
42. The frontier at a level is the latest row for each subject. It is a view of the log, not a second table.
43. "Last verified" is the date of the latest look that found the subject present. "Source unreachable since" is the earliest indeterminate look after it.
44. When a watched address is found changed, the new bytes are captured, with their own provenance, and the look points at the new capture. The baseline stays the version a person accepted; a watch never advances it.

**The frontier and what feeds it**

45. The frontier has two sources. Derived: links found in held documents, things mentioned, computed adjacency. Authored: a member's lead.
46. A derived frontier reaches only what the held documents already point at, and is blind where they are blind. The authored lead is the only channel that reaches outside.
47. A proposed plan of where to look is a proposal. It is never itself a fetch. A machine that fetches on its own inference is refused: the store would then be shaped by a judgement nobody authored.
48. A proposed area to explore looks derived, and is never indistinguishable from a member's own lead. The record keeps which channel produced a frontier entry.
49. Where relatedness is computed through a hunch (a connection held, labelled "hunch", ungraded, in the working inquiry), that stays visible in whatever builds the plan: a chain with a hunch hop is labelled a lead, and a hunch never lends a plan a grade.
50. A record assembled in pursuit of an objective is silent about everything else for free. A published case's completeness statement can therefore say what the record was assembled for.
50a. Goal-directed work must not become goal-directed collection. A goal may direct what is sought. It must never filter what is recorded, retained or shown about what was found, and a finding that cuts against a goal is surfaced as prominently as one that supports it.
51. A case's statement of what was searched is computed when the case is written, before it is signed, and does not move afterwards.
52. Its subjects are taken from the case downward: the case's members, their legs, the content cited, the captures, the addresses. Never from the log's own subjects, which would read "everything searched" by construction.
53. It publishes three negatives as first-class answers: never looked, undetermined, and no subjects. Zero of zero is not everything. What the check refuses is silence, never an unfavourable value.
53a. A leg whose referent the record cannot resolve to a subject is not a referent nobody looked at. It is counted as unidentified, the count is published, and the level is capped at partial.
53b. At the document level a case's subject can never honestly read "never looked": every such subject is the address of a capture the record holds, so possession is the look. What the log adds there is when the subject was last verified. A capture registered without being fetched has no document-level subject, and the level reports an unresolvable referent, not coverage.
53c. At the meaning level a case's statement covers only captures. References and things mentioned are what a derivation discovers, and enumerating them would mean taking subjects from the log, which rule 52 refuses. They are absent from the statement, not present and empty.

**The query language**

54. There is one grammar, and one compiler that turns it into every statement a search runs.
55. The compiler is pure. It holds no store handle, no clock and no network, and builds statements without running them.
56. A bare string of several words means all of them.
57. When all-of-them returns nothing, the any-of-them reading is run and the answer says so: none for all terms, this many for any.
58. Quoted phrases, a prefix marker, proximity, nested and/or/not, and a term limited to one field are always available.
59. The default order is relevance. It is published as an order, never as a score.
60. Relevance is computed only over what the viewer can see.
61. Every sort ends in a stable tiebreak on the item's id, so no row appears on two pages or on none. Sorting is part of the query syntax, and every listed field can be sorted on.
62. A result carries its ids and its full provenance, not ids alone.
63. A source's address and authority are searchable.
64. Selecting everything in a result is a different request from fetching a page of it.
65. A selection is held by the system, not by the client, so the set a member chose is the set an act lands on.
66. A selection is a lease. Its term is published when it is made. Reading it renews it and reports what has moved underneath. Running out is a defined outcome, not an error.
66a. An expired selection and one that never existed answer identically. The client, which knows when it made its selection and its term, tells them apart.
67. A query that needs more arms than the engine allows in one statement is refused, with the reason.
68. The team's own notes and what the documents say are searched by two different arms, labelled apart. A term that appears only inside a captured page is found by the second and not by the first.
69. Fields and arms are resolved from registries. The vocabulary a member can use is published.
70. An answer is an envelope, never a bare list. It states the limit actually applied and whether the answer was cut.

**Visibility**

71. Every search statement is compiled through one function that takes the viewer and returns the gate. It is the only gate.
72. A statement without the gate is refused by the store. A check asserts that no search reaches the store by another path.
73. An unrecognised viewer sees nothing.
74. Something hidden and something absent answer identically. A total does not move for a row the viewer may not see.
75. A hit inside a project the viewer is not part of is withheld whole. Even a nameless hit would disclose that something mentioning the subject sits in a project they were not invited to.
76. The same applies to the log: a row that names a document the team holds, directly or through a run's project, is published only when every such document is one the viewer may see. A row whose subject is a thing mentioned (a person, office or organisation) at the meaning-level frontier is fenced the same way: it is shown only when the documents or project it came from are ones the viewer may see; otherwise the answer is as though no row existed. Bob, 17 December 2026 (harvest map §6, item 62).
76a. At the internet level, everyone outside a lead's reach is answered exactly as for a lead that does not exist. The lead's visibility is applied to the looks before the latest look per subject is chosen, and every list, date, count and cause is computed from what the viewer may read.
77. For a member's leads, and for the read of documents carrying a standing "looked, indeterminate" marker, a count is a disclosure of existence: the count of withheld rows is not published. The log's tallies at the document, content and meaning levels are not narrowed by viewer, except that a hidden project's run rows are dropped (rule 79) and a row about a thing mentioned that rule 76 withholds is dropped.
78. The public never reaches the working record. A public listing reads only what has been published.
79. A hidden project's run is that project's thinking until something outside uses it. The bytes it gathered stay shared; only the run's attribution is withheld.
80. The date of the first recorded look at a level is the same for every viewer. It is never narrowed to what a viewer can see.

**Full-text search**

81. The text index is kept inside the protected store. An index held elsewhere is a second copy that has left the fence.
82. Document text is visible to members only. The public checking surface never reads it.
83. The index is maintained in the same write that changes what it indexes, so it cannot drift from the record.
83a. A captured document held for a file safety verdict is neither extracted nor indexed until a clear verdict releases it. Until then it is outside every search of passages.
84. Extracted text is indexed as one unit per addressable part: a page of a PDF, a paragraph of a word-processing document, a slide of a deck. The unit's address is an extent.
84a. A deck's speaker notes are never merged into the slide's unit; they stay distinguishable from slide text wherever shown, cited or indexed. They have no indexable unit of their own yet.
85. A hit is an address, never content. Searching creates nothing.
86. A unit with no visible character is not a unit: not emitted, not indexed, not counted.
87. The index holds the text of the capture's current chain only. When the chain moves, the units are replaced.
87a. Reading a capture again replaces its units and marks the content resting on it stale. Stale content still resolves, and shows the flag.
88. A unit or a capture indexed only up to a bound says it was cut, and says which bound: too large, or too many pieces.
89. Text below the OCR floor is never indexed.
90. A container with no indexed unit says so on the capture. It does not stay silent.
91. Every answer from a search of passages carries its level, the counts of documents in scope, and a tally of the scope's captures by state: fully indexed; partly indexed; not indexed, with the reason; not yet extracted; undetermined.
92. The tally is taken over what the query's other arms put in scope, never over what the text search itself matched. Otherwise an answer that matched nothing would read "0 hits over 0 captures".
93. The tally is bounded and publishes its bound. "A number that looks like a census and is a sample is worse than a smaller number that says what it is."
94. When a tally is shown: the denominator is named in the heading; counts only, never proportions; when the bound bites, the word "sample" appears beside the figures and the captures past the bound are said to be in no bucket; the bucket wording is the system's own.
95. A question about content that has no chain or no cap by meaning answers "does not apply". Every piece of content answers exactly one of: a value, undetermined, does not apply.

## How it works

### One pattern at three altitudes

The first version of the model was six stacked layers, written from the point of view of documents. Bob corrected it on 4 August 2026:

> Documents are what's harvested. But from those documents we extract content… As important as finding missing documents is extracting, connecting, and creating meaning from what's in the documents.

The table under rule 7 is the result. Its consequences: the observation is one shape shared by all three axes ("extracted by this method on this date under this engine", "derived a connection", and "fetched and unchanged" are the same kind of fact); the content axis is the cheapest place to repair a miss, because the documents are already held and no outside party is needed; and deriving connections already ran as a read-through, in the background, before anyone named it so.

### Four levels, in any order

The same day Bob corrected a second assumption, that an assistant's services rest on the meaning axis alone:

> Be careful about assuming that when an AI goes looking for something that the set of meaning, content, and documents are complete. Making that assumption will short-circuit the exploration and discovery processes from which new material is found. In the end, all FOUR levels (meaning, content, documents, the internet) may need to be searched in order to find what's needed.

| Level | Searched by | What a miss here means |
|---|---|---|
| Meaning | The reads of legs, resolved mentions and connections | Nothing has been derived, which may only mean nothing was extracted |
| Content | Search of passages and of content | Nothing was extracted, which may only mean the document was never read |
| Documents | The query language over record items | We hold nothing, which may only mean nobody looked |
| The internet | Capture, and the member's own shoe leather | It is not there, or we have not found where it is |

And on why the member's own knowledge matters to it:

> A reporter faces the same hazard — that corpus silence gets read as evidence of absence. That's why tips and shoe leather are so valuable.

### What each level's looks record

| Level | Looks recorded |
|---|---|
| Internet | A capture attempt at an address nothing is held for; a run's searches of the open internet; a look made on a member's lead, with the member's own words as the subject |
| Document | A capture, as new, unchanged or changed; gone, with the status; could not tell, with the condition; a watch's sweep; the re-fetch at ratification; a capture taken from an archive, recorded as a second observation of the same address |
| Content | One row per extraction attempt, per capture, per method, each stating the capture's state after that attempt: text over the whole; text over part, with which pages or which bound; no text possible, with the reason; the document has no text. A reading taken again on a member's request is a new row |
| Meaning | One row per reader run over a capture; one per attempt to resolve a mention, including the attempt that matches nothing; one per derivation of connections |

The frontier read at each level is the list of candidates for the next repair. At the content level it is the list of captures whose text is below what the system can now produce, so reading again is a choice a member makes from a list, not a fact they must remember.

### The five things a search surface does

| Verb | What it is | What it needs |
|---|---|---|
| Search | Saying what is looked for, from a bare string up to nested conditions with typed selectors | The grammar and its compiler |
| Filter | Saying which subset to search within | Indexed conditions on typed fields, and counts per value to fill the control |
| List | What is shown for each match | Any field beside each hit, with ranking and a snippet |
| Sort | The order | Ordering by any listed field, stably |
| Select | Which results are acted on | A stable, complete set, not just the visible page |

Typed fields are held as indexed columns; the long tail of fields that differ by kind of item is held whole and reachable without being indexed. A separate table of field and value pairs was measured and rejected.

### Search at content grain

Three questions the canon found it could not ask, and treated as three capabilities, not one:

| Question | What it searches |
|---|---|
| Which passages mention X | The text the readers produced, below document grain |
| Every leg citing page 14; every OCR'd region below a given cap; every stale piece of content; every machine-marked passage no member has cited | Content itself, and the references that hold it |
| Which documents in scope are unread, partly read, or read under an engine older than its calibration | The content-axis states |

The first is answered by indexed units. Indexing the text of content that already exists was rejected: content exists only for what has been cited, and the point is to find what nobody has cited yet. The second is answered by an arm over content (by extent kind, staleness, who made it, cap, last step of the chain, and whether any leg cites it) and by a row shape that returns the content itself. The third is the tally every passage answer carries.

A workbook is not indexed by cell: a cell is not a passage. A deck's unit is the slide. A web page's text is searchable at document grain only.

### "Find in this", and browse

The old requirements name two reads that are not a search of the whole record's text. "Find in this" finds, within one capture, one selection, a set of ids or a project's holdings, by kind: people, money, dates, requirements, events, a term. Each match is a citable address with who already recorded it, and "Nothing here" is said only when every capture was read for that kind and none matched. Browse lists what the viewer may see, newest first, with no words, narrowed to what is new, watched, flagged or awaiting review. Neither writes anything. These are stated here from the module's purpose alone; no canon document read for this spec designs them.

### What the platform measured

Two limits of the storage engine were found by measurement and are guarded in code: about a hundred bound values in one statement, and five terms in one compound statement. Neither is the vendor's published behaviour. Relevance over only the visible rows costs more than the engine's own ranking, and the canon judged no fix owed at the sizes then held. A ranking computed over rows a viewer cannot see was measured to disclose them, which is why rule 60 exists.

## Who does what

| | Does |
|---|---|
| A member | Searches; selects; states a lead; asks for a document to be read again; reads the frontier and decides what to look for next; writes the case's completeness statement |
| The assistant, where enabled | Finds at all four levels, naming the level searched and the level at which nothing was found; proposes where to look. Its looks are logged under its run. It never fetches on its own inference |
| The system | Compiles and gates every statement; keeps the index in step with the record; records looks; reads a missing row under rule 22; computes the tally and the statement of what was searched; withholds what a viewer may not see |

## Settled and open

**Settled, by Bob:** the read-through framing, the three axes and the four levels (4 August 2026); that a search returning documents has not finished; the search design points in rules 62, 63 and 65, the default order of relevance in rule 59, and sorting as part of the syntax (25 July 2026; rule 56 was delegated and decided the same day; rules 61 and 64 followed from the measurements); that a hidden project's run attribution is withheld (24 September 2026); rules 25 and 80 (24 September 2026); rule 40, that members' searches are not logged and what they rely on is captured (5 October 2026); that a hunch is held, labelled and ungraded, never a leg and never moving a grade, which rule 49 now reads (5 October 2026); rule 83a, from his decisions that nothing is used before a scan verdict and that only a clear verdict releases a document to be read (17 December 2026); rule 76's fence on rows about things mentioned at the meaning-level frontier (17 December 2026).

**Not Bob's own:** rule 59's "published as an order, never a score", and ranking computed over the viewer's rows, come from a later amendment made in the build (23 September 2026), after the index-wide ranking was found to disclose hidden projects. That a fetch plan is a proposal (rule 47) is the research note's conclusion, not a ruling.

**Recorded as ruled under a session's name, where the source does not say whether the words are Bob's own:** rule 44, that a changed watched page is captured (23 September 2026) and that a watch never advances the baseline (25 September 2026).

**Decided by the architect under Bob's delegation, in drafts Bob has not reviewed:** the single log and its columns; the indexed unit and its bounds; the tally and how it is shown; the reading of a missing row in three causes; the summary row's reference; that tallies at the document, content and meaning levels are not narrowed by viewer except for a hidden project's run rows, while the internet level's are.

**Open, as the canon records it:**

- Graded retention, how long each state holds before the record looks again, is not designed. Only rule 30 is fixed. It is to be designed with the first unattended consumer that looks again by state.
- Objective-driven planning of where to fetch is not built. The research sets a gate before building it: the share of fetches that prove relevant, measured on a real objective. It also recommends capping any speculative queue from the first version.
- Whether "partial" owes a reference to what was obtained is undecided.
- A second store shaped like the log exists for a member's standing assessment of how a document arrived. Whether it belongs in the one log is undecided.
- At the internet level only looks made on a lead can be read as a frontier. A run's internet searches and a capture attempt at an unheld address cannot.
- "No reader exists for this kind of document" and "the reader ran and found nobody" cannot yet be told apart at the point the look is recorded.
- The research's recommendation never to fill a store from another instance without a hold-off and a stated residual is unbuilt and unruled. It bears on case import.

**Contradictions inside the canon:**

- The content-search design chose its mechanism partly because "text is stored once"; as built it is stored twice. The design's own later amendment records this as a finding left open: whether the choice should be revisited is a design question no entry answers.
- Resolved: `RETRIEVAL-SUBSTRATE.md` says the gate lets a shared machine credential see everything, because "a shared instance-level token has no person behind it"; the assistant "sees no more than the member it acts for" (`11-assistant-and-ai-roles.md`, rule 3). These are two different kinds of credential, not a contradiction.
- Resolved: the framework's §17 marks the recording of looks as absent at two grains; the log's design, amended later as each item was built, records them built. The later entry governs.
- Resolved: the research note states four document states and adds "partial" as a fifth in the same breath; the framework's table lists four and its built vocabulary has five. The built vocabulary is the later entry. Rule 7 gives five.

**Added by the decisions and proposals of 16 and 17 December 2026, and where they change the canon's design.** Each item says whether it is Bob's decision (as `HARVEST-MAP.md` §6 records it) or a proposal in `SPLIT-DESIGN.md` or `STORAGE-ASSESSMENT.md`:

- **Search and traversal start inside a project's selection.** Bob decided that a project is a focus on a global record, agreed the idea of working inside the focus first, and decided that the default focus is tuned on real investigations; the mechanism (a selection by reference, search starting inside it) is the split design's proposal. The canon's search runs over everything the viewer may see, and its only narrowing is the gate. The new default scope is the project's focus, with the whole record one deliberate, visible step away. Focus is not a fence: it decides what is shown first, never what a member may see. Rule 92 already gives the mechanism for honesty here, since an answer names its scope and says what in that scope was never read; the answer must now also say whether it searched the focus or the whole record. How wide the default focus is will be tuned on real investigations.
- **"The record of the look says that they did."** A proposal: `SPLIT-DESIGN.md` says that when a member widens to the whole record, the record of the look says so. Rule 40 is Bob's ruling and governs: a member's search is not logged. The widening is stated on the answer (the item above), and is logged only for a look that already carries an authority, such as a lead.
- **Five storage scopes; a search fans out.** A proposal of the split design. The canon's search is one statement in one store: every arm joins back through the record item, and the gate, the ranking and the totals are computed together. Under the split, a search fans out to the corpus, to meaning and to the caller's own projects. Each applies the caller's sight and ranks over what that caller can see, and the results are merged. The head computes the caller's sight once per call and passes it along. What this changes: "one compilation point" becomes one compiler whose statements run in several scopes; rule 60's ranking is per scope and the merge of orders is not designed; rule 74's unmoving totals must hold across a merge; a query that joins legs (meaning) to passages (corpus) is no longer one statement. None of this is designed. It stays open: the split is a proposal, and the canon's one-statement search stands until a design is adopted.
- **The text index stays inside the protected store.** Bob accepted the storage assessment's starting position, that the record stays in SQLite and scales by splitting. The assessment keeps the index in SQLite inside the store for the canon's reason, and proposes holding extracted text bodies in its blob role, as objects keyed by digest. Rule 81 holds; at level 2 "the store" is the corpus scope's own object, and at level 3 the corpus splits further.
- **The observation log gathers from every scope.** A proposal: the split design proposes it as a read model in the head, fed by the change feed. In the canon a look is written inside the same transaction as the act it records (an extraction's row inside the admission's write). With no transaction across two scopes, that is no longer available, and rule 33's "one place where a row is appended" would need restating. It stays open: the later side is a proposal, so rule 33 stands as written.
- **Background search is accepted** (Bob's decision) for a question that spans a whole large record. The canon has no answer shape for a search that returns later. Rules 15, 70 and 91 must hold for it: the eventual answer names its level, its limit and what it did not read.
- **Search starts with the narrowest option** (Bob's decision): read functions through each owner's contract, measured only if the first two dimensions show a problem. The old `retrieval` reads twenty-two tables owned by other modules; the map rebuilds it as an index fed by what packages publish.
- **"Not all content is interpreted" is a stated choice.** The words are Bob's ruling of October 2026 as the map records it; placing them in the intake contract is the map's proposal. The tally in rule 91 is how that choice is kept honest: an uninterpreted document is counted and named in every answer whose scope includes it. Rule 16 stands beside it: a search that returns documents is still unfinished, and says so.
- **Nothing captured is searched before a file safety verdict** (Bob's decisions). Capture is unconditional, nothing is used before a scan verdict, and only a clear verdict releases a document to acquisition, where it is read. Extraction, and so indexing, waits for the verdict (rule 83a); this replaces the canon's indexing at admission for a held document. Still open, as a gap: the tally has no bucket for "held", and whether a held document counts as "not yet extracted" or is named apart is not decided.
- **"Find in this" and browse are before the beta** (Bob's decision): in wave 4 with find, each kind arriving with its dimension ("In the new architecture"). The canon still does not design them beyond the module's purpose.
- **Measurement discipline** (Bob's decision). `RETRIEVAL-SUBSTRATE.md`'s figures were never taken on the shipped system, and the research's three "measure before building" items were never run. Under the new discipline each is taken only if it decides something: the relevance gate decides whether planning is built at all; the storage curve is superseded by the split design.
- **"Nothing is evicted" and paring the record.** Bob's October ruling lists "its willingness to pare the record" among what sets a record's realistic size. Rule 2 says nothing is evicted, because eviction would break every leg resting on a capture. These are not two entries in conflict: Bob named paring as a factor in a record's size and ruled nothing about what may be pared. What may be pared without breaking rule 2 stays open, as a gap.

## In the new architecture

- **Packages:** `slice/find`, drawn from the old `retrieval` (rebuilt), `query-language` (reshaped: "pure once it stops reading other tables"), `observation-log` (reshaped) and `retrieval-browse` ("Find in this" and browse, wave 4). `substrate/traverse` is the one read across the dimensions. Each dimension publishes typed reads for find, under `kernel/dimension`.
- **Tier:** slice, over the substrate.
- **Wave:** 4 for find, the query language and the log. The map keeps recording a look that found nothing in the first spine, as "core doctrine". "Find in this" and browse (`retrieval-browse`) come in wave 4 with find, before the beta (Bob, 17 December 2026 (harvest map §6, item 82)); each kind it finds lands with its dimension's reads, in S1 and S2.
- **Storage scope:** the text index and extracted text are in the corpus. Meaning-grain rows are in meaning. A project's selection is in its project scope, by reference. The log is proposed as a read model in the head. Selections are not placed by the map.
- **`kernel/ops`:** the gate becomes the caller's sight, computed by the head and applied in each scope. The assistant's class reaches the search ops; it looks and proposes.
- **`kernel/work`:** finding is one of the four kinds of looking that may be routed to a member or the assistant.
- **`kernel/authority`:** what a viewer may see.
- **The lead:** the map places "the leads and absences in `observation-log`" under experience, so the lead goes with the log into `slice/find`.
- **Not placed by the map:** the frontier reads; the statement of what a case searched (it belongs with publication).

## In the old code

- **Modules:** `retrieval` (runs searches, keeps the projection and text index, the four-level statement, selections, the frontier reads), `query-language` (grammar and compiler), `retrieval-browse` ("Find in this" and browse), `observation-log` (the append site, the vocabulary, the writers, the missing-row rules, the fence, and the member's lead). `explore` is the traversal across dimensions and belongs to meaning.
- **Built, by the canon's own account:** the full-text index and the typed projection; the grammar and compiler with one gate; facet counts; selections as leases; relevance over visible rows; the arms over legs, resolved mentions, content and passages; indexed units for pages, paragraphs and slides; the four-level statement and the tally on every meaning-grain answer; the log with its refusals; writers at all four levels; the frontier reads at all four levels; the statement of what a case searched; the member's lead and looks made on it.
- **Designed, not built:** graded retention; objective-driven planning.
- **Not designed:** a member-facing frontier surface beyond the search surface. The log's design names it and leaves it to another body of interface work.
- **No producer:** the content-level outcome "the document has no text" (the content row of the table of looks under "How it works") has no writer. Telling it apart from "text was produced" needs a character count the stored reading does not carry.
- **Absent:** indexed units for workbooks and web pages; any search that spans more than one store; any answer that returns later.

No module's code was read for this spec. The list of modules is from the module registry and the harvest map.

## Sources

- `docs/architecture/BIO_Content_Framework_v0_10.md`: Part I §2; Part II §14.3, §14.5, §17, §18, Appendix A.4.
- `docs/development/STORE-AS-CACHE.md`, whole.
- `docs/development/RETRIEVAL-SUBSTRATE.md`, whole.
- `docs/development/CONTENT-SEARCH-DESIGN.md`, whole.
- `docs/development/OBSERVATION-LOG-DESIGN.md`, whole.
- `build/requirements/retrieval.md`, `query-language.md`, `retrieval-browse.md`, `observation-log.md`: "Purpose". `build/modules.json`.
- `docs/harvest/HARVEST-MAP.md` sections 2, 4 and 6; `docs/harvest/SPLIT-DESIGN.md` sections 2, 2a, 4.2, 4.3 and its line on the feed and the log; `docs/harvest/STORAGE-ASSESSMENT.md`, by search; `docs/harvest/PRINCIPLES.md`, in this repository.

## Corrections

### 17 December 2026, from verification

| Where | Change | Why (source) |
|---|---|---|
| Rule 15 | Only an answer that found nothing must name the level of its miss; meaning-grain and passage answers also name the level searched (was "every answer names the level it searched") | Content Framework Part II §14.3, lines 1862-1869; `CONTENT-SEARCH-DESIGN.md` §7 row 5; `INTERFACE-CHANGES.md` IC-98, lines 7493-7502 |
| Rule 21 | Quotation restored to the source's words | `STORE-AS-CACHE.md` lines 467-469 |
| Rule 76 | Fence limited to rows naming documents the team holds; rows about things mentioned unfenced pending a ruling | `OBSERVATION-LOG-DESIGN.md` Incomplete sections line 29; §6 line 360 |
| Rule 77 | "A count is a disclosure" limited to leads and the route-marker read; bundle-level tallies ungated except a hidden project's run rows | `OBSERVATION-LOG-DESIGN.md` line 18; §6 lines 245-346 |
| Rules 37a, 50a, 53a, 53b, 53c, 66a, 76a, 84a, 87a | Added: ratify not attempted writes no row; goal-directed collection; a case's statement and unresolvable legs, document-level subjects, meaning-level subjects; expired and missing selections alike; a lead's visibility at the internet level; speaker notes never merged; stale content still resolves | `OBSERVATION-LOG-DESIGN.md` line 143, lines 20-22, §6 lines 322-332; Content Framework Part I §2 invariant 7, lines 329-333; `RETRIEVAL-SUBSTRATE.md` lines 376-379; `CONTENT-SEARCH-DESIGN.md` lines 61-64 and §8 |
| Standing | Status of `STORE-AS-CACHE.md` (stale status line), `RETRIEVAL-SUBSTRATE.md` (generated columns and expression indexes never made), `CONTENT-SEARCH-DESIGN.md` (item 3 outstanding; 2 MiB bound cannot fire); December sources labelled decisions or proposals | Each document's Status and Incomplete sections; `CONTENT-SEARCH-DESIGN.md` lines 32-52, 194-196, 405-411 |
| Terms | Notes on other senses of axis, level, observation, lead, gate, selection | Cross-cutting matter 11; `SPLIT-DESIGN.md` line 63 |
| Settled and open | Rule 59's "order, never a score" attributed to a build amendment, not Bob; fetch plan as proposal attributed to the research note; hunch's two senses added as open | `RETRIEVAL-SUBSTRATE.md` lines 3, 227-249; `STORE-AS-CACHE.md` lines 485-507; cross-cutting matter 2 |
| Settled and open, December items | Each item labelled as Bob's decision or a proposal; text bodies placed in the assessment's proposed blob role (was "bulk storage") | `HARVEST-MAP.md` §6 and lines 360-404; `SPLIT-DESIGN.md` lines 1-3, 63-65, 103, 113; `STORAGE-ASSESSMENT.md` lines 22, 71, 112 |
| In the new architecture | The assistant looks and proposes (was "do not propose"); the lead placed with the log in `slice/find` (was "not placed") | `HARVEST-MAP.md` lines 155, 162, 312 |
| In the old code | Member-facing frontier surface is not designed (was "designed, not built"); "the document has no text" has no producer | `OBSERVATION-LOG-DESIGN.md` §6 table, line 243; line 31 |
| Not changed | The gate as a predicate and not a sub-query (measured 283 ms against 5 ms): a measured implementation choice, not a rule a contract needs | `CONTENT-SEARCH-DESIGN.md` line 109 |

### 17 December 2026, by recency

Bob's instruction of 17 December 2026: where entries contradict, the most recent governs.

| Where | Change | Earlier entry (date) | Later entry (date) |
|---|---|---|---|
| Rule 40; Settled and open | "(A provisional)" dropped; "members' searches are not logged; what they rely on is captured" added; the Provisional paragraph removed; rule 40 listed as Bob's | `OBSERVATION-LOG-DESIGN.md` §4.6, provisional, architect under delegation (14 September 2026, the document's date) | K1492, Bob (5 October 2026, `build/rulings.md`); `SPLIT-DESIGN.md` is a proposal and overrides nothing (RECENCY-VERDICTS, "09 r40 vs SPLIT") |
| Settled and open, December item "The record of the look says that they did" | Closed: rule 40 governs; widening is stated on the answer, logged only for a look with an authority | K1492, Bob (5 October 2026) | `SPLIT-DESIGN.md` (16-17 December 2026), a proposal only, so the earlier entry stands |
| Rule 49; open item on the hunch's two senses | Rule 49 restated: a hunch is held, labelled and ungraded, and a chain with a hunch hop is a lead. Open item removed. This amends today's earlier "Settled and open" correction, which added the item as open | `STORE-AS-CACHE.md` lines 432-437, "a grade may be a HUNCH (DEC-15's temporary declared bias)" (4 August 2026, the document's date) | K1467, K1487, Bob (5 October 2026, `build/rulings.md`); `connection-grammar` R1, R13 (on those rulings). General verdict "a hunch has no grade" |
| Rule 83a (new); December item on file safety | Added: a held document is neither extracted nor indexed until a clear verdict. The item now states this as settled; the tally's lack of a "held" bucket stays open as a gap | Canon indexes at admission (`CONTENT-SEARCH-DESIGN.md`, September 2026) | Bob's decisions, `HARVEST-MAP.md` §6 item 7 and §2 (capture unconditional, nothing used before a verdict; only a clear verdict releases a document to acquisition), 17 December 2026 (RECENCY-VERDICTS, "Gate covers profiling and digests") |
| Contradictions inside the canon: machine credential and the assistant | Closed: two different kinds of credential, not a contradiction | — | RECENCY-VERDICTS, "Two machine credentials" |
| Contradictions inside the canon: §17 and the log's design | Closed: the later document governs | Content Framework Part II §17 (reviewed by Bob 14 September 2026) | `OBSERVATION-LOG-DESIGN.md` build amendments (after 14 September 2026, the document's amendment dates), architect under delegation; a delegated entry later than a document Bob reviewed |
| Contradictions inside the canon: four or five document states | Closed: rule 7's five stand | Framework table and research note's four (4 August to 14 September 2026) | The built vocabulary's five (built after the framework's review; `OBSERVATION-LOG-DESIGN.md`, by its amendment dates) |
| Contradictions inside the canon: text stored once or twice | Stays open: not two entries in conflict but a design rationale the build undid; whether to revisit the choice is a design question with no entry | `CONTENT-SEARCH-DESIGN.md` §3 (14 September 2026) | The same document's amendment by REC-91 (15-16 September 2026), which records it as open |
| December items: five storage scopes; the log gathering from every scope | Stays open: the later side is only a proposal (`SPLIT-DESIGN.md`); the canon's one-statement search and rule 33 stand | Canon (September 2026) | `SPLIT-DESIGN.md` (December 2026), a proposal |
| December item: paring the record | Stays open, as a gap: not a contradiction; Bob named paring as a factor in size and ruled nothing on what may be pared | `STORE-AS-CACHE.md` rule 2 (4 August 2026) | `HARVEST-MAP.md` §2 line 392, Bob's factors as the map reports them (undated in the map) |
| Open items not covered by a verdict | Stay open, as gaps no entry addresses: graded retention; planning's gate; whether "partial" owes a reference; things mentioned unfenced (the design asks a ruling, none made); the second store for a member's assessment of arrival; the internet-level frontier for a run's searches; "no reader" against "found nobody"; filling a store from another instance; background search's answer shape | — | — |
| Not applied | General verdicts on "nobody sets a grade", strength's three axes, D, expunging, "manager", "cover", DR12 and project-owned things: nothing in this spec states the matters they correct. Member-facing "team": no member-facing words are quoted here; "group" in this spec's prose is the design documents' word, which stays open (RECENCY-VERDICTS, "Word these design documents use") | — | — |

### 17 December 2026, Bob's rulings on the open questions

| Where | Change | Ruling |
|---|---|---|
| Rule 76 | Rows about things mentioned (people, offices, organisations) at the meaning-level frontier are fenced: shown only when the documents or project they came from are ones the viewer may see, otherwise answered as though no row existed (was "not fenced, deliberately; awaits a ruling") | Bob, 17 December 2026 (harvest map §6, item 62) |
| Rule 77 | A withheld row about a thing mentioned is dropped from the meaning-level tally, so the tally does not disclose it (rule 74) | Follows from item 62's "as though no row existed" |
| Settled and open | Open item "things mentioned are not fenced" removed; the fence listed as Bob's. The "by recency" table's row of open items, which still lists it, is superseded on this point | Bob, 17 December 2026 (harvest map §6, item 62) |

### 17 December 2026, Bob's rulings on the map revision's questions

| Where | Change | Ruling |
|---|---|---|
| In the new architecture (packages, wave) | `retrieval-browse` ("Find in this" and browse) in wave 4 with find, before the beta (was "deferred", browse "later", the map's proposal); each kind it finds lands with its dimension's reads | Bob, 17 December 2026 (harvest map §6, item 82) |
| Settled and open, "Added by the decisions" | The placement listed as Bob's decision; the canon's silence on their design noted as unchanged | Bob, 17 December 2026 (harvest map §6, item 82) |
