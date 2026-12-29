# Changes to the harvest map, 17 December 2026

The tenth revision of `HARVEST-MAP.md`, made on 17 December 2026 after Bob's rulings of that day (map §6 items 48-78) and the specs corrected under them. Every change here is a proposal for Bob's review, like the map itself. Nothing in §6's recorded decisions was changed except two factual errors, logged under item 4.

Line numbers ("L") refer to the map **before** this revision (875 lines). Rows of §4 are named by module. "Before" quotes or summarises the old text; "After" summarises the new.

Sources used: `HANDOFF.md` ("The next piece of work"); `../specs/OPEN-QUESTIONS.md` parts 1, 2 and 5; `../specs/verification/RECENCY-VERDICTS.md` (row "Modules placed after the beta", and the routing, failover and catalogue rows); the "In the new architecture" and "Settled and open" sections of specs 01, 02, 05, 08a, 10, 11, 12, 13, 14, 15, 17a, 17d, 17f and 17g; the old repository's `build/requirements/<module>.md` "Purpose" paragraphs for the modules still after the beta.

## Status line and revision note

| Where | Before | After | Why |
|---|---|---|---|
| L3, after the opening paragraph | No status note | A dated status paragraph: revised 17 December 2026 after Bob's rulings, pointing here; changes are proposals; figures 1, 2, 3, 4, 5, 7, 8 and 9 to be redrawn | Caller's instruction |
| After L66 (end of the ninth revision) | — | New "Tenth revision" block: five bullets summarising the changes below | Caller's instruction |

## 1. The beta holds what its features need

Bob decided the beta holds every dimension, understanding, the assistant, action, case import and distribution (§6 items 15, 24, 34, 35). None of the map's "later" placements was Bob's (`RECENCY-VERDICTS.md`, "Modules placed after the beta": "Entries govern ... the map must move what the beta needs before it"). Seventeen modules move. Two new waves are added, **M** (operations and standing intake) and **C** (the case's working parts), because the moved modules belong after the first spine and fit no existing post-spine wave; the spine (waves 0 to 7 with S1) is kept as Bob agreed it, except for `local-facts` (see below).

### §4 rows

| Module | Before (mode, wave) | After (mode, wave) | Ruling or spec |
|---|---|---|---|
| `monitoring` | DEFER, later | DEFER, M | Spec 10 "In the new architecture": the placement is a proposal; standing intent feeds every dimension |
| `following` | DEFER, later | DEFER, M | Spec 10 |
| `link-sweep` | DEFER, later | DEFER, M | Spec 10 (split from monitoring); §6 item 48 (an owner ratifies a sweep) |
| `legistar-reader` | LIFT, later | LIFT, M | Its own note: "comes with following and events"; spec 10 lists it with following |
| `tasks` | DEFER, later | DEFER, M | Spec 14: with `tasks` after the beta "nothing in the map holds rules 52 to 63 in the beta, though capture with undetermined authority is in it"; spec 12 |
| `doorbell` | DEFER, later | DEFER, M | §6 items 53, 69: what a non-member sends waits in an inbox until a member records it, and a withdrawal waiting there holds publication; spec 13 rule 114a. Not in the handoff's list; added because Bob's rulings make the inbox load-bearing for the spine's publication |
| `calibration` | DEFER, later | DEFER, M | Spec 05 "Gap at the beta" and rule 94: a conversion or AI transcription step carries a letter only with a calibration; reading unclear pages is a beta part (spec 11 rule 6a) |
| `case-account` | DEFER, later | DEFER, C | Spec 11 rule 6a (Bob, 27 October 2026: the case's account is a beta part); spec 13 rule 29 and §6 item 49 (the sentence check, final); spec 13 "Open, from the re-architecture" |
| `docket` | DEFER, later | DEFER, C | Spec 13 rules 125-129 and 146: re-evaluation of an accepted edition rests on withdrawal, and import is in the beta |
| `case-check` | DEFER, later | DEFER, C | Old `case-check` Purpose: a determination may rest on findings checked for publication and held unsigned (conformance R2); action is in the beta |
| `sources` | DEFER, later | DEFER, C | §6 items 32, 69; spec 01 rule 134a and its "Sources" bullet; spec 13 "Open" (the map defers what of a source may be published). Not in the handoff's list; added on Bob's rulings |
| `steps` | DEFER, later | DEFER, U | Spec 08a "Gap against the beta" |
| `investigation` | DEFER, later | DEFER, U | Spec 08a; spec 11 rule 6a (the intake interview, Bob, 27 October 2026) |
| `screens-investigate` | DEFER, later | DEFER, U | Old Purpose: each dimension's tools beside a question; §6 items 1 (every capability reachable through the interface) and 15. Not in the handoff's list |
| `local-facts` | DEFER, later | **RESHAPE**, S1 | §6 items 15 and 27 (time before inquiry); spec 17a "Not settled by the map". The one move into the spine. DEFER is defined as "not in the first spine", so the mode becomes RESHAPE, the map's own default for substrate modules (L436), provisional. This is the one mode change; see question 3 |
| `wizard-scripts` | DEFER, later | DEFER, dist | Spec 12: the three required wizards are ruled, and distribution and publication are in the beta (spec's inference) |
| `screens-wizards` | DEFER, later | DEFER, dist | Spec 12 |
| `stewards` | DEFER, later, no note | DEFER, later, note: after the beta unless the beta is a public release, then dist | `RECENCY-VERDICTS.md`: K2799 (Bob, 11 October 2026), no public release without the stewards' address; whether the beta is one stays open (question 1) |

Notes of the moved rows now say why each moved. The four DROP rows (`machinery-producers`, `action-producers`, `queue-producers`, `notice-producers`) keep DROP; their notes now say each slice must register the feed items they derived before the beta (spec 12), and `queue-producers` notes that its requirements are unread (HANDOFF, "What was not checked").

### §3 and other text

| Where | Before | After | Why |
|---|---|---|---|
| §3 after L442 | — | New paragraph "What the beta's features need" and a table of every move, the wave and the reason; a paragraph on the stewards' service as Bob's question | As above |
| L444 | "about 377K ... and leaves about 43K for after it (monitoring, following, network notices, the docket and similar). The assistant, action and distribution modules keep the mode DEFER ..." | "about 406K ... about 14K for after it"; the DEFER note extended to the moved modules, naming the two that are not DEFER | Arithmetic from §4 |
| L456 | "each remaining dimension's contract is written out on paper" | adds "(obligations and contracts included)" | Item 2 below |
| L460 (figure 7 alt text) | S2, U, assistant, action, case import, distribution | Adds M and C, the new contents of S2, U and dist, the dependencies, and the stewards' condition | As above |
| L464 (figure 8 alt text), L471, L474 (totals by mode) | RESHAPE 54 / 149,777 / 232,106; DEFER 59 / 110,523 / 163,943 | RESHAPE 55 / 151,293 / 234,101; DEFER 58 / 109,007 / 161,948 | `local-facts` mode change |
| L480-498 (totals by wave) | as before | S1 7 / 11,484 / 13,769; S2 13 / 25,788 / 23,515 (unchanged count; contracts has no old module); U 7 / 17,627 / 25,652; **M 7 / 12,342 / 17,453 (new)**; **C 4 / 4,104 / 7,202 (new)**; dist 6 / 14,296 / 23,835; later 12 / 13,873 / 20,342. Row texts updated | Recomputed from §4 by script; all 178 modules and 435,503 / 639,663 lines still accounted for |
| L500 | spine 262,358 / 395,688; before the beta 377,305 / 549,915 | spine 263,874 / 397,683; before the beta 406,027 / 593,718; after 13,873 / 20,342 | Same |
| §2 chain table, L141-142 | Investigations: `slice/inquiry`, 5. Cases: publication, bias, public-read, 6 | Investigations adds steps and the investigation's working material, waves 5, U. Cases adds `tool/case-checker`, the account, docket and held check, `slice/import`, waves 6, C, I | Moves above |
| L157 | U is hypotheses, contradiction, re-evaluation, intent | Adds that U also carries `steps`, `investigation` (with the intake interview, Bob 27 October 2026) and the investigation screens | Spec 08a; spec 11 rule 6a |
| L164 | "the old `inquiry` module stands for Bob's 'investigations'" | "... with `steps` and `investigation` beside it ..." | Spec 08a |
| L854 (§6 "Open") | "Nothing is waiting on a ruling." | One question waits on Bob (public release); the rest is design work, pointing to `OPEN-QUESTIONS.md` part 5. Logged as a factual correction: the statement was no longer true | `RECENCY-VERDICTS.md` |

## 2. The dimensions match Bob's list

| Where | Before | After | Why |
|---|---|---|---|
| L129 | "The dimensions (time, money, law and the rest) are the primary source substrate of meaning" | Names them all: time and events; organisations and people; ties; money; obligations; contracts; analysis; and the four norms. Entities are the axis, not a dimension | §6 items 15, 40, 41, 58, 59; spec 17d (construct 17 names obligations) |
| L133 (figure 2 alt text) | "ten dimensions: time, money, laws and regulations, standards, policies, judgments, organisations, ties, entities and analysis" | Eleven dimensions on the entity axis, obligations drawn as the thread joining them | Same; Capability Ladders §3 via spec 17d |
| L196-198 (substrate table) | "Time"; "Organisational structures, roles, responsibilities, participants"; law row includes `duties`; analysis row "(analysis, named by the canon's capability ladders)" | "Time and events"; "Organisations and people: ..."; new rows **Obligations** `substrate/obligations` from `duties` (proposed) and **Contracts** `substrate/contracts` (new work), both S2; law row without `duties`; "Analysis (Bob, §6 item 58)"; "(the shape all four norms share)" | §6 items 58, 59; spec 17d; spec 17g |
| After L204 | — | New paragraph "Obligations: where they live (a proposal)": the canon's joining thread, the reasons against law, the proposed package and its reads, alternatives for Bob | Spec 17d "Where obligations live" (open; the map's placement a proposal); Ladders §3; 17d rule 23 |
| After L204 | — | New paragraph and table "Contracts": what `substrate/contracts` holds (identity, kind, the undesigned record) and what stays with entities, organisations, time, money, obligations, policies, analysis and `found/id-spaces` | Spec 17g rules 14-18, 49-53 and "Open"; §6 items 71, 77, 78 |
| After L218 (norms binding table) | Table stated without qualification | Note: the table is the map's reading, a proposal; "or a contract" in the standards row is a gap (17g, 17e rule 58); a body's own target is a policy (item 76) | Spec 17g "Not an entry"; §6 item 76 |
| §4 `duties` | target `substrate/law`; note on obligations | target `substrate/obligations`; note says proposed as a package of its own and why | Spec 17d |
| §4 `calculations` | "The canon's ladders name analysis as its own construct." | "Analysis is a dimension (Bob, §6 item 58); a workbook is a calculation with two engines (item 54)." | §6 items 54, 58 |
| §4 `entities` | "every construct hangs its records on" | "every dimension ... including the contract entity kind" | Item 40; spec 17g rule 16 |
| L491 (S2 row) | "organisations, norms, law, standards, policies, judgments, analysis" | adds obligations and contracts, "the norms core", "organisations and people" | As above |

## 3. The assistant's routing

| Where | Before | After | Why |
|---|---|---|---|
| L161 | "The looking that prepares a judgment (finding, pursuing, extracting, checking) can be done by a member or by the assistant" | Work that produces a proposal can be: looking, and in the beta asking, drafting, reading unclear pages, checks and plans, the intake interview, the case's account, the charge-or-rule answer | Spec 11 rules 6, 6a (Bob, 27 October 2026, K5485); `RECENCY-VERDICTS.md` routing row |
| L186 (`kernel/work`) | "how a package asks for looking to be done (find, pursue, extract, check)" | "work that produces a proposal ... looking above all, and the beta's other assistant parts"; routing in the kernel is Bob's, the package and its shape the map's proposal; whether asking, drafting and transcribing pass through it is open design | §6 items 6, 9; spec 11 "Decided by Bob"; `OPEN-QUESTIONS.md` part 5 |
| L285 (catalogue row) | "Ops the interface uses to let a team choose from, and narrow, a catalogue Civicsmith keeps; Bob decides what is listed; members add their own accounts, not entries" | Spec 11's catalogue in full: Civicsmith keeps the list, Bob decides listing; Gate 1 decides which AIs are offered per part, not a member's work; administrator sets, project narrows, member chooses and adds accounts; adapter per provider; unlisted endpoint only through the test flow; latest list reachable whatever the release schedule | Spec 11 "The provider catalogue", rule 48c; §6 item 50 |
| L287 (routing row) | "so that an operation is presented to a member or handed to an AI" | "so that work that produces a proposal is ...; a member's authored act is never routed" | As L186 |
| L297 | "So the contract is a kernel package, `kernel/work`." | adds "(the package and its name are the map's proposal; the kernel placement is Bob's)" | Item 5 |
| L299-308 | "Only looking is routable: finding, pursuing, extracting, checking." Never routed: conclusion, reason, determination, attestation, signature, publication, capture | Says "only looking" was the map author's derivation, not Bob's; a package declares work that produces a proposal; lists the beta parts and the bars on investigating, extracting, exploring; new bullet: whether asking, drafting and transcribing pass through `kernel/work` is open design; failover per item along an owner's ordered list (rules 40-42, 41a), switched-off use refuses, a personal subscription serves only its owner; a draft is never a reason (rule 13); adopting or accepting added to never-routed | Spec 11 rules 6a, 13, 40-42, 41a, 48; `RECENCY-VERDICTS.md` routing, failover and catalogue rows |
| L310-314 (figure 9 caption, alt text, closing sentence) | "Looking may be done ..."; "needing something looked into" | "Work that produces a proposal may be done ..."; failover and adoption and capture in the alt text; "needing work done that ends in a proposal" | As above |
| L416 (rules) | "A package that needs looking done asks `kernel/work` ... Only looking is routed" | "work done that ends in a proposal ... Any work that produces a proposal may be routed; a member's authored act never is", with sources and the open design point | As above |

## 4. Words

| Where | Before | After | Why |
|---|---|---|---|
| Whole map | "group" appears only in §6 item 60, which quotes the rule and names the code identifier `group` | No change needed | §6 item 60 |
| L805, §6 item 50 (**factual fix to a recorded decision**) | "item teams" | "the sets of test items" | A group-to-team replacement had changed "item groups" (sets of test items, `verification/RULINGS-REPORTS.md` L24) into "item teams", which is meaningless; item 60's word rule concerns teams of members, not sets of items. The same error is in spec 11 rule 48b and its Corrections row, and in `OPEN-QUESTIONS.md` L115 (not edited here; see question 9) |
| §4 `provenance-routes` | "Route redimensionion and assessment." | "Route reconstruction and assessment." | A "construct"-to-"dimension" replacement had broken "reconstruction"; the old Purpose reads "reconstructed only from fields the record already holds" |
| L483, L487, L491 (totals by wave) | "the construct contract", "first two constructs", "remaining constructs" | "the dimension contract", "first two dimensions", "remaining dimensions" | §6 item 40 |
| §4 `connection-grammar` | target `kernel/construct`; "construct contract", "everything a construct declares" | target `kernel/dimension`; "dimension contract", "everything a dimension declares" | Item 40; the kernel table already says `kernel/dimension` |
| §4 `entities`, `money`, `explore`, `standards` | "every construct", "table-heavy construct", "proves the construct contract", "four constructs" | "dimension" in each | Item 40 |
| §5 L743, L745 | "one spec per construct", "the construct specs" | Unchanged: the canon's sense of construct, which item 40 keeps | Item 40 |

## 5. Proposals labelled

| Where | What was stated as decided | Label added | Shown to be a proposal by |
|---|---|---|---|
| L52 (eighth revision) | SPLIT-DESIGN's five scopes | "The five scopes are that document's proposal; Bob has not ruled on them." | §6 (no item rules them); specs 01, 10, 12, 17d "Storage scope" |
| L362, L368 | "five scopes"; "in the corpus and meaning scopes" | Proposal, not ruling; what Bob did rule (items 22, 25, 29); "what `SPLIT-DESIGN.md` proposes as" | Same |
| L147 | "the record, not the member, computes what grade it carries" | The map's reading of items 20, 32, 36 | `OPEN-QUESTIONS.md` part 4 |
| L419 (rules) | "No caller of any class, member or machine, has an op that sets one" | Rewritten: Bob's items 20, 32, 36 stated as his; "no op sets a grade" labelled my proposal | Same |
| L172 | Foundations: "No storage, no clock, no words", fleet workers included | The tier's purity is a proposal; the fleet's tier is open | Spec 15 "The fleet's tier" |
| L187 (`kernel/scheduler`), §4 `scheduler` | "one alarm, consumers register"; "One alarm and a consumer registry is right" | One alarm is the map's proposal, one per object `SPLIT-DESIGN.md`'s; registration against the fixed, weighted order open | Specs 10, 14; `OPEN-QUESTIONS.md` part 5 |
| L237 | "The dimension contract widens that registration ..." | Contract and registration are proposals; closed relationship vocabulary against registration is open | `OPEN-QUESTIONS.md` part 5 |
| L245 | "Edges. Words, ..." | "Words (bound to codes here, by the map's proposal)" | No §6 item; spec 05 "To reconcile" |
| §4 `setup-words` | "invert the dependency so packages return codes and words are bound at the edge" | "The inversion is the map's proposal." | Same |
| L406-423 (rules held from the first commit) | A list of rules without sources | A preface: all are proposals; each rule now names its §6 item or is marked "(Proposal)": short contract file, words at the edge, registrations, tests alone, the store check, the dimension contract, the size budget | §6 |
| L297 | `kernel/work` as the package | Package and name proposal, kernel placement Bob's | §6 items 9; L25 ("A proposed eleventh kernel package") |
| L113, L239, L322 (captions of figures 1, 4, 5) | Target shapes stated plainly | Captions say what in each is the map's proposal | As above |
| L301 | "Only looking is routable" | Replaced (item 3 above) | `RECENCY-VERDICTS.md` routing row |

Not relabelled, because §6 records them as Bob's: tables private by default and justified exposure (items 5, 26); the capture gate (item 7); routing in the kernel (item 9); the shared norms core (item 11); storage in SQLite (item 13); the record global and a project a focus (items 22, 29); the write path in the owning scope, recorded as his inclination (item 25).

## For the figures

The second worker redraws these in `figures/build_figures.py` and regenerates the SVG files. Line counts round to the nearest thousand as the figures do now.

**Figure 1 (couplings).** Mark the right-hand panel title as proposed: "Target (proposed): each one turned round". Nothing else changes.

**Figure 2 (chain).** Replace the ten dimension boxes with eleven dimensions on an entity axis:
- Time and events: events, sequences, deadlines
- Organisations and people: structures, roles, people
- Ties: connections between records
- Money: amounts, flows, budgets
- Obligations: who owes what, to whom, by when (drawn as the thread or band joining the other boxes)
- Contracts: agreements a body enters
- Analysis: calculations a finding rests on
- the four norms, grouped under a "Norms" bracket: Laws and regulations (what binds by force of law); Standards (codes set by others: building code, fire code); Policies (stated principles, promises, a body's own targets); Judgments (court, regulator, agency)
- Entities: shown as the axis underneath ("who and what is named"), not as a dimension box
Under "Investigations" the small print becomes "inquiry, steps, investigation"; under "Cases" "publication, bias, account, docket, import".

**Figure 3 (tiers).** Substrate: add `obligations` and `contracts` (and keep `norms`, `law`, `standards`, `policies`, `judgments`, `analysis`, `entities`, `ties`, `time`, `money`, `organisations`, `traverse`). Slices: add `understanding`, `operations` and `import` to the existing list. Edges: add `wizards`. Foundations' caption: "Pure: no storage, no clock, no words (proposed; the fleet's tier is open)".

**Figure 4 (dimension contract).** The "What this buys" box gains a line: "(proposed; depends on whether relationship kinds stay a closed vocabulary)". The example dimension may stay money.

**Figure 5 (two clients).** The scheduler's sub-label "the one alarm" becomes "periodic work". The assistant's lane label "assistant: propose only" stays.

**Figure 7 (build order).**
- Spine: S1 becomes "Time (with local facts), money, traverse · 11K lines". The other spine boxes are unchanged (0: 9K, 1: 76K, 2: 25K, 3: 46K, 4: 19K, 5: 24K, 6: 33K, 7: 20K).
- Heading of the second part: "everything a team needs to reach a sound conclusion and act on it" ("group" becomes "team").
- Before the beta, boxes and dependencies:
  - S2: "Organisations and people, norms core, law, standards, policies, judgments, obligations, contracts, analysis · 26K lines · needs S1"
  - U: "Understanding and the investigation: hypotheses, contradictions, re-evaluation, intent; steps, working material, intake interview · 18K lines · needs S1 and 5"
  - M (new): "Operations and standing intake: monitoring, following, link sweep, task inbox, doorbell, calibration · 12K lines · needs 2 and 7"
  - C (new): "The case's working parts: account and its check, docket and withdrawal, held case check, source disclosure · 4K lines · needs 6"
  - Assistant: "work that ends in a proposal · 31K lines · needs 6" (was "looks and proposes")
  - Action: "plans, filings, escalation · 34K lines · needs 6, S2, C"
  - Case import: "confirm and accept a case · 3K lines · needs 6, C"
  - Distribution: "installer, releases, fleet, required wizards · 14K lines · needs 6"
- Footer: "S2 and U can be built side by side once S1 has fixed the dimension contract. About 406K old source lines are drawn on before the beta; about 14K wait until after. The stewards' service (1K) joins distribution if the beta is a public release (Bob's question)."

**Figure 8 (modes).** RESHAPE 151,293 in 55 modules; DEFER 109,007 in 58. LIFT, REDESIGN, REBUILD and DROP unchanged (60,625 in 32; 66,367 in 18; 32,608 in 9; 15,603 in 6).

**Figure 9 (work routing).**
- Title: "Work that produces a proposal may be done by a member or by the assistant; deciding is always a member's act".
- "Any package" box: "needs work done that ends in a proposal: looking (find, pursue, extract, check); in the beta also asking, drafting, reading unclear pages, checks and plans, the intake interview, the case's account, explaining a charge or rule".
- A small note beside `kernel/work`: "whether asking, drafting and transcribing pass through here is open".
- Member route: "A member does it through the interface". Assistant route: "The assistant does it, in a run a member started; only if enabled, an account can pay (or the work moves along its owner's ordered list, the member asked when the payer changes), and the material is not kept from AI".
- Never-routed line: "Never routed to the assistant: a conclusion, a reason, a determination, an adoption, an attestation, a signature, publication, a capture."
- Bottom line: "... it need not know who did the work."

**Figure 11 (scopes; drawn by `build_figures.py` for `SPLIT-DESIGN.md`).** "group-wide" appears twice (corpus and meaning boxes): change both to "team-wide" (§6 item 60). Add to the figure's title "(proposed)", since the five scopes are `SPLIT-DESIGN.md`'s proposal.

**Figures 6 and 10.** No change.

## Questions for Bob

Each recommendation is mine. Checked against the canon on 17 December 2026: the checked questions, with recommendations changed where the checks required, are in `MAP-QUESTIONS.md`, which supersedes this list.

1. **Is the beta a public release?** Bob ruled on 11 October 2026 that no public release is cut without the stewards' address. If the beta goes to teams outside Civicsmith's own, it is one. *Recommendation:* treat it as a public release and move `stewards` (879 source lines) into the distribution wave. Its grounds and procedure are already settled (§6 items 51, 72), it runs apart from every team's copy, and the cost is small.
2. **Where obligations live.** *Recommendation:* a dimension package of its own, `substrate/obligations`, in S2 (map §2). Keeping it under law would make a duty under a contract, a policy or an order read as a legal duty; putting it in the norms core would tie the one object every dimension attaches to into the norms' storage.
3. **Local facts in the spine.** Item 27 puts time before inquiry, and spec 17a reads local facts as part of time. Moving `local-facts` (1,516 lines) into S1 means it is the one module whose mode changes (DEFER to RESHAPE, provisional). *Recommendation:* accept; the alternative is to place it at the start of S2, which keeps the spine as it was but splits time across two waves.
4. **The twelve modules still after the beta.** None was examined beyond its stated purpose. My recommendation for each:
   - `case-tensions` (980): **before the beta, likely in the spine.** Its Purpose says `publication` calls it inside its own acts (which editions a finding serves, flags when a pinned finding is revised, the attribution level a member chooses). The earlier map missed this dependency; check it when publication's contract is written.
   - `review` (1,727): **before the beta, wave C.** §6 item 69 rules how a review-copy recipient's comment enters, which presumes review copies exist.
   - `case-inputs` (1,602): **decide with action's contract.** Drafted, not in force; it holds the statement's acknowledgements, drafts of what changed in a new edition, and a case's open requests for comment, which action's replies read.
   - `project-stage` (381): **before the beta, wave C.** It owns no table; monitoring and network notices read it.
   - `doc-clean` (1,157): **before the beta, wave C.** It strips metadata when a member's own file travels out in a case, which protects confidential sources (item 32).
   - `retrieval-browse` (1,449): **before the beta**, with find or wave M: "find in this" and browsing are part of reaching every capability through the interface (item 1).
   - `provenance-routes` (1,233): read its requirements before find's contract; the old `retrieval` imports it. Provisionally after the beta.
   - `image-cover` (1,348): after the beta, unless published copies need redaction; spec 13 has a case carry whole documents.
   - `publish-schedule` (682): after the beta; its requirements are a draft for review.
   - `network-notices` (1,408): after the beta; no beta feature rests on it.
   - `translations` (1,027): after the beta.
   - `stewards` (879): question 1.
5. **Asking, drafting and transcribing through `kernel/work`.** Open design (spec 11; `OPEN-QUESTIONS.md` part 5). *Recommendation:* route through `kernel/work` everything whose result is meant to enter the record (drafts, the intake interview's notes, transcriptions of unclear pages, checks and plans), so the proposal label and the keep-away and payer rules are applied in one place; let a plain conversation with the assistant that writes nothing stay in the interface. Settle it when the `kernel/work` contract is written.
6. **A contract that commits a body to a standard** (spec 17g, "Not an entry"; the map's norms table). *Recommendation:* the standard then binds the parties as a commitment under the contract, like a contract's deadline (item 77): a failure to meet it is a breach of the contract, never presented as unlawful unless a law adopted the standard.
7. **The contracts package's own record.** Spec 17g leaves terms, value, period, amendments, renewal and termination undesigned. *Recommendation:* design them with the contracts package's contract, after the norms core, since a contract's clauses may want the same portion-and-force shape as a norm's provisions without being norms.
8. **New wave names.** M and C are my labels. *Recommendation:* keep them; rename freely.
9. **"Item teams" in the specs.** The same mis-replacement fixed in §6 item 50 is in spec 11 rule 48b and its Corrections row, and in `OPEN-QUESTIONS.md` L115. *Recommendation:* correct them to "the sets of test items" in the next spec pass (not done here: outside this change's files).

## Eleventh revision: Bob's rulings of 17 December (items 79-86)

Bob ruled on the eight questions of `MAP-QUESTIONS.md` "as recommended"; the rulings are recorded as map §6 items 79-86. This revision applies them to sections 2 to 4 and the figures. §6 is unchanged. Places are named by section and by row or paragraph, since line numbers moved. All totals were recomputed by script from the §4 rows: 178 modules, 435,503 source and 639,663 test lines, all still accounted for.

### §4 rows

A module moved into the first spine (waves 0 to 7 with S1) changes from DEFER, defined as "not in the first spine", to RESHAPE, provisional, as `local-facts` did; one already LIFT stays LIFT. A module moved after the spine keeps DEFER.

| Module | Before (mode, wave) | After (mode, wave) | Why |
|---|---|---|---|
| `stewards` | DEFER, later; note: dist only if the beta is a public release | DEFER, dist; note gives the listing it polices and the named address (K5298) | Item 79 |
| `case-tensions` | DEFER, later, no note | **RESHAPE**, 6; note: `publication` creates and calls it; its R4 tensions read imports `contradiction` and waits for U | Item 82 |
| `case-inputs` | DEFER, later, no note | **RESHAPE**, 6; note: publishing part (what changed, acknowledgements) in 6, `case-authoring` imports it; open requests and carried outcomes wait for action's contract; its import of `publish-schedule` is cut | Item 82 |
| `project-stage` | DEFER, later, no note | **RESHAPE**, 6; note: `link-sweep` (M) reads it and M comes before C | Item 82 |
| `doc-clean` | LIFT, later | LIFT, 6; note: `case-carriage` imports it | Item 82 |
| `image-cover` | LIFT, later | LIFT, 6; note: published photos are covered copies (spec 13 rule 67; DEC-180); `case-carriage` and `doc-clean` import it | Item 82 |
| `sources` | DEFER, C | **RESHAPE**, 6; note: corrects the tenth revision, `case-carriage` (wave 6) imports it | Item 82; `MAP-QUESTIONS.md` question 4 (an error in the tenth revision) |
| `retrieval-browse` | DEFER, later, no note | **RESHAPE**, 4; note: the old `retrieval` imports it; each kind of browsing lands with its dimension | Item 82 |
| `review` | DEFER, later, no note | DEFER, C; note: item 69 presumes review copies | Item 82 |
| `provenance-routes` | DEFER, later | DEFER, later; note says why it stays (a route marker only; the chain rules are `provenance`'s, wave 1) | Item 82 |
| `publish-schedule` | DEFER, later, no note | DEFER, later; note: optional (spec 13 rule 61); `case-inputs`' import of it is cut | Item 82 |
| `network-notices` | DEFER, later, no note | DEFER, later; note: its weekly seal (R14) is carried into wave C; its lines stay counted under "later" | Item 82 |
| `translations` | DEFER, later | DEFER, later; note adds: provided the word list keeps stable keys from wave 1 | Item 82 |

### §3

| Where | Before | After | Why |
|---|---|---|---|
| "What the beta's features need", lead | "(tenth revision) ... each keeping its mode except `local-facts`" | "(tenth and eleventh revisions)"; eight more placed and one corrected; the mode rule for moves into and after the spine | Items 79, 82 |
| Same, table | `sources` row in C | Rows added: `review` (C); `network-notices`' weekly seal (C); `sources` (6, correcting C); `case-tensions`, `case-inputs`, `project-stage`, `doc-clean` with `image-cover` (6); `retrieval-browse` (4); `stewards` (dist) | Items 79, 82 |
| Stewards paragraph | Stays after the beta, Bob's question on a public release | In the beta, in distribution; runs apart, own database, needs only wave 1 | Item 79 |
| "Twelve modules remain after the beta; `MAP-CHANGES.md` lists them ..." | as quoted | "Four modules remain after the beta", named, each with its reason | Item 82 |
| Before/after-beta sentence | about 406K before, about 14K after; DEFER note on modules moved | about 416K before, about 4K after; DEFER note limited to modules moved after the spine, those moved into it RESHAPE or LIFT | Recomputed |
| Figure 7 alt text | C with source disclosure; stewards outside unless public release | C adds review copies and network notices' weekly seal, drops source disclosure; dist adds the stewards; wave 4 browsing and wave 6 additions named; 416K / 4K | As above |
| Figure 8 alt text, totals by mode | RESHAPE 55 / 151,293 / 234,101; DEFER 58 / 109,007 / 161,948 | RESHAPE 60 / 156,800 / 242,548; DEFER 53 / 103,500 / 153,501 | Five modules DEFER to RESHAPE |
| Totals by wave | 4: 6 / 19,431 / 26,794; 6: 12 / 32,775 / 59,445; C: 4 / 4,104 / 7,202; dist: 6 / 14,296 / 23,835; later: 12 / 13,873 / 20,342 | 4: 7 / 20,880 / 29,113; 6: 18 / 39,338 / 68,869; C: 4 / 4,736 / 8,636; dist: 7 / 15,175 / 24,688; later: 4 / 4,350 / 6,312. Row texts name the new contents; C notes the seal's lines are counted under "later" | Recomputed from §4 |
| Spine and before-beta sentence | spine 263,874 / 397,683; before the beta 406,027 / 593,718; twelve after, 13,873 / 20,342 | spine 271,886 / 409,426; before the beta 415,550 / 607,748; four after, 4,350 / 6,312 | Recomputed from §4 |

### §2

| Where | Before | After | Why |
|---|---|---|---|
| Chain table, Cases row | "the case's account, the docket and the held case check" | adds "and review copies" | Item 82 |
| Substrate table, obligations row | "Obligations (proposed placement, see below)" | "Obligations (Bob, §6 item 80)" | Item 80 |
| Obligations paragraphs | "where they live (a proposal)"; "spec 17d leaves it open"; "I propose ..."; two alternatives left for Bob | Ruled: a package of its own in S2; the `people`-`duties`/`lines` cycle broken by a registered read (obligations depends on organisations); a contract's clause a fifth source kind; side-by-side build once a clause's identity is fixed | Items 80, 85 |
| Contracts table, first row | "its record is to be designed (17g "Open")" | designed with the package's contract, after the norms core | Item 85 |
| Contracts table, obligations row | a contract's deadline as a commitment (item 77) | adds a standard a contract commits its parties to (items 77, 84) | Item 84 |
| After the contracts table | — | The shared shape (instrument, version, portion) lives below both packages, not in the norms' storage | Item 85 |
| Norms binding table, standards row | "... or a contract or the administration itself commits to it" | "... or the administration itself adopts it (a contract's commitment to a code binds its parties under the contract, not as a norm: §6 item 84)" | Item 84 |
| Note under that table | "or a contract" in the standards row is unsettled (a gap) | Settled: binds as a commitment under the contract; a signing is not an adopting act (17e rule 98a); the "whom it binds" read lists contract commitments (17e rule 66) | Item 84 |
| Understanding, "A judgment is never routed" | all proposal work "through `kernel/work`" | looking a package asks for goes through `kernel/work`; every AI call passes the assistant's one seam; the receiving op decides entry | Item 83 |
| Kernel table, `kernel/work` | "... whether asking, drafting and transcribing pass through it is open design" | routes only work a package asks for; a member asking, drafting or transcribing with the assistant from the interface does not pass through it; the receiving op decides entry | Item 83 |
| Assistant table, provider-neutral row | — | adds: every AI call, conversation included, passes the one seam (payer, ordered list, disclosure, estimate, gate, metering) | Item 83 |
| Assistant table, routing row | functions so that proposal work is presented to a member or an AI | "Through `kernel/work`", for work a package asks for | Item 83 |
| "What may be routed", first and second bullets | the beta's parts as package-declared work; "Whether every one of these passes through `kernel/work` is open design ..." | first bullet: work a package asks for, the beta's assistant parts listed; second bullet replaced by "Three properties, each enforced once" (seam; reads through caller-class ops, rules 20, 43; `kernel/work` routes only asked-for work; the receiving op decides, rule 12a, item 53) | Item 83 |
| Same, payer bullet | — | notes the conditions are applied at the one seam | Item 83 |
| Figure 9 caption and alt text | "Work that produces a proposal may be done ..." | "Work a package asks for, which ends in a proposal, ..."; alt text adds the seam, caller-class reads, direct use from the interface and the receiving op | Item 83 |
| Rules list, `kernel/work` rule | "Whether asking, drafting and transcribing pass through `kernel/work` is open design" | the three properties stated; sources add item 83 | Item 83 |

### Status and revision notes

| Where | Before | After | Why |
|---|---|---|---|
| Status paragraph | tenth revision only | adds the eleventh revision, items 79-86, and figures 7, 8, 9 redrawn | Caller's instruction |
| Tenth revision bullets | stewards "Bob's question"; 406K / 14K; `kernel/work` "open design" | marked as the state at that revision, superseded or settled by the eleventh | Items 79, 82, 83 |
| After the tenth revision block | — | New "Eleventh revision" block, five bullets | Caller's instruction |

Not changed: the wave names M and C (item 86); `provenance-routes`, `publish-schedule` and `translations` stay after the beta; figures 2 and 3 (obligations were already drawn as their own dimension and package).

### Figures (`figures/build_figures.py`, SVGs regenerated)

| Figure | Before | After |
|---|---|---|
| 7 | 4: "Find, entities, ties", 19K; 6: "Publication, bias, export", 33K; C: "... source disclosure", 4K; Distribution "required wizards", 14K; footer 406K / 14K and the stewards' condition | 4: "Find, browsing, entities, ties", 21K; 6: "Publication, bias, export, sources", 39K; C: "... review copies, network notices' weekly seal", 5K; Distribution "required wizards, stewards", 15K; footer 416K / 4K, naming the four after the beta |
| 8 | RESHAPE 151,293 in 55; DEFER 109,007 in 58; axis to 150K | RESHAPE 156,800 in 60; DEFER 103,500 in 53; axis scaled to 175K so the longest bar fits |
| 9 | Title "Work that produces a proposal ..."; package box lists the beta's assistant parts; note "whether asking, drafting and transcribing pass through here is open" | Title "Work a package asks for, ending in a proposal, ..."; package box "asks for work that ends in a proposal: looking above all"; note: `kernel/work` routes only asked-for work, a member uses the assistant directly; assistant route adds the one seam and caller-class reads; proposal box "the receiving op decides"; figure 30px taller |
