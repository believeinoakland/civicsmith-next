# Open questions for Bob

Rewritten 17 December 2026, a second time, under Bob's instruction of that day: where entries contradict, the one entered most recently governs. Six workers dated both sides of every contradiction the verification raised (`verification/RECENCY-VERDICTS.md`), and all 23 specs, the product brief, `PRINCIPLES.md`, the harvest map and `SPLIT-DESIGN.md` were brought to the most recent entries. Each spec records every change, with the earlier and the later entry, in its "17 December 2026, by recency" table.

What is left is in five parts. Part 1 was rewritten again the same day at Bob's request: each place where the canon contradicts itself now shows both versions, how they conflict, and a recommendation.

1. Nine places where the canon contradicts itself and recency cannot settle it, each with both versions and a recommendation.
2. Questions with no entry on one side.
3. Readings applied under recency that rest on interpretation, for Bob to confirm.
4. Places where a later delegated or builder's entry overrode an earlier ruling of Bob's.
5. Gaps and design work.

Each recommendation in part 1 is mine, formed from the whole canon; it decides nothing until Bob rules.

## 1. Nine places where the canon contradicts itself

Each section quotes both versions, says how they conflict, says what the canon gives as the reason for each and what is built, and ends with my recommendation. The first four sections all turn on Design Requirement 12, so its two wordings come first.

**Design Requirement 12, old wording** (Design Requirements v2, April 2026, revised June 2026, lines 360-367):

> Every tool is published with a human-readable explanation of what it does and transparent methodology for how it does it … No tool has authority to approve, reject, or gate any work product or action. No tool is required for participation.

**New wording** (approved by Bob, 17 December 2026; `PRODUCT-BRIEF.md`):

> All tools are advisory, transparent, and optional. No tool, and no person, has authority to approve or reject a member's work or to gate who takes part. The one gate is the record's own: a work product carries only what its evidence supports through reasoning the record can show, and that check is mechanical, the same for everyone, and open to inspection.

Bob's own words that prompted the change (`PRINCIPLES.md` §5): only conclusions and findings supported by evidence through sound reasoning go into a work product; narrative only as bias. "That's a gate." The new wording, including "no person" and "who takes part", was drafted by the previous session from its own reading that the requirement "was written against gatekeepers: no board, no approver, no tool that decides whose work is worthy or who may take part". Bob approved the wording. The reading itself is the session's, not the canon's.

### 1. Who takes part: administrators, project owners, sweeps

The new wording meets three sets of rules, each ruled by Bob before 17 December.

**(a) Administrators invite members and set their capabilities.**

> Capabilities are set by an administrator when the invitation is created and are editable afterward by an administrator. (Membership Architecture v2 §5, confirmed by Bob 26 July 2026)

> An administrator may create a website key … may also enable one reusable join link … with the capabilities the administrator chose. (Bob, 5 October)

**(b) Project owners decide who joins a project.**

> Authority over a project belongs to its owners … whether someone belongs on a piece of work is a judgment the people doing the work are positioned to make and the custodial role is not. (Membership §7, Bob, 26 July)

> somebody who sees the project can ask to be added as a member of the project … which its owners grant or decline. (Bob, 18 September)

**(c) Only a project owner ratifies a sweep or sets a monitoring frequency.**

> (7) a project owner ratifies a sweep, any member drafts one: agreed. (Bob, 2 October)

> a reasoned act by a member owning the source's project (Bob, 1 October, on monitoring frequency)

**How they contradict.** Read literally, "no person has authority … to gate who takes part" forbids all three. An administrator decides who becomes a member and what they may do. An owner decides who joins a project. An owner decides which sweeps run.

**What the canon gives as reasons.**
- Membership is "not a security boundary" and "not a network construct … nothing here crosses a group boundary" (Membership §2). The purposes of membership are a stable name, attribution of consequential acts, declared expertise and project participation (§1).
- The one stated risk of letting people in is "anyone let through can join and see the group's shared work, including people the group is looking into, so sensitive work belongs in hidden projects" (Bob, 5 October).
- The canon does not say roster control is a defence against infiltration. That phrase in the earlier version of this document, and in spec 01, was ours. It is now removed.
- Owner ratification of a sweep rests on the Intake Doctrine. What a group collects unattended is "editorial choice, since what the group declines to hold is the group's decision", and breadth is accountable "exactly when the breadth is the group's ratified policy". The sweep's budget "is a security control".
- What "takes part" originally meant: Design Requirement 3, "Anyone can form a group. No approval exists … This eliminates gatekeeping at the point of entry". And the old Requirement 12, "No tool is required for participation". Both are about taking part in civic work and in the network, not about joining a particular group.
- Requirement 13 expects opponents to "disrupt, co-opt, discredit, infiltrate". The remedies it names are blocking at the individual level, standards that make bad work identifiable without gatekeepers, and the property that "compromising any single group … does not compromise the network".

**Recommendation.** Keep all three sets of rules, and narrow the new wording so it says what it was meant to say. Each group is a voluntary association of people doing work together. It has to be able to say who its members are, because members see the group's shared work, including the people it is looking into, and because every consequential act is attributed to a member. A project's owners have to be able to say who works on a confidential matter, which Bob's same-day item 32 preserves. And a sweep is the project committing the group to collect material in its name, which the canon treats as the group's editorial choice. None of these judges whether a member's work is good enough, which is what the requirement protects against. And none of them stops anyone taking part in civic work: anyone may form a group (Requirement 3), and nothing outside a group decides who is in it.

Proposed wording for Requirement 12, keeping everything Bob approved and adding the boundary:

> All tools are advisory, transparent, and optional. No tool, and no person, has authority to approve or reject a member's work. No one outside a group decides who may form a group or who belongs to one; within a group, membership and project membership are the group's own acts, recorded and attributed. The one gate is the record's own: …

Two consistency fixes follow:
- Spec 10 rule 41b says "a member's adoption of the proposal is the ratification". It should say a project owner's adoption, to agree with rule 19.
- Spec 01's claim that roster control is "the protection against infiltration" had no source and has been removed.

### 2. The breach override and "send anyway" (spec 16, rules 37, 44)

**Version 1** (Action v0.2, approved by Bob 11 October; rules 2 and 3, `BIO_Action_v0_2.md` lines 40 and 42):

> Without a determination, an act asserting a breach may proceed only on one of two grounds, a legal deadline that falls before a determination could be made (cited, with its date) or an imminent irreversible act (what, and when), together with the member's reason; ground and reason are disclosed … an override without a ground is refused … No tool has the final word (Requirement 12)

> one the record contradicts is held back by default and sent only by a member's open act with a reason

Bob chose this pattern on 30 September, choosing it over refusing outright, which he set aside. The design session's reason for keeping it on 9 October was that "an outright refusal would be a tool with the final word, which Requirement 12 and your 30 September ruling rule out." On 11 October Bob asked "Are there circumstances where it's legit that a member claim a breach without a determination?" He accepted the answer that "the legitimate cases are nearly all about time" (a Brown Act demand within 30 days, a vote tonight, a demolition next week) and that removing the override "is the worst outcome for the record: the group still acts, with no trace and no disclosure."

**Version 2** (new Requirement 12): "The one gate is the record's own: a work product carries only what its evidence supports."

**How they contradict.** Version 1 was justified by the old Requirement 12: no tool may have the final word on an action. The new Requirement 12 makes the evidence check a gate, the one gate. If a letter or demand is a "work product", the override lets a member send what the gate would hold, which the new wording forbids. If it is not, the two do not touch.

**What the canon says a work product is.**
- "the publishable member of the family: the thing a group hands to someone else to make a case, analyze an issue, or present a thesis" (Technical Architecture §4).
- The Functional Architecture lists "work products, publications, escalations, communications" as separate outputs.
- The Investigation document (Bob, 9 October) refuses a contradicted sentence in a case's account outright: "Lying is not bias."

**Recommendation.** Treat the two halves differently.
- **The override for a missing determination stays.** A letter, demand or filing is an outward act, not a work product in the canon's sense. The grounds are narrow (a cited legal deadline, or an imminent irreversible act), disclosed, and refused when absent. Removing them would push urgent action outside the record.
- **"Send anyway" for a sentence the record contradicts should go.** A contradicted sentence is not a premise awaiting proof. The record shows it to be false. The canon already refuses it outright in a case's account ("Lying is not bias"), and an outward letter carrying it is where the group is "most exposed to a defamation claim". The new Requirement 12 is the right place to make the evidence check final for statements of fact, whatever the medium. The member can still send their own words as opinion or question, which are never flagged.

This reverses Bob's ruling of 9 October on the second point. That ruling rested on the old Requirement 12, which the new wording replaced.

### 3. Gate 1's private answers and "transparent" (spec 11)

**Version 1.** Bob, 19 October 2026 (`lane/ai-design` PROCESS §1):

> Those tests must be run under Civicsmith control, with no opportunity for the results to be gamed.

The drafts that implement it keep "a private part (expected answers, held by Civicsmith only)". Runs for outside teams use "the synthetic bank only, whose answers stay with Civicsmith", and items exposed in a bundle "are rotated out".

**Version 2.** Requirement 12, old and new: every tool has "transparent methodology … accessible to anyone", and the one gate is "open to inspection".

**How they contradict.** A test whose expected answers are secret is not fully open to inspection. A test whose answers are public can be trained or tuned against, and then it proves nothing.

**Recommendation.** Transparency of method, not of the live answer key. Publish:
- what Gate 1 tests and why (the item groups, including restraint and "civic work not refused");
- the scoring code and the thresholds Bob sets;
- every result per part, with its interval;
- the retired items with their answers, as they rotate out;
- the real-matters set once it exists, which Bob already ruled becomes a standing check shown to groups.

Keep only the current challenge items' answers private. This is how examinations stay honest while being accountable. It meets both Bob's "no opportunity for the results to be gamed" and "transparent methodology". Gate 1 also does not gate a member's work. It decides which tools Civicsmith offers, which is the catalogue Bob decided Civicsmith keeps.

### 4. The stewards' power to withdraw shared services (spec 15)

**Version 1** (Action v0.2 rule 21, approved by Bob 11 October):

> Anyone may report abuse of Civicsmith itself (fabricated evidence, harassment, impersonation) to Civicsmith's stewards, who may withdraw shared services (shared profiles, the template library, a public listing) and never edit a group's record

Bob also ruled the service's "remedies limited to withdrawing shared services", with stewards named by him and "a public register of withdrawals … the affected group told where a contact is known" (11 October). He asked for this because "with powerful capabilities released for all to use comes the risk that those powers may be abused". The session's reason: someone "named or acted against by a group has nowhere to turn but the group".

**Version 2.**
- Requirement 1: "Administrators are custodians of shared infrastructure, not authorities over the network's content, direction, or work products."
- Requirement 4: "No review board. No approval process."
- Requirement 10: work products in the directory "appear without pre-approval … Flagged entries remain visible but are marked as flagged, preserving the no-gatekeeper principle".
- Requirement 9: "No automated system removes content without community review."
- New Requirement 12: no person may "reject a member's work".

**How they contradict.** Stewards can withdraw a group's public listing and a member's contribution to the shared template library. The requirements say nothing is removed by an authority and flagged material stays visible.

**What is built.** The `stewards` requirement allows four kinds of report, including "other". The steward dismisses or withdraws, with a reason. A withdrawal stands until a steward reinstates it, and nothing touches a group's record. There is no appeal.

**Recommendation.** Keep the stewards, with three changes that bring them under the requirements.
1. Their reach is Civicsmith's own shared infrastructure only: the shared template library, shared profiles, and the "Teams at work" listing on civicsmith.org. That is exactly the custodial role Requirement 1 allows, over shared infrastructure, not over a group's content. Nothing a group holds in its own copy is touched. A withdrawn template stays in its author's copy.
2. Work products in the believeincities.org directory follow Requirement 10: flagged and left visible, never withdrawn. Spec 15 should keep the two directories apart, as the canon does.
3. Add what is missing: the reason for each withdrawal published in the register, the "other" ground removed (grounds should be closed: fabricated evidence, harassment, impersonation), and a request for reconsideration decided by a steward who did not make the withdrawal.

With those, a withdrawal is the custodian of a shared service refusing to carry abuse. It is not a rejection of a member's work.

### 5. The producing group: "whatever a caller wrote" or "a caller's own statement is kept" (spec 03)

**Version 1.** State Rules Consistency v1.5, amendment of 21 September 2026, lines 1800-1801:

> Every default and every stamp reads it and nothing else: every document the plane CREATES carries it as `group:` in its bytes, whatever a caller wrote

**Version 2.** The same amendment, decision (c), lines 1817-1818:

> 3. **Nothing recorded (decision c).** A write that must name its producing group is never given a default. A caller's own statement of its group is kept as the caller's, exactly as before; a creation stating none ... [is] refused by name

**How they contradict.** Read as written, version 1 says the plane always overwrites whatever group a caller states, and version 2 says a caller's statement is kept. Both were decided on the same day by a session under Bob's delegation (decisions (a) and (c)). Bob ruled only the premise, that there is no migration (lines 1791-1795).

**What the canon says each is for.**
- Version 1: the group "is in signed bytes and a redeploy must not be able to move it". A hard-coded literal had put the wrong producer into other groups' signed records (lines 1788-1793).
- Version 2: when the store records no group, a write is never given a default, so no wrong group is invented.

**What is built.** `promotion` R13 does both, in turn: "A creation takes the instance's recorded producing group ... With no recorded group, the document's `group`, else the envelope's, is kept, and a creation stating none is refused." The interface tests check the same split, and `instance-setup` R1-R4 (approved by Bob, 26 September) gives the plane one reader, `producingGroup()`, which reads the store only.

**Recommendation.** This is not a real conflict; the text reads as one only because version 2's heading carries its scope. Version 1 governs whenever the store records a group: the store's value is stamped, and a caller cannot override it. Version 2 governs only when the store records none: the caller's statement is kept, and a creation stating nothing is refused. That is what was built and tested. Spec 03 should state the rule in that order, as one rule:

> A document the plane creates carries the store's recorded producing group, whatever a caller wrote. Only where the store records none is a caller's own statement kept; a creation stating none is then refused.

In the new architecture, a store that records no group should be possible only before the founder claims the copy. I would make the second branch an install-time state, not a running one.

### 6. How far the constrained-endpoint rule reaches (spec 03, rule 57)

**Version 1, wide.** Technical Architecture Decisions v10 §10.4, lines 1159-1161:

> It is the plane's own boundary today — the criteria below are what an operation must satisfy to exist at all, whatever runs it.

**Version 2, narrow.** The same section, lines 1163-1165 and 1180-1183:

> A constrained endpoint takes no authoritative input from its caller. Everything it acts on comes from the store ... An endpoint is admitted to the registry only if all of the following hold ... No content, no commands, no caller-supplied value that becomes state.

**How they contradict.** Version 1 makes the criteria apply to every operation. Read that way, no operation could take content from a caller, and a member's commit could not exist. Version 2 applies them to one kind of endpoint: the kind an outside caller may trigger without being a member.

**What the canon says each is for.** Corruption by invocation becomes "structurally impossible": the call is "a doorbell, not a delivery", because "a web-app URL is effectively a capability token" (lines 1171-1177). And "the moment an endpoint ingests content ... it is a backend" (lines 1209-1210).

**What is built and what came later.**
- The plane accepts content that members author, through commit and promotion: `record-core` R44 records fields "as the caller gives them".
- Membership Architecture v2, which governs over §10.4 on tokens, says record integrity rests "on store-authoritative semantics (content addressing, base-sha CAS, append-only history, the gate, signature-gated publication) and not on identifying callers" (lines 85-90).
- The Technical Architecture document's own banner says a decision stated as a general rule is live and a named mechanism is archived (line 16).
- The doorbell (Intake Doctrine §2a, 24 September) takes an outside caller's material into an inbox, "never an act", and never into the record.

**Recommendation.** The narrow reading. The wide sentence was written when every operation was meant to be a triggerable endpoint; it cannot coexist with members' commits, which the canon requires everywhere. The rule the canon actually relies on is this:

> An operation reachable by a caller who is not an authenticated member takes no caller-supplied value that becomes record state. What such a caller sends is material held in an inbox, never an act, until a member acts on it. An authenticated member's act may carry content, and is held to the record's own checks (content addressing, compare-and-swap, append-only history, the gate).

That keeps the safety the wide sentence wanted (no outside caller can write state) without forbidding members' work. In the new architecture it belongs in `kernel/ops` as a property of the caller class, not of each endpoint.

### 7. A workbook's identity (spec 17f)

**Version 1.** Capability Ladders (5 October 2026), line 122:

> *One `CALC-` object with two engines* (recipes, workbooks), one leg kind, one grade rule, one way of being carried in a case

Bob's ruling of the same day (`build/rulings.md` line 1450): "Calculation: one construct, two engines (recipes, then workbooks)".

**Version 2.** `build/requirements/workbooks.md` (5 October, drafted under delegation): a workbook is "keyed by its capture sha and project" (line 15), and, in its Suggestions (line 73):

> there is no new id prefix. Whether a workbook should also be a `CALC-` (one construct, two engines) needs `calculations` to accept a second engine, which its draft rules out. BOB's.

**How they contradict.** Bob ruled one construct with two engines. The workbook requirement gives a workbook its own identity, keyed by its capture and its project. It defers being a `CALC-` because the calculations draft had no room for a second engine; `calculations` says the workbook path is "never added here".

**What the canon says each is for.** The Ladders: never "add a second engine or a second object for one idea" (line 43). The workbook requirement's reason is order of drafting, not principle.

**What is built.** Workbooks are keyed by capture and project; R1, R2, R20 and R21 are not yet met. A case carries a workbook row, and case import keeps a workbook row "not recreated".

**Recommendation.** Version 1. It is Bob's own ruling, and version 2 does not oppose it; it defers. The two-identity form is an accident of the order the requirements were written in. In the new architecture, `substrate/analysis` should hold one calculation object (`CALC-`) with an engine field (recipe or workbook). A workbook calculation cites its captured file by content address. Its key is not the project, because Bob's decisions of 17 December make calculations group-wide with the project as their focus.

### 8. A combined measure, or a score (spec 17f)

**Version 1.** Bob, 5 October 2026 (`build/rulings.md` line 1475, "I agree with your recommendation"):

> Ruled: a combined measure with a stated formula is a computed fact (analysis, K1471)

The same ruling amends two earlier decisions to read: "one composed score allowed as a signal or a declared formula, never as a grade".

**Version 2.** `build/requirements/calculations.md` R17 (same day, under delegation):

> A recipe composing several measures into one score, or a measure across mixed kinds of link, is refused `SCORE_NOT_A_FACT` (K1471, K1473).

**How they contradict.** Version 1 allows a combined measure with a stated formula. Version 2 refuses any recipe that composes several measures into one score, and cites the very rulings that allowed it. The contradiction starts in Bob's two rulings of that day:
- The first (line 1473) lists as forbidden "a score standing for a judgment ... one composed score across measures".
- The second, the one in version 1, then amends that to allow a composed score as a signal or a declared formula, never as a grade.

**What is built.** The calculations code refuses more than one quantity only for a ranking: "several measures composed into one figure are refused". Members are told "blended measures, can't order it".

**What bears on it.** "The measures map's rule 'never one combined score' stands for grades" (Bob, 5 October). And "no score column standing for a judgment; fact-based rankings are analysis" (Ladders line 1170).

**Recommendation.** Version 1, with its own limit. Bob's later amendment on the same day is the more specific entry. R17 was written from the earlier wording and over-reaches. The rule:

> A measure composed from several measures is allowed when its formula is stated and each input is cited; it is a computed fact, shown with its formula. It is never a grade, never stands for a judgment (no "risk", "corruption" or "performance" score), and never orders people. A composite across different kinds of link (money and ties, say) is refused, because no stated formula can make those commensurable.

That keeps what both sides protect. Analysis is not devalued, which was Bob's point ("they not be ignored or devalued as signals"), and nothing becomes a covert judgment. The built refusal on rankings stays for rankings of people.

### 9. The domain's fourth verdict (spec 13)

**Version 1.** Publication v0.1 §7 point 3, lines 616-619:

> RULED 2026-09-23 ... The verdict set has a FOURTH value, `undetermined` ... The domain is NOT shown while its verdict is `undetermined`, and members see the undetermined state stated as such, never as `absent`.

**Version 2.** The same document, build note of the same day, lines 657-659:

> Not ruled, and chosen provisionally: the fourth verdict, the file's path and format, and which address the file must name.

**How they contradict.** One says the fourth verdict is ruled; the other, the same day, says it was not ruled and was chosen provisionally. The ruling was a session's under Bob's delegation; the build note is a worker's. Git cannot order them within the day.

**What came later.** `instance-setup` R8, in a file Bob approved on 26 September and amended on 3 October, states `undetermined` "when ... the fetch does not complete ... An `undetermined` is never recorded as `absent`." The file's path changed later (`civicsmith-group.json`, falling back to the old name).

**What bears on it.** "Undetermined is a first-class answer: it 'must be stated', and 'never appears without its reason'" (System Design §1). And "'Undetermined' is one component ... with a mandatory 'because…' line" (Bob, 29 September).

**Recommendation.** Version 1, and it is no longer a same-date question. The 26 September approval and the 3 October amendment of `instance-setup` R8 are later entries, and they carry the fourth verdict as a requirement. It is also the only reading consistent with the canon's treatment of "undetermined" everywhere else. Spec 13 should cite R8 and drop "provisional". The file's path is settled by the later change; which address the file must name should be checked against R8.

## 2. Questions with no entry on one side

These are not contradictions: nothing in the canon answers them. They need Bob's word or design.

**2.1 What publication opens.** A published case carries all its evidence and reasoning (#30), and a source's identity stays withheld (#32). Does publishing also open the rest of a hidden project's thinking: lines ruled out, hunches cleared, notes? No entry says.

**2.2 Is analysis a dimension?** The brief and the map treat it as one. Bob's wording of 17 December names time, money, organisations, ties and the four norms "and the like". If it is one, it comes before the beta; the map already proposes that.

**2.3 Contracts.** Bob's definitions put promises and covenants with policies and say nothing of contracts. Is a contract a law-like binding, a policy, or neither?

**2.4 The word these documents use.** Members read "team" (Bob, 15 October); identifiers keep "group". These design documents still say "group". Which should they use?

**2.5 Rulings asked for and never given.**
- Things mentioned are left unfenced at the meaning-level frontier (09).
- The "no single credence score" ruling said "Bob may overrule"; no answer was recorded (07).
- Confining a minted credential to scratch (15).
- The refusal sentence for an escalation that is not open was returned to Bob and never adopted (16).

## 3. Readings to confirm

These were applied, but they rest on a reading of an entry rather than its words:

- **"Actions are based on cases"** (Bob, 16 December) is read as: an action rests on a case that is published, checked and held, or accepted from another group. Plans may still be acted on before publication. The consequence is that evidence-seeking acts made before any case exists (records requests, requests for comment) become investigation steps (16 r12a, 08a r13a).
- **"Bias factored out of the published case"** is read as excluding marked framing from a case's text. 08a r53 is now confined to drafts and working products, and 13 r47 is withdrawn.
- **The lowest grade is D**, for declared relations walked in exploration (06, 07, 17b).
- **Requirement 6:** Bob's ruling of 5 October ("acts, positions, ties and financial interests"; "documented act, tie or interest" for people outside a role) was applied over the Investigation document of 9 October, which cites it. By strict date the later summary would win.
- **Norms:**
  - Accounting, audit and accreditation codes count as standards ("and the like").
  - A body's own target is a commitment, so a policy.
  - A non-government body's policy is a norm only where it acts as or for an administration.
  - 17e r121a: a published case carries the confidential policy passages it rests on.
- **Government sites read automatically** (Bob, 5 October) is applied as an exception to "unattended fetching only from a member's standing intent". How they are scheduled is not stated anywhere.
- **"Surfaced item"** is the new name for the old `focus` record type, because "focus" now means Bob's sense. The name is the applier's choice.
- **16 r97:** a jurisdiction rule applies with its cited primary source; others' confirmations are recorded as disclosure. The wording is inferred.

## 4. Later delegated entries over Bob's earlier rulings

Applied under the rule; listed for Bob to see.

| Matter | Bob's earlier ruling | Later entry, by whom | Where |
|---|---|---|---|
| Third notification class | "Signal" (1 Oct) | "Status" (design session, 5 Oct) | 10, 12 |
| Who sets a project's bar | An owner (1 Oct) | Any member joined to the project (session, 12 Oct) | 08 r73b, 13 r23 |
| A hunch as a leg | "Never legs" (5 Oct) | Held as a leg, inert and named (builder, 26 Oct) | 08 r90, 07 |
| Money detectors | The machine runs them; a member may switch them off (5 Oct) | Off until a member switches them on (session, 6 Oct) | 17c r57 |
| Expunging and history | Ratified doctrine: removed from live state and history (18 Jul) | Never from history or manifest (builder, ≤8 Oct). Unlawful bytes may stay in history | 02 r129, 03 r82-83 |
| Administrators "and only those" | 26 Jul | Further powers, one from a session (false-alarm gate, 5 Oct) | 01 r26 |
| Capture-request addresses | "A public address under the question" (26 Sep; delegating capture, 6 Oct) | Held addresses only (session, 7 Oct) | 02, 11 r7 |
| API keys | "Do NOT add API support until subscription support fully running" (14 Oct) | Supported (session, 27 Oct), resting on Bob's own words of 21 Oct | 11 r42d |
| Holds | Action v0.2: on an action or case (11 Oct) | On an action, entry, case or project; stops scheduled publication (sessions, 11 and 26 Oct) | 16 r123-124, 14 |
| Task routing | Manager, then administrator | Extra steps through the projects a document bears on (sessions, 10-25 Oct) | 14 r59 |
| Intake Doctrine on unattended captures | Ratified on Bob's word | Two delegated requirements | 10 |
| Distribution details | — | Level names, region picker, test key, figures shown unmeasured (sessions, Oct) | 15 |
| Stage 7 counterparty checks | Bob's ruling | Amended by a builder | 16 |

Also found: two sets of rulings that the specs had credited to Bob (07: 23-24 September; 01 r114) were made by sessions. And "nobody, member or machine, sets a grade" is the harvest map's proposal, which the writers' brief passed on as Bob's wording. Every spec now quotes his own items 20, 32 and 36 instead.

## 5. Gaps and design work

None of these is a contradiction. Each spec lists its own under "Settled and open". The ones that shape contracts:

- **Storage and scope.**
  - Where group-scoped records that name a project as their focus are stored, and what replaces project membership for sight: plans, determinations, escalations, tasks, money trails, calculations.
  - Whether a write that spans scopes, such as a hold check with a purge, is atomic or a recorded sequence. Bob's item 25 is an inclination.
  - One alarm or one per object.
  - Registering consumers against the fixed, weighted registry order.
  - A closed relationship vocabulary against registration by dimensions.
- **Grades.**
  - How a dimension fact's two-part grade (assertion and ends; reading and parties) feeds a leg. `strength` lists no leg kind for them.
  - How a confidential source's lower grade is computed.
  - Whether a received capture's authored letter fits item 20.
  - Whether a calibration's cap letter must be computed.
- **The capture gate.**
  - What counts as a releasing verdict; encrypted and unscannable files.
  - Release in a group of one.
  - A safe view before a verdict.
  - Any bound on how long use waits.
  - Whether a restricted tier now exists.
- **The assistant.**
  - Whether asking, drafting and transcribing go through `kernel/work`.
  - Which draft kinds count as generated justification.
  - Whether a published case discloses AI use.
  - One catalogue contract for AI and file safety, or two.
- **The beta.** None of the map's "later" placements is Bob's; all are proposals. Everything the beta's features need moves before it: monitoring, tasks, steps, investigation, docket, case check, calibration, local facts. The open point is whether the beta is a "public release", which would bring in the stewards' contact address.
- **Smaller gaps.**
  - Root of trust.
  - Who may purge.
  - Stage timelines beyond stage 3.
  - The five absence terms, which are named but never listed.
  - Who owns a person's ties.
  - Where obligations live.
  - What kind of thing a regulator's decision is.
  - Members' exact labels for norms.
  - Level-2 region choice.
  - A question concluded both outside a project and by a project.
  - Whether a case is one object or several.

## What was not checked

- Module code. Every "built" claim rests on status lines.
- The K-entry texts cited from the Capability Ladders' summaries were not each read in `build/rulings.md`.
- Two of the 27 October rulings (provider terms and the Civicsmith-run issuer) are cited but absent from the branch's rulings log, which ends at K5490. They were applied from the branch's decisions file.
- The queue's producer requirements and the task inbox grammar are unread.
