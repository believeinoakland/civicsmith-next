# Verification: docs/specs/17a-time-and-events.md

**Verdict:** faithful on nearly every row (the check prints "map and canon agree"); 3 findings, one of them a standing that pre-empts an open challenge.

## Findings

### 1. "Precedes" entered settled in the closed relation list while its challenge is open

- **Map row:** rule 62 (entered: cjj2j1, 9ybv8j, rbda4a).
- **Key:** cjj2j1 (settled).
- **Source:** "Relations between events are a closed, cited list: authorises, answers, amends, reverses, stated cause and precedes."
- **Entry:** "Relations between events are a closed, cited list: authorises, answers, amends, reverses, stated cause and precedes. ... There is no generic \"related\"." Standing settled.
- **What is wrong:** wrong standing. The map raises the contradiction on "precedes" (Ladders line 81 "Sequence is never stored" against `events` R51) and makes rbda4a and tfvt4k provisional, but cjj2j1 states "precedes" as a settled member of the closed list. Challenge qytwf1g32 itself says that if Bob keeps the earlier side "'precedes' leaves the closed list (cjj2j1)", and if he accepts the later side cjj2j1 "become[s] settled". So the canon already settles, in cjj2j1, the side the challenge asks Bob to choose. Either cjj2j1 should be provisional, or "precedes" should be held out of it until the challenge is answered.

### 2. Relation grade parts: a contradiction the spec settles by recency entered as "compatible", earlier side not marked superseded

- **Map row:** rule 62 (note: "read as compatible ... both as source rows").
- **Key:** 9ybv8j.
- **Source:** rule 62, "Each relation carries two grades, never combined ... These are two parts of the relation's grade, not axes of strength"; Corrections, "17 December 2026, by recency", row "Rule 62": earlier entry "Connections CF §8.1, one letter (26 Sep)", later entry "Ladders L141 `grade {assertion, ends}` (session on Bob's K1469, 5 Oct); `connections` R63 (5 Oct)".
- **Entry:** body faithful to rule 62; source rows include "BIO_Content_Framework_v0_10.md §8.1, one letter" with no "(superseded)".
- **What is wrong:** the spec treats one letter against two grades never combined as a contradiction settled by recency, and on their face they cannot both hold. The map instead calls them compatible and gives the earlier side as an ordinary source row. The brief requires the earlier side to be marked "(superseded)" (or the contradiction raised, if the later side is taken as a delegated entry overriding a Bob-approved one). As it stands, a reader of 9ybv8j's sources sees a one-letter source supporting a two-grade rule.

### 3. Rule 80's first sentence is carried by a key the map does not list

- **Map row:** rule 80 (entered: erbnnj; note: "first sentence same-as drcy2j").
- **Key:** drcy2j (absent from the keys column).
- **Source:** "The derived questions are gathered one per flow and stage. A member's recorded decision ages a question without hiding it."
- **Entry:** drcy2j: "The derived questions are gathered one per progression and stage." erbnnj carries only the second sentence.
- **What is wrong:** drcy2j does carry the first sentence, but it is named only in the note. Because it is not in the keys column, the check cannot confirm that it carries the sentence, and the row reads as though erbnnj alone carries rule 80. Add drcy2j to the keys (or split the row into one entered row and one same-as row).

## Inferred, not confirmed

- Rule 76 same-as vh3ss6, xppv05: "ordered stages" is not worded in either entry. I took the order as implied by the Progressions group (w3aqjp, "A stage observed out of order"), and did not report it.
- Rule 73 same-as 35wj4m: I took 35wj4m ("Every published work product carries standard metadata") to be Design Requirement 6 from its content. I did not confirm its number.
- "Added by the re-architecture" same-as cn14h7, 47j3vc, p80hn5: I took "events, dated facts and declared flows team-wide" and "confidential projects supported until publication" as carried by the global-record group and its rules (wtjztg, hcfewr). No entry names these three kinds.
- I read the wave-1 Shared rules entries only to confirm they carry rules 1 to 11b. I did not re-verify their whys, which wave 1's verification covers.
- I read cjj2j1's dependence on the challenge from the challenge text (qytwf1g32). I did not consult the worker's reasoning.
