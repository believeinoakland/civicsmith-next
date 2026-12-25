# Verification: wave 6, mission, values and requirements (w6-mission)

Changes checked: c6hp3n72c (Mission and the stance), cgss40nxs (Values), c6x0k91jz (Operational principles), cx4fyd5wq (Design requirements); map `map/wave6-mission-values-requirements.tsv`. Sources read: civicsmith-copy:docs/architecture/BIO_Complete_Roadmap_v5.md §§2-6, civicsmith-copy:docs/architecture/BIO_Design_Requirements_v2.md whole, civicsmith-copy:docs/archive/CLAUDE-2026-09-26-old-process.md §2.

## Verdict

Sound in the main: the origin entries, most whys and every source row are faithful, no body carries dates, attributions or ruling ids, and no op contradicts Bob's rulings (items 48, 100, 116, DEC-111). Eight findings: two lose or harden a condition (1, 2), two state more than the source (3, 4), three put something in a why that is not a reason (5, 6, 7), and one map row claims a source row the fold doesn't add (8). Findings 1-4 should be corrected before Bob approves.

## Findings

**1. cx4fyd5wq, edit 5n9erf (Fully distributed): a standing condition is lost.**
Source (DR §1): "Administrative access to critical infrastructure is shared among at least two individuals and can be transferred. *(Applied to a group's own copy ... a recommendation ... The network's own infrastructure is unchanged.)*" and "may be assumed by any willing participant, an existing nonprofit, think tank, or community organization, or distributed among multiple individuals."
Proposed: "...its administrators are custodians, not authorities ... and their access can be transferred. Each team runs its own copy. On a team's own copy, a second administrator is recommended, not required."
Wrong: the new body describes the shared infrastructure's administrators, but it drops that their access is shared among at least two people. The later ruling keeps that rule for the network's own infrastructure and relaxes it only for a team's own copy. The body also drops who may take on administration. The map marks the "at least two" unit `superseded` outright, and the note on the fold says it "stays superseded for a team's own copy". The canon then holds only the relaxation.

**2. cx4fyd5wq, edit jwxktq (Evolves through practice): an expectation becomes a rule, and an open point is entered as settled.**
Source (DR §15): "Changes to core values require broad consensus across the network. The mechanism for establishing consensus will be defined through practice, with the expectation that core value changes are extraordinary events requiring near-universal agreement among active groups."
Proposed: "A change to the values requires broad consensus, near-universal among active teams; ... How consensus is established is defined through practice."
Wrong: "near-universal" was an expectation, and the body now states it as a requirement. The consensus mechanism is undefined (the DR's own front matter lists it as "still an open question"), but it sits inside a settled body; under brief rule 8 it is an `open` entry. The paragraph on adoption by other communities ("Cross-community learning and resource sharing are encouraged but not required") has no map row, and nothing holds it.

**3. c6hp3n72c, edit vxceq5 (The stance): a priority becomes an absolute.**
Source (old-process §2): "'Less narrative' binds us first: the whole product is TRUSTWORTHINESS OF THE RECORD, so a defect that makes the record claim more than it can support is worse than a missing feature."
Proposed body addition: "Less narrative binds Civicsmith itself first: its record never claims more than it can support."
Wrong: the source ranks such a defect above a missing feature. It does not promise that the record never overclaims. The source's own wording already stands in 1xmmzs, which the same fold links with `because`. Fix: "...binds Civicsmith itself first", with the rest left to 1xmmzs.

**4. c6hp3n72c, add pre (The preamble): text the source doesn't give.**
Source (Roadmap §3): "We believe Oakland can be the city it's supposed to be..." and Portability: "'Believe in Richmond,' 'Believe in California,' 'Believe in America.' The framework is explicitly designed for adoption by other communities."
Proposed: "We believe [our city] can be ..." plus "Each community that adopts the framework names its own place in the first sentence."
Wrong: no source says the preamble is adapted, or how. The added sentence is the worker's own rule. The placeholder "[our city]" also fits poorly with the source's own examples (a state, a country). The quotation marks present the edited text as the source's words. The worker should raise this with Bob instead: settle the preamble's wording as provisional with a challenge, or enter it verbatim as the first community's preamble.

**5. cgss40nxs, edit 7njecs (Values): the why isn't a reason.**
Source (Roadmap §4): "The core values were developed through iterative testing for clarity, punch, memorability, stress resistance, independence, and completeness. Every operational and design element derives from these four axioms."
Proposed why: "Every operational and design element derives from these four, which were developed by repeated testing for clarity, punch, ..."
Wrong: the source states a fact (derivation) and a history (how the values were drafted). It gives no reason for the values. The derivation is a statement and belongs in the body. The testing history belongs to the record (rule 6) or nowhere. The why should be empty.

**6. cx4fyd5wq, edit kd939c (Tools): requirements are put in the why.**
Source (DR §12): "Every tool is published with a human-readable explanation of what it does and transparent methodology ..., consistent with Operational Principle 2 (show your work). ... Tools are themselves civic OS resources, subject to the same scrutiny, acceptance, and evolution as any other work product."
Proposed why: "Every tool is published with a plain explanation of what it does and how, as the work itself shows its work, ... Tools are themselves resources, subject to the same scrutiny, acceptance and evolution as any work product."
Wrong: both sentences are obligations, not reasons. They enter a body Bob approved (item 48) through the why, and "as the work itself shows its work" garbles the citation of principle 2. The stated reason is principle 2, and the `because mf8d64` link already carries it. If these obligations are wanted, they belong in the body, as a change to the item-48 wording that Bob approves.

**7. c6x0k91jz, edit 2ch1t7 (Pressure is evidence): the why explains the wording, not the principle.**
Source (Roadmap §5): "The word 'pressure' was chosen ... over 'attacks' (too alarming for newcomers) or 'pushback' (too mild for what's coming). 'Supporters' was chosen over 'participants' because even people who simply share a finding or attend a council meeting could be targeted."
Proposed why: "...so the principle speaks of supporters, not only participants; and of pressure, which is neither too alarming for newcomers nor too mild for what is coming."
Wrong: this records why the words were chosen, which is drafting history, not why pressure is evidence. At most, keep the first clause: even those who only share a finding or attend a public meeting can be targeted.

**8. Map row Roadmap §5 principle 7: it claims a source row the fold doesn't add.**
Map note: "superseded source row added on 477ddf". The fold (c6x0k91jz) adds a superseded row on 477ddf only for BIO_Design_Requirements_v2.md "Reference: Operational Principles". No row cites the Roadmap §5 principle 7. Either add the row or correct the note.

## Inferred, not findings

- The origin entries (o1-o4) and the why of 8g67wq generalize "Oakland's"/"the city" to "a government", and they read insight 1 as the reason for value 1 and insight 3 as the reason for principle 1. The source doesn't state either pairing. I took both as within the brief ("the origin as reasoning", leaving out facts about one place). Bob may still want to see them flagged.
- The "In order" list of what the principles cover (ay75c0) matches principles 1-8 one for one, although the source doesn't say "in order".
- "Participants" became "members" in ay75c0. I took this as the product's word.
- The link @o4 `see` 0et86w (starter materials) has no basis in the source. It is harmless but adds nothing.
- I didn't run the check script, because the map has pending rows.
