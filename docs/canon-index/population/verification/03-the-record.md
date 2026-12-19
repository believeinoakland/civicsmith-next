# Verification: spec 03, The record

**Verdict:** I found 7 defects, and none of them is a wholesale loss. Every numbered rule, term and section has a row, and the entries match their sources closely. The serious defects are three. Bob's answers to the two raised challenges have not reached the entries. One settled entry still carries the contested expunging point. The invariant table drops the standing of one invariant, and that standing decides whether the invariant binds.

## Findings

**1. Map rule 82 and "Settled and open: for Bob to see", key 2tmbhk: the entry contradicts Bob's answer to its own challenge.**
- Source (rule 82): "It removes rows only from tables their owner has declared open to expunging, and never from history or the manifest."
- Entry (provisional): "An expunging removes rows only from tables their owner has declared open to expunging, and never from history or its manifest."
- Problem: Challenge q4g5s85v7 recommended letting expunging reach history and its manifest for the expunged rows, with the tombstone left in their place. Bob answered "As recommended." (18 Dec, 23:06). The entry is still provisional and still says "never history". The map row says only "Raised as challenge q4g5s85v7", so the answer is not noted. The answer needs folding: a new body and the entry made settled.

**2. Map rule 74, key 5sa174: the contested point sits, settled, in a second entry that nothing notes.**
- Source (rule 74): "the one sanctioned removal from history and its manifest is purge (rule 85)".
- Entry (settled): "History is append-only. Nothing in it is modified or deleted; the one sanctioned removal from history and its manifest is purge."
- Problem: This is the same question as finding 1, seen from history's side. The entry is settled, not provisional, and the challenge and the map's rule 74 note do not mention it. Once Bob's answer is folded, this entry is wrong: expunging would also remove from history. It should be changed in the same fold as 2tmbhk.

**3. Map rule 35 and "disagreement: closed vocabulary and registration", key 8cyw13: Bob's answer is not carried out.**
- Source (rule 35): "The vocabulary of kinds is closed. A new kind needs a revision of the specification ... and the gate rejects an unknown kind."
- Entry (provisional): this rule unchanged.
- Problem: Challenge q3pr9kqns recommended keeping the vocabulary closed and reading registration as the way it is revised. On that reading, a new kind exists only when a reviewed package registers it, and the gate rejects any kind not registered. The challenge said the entry could then be "settled with its body widened to say so". Bob answered "As recommended." (18 Dec, 23:05). The entry is still provisional and not widened, and the map does not note the answer.

**4. Challenges q3pr9kqns and q4g5s85v7 (keys 8cyw13, 2tmbhk): they do not use the brief's layout.**
- Brief: "**Earlier side** ... **Later side** ... - If you keep the earlier side: ... - If you accept the later side: ... **Recommendation:**".
- Problem: Both challenges use plain "Earlier side:" and "Later side:" lines. Neither has the two "If you keep" / "If you accept" bullets that say what the entry would become and what that means for the product. q4g5s85v7 has a single "Effect of the later side" line. These bullets are the context the brief requires so that Bob can answer without reading anything else. Both are already answered, so nothing needs redoing, but the defect will repeat in later challenges if the template is not followed.

**5. Map "How it works: The invariant set", key 9gqj2n: invariant 19's standing is dropped, and the stated reason for dropping it does not hold.**
- Source (invariant 19): "Drafted in the home document with no check; since built as the store's expunging operation ... Whether the catalogue holds a check for it was not read".
- Entry (settled design): "19. Expunge integrity: expunging's grounds, tombstones and reach." No qualifier.
- Problem: The map leaves the standing out as "build state". But under rule 61 (39sxw1), "An invariant with no check binds nothing", so this standing decides whether invariant 19 binds at all. The entry lists it as part of the settled set. Meanwhile aef3q8 (rule 39) keeps the parallel qualifier for the expunging cascade event, "binds nothing until its check exists". The two entries are now inconsistent. Invariant 19 should keep its qualifier.

**6. Same row, keys 9gqj2n and 4emk46: two invariants are narrowed.**
- Source: invariant 18 is "Rule 30, and a well-formed provenance register". Invariant 10 is "Rules 40 to 43".
- Entry: 18 reads "verifying is a named member's act, and the provenance register is well-formed". This drops rule 30's second half, "Material taken in by a sweep lands at the lowest state and no higher", even though repair row seaj7v repairs exactly that ("swept item above the lowest state"). 10 reads "flags set on every direct dependent, cleared only by a recorded re-evaluation, surfaced when aged". This drops rule 41, "A cascade goes one hop".

**7. Map "Settled and open: open: release-authority tightening", key 08pw87: the entry over-claims.**
- Source: "No later entry carrying it out was found."
- Entry: "It is not yet carried out."
- Problem: The source reports that a search found nothing. The entry states as fact that the tightening has not happened, which is a claim about the system that the source does not make. It should say that no entry carrying it out is recorded.

## Inferred rather than confirmed

- I read each entry's `canon sources` only for the keys that carry contradictions (xvg0vd, y34vs4, mha29n, j08amc, t036mr, 6zg5ny, w090xd, 5sa174, a7ncz0, 9vk4q9, 5w4jtp, 8cyw13, 2tmbhk). For those keys the superseded rows are present and correctly marked. I did not check source rows on the other entries.
- I judged the whys against the rules' own words and accepted the worker's paraphrases where they follow from the rule. Two are borderline: ftnt87 ("the check falls at publication or an audit instead") and z4nmy2 ("refused cleanly rather than discovered by a failed write"). The source gives these limits only as "Settled by decision as a stated limitation", so the reasons are the worker's.
- 5mzwff adds "its producing team included" to rule 22a. I read this as following from "the past's bytes verbatim", not as a widening.
- I did not search the rest of the canon for entries by other workers that contradict these entries. I only followed the links shown.
- I take "answered, As recommended" in `canon questions answered` to be Bob's answer. It is recorded with answered_by "bob".
