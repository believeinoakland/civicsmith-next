# I2 inventory: old canon, mission level and level-1 construct designs

18 December 2026. Sources: `requirements/README.md` ("Mission and product requirements", "Construct designs (level 1)") and the 19 documents it lists in `docs/architecture/` of the old repository. Structure only: headings, contents, section openings. Abbreviations: RM Complete Roadmap v5, DR Design Requirements v2, FA Functional Architecture v3, SD System Design, CF Content Framework v0.10, ID Intake Doctrine v1.1, MA Membership v2, CM Case Making v0.1, IV Investigation v0.1, AC Action v0.2, DB Declared Bias v0.1, IC Interaction Constructs, AI Assistant and AI Roles, PB Publication, DS Distribution, SR State Rules v1.5, TA Technical Architecture Decisions v10, BS Bundle Skill Composite v1.7, CL Capability Ladders v0.1.

## Where the philosophy lives (the brief's main question)

The mission, values and principles are concentrated in a few places; the reasoning is spread through every construct document, usually in a recognisable section shape.

- **Mission and identity**: RM §1 (origin: sewer-fund investigation, CPRA 26-3028), §2 (strategic pivot: why a distributed civic OS rather than a campaign; the "protection system" absorbs single pressure vectors), §3 (name, portability, preamble). SD §1 "Purpose — the path, and the stance" (Civicsmith exists "to answer questions, make a case, tell a story, and take action"; the path questioning-exploring-discovering-documenting-impacting; a capability that does not serve the path is not worth building). CM "The frame, in Bob's words" (Civicsmith is about telling a story = making a case).
- **The stance** (better government; all stakeholders presumed to want better outcomes; bad actors identified by evidence, no structural prior): SD §1 and §7 cite it to the old `CLAUDE.md` "The stance"; its text now survives only in `docs/archive/CLAUDE-2026-09-26-old-process.md` §2 "What this is". CM §4 "CORRECTED — the threat is symmetric" is the same doctrine. See "Resists placement".
- **Core values (4)**: RM §4 (with how they were derived and tested), restated DR "Reference: Core Values".
- **Operational principles (8)**: RM §5 (with what each covers), restated DR "Reference: Operational Principles".
- **Design requirements (15) with their reasoning**: DR §§1-15, eight categories; each requirement is a headline plus rationale paragraphs (e.g. DR §1: "the protocol is the authority"; the primary defence against hierarchical neutralisation), plus dated amendments (DR §1 DEC-134 note; Revision note and declared-bias addendum, DEC-20). RM §6 lists the same fifteen.
- **Engineering philosophy and premises**: TA §1 "Governing constraints and design philosophy" (six requirements that bind technology; Fact 1 contracted build and possibly non-technical maintainers, bus factor; Fact 2 AI pricing in transition; prefer local-first, exportable, forkable, replaceable services). TA §10.3 "Resource and token discipline".
- **The doctrine spine** (cross-construct rules, each with its home): SD §7; CL §10 "Doctrine every rung keeps" (table: rule / what it requires / home); AI §3 "The rules, stated once"; PB §3 "The rules, stated once"; AC §4 "The rules".
- **Design method / evolution principles**: CL §2 "Design for the ladder, build every rung so the next one extends it"; CF §2 Invariants ("a proposal that violates one of these is wrong, not novel"); CF §9 "The cost of absorbing the next surprise" ("this table is the framework's specification"); CF §11 "Where this framework will bend"; IC "Why constructs rather than surfaces"; IC "What would falsify this"; DR §15 (evolution by documented practice and consensus).
- **Objectives and success measures**: CF §1.1 "What this is FOR: case development" and "The two success measures" (raise the grade of connections, ...); CF §9.1 "The workload this is meant to remove"; SD §1 (trustworthiness of the record is the property; a defect that over-claims is worse than a missing feature).
- **UX philosophy**: RM §12 "Key UX design principles"; IC §F "Friction matches weight" (Bob's words: the tool should "fade into the distance"); IC §R "Who we design for, and the wide path" (three rings of audience, newcomer as centre of gravity); IC §L "Access and language" (WCAG 2.2 AA standard); IC §W "Working and published"; IC §V visual language; IC "The attention layer is not a peer of the acts".
- **Construct-level "why" sections** (reasoning attached to one construct): MA §1 "Why membership exists", §2 "What membership is NOT"; DB "Why this exists", "The two-audience choice, made knowingly"; ID §1a "Admission requires provenance, never relevance"; CM §4a "'Less narrative' is a design constraint"; CM "Are focus/project/action/case the right constructs? — asked and answered", "THEY COLLAPSE ... What the collapse BUYS / What must NOT be lost"; PB §1 "What the construct is, and why it is major" (same shape in AI §1, DS §1 "The distribution model IS the product"); AC §1 "What the layer is for"; IV §8 "Narrative and evidence"; CL §§4-9A each "x.1 Purpose".

## 1. Content kinds

| kind | level | examples (document §) |
| --- | --- | --- |
| Mission / purpose | high | RM §§1-3; SD §1; CM "The frame, in Bob's words" |
| Values | high | RM §4; DR "Reference: Core Values" |
| Principles (operational) | high | RM §5; DR "Reference: Operational Principles" |
| Principles (design doctrine, cross-construct) | high | SD §7; CL §10; AI §3; CF §2 |
| Priorities / premises | high | TA §1 Facts 1-2 and design philosophy; SD §1 ("worse than a missing feature"); CL §2 |
| Objectives / success measures | high | CF §1.1 two success measures; CF §9.1; CF §9 cost table |
| Standards | high | DR §§1-15 (system-level requirements; "fails if any is violated"); IC §L WCAG 2.2 AA; IC §M measures map |
| Reasoning / rationale (why) | high, attached to its subject | DR rationale paragraphs; MA §§1-2; DB "Why this exists"; CM §§4, 4a, "The test"; IC "Why constructs rather than surfaces" |
| Functional analysis | between | FA three layers x functions, "where human judgment is required" (FA Layer 2 F4); RM §10 five-phase group workflow |
| Domain requirements | lower | ID §§1-3 (admission, intake contract, capture grades); MA §§4-8 numbered clauses; PB §3; AC §4 |
| Designs (construct models) | lower | CF Part II §14 content model; CM collapse into the inquiry, claim as field; DB statement kinds; CL ladders §x.3; DS §§2-6 |
| Experiences / interaction patterns | lower | IC acts T, B, P, J, A, S, assistant P, U; IC §F |
| Screens / words on screens | lower | AC §7 "Words and screens" ("Matters"); IC §V; IC DEC-279 setup; CM §6 surface S11 |
| Journeys | lower | RM §12 seven categories; TA §8.1 "Surfaces and journeys"; FA "The three-layer workflow"; IV §§2-7 (investigation from first message to published case) |
| Data rules / schemas / invariants | lower | SR §§3-7 (frontmatter, per-type state machines, typed edges, I-1...I-20, violation-to-repair); CF §8 connection grade tables |
| Rulings (DEC-n, D-n, K-n, REC-n) | binding, embedded | Embedded as "RULED <date> by ..." subsections throughout: IC 36, PB 31, CF 29, MA 22, DB 19, CL 19 such headings; DEC citations densest in IC (186), CL (178), PB (120) |
| Conventions / vocabulary | lower | CM "Naming: three names for three phases"; RM/FA editorial note Problem->Focus; AC §6 "Things kept distinct"; CM "Two constructs share the word" |
| Platform facts | lower | SD §6 runtime shape; DS §§2-6; TA §9 technology stack; TA §10.4-10.11 |
| Domain knowledge (civic/legal) | none of Bob's levels | RM App. A key officials; RM App. B legal framework; CL §6 LAW, §7 COURTS needs registers |
| Debate record / design history | none (reasoning-as-history) | CF §1 "goal moved six times" table; CM "Observations offered as input", "god-object risk, WITHDRAWN"; IC "Revision 0.2: the count came down"; CM "Resolutions forced by the adversarial pass" |
| Status / build state | not canon | per-document "Status / Place in the system / Incomplete sections" headers; SD §3 state column and §5 ladder; AI §8, PB §9, DS §8 "Where it stands"; CF "As built" subsections; CF App. A |
| Process / plans | not canon | RM §§13-15 (campaign items, implementation roadmap, pending items); TA §11 prototype sequence; BS §11 build order; CM "Open questions this pass must answer" |
| Old-implementation mechanism | not canon (harvest map replaces) | BS (bundle skill, loading matrix, write paths); SR §§1-2, 8-10 (store layout, bundle anatomy, write protocol); TA §§2-3, 10.1, 10.6-10.11 |

## 2. Subjects

Cross-cutting = three or more documents or more than one construct (marked **CC**).

- **Mission, stance, purpose** **CC**: RM §§1-3; SD §1; CM frame and §4; IV §1 (cites SD §1); archived CLAUDE §2.
- **Values and operational principles** **CC**: RM §§4-5; DR references; TA §1 (via requirements).
- **Distributed, no central authority, sovereign instance, no single point of failure** **CC**: DR §§1-3, 13-14; RM §§2, 6; TA §§1, 10.1; SD §2; DS §§1-2; MA §4 (two administrators, DEC-134).
- **The machine looks, the member concludes (DEC-24); AI advisory, transparent, optional** **CC**: DR §12; RM §9; FA Layer 2 F4; TA §6; SD §§1, 7; AI §3; CF §14.5; CL §10; CM §6 item 5; AC §4.
- **Undetermined is first-class; grade never truth; no composed scale** **CC**: SD §§1, 7; CM R1, R2; CL §10; IC §U and §M; CF §§8.1, 8.3, 18.1; ID §3.
- **Provenance, capture, capture grades, intake** **CC**: ID §§1-3c; CF §2 invariants; SD §7; CM R2; MA §1.2; FA Layer 1.
- **Trust: trust levels, trust signals, transitive trust** **CC**: RM §11; FA "Trust signals throughout the stack"; TA §5 "No transitive trust"; RM/FA headers (revised to disclosed transitive trust).
- **Evidence separated from legal strategy; risk tiers** **CC**: RM §8; DR §8; TA §5 "Distribution risk tiering"; PB §8.
- **Escalation and action** **CC**: DR §7; RM §10; FA Layer 3 F3, F5; ID §6 escalation ladder; AC whole; CM §THE ACTION PLAN (superseded by AC); CL §9A; SR amendment "the Action layer".
- **Inquiry / focus / finding / case / project** **CC**: CM whole; CF §12; IV §§2-4, 11; SR §§4.2-4.3 and amendments; TA §7.5; RM §§9-10 (old vocabulary); PB §§2-3.
- **Declared bias, hunch debt** **CC**: DB whole; DR addendum; CF §13, 13.1; SR cross-reference; TA "Declared bias"; PB (lens in the signed case, DB DEC-103).
- **Narrative vs evidence; "less narrative"; telling a story** **CC**: CM frame and §4a; IV §8; SD §1 stance.
- **Publication, the fence, one-way, editions** **CC**: PB whole; MA §2 and §8; SD §7; IC §W; DR §§4-6; TA §4.
- **Membership, administrators, capabilities, projects** **CC**: MA whole; DR §§1, 14; IV §9; PB §3 rule 2.
- **AI skills / the assistant** **CC**: RM §9; FA skill sections and "Updated skill inventory"; DR §12; AI whole; IC §P; CL §9.
- **UX: categories, principles, surfaces, interaction acts** **CC**: RM §12; TA §8; FA "three-layer workflow"; IC whole; AC §7; CM §6.
- **Content, meaning, connections, progressions, entities** **CC**: CF whole; SD §§3-4; CL §§5A-5C (people, events, money as entities); CM R2.
- **Time, obligations, law, policies, standards, courts, money**: CL §§4-9A (one document, many constructs) **CC** by construct count; AC §3 (standards, determinations).
- **Monitoring / standing intent / change detection** **CC**: FA Layer 1 F4 and "Change detection"; ID §4; TA §7.4; RM §9 Skill 5.
- **Distribution, releases, fleet, installer**: DS whole; SD §§2, 6; TA §9.
- **Communication platforms and public directory**: RM §7; DR §§9-10; FA Layer 3 F4 (phase not started).
- **Onboarding / starter materials / who we design for**: DR §11; RM §15; IC §R and DEC-279 setup.
- **Opposition and resilience**: DR §13; RM §2; OP8; TA §1; CM §4 (threat symmetric).
- **Record integrity: ids, schemas, invariants**: SR §§3-7; BS §1; TA §10.2.

## 3. Duplication and overlap

- Values, principles and the fifteen requirements: RM §§4-6 and DR (whole, plus its two Reference sections); TA §1 restates six of them. Three copies.
- Eight AI skills: RM §9, FA skill subsections and "Updated skill inventory (8 skills)", FA "The eighth skill", DR §12 example list.
- Five-phase workflow / three layers / seven UX categories describe the same flow three ways: RM §10, FA "three layers" and "three-layer workflow", RM §12, TA §8.1.
- Machine-never-concludes rule: stated in SD §7, AI §3, CL §10, CF §14.5, AC §4, CM §6 item 5; each says "stated once" but restates.
- Undetermined: SD §1, CM R1, IC §U, CL §10, CF §18.1.
- Risk tiers: RM §8, DR §8, TA §5, PB §8.
- Trust hierarchy and no-transitive-trust: RM §11, FA trust signals, TA §5; superseded by a ruling recorded outside this set (AUTHORITY-AND-TRUST).
- Action plan: CM §THE ACTION PLAN vs AC (CM part excluded by the index, K2780) vs CL §9A vs SR amendment.
- Inquiry state machine: SR §4.2 Focus plus three SR amendments vs CM collapse vs TA §7.5.
- Declared bias: DB, DR addendum, CF §13, SR cross-reference, TA reference section.
- Role/rule lists "stated once" appear in SD §7, AI §3, PB §3, AC §4, CL §10: five near-parallel doctrine lists.

## 4. Resists placement

- **The stance** is doctrine that SD cites to the old `CLAUDE.md`; it lives today only in an archived process file (`docs/archive/CLAUDE-2026-09-26-old-process.md` §2). Canon, but its only text sits in process history.
- **Origin story** RM §§1-2 (sewer fund, CPRA 26-3028, strategic pivot): it is the reasoning behind distribution and persistence, yet narrated as history.
- **Appendices** RM A (Oakland officials) and B (legal framework summary): domain knowledge, instance-specific (Oakland), not mission or design.
- **Design-pass genre**: CM (and CF §1, IC revision 0.2) interleave Bob's reasoning, withdrawn positions and rulings in one dated narrative; the philosophy is real but must be separated from superseded argument (recency rule applies).
- **Rulings embedded as subsections** ("RULED <date> by ...") across MA, IC, PB, CF, DB, CL: kind is ruling, subject is the host section; the DEC ledger (`docs/development/DECISIONS.md`) is a separate source not inventoried here.
- **FA**: a functional analysis is neither requirement nor design; it is a decomposition of what a group must do with human-judgment points.
- **CL needs registers** (§x.2): user needs, partly requirements, partly domain knowledge; and CL §x.4-x.5 mix designs with stage planning.
- **DR §§9-10** (multi-platform, believeinoakland.org gateway) and RM §7: requirements tied to a phase never started; whether still Civicsmith's intent is for Bob.
- **TA §1 Facts** (contracted build, non-technical maintainers): premises about the project, not the product; they shaped priorities.
- **Dated amendments to DR** (DEC-134, DEC-20 addendum): a standard amended in-line by ruling; which form the tree keeps is open.
- **UX source outside this set**: IC §V points to `docs/development/ux-substrate/visual-language/`; RM §12 refers to lost HTML mockups; TA §8.4 records the retired first client.
