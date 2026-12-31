# Verification: docs/specs/09-retrieval.md (map 09-retrieval.tsv)

**Verdict:** faithful on the whole. All 156 entries under The work › Finding are accounted for by the map, every numbered rule has a row, and contradictions are noted and screened. Two findings, both minor.

## Findings

### 1. Rule 15: only the first sentence has a row
- **Map row:** `rule 15 | rule 15, first sentence | same-as | r6qz6p` (map line 100).
- **Source (rule 15):** "An answer that found nothing names the level at which it found nothing. Meaning-grain and passage answers also name the level they searched. "Saying *which* of those is true is a first-class obligation.""
- **Canon:** the second and third sentences are entered as `y01yd5` ("Meaning-grain and passage answers also name the level they searched ... Saying which of those is true is a first-class obligation."), and its source row says "rule 15". But no rule-15 row names `y01yd5`; it appears only in the Who does what row for the assistant (map line 134).
- **What is wrong:** a source unit (rule 15 after its first sentence) has no row of its own. The canon carries the meaning, but the map hides it. Fix: add `y01yd5` to the rule 15 row, or add a row "rule 15, rest | entered | y01yd5".

### 2. ds9cqz: the title states a research recommendation as a requirement
- **Map row:** `Settled and open | open: filling a store from another instance | entered | ds9cqz` (map line 146).
- **Source:** "The research's recommendation never to fill a store from another instance without a hold-off and a stated residual is unbuilt and unruled. It bears on case import."
- **Entry:** title "Filling a store from another instance needs a hold-off and a stated residual"; the body (correctly) says "The research recommends ... It is neither built nor ruled."
- **What is wrong:** the title claims more than the source does. It states as a requirement something the source calls an unruled recommendation, and it contradicts the entry's own `open` standing and body. The title is all most readers see. Suggested title: "Whether filling a store from another instance needs a hold-off and a stated residual".

## Checked and found sound (no finding)
- Rules 1-14, 16-95 with 37a, 53a-c, 66a, 76a, 83a, 84a, 87a: bodies keep every clause. Rewordings that remove cross-references (19 "under rule 22", 53c "which rule 52 refuses", 77 "(rule 79)") keep the meaning.
- Every non-empty `why` is stated in the source: 2 (paring item), 18 (Bob's four-levels quotation), 60 (What the platform measured), 81, 83, 92, 93 (the rules' own clauses), and the group whys (Why it matters).
- No ruling ids, dates, attributions or old document names in any entry body, title or why.
- Standings: 47, 59 "order, never a score", 60 provisional (the spec says they are not Bob's); 77 provisional, with challenge q50dzf2cz on 1ddnn4 (answered); December proposals entered open (h231mb, 2frjyx) or provisional (kqqm58). These follow the brief.
- Contradiction notes (rules 7, 40, 49, 76, 77, 83a; December items) match the spec's Corrections, and the superseded source rows are present (checked with `canon sources` on 5q7q1e, x2ecqv, 2jc2b0, jkjtqp, taa7n6).
- Same-as keys checked against their units: r6qz6p, kgchn4, dszjns, rg6180, 5cnh6y, 02qtem, 0qey3p, 2qbz34, t8gkv3, rf0e22, rrsk3k.

## Inferred rather than confirmed
- Rule 75 to `dszjns`: the source says "A hit inside a project the viewer is not part of is withheld whole"; the entry says "A candidate list withholds the whole row across the confidentiality fence". I take spec 04's "candidate list" to mean a search's list of hits (same design source, CONTENT-SEARCH-DESIGN §2), so it is not a narrowing. If "candidate list" is a narrower surface, the same-as falls short.
- Placement: rules 73 (an unrecognised viewer sees nothing), 74 (hidden and absent answer identically) and 78 (the public never reaches the working record) may hold for every record. If so, they belong under Common ground › The record › Sight, confidentiality and the fence rather than under Finding. I read them as rules about search answers and did not count them as defects.
- `kgchn4` (rule 50a) and `dszjns` (rule 75) sit under Content and extraction (spec 04's placement). Rule 50a reads as a rule for the whole record, and rule 75 as a rule of search visibility. Their placement is spec 04's, not this worker's.
- `pdj829` says "A team's store" where Bob's framing says "An instance's data store". I accepted this because spec 03 rule 22 records one producing team per instance.
