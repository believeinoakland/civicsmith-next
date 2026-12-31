# Step 3: branch `design/actions`, for spec 16

Read-only worker, 17 December 2026. Branch fetched shallow at `9185526c` (11 Oct 2026). B = branch root; A = `docs/development/actions-design/`. Ruling ids kept here (working record only).

## 1. Documents and standing

| Document | Standing | Read |
|---|---|---|
| B `build/requirements/escalation.md` | In force, approved by Bob 26 Sep 2026. R11-R12 Bob's ruling; R14 `CONSEQUENCES_UNDETERMINED` Bob's; R27-R29 as Bob approved, R29 his addition. R24 "BOB's choice" and "Decided by BOB" (L122-129: stage table, one escalation per determination, paging) are **a BOB session's decisions, not Bob's own**. **Older copy:** main's adds R31-R39 (stop pursuing, cure, override joining, no reply owed) from build sessions, "not yet met"; main read as a diff only | Whole |
| A `DESIGN.md` | Design lane's design, for Bob; rulings govern (L3). §8, §10 "settled by the lane": delegated | Whole |
| A `DECISIONS.md` | D1-D28 Bob's rulings, each quoted; D12-D16, D18 typed in a session and relayed (L18-24). D20 principles, D21-D23 "Read", D26 are lane readings Bob did not object to (L26-32). "H2 settled readings" for Bob to confirm (L37). C1: v0.2 and §9A approved as a whole (L35) | Whole |
| A `REQUIREMENTS-HANDOFF.md` | Lane's proposed requirements; canon governs | Whole |
| A `canon-draft/ladder-ACTIONS.md` | Approved by Bob with v0.2, 11 Oct | Whole |
| A `canon-draft/BIO_Action_v0_2.md` | Identical to main's except status line; spec 16's v0.2 basis holds | Parts |
| A `HANDOFF.md`, `RESUME.md`, `research/S1-synthesis.md` | — | Searched only |

## 2. Escalation, stage by stage (B `escalation.md` R4-R12; core Bob; stage table a BOB-session decision, L125; stages 6, 7 Bob)

Edges a member may take: 1→2, 2→3, 3→4, 4→5, 4→7, 5→6, 5→7, 6→4, 7→4 (L15).

- **Opening (R1).** A member joined in the determination's project opens, reason ≤2,000 chars. Refused: machine opener; determination missing or superseded (main: or void); no norm noncompliant; opener not a participant; one already open or suspended. R29: pre-assembled reason draft, labelled machine work (Bob).
- **1 Documentation.** Entry: opening. Acts: "the published findings and the determination". → 2 when determination live and the act's actor is an office (unheld office still triggers, stated unresolved).
- **2 Notification.** Act: a breach action to the actor's office, attached by a member with reason (R9). → 3 when it has a `sent` entry.
- **3 Clock.** Act: a member-stated clock entry with basis. → 4 on `received` or `no_response`, or earliest pending clock passed; no clock entry → never by time. Main R6: `reply_owed: false` never by time.
- **4 Response Evaluation.** Act: member's evaluation (complied / partial / denied / none) with reason (R10); append-only, latest in force. → 5 and → 7 when latest is denied, partial or none. "Complied" proposes no stage, points to ending (R14).
- **5 Legal Tools.** Acts: breach actions attached with filings or counsel packets; availability listed by tier from profile. → 6 when an attached action is sent; → 7 as stage 4.
- **6 Sustained Attention (R11).** No act; monitoring watches. → 4 on a `received` later than the latest evaluation.
- **7 Political Accountability (R12).** Entry from 4 or 5. Acts: breach actions attached with one of five purposes, each naming a pursued norm. Counterparty checks: elected office, or office with an oversight line. → 4 as stage 6.
- **Advancing (R13):** a member, **with a reason**, only along an edge whose trigger is met (`TRIGGER_NOT_MET`). Declining an edge takes a reason; proposal stays with its age.
- **Ending (R14):** for every pursued norm, a later live compliant determination (same act, or main: a curing act) **and** consequences "addressed"; unrecorded consequences block the end; never reopened.
- **Other states:** suspend/resume (R15); stop pursuing/reopen (main R31, R33).
- **Silent:** no timeline for stages 1, 2, 4, 5, 6, 7 (Design Requirement 7's "defined timelines" met only by stage 3's member-stated clock); no dwell time between met trigger and proposal; no exit from 6 except a new response (L125, BOB session).

## 3. Spec 16 rules wrong, overstated or misattributed

1. **R151** "advances, or declines with a reason": advancing also needs a reason; refused unless trigger met and edge in table (R13). No skipping.
2. **R160** "a breach action joins its determination's escalation": a member attaches it by act with reason, only at stages 2, 5, 7, to one escalation at one stage (R9). Override-sent actions attach only once a member adds a `rests_on` leg naming the determination (main R23).
3. **R153** "any group or individual can start": any member joined in the determination's project, with reason; one open or suspended per determination (R1). Project-membership condition is a BOB-session reading (L18).
4. **R154-155** omit: ending is a member's act, refused while consequences undetermined; a group judging no harm records an assessed part saying so (R14, Bob). "Same act" route still ends (main R14).
5. **R155** "a fix in answer to the notice counts as a cure": in v0.2 rule 19 (approved); originates in D26, a lane reading Bob did not object to. Cure still must be determined compliant and linked by a member.
6. **R123** (hold on "an action, an entry, a case or a project") and **R124** (hold stops scheduled publication): not in v0.2 (rule 12 and D10 say "an action or case"); from main's `action-holds` Purpose (build session). Whether a hold stops scheduled publication is an open defect ("BOB to verify", S1 §D 11, L406). Spec 16 L485 files both as settled by v0.2: wrong.
7. **R3, 35, 40, 55 (fifth kind), 98, 134, 136, 182, 187** originate as lane settlements (DESIGN §10 L198-212), binding only through Bob's whole-document approval of v0.2. Standing right; origin not Bob's words.
8. **Spec L413** "a member advances it": Bob's 30 Sep amendment adds "The protocol never advances itself (Requirement 12)". Correct in substance.
9. **Spec L415, L519** "stage details not read": answered in §2 above.
10. **Settled and open item 7** ("activates") right; H2 reading "activate = the phase opens" still for Bob to confirm.

## 4. Omitted (12 most material)

1. Opening reason required; reason draft offered labelled as machine work (R1, R29; Bob).
2. **Decline to escalate**: a member records with reason why the group is not pursuing a live noncompliant determination now; later decline supersedes, all readable; status read answers escalated / declined / neither (R27, R28; Bob; superseding detail a BOB-session reading, L129).
3. The stage table incl. 6→4, 7→4 (L15).
4. Each stage's entry, acts, trigger (§2).
5. Evaluation as an act: one per response, reason, append-only, latest in force, only at stage 4 (R10).
6. Stage 7 counterparty checks: not elected; no oversight line; profile flag fallback; undetermined stays undetermined (R12).
7. Suspend/resume distinct from stopping: proposals not reported due, clocks keep running (R15). Main R35: suspend/stop wording conflict unresolved, returned to Bob.
8. Every opening, move, evaluation, decline, suspension, end append-only with who, when, why (R18). The machine does none of them (R17).
9. Consequences recorded before an end is possible (R14; Bob).
10. Reads honour sight: an action the viewer may not see is withheld whole with `out_of_view` and meets no trigger for that viewer (R20, R26).
11. Published timeline: openings, moves, attachments, ends, stops, reopenings public; evaluations, declines, suspensions not (main R30, build session). Evidence-seeking actions shown as context, never stage acts (main R32; DESIGN §2.8).
12. No significance, severity, priority, urgency or score; no stage act outside enforcing a pursued norm (R19).

## 5. Contradictions and conflicts

Within branch / with main: branch R14 "same act" vs D5 and v0.2 rule 17 "curing act" (fixed in main R14); branch R23 refuses override actions vs D3 (fixed in main R23); R4 (unamended on main) "published findings" vs D24, D16, v0.2 §3 allowing held and accepted findings (inferred from diff); R15 suspend vs D6a stop, `NOT_OPEN` wording open (main R35); Design Requirement 8 vs D9 on counsel packets; D8 vs DR8 on templates (no court-petition templates; a Brown Act demand at Tier 2; "reported to Bob"); ladder's Amended line cites D1-D24 but content includes D25-D28.

Against Design Requirement 12 (new wording): second-member approval (D27 B, Bob; rule 53); template version approved by a non-sole-author and reviewed by a professional (D8; rules 100, 102); jurisdiction rule confirmed by a second member, a professional at Tier 2-3, drafter cannot confirm own (D8; rules 97-98); joint approval across groups (D16; rule 189); self-benefit ask "a refusal at preparation" (D28b; rule 166); machine refusals of member acts (groundless override refused, rule 38; `TRIGGER_NOT_MET`; non-participant; stage 7 counterparty refusals). Other direction: the override and send-anyway for a contradicted sentence (D2, D18) meet "the one gate is the record's own". Rule 50 conflicts only if the approver is not the author (inferred).

Against "the record is global; a project is a focus": plans belong to a project, one active plan per matter per project (rule 168); opening requires joining the determination's project (R1); reads scoped by project sight (R20, R26); counsel matter is a confidential project (D4; rule 129); member's hidden project holds source role and advocacy text; re-examination reaches project and `arose_from` projects (DESIGN §10); new matter from a response in "same or linked project" (D20); harvest map puts determinations and escalations in project scope.

## 6. Questions for Bob

1. Under the new Requirement 12, do second-member approval, template approval, rule confirmation and joint approval survive, and in what wording?
2. Do the breach override and send-anyway for a contradicted sentence survive "the one gate is the record's own"?
3. With the record global, are determinations, escalations and plans group-scoped? What replaces project membership as the condition to open an escalation, and project sight in reads?
4. Is a counsel matter still a project, or a scope on the global record?
5. Should stages have defined timelines beyond stage 3's member-stated clock (Design Requirement 7)?
6. Does a hold stop a scheduled publication, and may a hold be placed on a project or an entry?
7. Are suspend and stop pursuing both kept; what should `NOT_OPEN` say?
8. Bob's own ruling on the BOB-session decisions spec 16 relies on: the stage table with 6→4 / 7→4, one escalation per determination.
9. Should escalation R4 ("published findings") be amended to allow held and accepted findings?
