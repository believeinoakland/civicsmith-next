# I1: inventory of the current frame

18 December 2026. Inventory step 1 (`BRIEF.md`). Read for structure only: headings, rule-group headings, the subjects of numbered rules (by searching the Rules and How-it-works sections), "Settled and open" leads. Abbreviations: PB = `docs/PRODUCT-BRIEF.md`; PR = `docs/harvest/PRINCIPLES.md`; HM = `docs/harvest/HARVEST-MAP.md`; SD = `SPLIT-DESIGN.md`; SA = `STORAGE-ASSESSMENT.md`; OQ = `docs/specs/OPEN-QUESTIONS.md`; a bare number (01, 08a, 17e) is a spec in `docs/specs/`. Spec counts below come from searching rule text, so a count may be off by one either way; "rule group" means the bold heading inside a spec's Rules.

## 1. Content kinds

| Kind | Level | Examples (document, section) |
|---|---|---|
| Mission / what the product is | mission | PB §1 What Civicsmith is; PR §1 What the product is for; PB §9 What Civicsmith is not |
| Values | principles | PB §3 Core values (4) |
| Operational principles | principles | PB §3 Operational principles (8); PR §2 Founding principles (17-row table, each with canon source) |
| Design requirements (the fifteen) | standards ("system fails if violated") | PB §4; DR12's new wording PB §4 and PR §5, HM §6 items 36, 48 |
| Invariants ("must always be true") | principles/standards | PB §7 (16 items); spec 03 How it works "The invariant set" |
| Party / role doctrine | principles | PB §6 The four parties; PR §3.0-3.8; HM §2 "Four parties, not two"; every spec's "Who does what" |
| Product chain (objectives) | objectives | HM §2 "The chain the product is built on"; PB §5 What a team does with it |
| Priorities / sequencing | priorities | HM §6 items 15, 24, 27, 34, 35, 79 (what is in the beta, order of dimensions); HM §3 waves (build plan, borderline) |
| Architecture: tiers, packages, contracts | designs (architecture) | HM §2 The tiers, Tables and the width of an interface, The assistant package, Two clients one set of ops, The capture boundary; each spec's "In the new architecture" |
| Architecture rules for code | standards / conventions | HM §2 "Rules I would hold from the first commit" (mix of Bob-decided and "(proposal)") |
| Storage design | designs | SD §2 Five scopes, §2a project as focus, §4.1-4.5 hard parts, §6 upgrade; HM §2 Storage and scale |
| Platform facts / measurements | platform facts | SA §2 What the three are, §4 Can SQLite support; HM §1 What the measurements say; HM §2 Storage "Numbers already measured"; 09 "What the platform measured"; 05 "What the measurements showed" |
| Domain requirements (numbered rules) | domain requirements | the Rules section of all 24 specs, e.g. 01 "Administrators", 03 "The one write path", 17c "Refusing to sum across axes" |
| Terms / glossary | conventions | PB §10 Words used throughout; every spec's "Terms" |
| Behaviour / mechanism description | designs | every spec's "How it works", e.g. 03 "Types and their state machines", 14 "A firing, step by step", 16 "The seven stages" |
| Experiences, screens, journeys | experiences/screens/journeys | 12 (queue, act, pre-flight, rung ladder, wizards, "The wide path", "Tone by moment", "The visual language", "Audiences"); 16 "The seven stages", "Each stage: entry, acts, trigger"; 08a "Where a first message leads"; 11 "The intake interview"; 13 "From a concluded finding to a published edition". Thin: the specs carry rules about UX, not the UX itself |
| Rationale ("why") | reasoning | every spec's "Why it matters"; 01 "Why the evidence is shared and the thinking is not"; 05 "Why a character count never promotes a page"; 14 "Why one alarm"; 07 "The hunch, in Bob's words"; 12 "Bob's statement of the aim" |
| Bob's rulings / decisions | rulings | HM §6 items 1-92 (dated groups); OQ parts 1-2 (recommendation each ruling adopted); each spec's "Corrections ... Bob's rulings" |
| Decisions under delegation, builders' choices, recency readings | rulings (lower authority) | the "Settled and open" leads: 01 "Builders' choices"; 17g "Settled by sessions under Bob's delegation"; 02/17c/17e "Settled by recency/the later entry"; OQ §3-4 |
| Open questions / gaps | open items | each spec's "Settled and open" (Open leads); OQ §5 Gaps and design work; SD §7; SA §8; HM §6 "Open", "Leaning, not yet firm" (item 42) |
| Development-process decisions | process (not canon) | HM §6 items 87-92 (Superpowers, canon index, sequence); measurement discipline item 28 (borderline: a standing engineering principle) |
| Provenance of the spec itself | record/history (not canon) | every spec's "Standing", "Sources", "Corrections" (dated subsections), "In the old code" |
| Old-code mapping | build state (not canon) | HM §4 Every module: one table per old layer (1-11), columns Src/Tests/Importers/Imports/Mode/Wave/Target; HM §5 Assets that are not code |

## 2. Subjects

Cross-cutting (CC) = three or more documents or more than one construct.

| Subject | Where | |
|---|---|---|
| Attribution of acts (who did it, handle/cover, authored by whom) | PB §7 item 6; rule text in 01 02 04 05 06 07 08 09 10 11 12 13 14 16 17b 17c 17f 17g; 01 groups "Cover and handle", "Who delivers an act"; 13 "Off-the-record sources, attribution..."; 17c "Flows, trails and attribution" | CC |
| Grades (earned, never set; derivation only weakens; strength's three axes) | PB §7 item 4, §10 "Grade"; PR §2; rule text in 22 specs (all but 14, 15); dedicated groups: 02 "Capture grades", 04 "Grades on the content axis", 06 "Connection grade", 08 "Earned grades", "Strength", 17c "One source, one grade in two parts", 17f "Grades", 16 "Evidence grades and venues"; 06 "How grade is raised" | CC |
| The AI as a caller (the assistant's caller class; one seam; proposals; never concludes) | HM §2 The assistant package, Two clients one set of ops (fig. 5, 9), §6 items 1, 6, 9, 10, 19, 83; PR §3.1-3.4, 3.8; PB §6, §7 item 11; 11 (whole spec); dedicated groups: 01 "Who delivers an act, and what a machine's act is worth", 04 "The machine's part", 06 "Machine-proposed connections", 08a "The system's part", 10 "AI and unattended work", 12 "The assistant on the surface", 17f "The assistant", "The machine's patterns"; "Every dimension" rules 6-7 in 17a 17b 17c 17d 17g; caller classes also in 01 02 03 13 14 15 17e | CC |
| Keep-away (material kept from AI altogether) | 11 Terms, rules 20, 43, Settled and open (rule 12a); HM §2 assistant package and §6 item 83 | CC (2 docs, 2 constructs via kernel/work) |
| Words and codes (packages return codes, words bound at the edge; refusal sentences; translation; machine words labelled) | HM §2 Edges, "Rules I would hold" (codes/words, proposal); HM §5 `words.json`; 05 rules (a recogniser's readable label vs codes); 11 "How answers are worded" (named code plus prepared translation); 12 groups "Words in a member's mouth", "Words and translation", "The guiding voice"; 17c "Words and naming"; 17g "Words", "Time and wording of answers"; 01 (translation grants); refusal sentences in rule text of 20 specs, HM §6 item 65; "machine words labelled" in 16 17a 17b 17c 17d 17e 17g | CC |
| The record's checks (one write path, Mechanical Verification Law, check gate, invariants, evidence check before sending) | PR §2 "Verification is mechanical"; HM §2 kernel/record; 03 groups "The one write path", "The Mechanical Verification Law", "Repair", How it works "The invariant set", "The check catalogue"; 13 "The checks before signing", "The checker"; 16 "The check against the record"; 17c "Checks"; 17g "Checks and patterns"; "one-owner rule is a check at the gate" in "Every dimension" (17a 17b 17c 17d 17g); also 05 10 11 14 15 | CC |
| Confidentiality (confidential sources and projects; hidden projects; fence) | HM §2 Storage "Confidentiality is a separate matter from focus", §6 items 32, 57, 62, 66; PR §3.6a; rule text in 01 02 03 04 08 12 13 16 17b 17c 17d 17e 17f 17g; 01 "Projects: sight", "Sources and anonymity"; 13 "The fence", "Off-the-record sources..."; 09 "Visibility"; 17b "Sight"; "fence" in 15 specs | CC |
| Hunches and declared bias (held, labelled, never support; bias debt; disclosure in a case) | PB §7 items 7, 9, §10 "Hunch"; PR §3.7; HM §2 Rules, §6 items 2, 20, 23, 33; 07 (whole spec); 08 "Hypotheses and hunches"; 08a "Narrative and evidence"; 13 "Bias in the case"; "Every dimension" rule 2 in 17a 17b 17c 17d 17g; hunch in rule text of 17 specs | CC |
| Undetermined as a first-class answer | PB §7 item 1; PR §2; HM §6 item 56; 12 "Undetermined"; "Every dimension" rule 3; rule text in 22 specs | CC |
| Absence recorded (four search levels, five absence terms) | PB §7 item 5; PR §2; 09 "Absence", "Four levels"; "Every dimension" rule 4 (17a 17b 17c 17d 17g); 06 | CC |
| No score / no ranking of people; combined measures | PB §4 DR10, §9; HM §6 items 55, 63, 71; 16 "No significance, no score"; 17f "Rankings", "Thresholds"; 17a rule 10 (score as signal); rule text in 18 specs | CC |
| Provenance and capture as evidence; expunging | PB §7 item 10; HM §2 capture boundary, §6 item 7; 02 (most groups); 03 "Deletion, purge and expunging"; 05 "Reading provenance"; 08 "Provenance of judgements"; expunge/purge in 01 02 03 04 09 13 14 15 16 | CC |
| File safety | HM §2 capture boundary, §6 items 3, 7, 8, 47; 02 "File safety: what never changes", "File safety tools"; 05 "The capture gate"; 14 (capture gate's wait); 01 09 10 15 | CC |
| Publication one-way, editions, withdrawal | PB §7 item 8; PR §2; HM §6 items 30, 57, 66, 67; 13 (most groups); 08 "Contradiction: publication"; 08a "Publishing a case"; 07 "At publication" (three groups); 17b "Naming people in a published case"; 17f "In a case" | CC |
| Import / acceptance of another team's case | HM §6 items 31, 34; 13 "Importing another team's case", "Accepting an edition"; 08a "Accepting another team's case"; 17a rule 11b (shared packs recreated, never installed) | CC |
| Export / leaving with a verifiable copy | PB §7 item 12; HM §6 item 18; 01 "Export"; 13 "Leaving with a verifiable copy"; 17d "Sharing and export"; 14 other specs | CC |
| Project as focus, not container; scopes | HM §2 Storage, §6 items 22, 25, 29, 37, 38; SD §2, §2a, §3, §4; PB §10 "Project"; 01 "Projects:" (four groups); 08a; 09 Settled and open | CC |
| Membership, administrators, root of trust | 01 (most groups); PB §4 DR12 wording; HM §6 items 48, 51, 70; PB §7 item 12 (root of trust open) | 01 mainly |
| Inbox for non-members; constrained endpoints; doorbell | HM §6 items 53, 69; 02 "The doorbell"; 14 "The task inbox", "The doorbell's inbox"; 01 03 11 12 13 16 | CC |
| Jurisdiction lives in data | PB §7 item 16; 16 "Jurisdiction lives in data"; 17a rule 9; 03 05 06 15 17b 17c 17d 17g | CC |
| Norms (laws, standards, policies, judgments) and what binds | HM §6 items 11, 16, 41, 76-78, 84; 17e (whole); 16 "Norms and what binds"; 17d "Powers"; 17g "Contracts and the norms" | CC |
| Dimensions and the dimension contract | HM §2 chain, fig. 4, §6 items 15, 40, 41, 58, 59, 80, 85; PB §8; 17a-17g; "Every dimension" groups (17a 17b 17c 17d 17g) | CC |
| Ladders (capability ladders per dimension) | 17a "The ladders"; 17b "The ladders"; 17c, 17d "The ladder"; 17e "The four ladders"; 17f How it works "The ladder"; 17g "Where contracts sit on the other ladders"; 12 "The rung ladder" (different sense) | CC |
| Time, dates, deadlines, business days | 17a (whole); 16 "Clocks, deadlines and business days"; 17d "Due dates"; HM §6 item 77; PB §3 principle 3 | CC |
| Monitoring, sweeps, watches | 10 (whole); 16 "Carrying on, and watches"; 14 (one alarm); 09 "The frontier" | CC |
| Scheduler, one alarm, background work | 14 (whole); 17a rules 11, 11a; HM §6 item 14; SD §4 (alarm per object, fig. 5) | CC |
| Accounts, payer, cost, limits, service levels | 11 "Accounts, limits and cost"; 15 "Cost, limits and service levels"; 17c "The team's own money"; HM §2 Storage (levels table), §6 item 83; SA §3, §7; SD §2 levels table | CC |
| People: private lives off limits; one person, never merged | PB §7 item 13, §9; 17b (most groups); 08a "People"; 17f "People"; 17g "People and contracts" | CC |
| Member respect, friction, tone | PB §7 item 14; PR §2 "Respect the member"; 12 "Friction matches weight", "The guiding voice", "Tone by moment" | CC |
| Opposition, abuse, stewards | PB §4 DR13; HM §2 capture boundary (threat model), §6 items 51, 72, 79; 15 "The stewards", "The network's site"; 16 "Opposition, pressure and holds", "Abuse of Civicsmith itself" | CC |
| Distribution, sovereign instance, signing | PB §9 "Not a hosted service"; 15 (whole); PB §4 DR1, DR14 | 15 mainly |
| Action: determinations, stages, risk tiers, escalation | PB §4 DR7, DR8; HM §6 items 49, 65, 68; 16 (whole); 08a "Reaching a determination"; 17e "What a determination asks of a norm" | CC |
| Contradiction handling (in the record) | 08 five "Contradiction:" groups; 08 How it works "Meeting a contradiction"; 07 13 16 17a 17c 17f rule text | CC |
| Retrieval, search, observation log | 09 (whole); 04 11 (observation log); HM §6 item 39 | 09 mainly |
| Content, extraction, transcription | 04, 05 (whole); transcription rules also in 06 08 09 11 12 17a 17c 17f | CC |

## 3. Duplication and overlap

1. **The "Every dimension" rule block** is restated at the head of the Rules in 17a, 17b, 17c, 17d and 17g (basis and grade, never truth; derivation only weakens; undetermined; absence terms; one owner as a gate check; machine looks/member declares; machine words labelled; sight; extraction targeted; no jurisdiction in code; scores as signals; background work). The wording has already drifted (17b rule 2 vs 17c rule 2 vs 17d rule 2). 17e and 17f, also dimensions, do not carry it.
2. **The four parties / what the machine may and may not do**: PB §6, PR §3.0-3.8, HM §2 ("Four parties, not two", "A judgment is never routed"), 11 "What it may do"/"What it may never do", 01 "Who delivers an act", and every spec's "Who does what".
3. **Principles and invariants**: PB §3, §7 and PR §2 restate the same set (undetermined, absence, strength derived, bias declared, publication one-way, free outcomes not evidence, member respected) from different angles; HM §2 "Rules I would hold" restates several again.
4. **Design Requirement 12** wording in PB §4, PR §5, HM §6 items 36 and 48, 16 Settled and open, 11 Settled and open ("Closed: reading guides and DR12").
5. **Glossary**: PB §10 vs the "Terms" section of every spec (e.g. "hunch" in PB §10, 07, 08, 06 Settled and open "Two senses of 'hunch'"; "norm" in PB §10, 17e, 16, HM §6 item 16).
6. **Bob's rulings** appear three times: HM §6 (numbered), OQ parts 1-2 (with recommendations), and each spec's "Corrections ... Bob's rulings" subsections.
7. **Storage and scale**: HM §2 Storage and scale, SD (whole), SA (whole), 15 "Cost, limits and service levels" and How it works "The service levels", 09 Settled and open ("Five storage scopes").
8. **The capture gate / file safety**: HM §2 The capture boundary, 02 "File safety" groups and "Opening a file safely", 05 "The capture gate", 14 Settled and open ("The capture gate's wait").
9. **Confidential source's grade** ruling: HM §6 item 32, 13 Settled and open, 08 rules, 04 rules.
10. **Committed against paid**: 17c "Committed against paid, and rules" and How it works; 17g group and How it works of the same name.
11. **Provider catalogue** (AI and file safety): HM §2 assistant package and capture boundary, 11 "Providers" and How it works "The provider catalogue", 02 "File safety tools".
12. **Doorbell / inbox**: 02 "The doorbell", 14 "The doorbell's inbox" and How it works, HM §6 items 53, 69.
13. **Product chain**: HM §2 (with packages and waves), PB §5 (with what happens), PB §8 (constructs).
14. **Recency rule**: specs/README "What a spec is for", OQ §3-4, every spec's "Corrections ... by recency".

## 4. Resists placement

- **HM §2 "Rules I would hold from the first commit"**: part architecture, part coding standard, part Bob's decision and part "(proposal)" unratified; the item status differs line by line.
- **Settled-and-open authority labels** (Bob's own; under delegation; builders' choices; built, not ratified; settled by recency; added by the re-architecture; provisional): canon content or record metadata? They qualify individual rules, so the tree needs a status field rather than a branch.
- **Open questions and gaps** (OQ §5, each spec's Open leads, SD §7, SA §8): canon as "not yet designed", or a separate open-items list.
- **Waves and beta membership** (HM §3, §6 items 24, 34, 35, 79, 82; each spec's "In the new architecture"): priority (canon) or build plan (process).
- **Measurement discipline** (HM §6 item 28) and **narrow interfaces / exposure grounds** (HM §2 table, item 5): engineering philosophy that is canon in Bob's sense but sits among process decisions.
- **Platform facts with dates** (10 GB per object, 19% of captured bytes, HM §2; SA §4): canon or measurement record; they will age.
- **Cross-construct "How it works" pieces**: 17d "What each dimension supplies", 17g "Where contracts sit on the other ladders", 06 "Where this meets declared bias", 02 "The boundary with standing intent" each belong to two constructs.
- **UX in the specs** (12 "The visual language", "Wizards", "Audiences"; 16 stages): rules about experiences rather than the experiences; the full UX substrate is outside this frame (HM §5 says carry `docs/development/ux-substrate/` as design input).
- **HM §4 module table** is old-code-to-package mapping (eleven old layers, a mode and wave per module): build state, not canon, though its Target column carries package placement that the architecture branch will need.
