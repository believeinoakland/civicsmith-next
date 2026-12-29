# Verification: docs/specs/05-document-profile-and-extraction.md

Verdict: sound in the main. All 168 rows were checked against `canon show` of their 195 keys. Every numbered rule (1 to 111, with 9a, 17a, 22a, 55a, 66a, 80a, 81a, 84a, 87a, 99a) and every section has a row. There are 8 findings: one stale row, four same-as rows whose keys do not carry the unit, one wrong standing, one why not stated by the source, and one wording change.

## Findings

1. **Row points at a retired key; the check fails.** Row "Settled and open / open, as the sources record it (twelve items)", key `7gvs7y`.
   - Source: "An address-level check frequency has nowhere to be stored."
   - Entry `7gvs7y` ("An address-level check frequency has nowhere to be stored") is now RETIRED. A later spec 10 fold retired it by recency, because the Monitoring contracts group now holds how an address's frequency is set (`fbs21p`, `j323sj`).
   - What is wrong: `check.mjs` reports "7gvs7y is retired". The row should drop `7gvs7y` and record the open item as superseded, pointing to `fbs21p` and `j323sj`.

2. **Same-as key that does not carry the unit.** Row "Terms / term: Capture", key `91feyk`.
   - Source: "Bytes, their hash, where they came from, on whose authority, when, and a grade. Immutable".
   - Entry `91feyk`: "A capture is a document's bytes taken into the store as obtained, hashed at receipt, with its provenance. Its identity is the SHA-256 of its raw bytes."
   - What is wrong: the entry says nothing about the grade and nothing about immutability. The note claims it says "never changed", but it does not. Spec 04's verification found the same defect. Fix: add `1tgwkr` and `pnfpzw` (raw bytes never rewritten) and `8399w9` (capture grade) to the keys, or correct the note.

3. **Same-as keys that do not carry the unit.** Row "Terms / term: \"Grade\" has three senses", keys `8399w9`, `4zqfx2`.
   - Source: "'Grade' has three senses in the canon and they are kept apart: a capture's grade says how its provenance was established; a derivation cap says how faithfully its text was produced; a connection's grade ... says how the connection was established."
   - Entries: `8399w9` defines capture grade and `4zqfx2` defines derivation cap. Neither says that the word has three senses or that they are kept apart. A search finds no entry that says so.
   - What is wrong: the convention (one word, three senses, kept apart) is not in the canon. The Axis, Observation and Confirmation terms each record their other senses, but "grade" does not. It needs a convention entry, or a sentence in `8399w9` naming the other two senses.

4. **Same-as keys that do not carry the unit.** Row "Settled and open / decision: grades", keys `0ntazy`, `dsw1m7`, `h12s7h`, `hbnqn7`.
   - Source: "A hunch or bias may be part of an investigation; it is graded as true only when the evidence supports it through solid reasoning." ... "Design Requirement 12 now reads that no tool and no person gates a member's work or who takes part, and that the one gate is the record's own evidence check."
   - Entry `dsw1m7`: "A grade comes from the evidence. It is earned from its basis..." This is not the hunch decision.
   - What is wrong: the hunch decision is `wg4kft` and Design Requirement 12 is `kd939c`. Neither key is on the row, and neither decision is mapped anywhere else. Fix: add `wg4kft` and `kd939c`.

5. **Contradiction not noted; same-as key carries a different condition.** Row "Settled and open / decided and not funded", key `yvnvev` (hand transcription "is spec 04's mfxznz (linked)").
   - Source: hand transcription "is not funded on the same reasoning; it is reopened by that same trigger [a scanned document load-bearing in a real case, its cap below that project's bar] or by an engine comparison that would change a deployed tier." Spec 05's Corrections record adding the second trigger on 17 December.
   - Entry `mfxznz`: "It is reopened when a decision needs accuracy and agreement at once, or when an image-only document becomes load-bearing evidence."
   - What is wrong: the two specs name different reopening triggers. "An engine comparison that would change a deployed tier" is in no entry, and the conflict is not in the note. Apply the recency screen; if it does not settle the conflict, raise it.

6. **Wrong standing; contradiction not raised.** Row "rule 102", key `7wxjyv`.
   - Source, Settled and open: "Draft: `EXTRACTION-BREADTH-DESIGN.md` has not been reviewed by Bob. Rules 71, 73, 78, 79, 102 and 103 ... rest on it."
   - Entry `7wxjyv` is settled. The worker made 71, 73, 78, 79 and 103 provisional on exactly this ground.
   - What is wrong: the brief puts what the spec marks unconfirmed at provisional. The note says the standing was "left as spec 04 set it", which means the two specs disagree on standing and the disagreement was settled silently. Make the entry provisional, or raise the conflict with Bob.

7. **Why not stated by the source.** Row "rule 21", key `k3bxyg`.
   - Source, rule 21: "Three digests are kept: identity ..., rendition ..., evidentiary ...". It gives no reason.
   - Entry why: "Three real sources gave three different situations, and no single comparison serves all of them."
   - What is wrong: this sentence is from "What the measurements showed" (design `h23ffp`). The spec never gives it as the reason for keeping three digests, so linking the design with `meets` is enough. Leave the why empty.

8. **Same-as key with a changed condition.** Row "rule 88", key `yjehwf`.
   - Source: "A step's confidence is recorded where the engine supplies one, and stated as none otherwise. A confidence the engine did not compute is refused."
   - Entry: "Confidence is recorded where the engine supplies it and stated as \"none\" otherwise. A self-reported figure is refused."
   - What is wrong: "self-reported" can be read as the engine's own figure, the very figure the first sentence records. The source's condition, a figure the engine did not compute, is lost. Fix: edit the entry to the source's words.

## Inferred rather than confirmed

- Rule 9a, "and the member is told why": the source applies this to both a threat found and no verdict. `b1pq6n`, which the note says carries the rest of the rule, tells the member why only when there is no verdict. A scan hold naming its findings (`jde5sn`) may cover the threat case. I did not confirm that a member is told.
- Rule 55a (`1vxe1w`, settled): its Corrections row cites the unreviewed extraction-breadth draft, but the spec's Draft list omits it. I count settled as defensible; the worker flagged it.
- Who does what, "opens an unreadable file in their own application" → `a6888d` (when the original opens): I take this to be the same act, but the entry does not say so.
- Naming of acquisition (`114zey`, settled, while the spec keeps it open as leaning): I accept the note that the leaning is about packaging, from the wording of harvest map §6 item 42. I did not trace it further.
- The challenge on rule 91 (`xzdsjw`, q8zrryb6m) is answered. `xzdsjw` and `1dsype` still state different rules, pending the fold that applies the answer.
