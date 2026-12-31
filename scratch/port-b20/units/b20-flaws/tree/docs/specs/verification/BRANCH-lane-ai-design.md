# Step 3: branch `lane/ai-design`, for spec 11

Read-only worker, 17 December 2026. Branch fetched shallow at `0db6ea9e` ("spun down", 28 Oct 2026). B = `build/plan/lane-ai-design/` on the branch (38 files; main holds 5). Ruling ids kept here (working record only).

## Main finding

Spec 11 rests on main's summary `build/rulings-product/ai.md`, which main itself shows stale on two points: **failover** (`ai.md` L6 "refuses, never moving on" vs Bob's "Failover versus K2352: allowed", `build/rulings.md` L4417, K4421) and **the four AI policy choices** (`scope.md` L6 "never raised" vs Bob's answers in K4421, K4443).

## 1. Standing at spin-down

- The lane claimed every draft "READY for PLANNING", final against Bob's answers AI1-AI16, nothing open (`B/HANDOFF.md` L9-14, L103-104). Every draft header: "Not a ruling", "not in force". Planning folded only A43-A47; A48-A61 never folded (L16). **The design was never adopted.**
- **Bob's own words** (`B/DECISIONS.md` AD1-AD58, L6-77, 17-27 Oct): AD1-AD42 (17-21 Oct) are on main as provisional K4421, K4443, K4464; Bob: "for now ... bound to evolve" (AD2 L8); privacy checks "For the time being, as we gather experience" (`B/REQUIREMENTS.md` L160). **AD43-AD58 (27 Oct) cite K5459, K5475-K5494, none of which is on main** (main's `rulings.md` ends at K5420); inferred recorded only on an unread branch: **unverified**. Most 27 Oct answers are "as recommended", "A" or "B": the substance is the lane's option text. AD44, AD45 came by a session's relay: second-hand.
- Bob's answers to AI1-AI16 (`B/QUESTIONS-FOR-BOB.md` L54-119; `QUESTIONS-AI12-AI16.html`): AI1 B (Gate 1 opens a part to members; real matters become a standing check); AI2 A (beta offers built parts plus intake interview, case's account, charge-or-rule answer; investigating, extracting, exploring stay behind their bars); AI3 A (ask member only when payer changes); AI4 A (Cloudflare credits paid: keep answer, tell admins, stop account); AI5 A (personal subscription must be on team's allowed list); AI6 (re-test with monthly cap; admins may switch off, queue reminder); AI7 B (a standing rule lets Civicsmith narrow an AI's status); AI8 (results page shows every tested AI; active six months, statistically joined); AI9 A (cut-off copy keeps last list, says it is old); AI10 B (each requirement separately); AI11 B (shared account on any project the member joined); AI12-16 as recommended, riders on AI14 (member may wait first) and AI15 (terms optional reading).
- **Delegated, not Bob's:** K5457 (a session decided every "For BOB" point as recommended, HANDOFF L32); K5490-K5492 and wait lengths 5/15/60 min (a session, L82-98); `B/RULINGS-FOR-BOB.md` §2 (L21-31) six reconciliation lines drafted by the lane ("none needs Bob"), never recorded on main, **one sets aside K3347**; packaging, order, formats (§5 L45).
- Requirement files: `REQUIREMENTS.md` L3 "not rulings ... working bar"; `AI-PROVIDER-`, `BOUNDARY-`, `SUITE-`, `UX-REQUIREMENTS.md`, `WAY-THERE.md`: "Nothing here is code or a ruling", Bob's items marked [Bob].

## 2. Spec 11 rules the branch shows wrong, overstated, superseded or misattributed

- **R41** ("never passes the act on") **superseded** (Bob's "Failover ... allowed", on main): at its limit an account refuses unless its owner declared an ordered list; work moves along it only at a step boundary, only for limit, outage, lapsed AI, capability gap, credential failure or the member's own switch; a use its owner switched off always refuses; another owner's account joins only by that owner's opt-in (off by default); member asked when payer changes (AD36, AD37, AD45; `draft-ai-accounts.md` R11 L30, R50 L64, R62 L86).
- **R46** ("nobody sees another member's spending") **wrong per AD43** (unverified K5459, L72): paying team or project owners see each member's use; `draft-ai-use.md` R27 L121 limits it to team and project accounts; own account private.
- **R48** (gated on Civicsmith's real test investigations) **superseded per AD44** (relayed): a part reaches members once the chosen AI passes Gate 1 (synthetic, scored by code); real-matters set becomes a standing measure, below its mark the part is withdrawn for that AI only (`draft-run-rules.md` R19 L9, R37).
- **R45 understated:** disclosure per provider and host, including after a hop; the step waits; non-interactive run waits too (AD14; accounts R51 L65).
- **R40 and Terms "Account" outdated:** an owner may hold several accounts in an ordered list; each has a means: gateway, sealed, reference, issued or none (R40 L48, R41 L49).
- **Catalogue text** (S11 L167 "administrators and members choose, and add to the list") **wrong per lane design:** catalogue closed, signed by Civicsmith; Bob decides listing (AIR33 L119); no team copy can list an entry (catalogue R47 L95); a team's own endpoint only via the test flow (AD10); members add their own accounts where the team permits.
- **Open "four AI policy choices ... not to be raised"** (S11 L187) **superseded:** Bob answered: connecting AD26; jurisdiction AD31 revised by AD34 into check P7; free tiers AD21; subscriptions AD27-28.
- **Open "provider terms on an application holding a customer's key"** came from the lane, not canon; answered by gateway-held keys (AD30) and terms as optional reading (AD57).
- **Standing row** ("provisionally agreed, not ruled; through a report") overstated as open: direction is Bob's, provisional; AI1-16 answered; design exists as READY drafts nobody adopted. HARVEST-MAP L285 "boundary design not started" is false.
- **R6 "four roles, and no others"** vs Gate 1's six parts (ask, draft, read, transcribe, run, account; `draft-assistant-screens.md` L9-16); beta excludes investigating, extracting, exploring (AD50). Inferred: most of the beta assistant falls outside Find, Pursue, Extract, Check.
- **"The one drafted text allowed"** (S11 L163) vs many draft kinds (own_words, translation, infraction draft, bearing draft, status report, group description; screens L12). Inferred tension.

## 3. Omitted (12 most material; all lane drafts READY, not in force; Bob's words provisional)

1. Closed catalogue: entry = (model, host); host pinned, other host refused (catalogue R4-R6, R30 L59); offered only if listed or on watch, passed Gate 1 for the part, and meets every check in force.
2. Lifecycle listed → watch → lapsed → retired by signed advisories; leaving the list never alters past results; omission is not retirement (R24-R27); a standing rule may narrow, adding stays Bob's (AD49; issuer R7 L26).
3. Gate 1 (`draft-ai-gate.md`): groups G0-G9 scored by code against private answers (G4 restraint; G9 civic work not refused) (R4-R5, AD14, R30); verdict per part with Wilson intervals (R33-R36); thresholds ship empty, Bob sets after measurement (AD13, R34); reasonableness reading outside every verdict (R40).
4. Privacy and origin checks P1-P7: team administrators lock; a project's tick binds work in the project; a member ticks their own; bind every account incl. personal subscriptions (AD32-AD35; accounts R52-R55).
5. Accounts: API keys and subscriptions both supported (AD17); plan scope enforced (R42); personal subscription member-only, never a hop target (AD27-28; R47-R48), on team's list (AD47). Bob's "Do NOT add API support until subscription support fully running" (K3347; main `build/plan/archive/T49.md` L15; `ai.md` L6) was set aside by the lane itself (RULINGS-FOR-BOB L23), never by Bob.
6. Credential means: key entered through Civicsmith's screen or the dashboard (AD30; R43-R44); payer checked against gateway log every call; credits payment stops the account until cleared (AD46).
7. Routing and hops as R41 above; `LIST_EXHAUSTED` names who can act (R50); provider down offers "wait then switch" at 5/15/60 min (AD54; delegated wait lengths).
8. Cost: estimate before, actual after, "not measurable in money" (never 0) where no figure (AD53; ai-use R10, R11, R21); provider-side limits count as limits (R18-R19); thresholds, alerts (R23-R24); re-test cap and switch (AD48).
9. Run record: each segment and hop records AI, account, payer change; "How this run went" read; machine label names AI display name, provider, model version (run-record R101-R104).
10. Refusals: named codes with words by key (AI use switched off, no entry offered, payer not verified, personal subscription level, means not allowed, opt-in missing, recipient notice due, part not passed, part withdrawn); unreadable state fails closed; errors classified; never silently degrades.
11. Free tier that trains on content needs an accepted warning recorded with its version (AD21); terms optional reading with notice of a dated change (AD57).
12. Signatures and issuer: own namespaces and key list signed offline (`draft-signatures.md` R49-R56); `ai-issuer` is a Civicsmith Worker on Civicsmith's account, publishes the list, receives sealed bundles it cannot open, keeps no requester log (AD58); results library active six months, team names private (AD55); stale-list behaviour (AD56); opt-in content-free health counts (AD38).

## 4. Conflicts with the 17 December decisions and Design Requirement 12

- Named non-member: consistent (machine credential cannot hold an account; aicredential serves only the Worker's principal).
- **Only looking routed: in tension.** The beta's parts ask, draft, transcribe, account are not looking. Inferred: `kernel/work` as specified cannot carry most of the beta assistant.
- Result is a proposal: consistent. Several providers, Anthropic one: consistent.
- **Group chooses from a catalogue: partly.** The list is curated by Civicsmith, decided by Bob; central authority sits uneasily with DR1 (no central authority) and DR14 (no single point of failure); AI9 softens. Inferred.
- **DR12:** optional, met. Gate 1 mechanical but its answers and transcripts are private (ai-gate R2; AD15), so **not open to inspection**. Gate 1 and listing gate which tools a group may use, not its work: likely outside DR12's "gate" (inferred), Bob to say.
- HARVEST-MAP L352 (one catalogue contract for AI and file safety): the AI catalogue carries far more; inferred poor fit.

## 5. Questions for Bob

1. K3347 "Do NOT add API support until subscription support fully running": does it still bind? Later words imply API keys (AD17, AD24, AD26, AD30) but he never set it aside. His note forbids asking again: put it as a reconciliation to confirm.
2. Do the provisional 21-27 Oct answers become the new repository's rules?
3. Are K5475-K5494 accurately his (absent from main; AD44, AD45 relayed)?
4. Does a centrally decided catalogue and Civicsmith-run issuer fit DR1, DR12 and "chosen by the group"? May a group add a provider beyond the test flow?
5. Does Gate 1's private answer bank satisfy DR12's "open to inspection"?
6. Are ask, draft, transcribe and the case's account routed through `kernel/work`, or outside it?
7. Spec 11's "four roles" and "one drafted text" vs six parts and many draft kinds.
8. Correct main's stale `ai.md` / `scope.md` lines (history only now) and spec 11 R41, R46, R48?
9. One catalogue contract for AI and file safety, or two?

Not read whole: draft bodies beyond status and rule lists; NOTES*, PROCESS, INVENTORY, DESIGN-BRIEF, TESTS; the unread branch holding the 27 Oct rulings.
