# The assistant and the AI roles

## Standing

Distilled 17 December 2026.

| Source | Status | How it was read |
|---|---|---|
| `BIO_Assistant_and_AI_Roles_v0_1.md` | Draft awaiting Bob's review. It rules nothing itself: every rule in it is restated from a ruling made elsewhere | Whole |
| `BIO_Investigation_v0_1.md` §1, §5, §6, §7, §9, §10, §11 | In force; approved by Bob, 9 October 2026 | Whole |
| `BIO_Content_Framework_v0_10.md` §14.4 | In force | In part: lines 1870-1887, at correction |
| `BIO_Interaction_Constructs_v0_1.md` | In force | In part: lines 633-640, at correction |
| `build/rulings-product/ai.md` | Bob's product rulings on the assistant and AI accounts. Stale on two points, by later words of Bob's recorded on main: failover, and the four AI policy choices | Whole |
| `build/rulings.md`, the lines recording Bob's AI words of 14, 17, 18, 21 and 22 October 2026 (around lines 3347, 3733, 3802, 4417, 4438, 4459, 4618) | Bob's own words, recorded on main as provisional. Of the direction he said: "I agree with your recommendations for now, though this is a conversation in which they're bound to evolve" (Bob, 17 October 2026) | Those lines, read directly at correction |
| `build/plan/lane-ai-design/` on branch `lane/ai-design` (not on main; main holds 5 of its 38 files) | Bob's direction for several AI providers, provisional as above. His answers of 27 October 2026 to the lane's questions are recorded only on the branch, citing rulings that are not on main: unverified. The lane's module drafts are marked "READY for PLANNING", each "Not a ruling"; none was adopted. The lane's own reconciliation lines were never recorded on main | At correction, read directly: `DECISIONS.md`, `RULINGS-FOR-BOB.md`, `QUESTIONS-FOR-BOB.md` whole; `HANDOFF.md` section 0 and its last entries; each draft's status line; a few draft rules (the six parts of the assistant, the test bank's private answers, the closed catalogue, owners seeing members' use, the per-entry test bar). The draft bodies otherwise through a read-only worker's report (`docs/specs/verification/BRANCH-lane-ai-design.md`) |
| Bob's decisions of 17 December 2026 | Decided | First hand |

Not read: the level-2 documents beneath the construct (`INVESTIGATIVE-SESSION.md`, `ASSISTANT-PILOT.md`, `EXTRACTION-BREADTH-DESIGN.md`, the skill pack). This spec states the construct's rules and shape. The design of a run's internals needs those documents read whole.

## What it is

The assistant is the way a member is helped by a machine at every point on the path: questioning, exploring, discovering, documenting, impacting. The AI roles are what the machine may do there.

It is part of the system's definition, not a feature added to it, by Bob's ruling of 3 August 2026:

> AI is part of the system definition now, and the boundary is: the machine may do the looking; the member does the concluding.

The construct is, above all, a set of boundaries that hold whichever model, prompt or provider sits behind them.

## Why it matters

- It is one way in, on every surface, and central to what Civicsmith offers a group of one.
- It is optional. Groups range from wanting no AI at all to wanting all it can offer, and a group and its members may differ. Every capability must be fully reachable without it.
- Its work reaches the record, so its boundaries protect the one thing the product is: the trustworthiness of the record.

## Terms

| Term | Meaning |
|---|---|
| The assistant | The machine as a member meets it. It says "I" in conversation and is "the assistant" in every label and record, with who asked: "the assistant did this, at Rosa's request". It never says "we", which is the group's word |
| Run | A bounded, recorded piece of AI work that a member starts |
| Proposal | Anything the machine writes toward the record. Held apart until a member's act decides |
| Signal | The machine's own judgement of how a find bears on a question. Labelled, never a grade |
| Account | What pays for AI use: a project's, a member's own, or the group's |
| Keep-away | A limit that keeps a group's or a project's material from AI altogether |
| Reading guide | What to look for in one kind of document. A checklist by hand; what to read for, for the AI |

## Rules

**What the assistant is**

1. The assistant is not a trust boundary. It holds a credential of its own class and never a member's. The endpoint it calls is the fence.
2. The assistant is not an author. "The line is authorship, not writing." It may write, propose, structure, check and request a capture. It may never vouch.
3. The assistant is a named non-member. Its credential has no member behind it, holds no capabilities, and sees no more than the member it acts for.
3a. Minting a credential for the assistant is a member's act, never an AI's. The record names the credential and whether its principal is the group or a member.
4. A rule the assistant is told is an instruction. A rule the system refuses is a fence. Every boundary here is enforced by refusal, by name. No instruction or skill may hold a gate.
4a. Every refusal the assistant relays carries the system's named code and a prepared translation. An untranslated code is a failure.
4b. The rules the AI follows are approved by Bob in plain language. The AI's working instructions may only quote them, and code checks that they do.
5. The assistant holds no copy of the rules. It asks the system. A surface may show a refusal it received from the system; it never computes one.

**What it may do**

6. Four roles, and no others:
   - **Find:** search content and claims at all four levels, naming the level it searched and the level at which it found nothing.
   - **Pursue:** treat an unsupported claim as a standing objective, and return material that bears on it, supporting and cutting against.
   - **Extract:** turn a document into content by proposing passages, readings and structure.
   - **Check:** read the record adversarially and raise what it finds.
7. It may request a capture, only of an address the record already holds or a link inside a held capture. A page it found elsewhere it names to a member, who captures it.
8. It may initiate an act, which then runs with the member acting. "The assistant conducts and the member acts."
9. It may read any public site to plan research. Nothing it reads that way enters the record.
10. It reads inside a held document only as the text the system's own readers extracted, a few pages at a time within a reading limit. It never opens an embedded file, runs a macro or asks for a file's bytes.

**What it may never do**

11. It never concludes, determines or attests.
12. It never accepts. Every write it makes is a proposal.
13. It never writes a member's reason, and never hides why it thought there was one. Show the reasoning; never the sentence.
14. It never chooses the question. An objective is a member's.
15. It never touches the provenance chain and never performs a capture.
16. It never travels on a member's token.
17. It never approves a reading guide, and no guide can loosen its rules. Code checks that none does.
18. It never infers a cause. Cause is stated by a source or established by a concluded finding.
19. It never explores a person on its own.
19a. It gathers about a person only when a member has tied that person to the question, and only up to a fixed amount per run.
20. It never reads material under a keep-away limit.

**Attested acts**

21. An attested act, such as ratifying a finding or a case, is delivered only by a person's own signed-in session. Never by a machine credential and never by a bearer token, even one carrying a member's valid signature. "The signature proves who authorised; the credential that delivers it decides when the record changes."
22. The record states both the signer and the session that delivered the act.

**How its work reaches the record**

23. One accepting act covers every kind of proposal. The member takes it up as proposed, takes it up edited, or writes their own, and the record keeps which.
24. Where accepting would make a member vouch for a legal or authored statement, the member writes it in their own words.
25. Machine work is labelled as machine work wherever it is shown.
26. A fact the AI found loses no strength for that. A passage whose words are the publisher's own, verified in the document by code, and any number or date in them read there by code and checked by the member, keeps the document's capture grade. What the passage means is the member's reading when they accept it, recorded as proposed or edited. "The machine only pointed."
27. A connection the machine proposes carries the grade the record earns from how the link is established: A when the source's own link joins two captured documents, B when the same identifier is in both, C when only a name or a date is shared, plausible and flagged for a member to confirm. The machine never mints D. A reading the machine proposes is never A. Only a proposal the record cannot ground is held as a hunch, and labelled so.
28. Text the AI read from a picture of a page is graded "undetermined" until its accuracy is measured. A member who checks a passage against the page may confirm it.
29. A machine-proposed row is part of a finding only when a member cites it. An uncited one is a proposal: never deleted, never counted as coverage.
30. The ratio of what the machine proposed to what members cited is published, per run and per project.

**Signals and hunches**

31. The system's judgement of a find is a labelled signal, shown with how it was worked out and its measured false-alarm rate. It is never a grade, never a stored score, and never used to hide or rank what members see.
31a. No single confidence score and no ranking by density of connections. A connection the machine proposes is never presented as a connection.
32. The system's hunches and hypotheses are kept apart from members', under their own heading. A member who takes one up holds it as their own, noted as having come from the system.

**Runs**

33. Every AI run starts at a member's act. The exceptions are a member's own standing question, and exploring that an account's owner has switched on.
33a. A member's standing question that runs without a member's act only reads.
34. A run is a recorded object. It keeps the conditions it was formed under: the bias in force, the project's bar, the question as it stood, and the version of its instructions.
35. A run is bounded, and the bounds are recorded as allowed and consumed. When a bound stops a run, the log says which and where.
35a. One act may start several AI steps. The estimate made beforehand covers them all. Each runs within the limits; one that reaches a limit stops and says so while the others go on.
36. Control flow is code; judgement is inside a step. The model decides what to search for and what a report means. Code decides how many passes, when the loop stops, and every fence. The model never decides when to stop.
37. A run checks its own work before proposing, and the checks are the system's own.
38. Partial results survive. A resumed run reads its own log and continues.
39. A run interrupted and resumed is resumed only under the credential that opened it.

**Accounts, limits and cost**

40. For a member's act, the paying account is the project's if it has one, else the member's own, else the group's. The account chosen is the one used, except along an ordered list (rule 41).
40a. The record names which account paid. When no account resolves, the capability is unavailable and says so.
41. An account at its limit refuses, unless its owner has declared an ordered list of accounts: then the work may carry on along that list. A use its owner switched off always refuses and never moves on. Another owner's account joins a list only with that owner's standing opt-in, off by default. Bob, 21 October 2026, provisional: "Failover versus [the earlier rule that an account at its limit refuses, never passing the act on]: allowed".
42. A member's own subscription serves only that member: never at project or group level, and never as another member's account on an ordered list. Bob, 21 October 2026, provisional: "no CS members other then the personal subscription owner will be able to run their assistant using a member's personal subscription."
43. Keep-away binds every account.
43a. Privacy checks, provisional by Bob's words of 21 October 2026. The group's administrators decide which checks are required; a check they leave ticked cannot be unticked by a project or a member; one they untick a project or a member may tick. A check a project's owner ticks binds all work done directly in that project. The checks in force bind every account used for the work, a member's own subscription included. Models from Chinese developers follow the same rules as the privacy checks: "Yes, models from Chinese developers follow the same rules as the privacy checks."
44. A project's "no AI" covers what is its own. Material it shares with other projects follows the group's setting.
45. A member is told, before first use, that their questions and the material read go to the provider, and the host that serves it, under that account. Work that would move to a provider or host not yet disclosed to them waits, and a run with no member present waits too (agreed by Bob, 21 October 2026, provisional).
46. Before an AI act an estimate is shown, and after it the actual cost. Both are shown only to the paying account's owners. Nobody sees another member's spending.
46a. Use is tracked per account, per type of use, over time. A member sees their own use. A project's owners see the project account's use. Administrators see the group account's totals by type of use, naming no member.

**Without AI, and before AI**

47. Every capability works fully without the assistant. A member no account reaches has an assistant that says so. The assistant is never silently degraded.
48. No AI part reaches members before it passes Civicsmith's own test investigations: real public matters, frozen with their documents, with answers written by people.
49. A member sees the assistant's progress as it happens, and its answer only after the system's check.

**Transcripts**

50. Transcripts are internal notes: kept on the device, time-limited, deleted at publication, never in the record. Deletion stops while a legal hold stands.
51. The observation log records where a search went. It is never a transcript.

**Providers**

52. The assistant supports several AI providers, chosen by group, project and member. Anthropic is one of them.
53. The rest of the system never names a provider.
53a. Provisional, by Bob's words of 21 October 2026. A group connects an AI by a pasted key, by the provider's own sign-in, or by the built-in Cloudflare AI, which is the default for a group with no outside account ("Agreed on how teams connect"). The interface describes or guides the connection: "It should never let the user to sort it out unsupported."
53b. Provisional, Bob, 21 October 2026 ("Okay: C."). A provider key reaches the gateway through Civicsmith's own screen, passed straight to Cloudflare's store and never kept by the application, which is the default; or through the Cloudflare dashboard.
53c. Provisional, Bob, 21 October 2026: "Free tiers that allow the provider to read and train on CS content should only be allowed if a plain warning has been presented and accepted."

## How it works

### The request and the proposal

A package that needs looking done asks for it. The looking is done by a member through the interface, or by the assistant in a run a member started. The assistant's result is a proposal. A member's act decides. The asking package receives a member's authored act either way, and can always tell a proposal from an act.

### What the assistant produces when it reads

As it reads a held document, the assistant proposes the passages worth citing and the connections they make: to bodies, to people in their public roles, to other documents and to questions. Each proposal is tied to its exact quote and labelled as the system's work.

It may also write a note beside a source: a short account of what a document says about the question and what it does not. Every sentence is tied to a quote, and a sentence that cannot be tied is left out. The note is never shown in place of the source, never stored as the document's content, and never cited as evidence.

### The intake interview

One door: "What happened?" The interview asks the same questions with or without the assistant: what happened; which public body, and where; since when; what was promised or expected, and by whom; what you already have; what you want to come of it. By hand it is one page. With the assistant it is a conversation that skips what has been said and follows up. The member checks the answers before they are kept. The answers are narrative, not evidence.

### How answers are worded

In Civicsmith's own voice, an answer shows each baseline beside what it rests on and the measured difference: "900 days since the notice to proceed; contract time 540 days". It gives no verdict, likelihood or rating words, and says "cause not established" unless a concluded finding establishes the cause.

### Reading guides

A guide says what to look for in one kind of document. Civicsmith ships a library, approved by Bob or someone he names, each guide included only after measured use shows it works. A group keeps its own: a member's guide is usable by that member at once and becomes the group's after another member reviews it. Guides can be shared between groups: a group that takes one up reviews its copy before it becomes its own, and a guide many groups use may be proposed for Civicsmith's library. The AI may draft a guide but never approves one. When the AI reads a kind of document it loads that kind's guide, so the AI's reading and the by-hand checklist are the same thing.

### Drafting a case's account

The system may draft a case's written account from the evidence, in more than one framing, each labelled as the system's. The member writes the account, from a draft or from nothing, and it is published as the member's. Before publication every sentence is checked against the evidence it cites. A sentence the evidence does not support is flagged, and the member ties it to evidence or removes it. A sentence the record contradicts is refused outright. Only framing that follows a documented bias statement may stay, marked in the text; an unsupported claim cannot be relabelled as bias. This is the one drafted text the canon allows beside assembling the member's own prior words; no justification is ever generated.

### The provider catalogue

A catalogue of known providers lets administrators and members choose. The intended shape is one adapter and one catalogue entry per provider, with plans, prices and models held as data. The group's administrator sets which AIs the group's members may use; a project may only narrow it; a member chooses among those allowed and may add their own where the group permits. This is a requirement Bob agreed provisionally (17 October 2026), not a ruled design. By his later words, also provisional: models are offered only where they meet the privacy requirements and Civicsmith's tests show them capable and efficient enough; a group's own unlisted endpoint reaches the assistant only through the test flow; and "The latest catalogue updates should be accessible at all times regardless of the CD software release schedule" (Bob, 20 and 21 October 2026).

## Who does what

| | Does |
|---|---|
| A member | Poses the question; starts a run; decides on every proposal; concludes; attests; captures |
| The assistant | Finds, pursues, extracts, checks; requests captures of what the record already points to; conducts an act the member performs; drafts where drafting is allowed |
| The system | Enforces every fence by refusal; bounds and logs each run; checks a run's output; captures; labels and grades; chooses the paying account; keeps the record |

## Settled and open

**Settled:** the boundary; the four roles; that every machine write is a proposal; who may deliver an attested act; capture by the system only; runs start at a member's act; the order of accounts; keep-away; signals and hunches; the product without AI; several providers with Anthropic as one ("Anthropic support will be included just like all other providers", Bob, 21 October 2026).

**Decided by Bob, 17 December 2026:** work routing lives in the kernel, and the assistant package has four jobs: a provider-neutral interface, a provider catalogue, account transition, and routing of work between a member and an AI. That only looking (finding, pursuing, extracting, checking) is routed is the harvest map author's derivation from the canon's boundary (map §2), not Bob's ruling.

**Provisional:** Bob's words on several providers, accounts, failover, privacy checks, ways of connecting, keys and free tiers (rules 41, 42, 43a, 45, 53a-53c and the catalogue). Recorded on main as provisional; of the direction he said "I agree with your recommendations for now, though this is a conversation in which they're bound to evolve" (Bob, 17 October 2026). The lane's requirement files are a working bar, not rulings.

**Answered since the canon was written:** the four AI policy choices the canon held as Bob's own research, not to be raised. Bob's later words, recorded on main as provisional, answer each: the ways of connecting (rule 53a), providers in certain jurisdictions (first "At this point in time, Chinese models should not be considered as capable", then made a check under the privacy checks' rules, rule 43a), free tiers (rule 53c), and consumer subscriptions (rule 42). No line on main closes the canon's "not to be raised" against them; `build/rulings-product/ai.md` and `scope.md` still read as before.

**A reconciliation for Bob, not a question to re-ask.** On 14 October 2026 Bob ruled: "Do NOT add API support unless and until we get subscription support fully running and debugged. And make a note NOT TO ASK AGAIN. PERIOD!" The canon's account options include an API key at the group level and a project's API key. His later words imply API keys (pasted keys, OpenRouter, a key held by the gateway, "both API and subscription"), but he never set the earlier ruling aside: only the AI design lane did, in reconciliation lines it drafted and that were never recorded on main. Whether the 14 October ruling still binds is for Bob to confirm.

**Later answers recorded only on the branch, unverified on main.** Bob's answers of 27 October 2026 to the lane's questions cite rulings that are not on main; two came by another session's relay. Where they meet a rule here, the rule stands and the later answer is stated beside it:

- Beside rule 46: "If the team or project is paying for the AI usage, then they should see who's using what so that they can manage usage with that member before it gets out of control" (relayed, 27 October 2026). A personal subscription's use stays private.
- Beside rule 48: "as recommended" (relayed, 27 October 2026) to the option that a part reaches members once the chosen AI passes Civicsmith's own synthetic test for that part, scored by code, at marks Bob sets after a first measuring run; the real public-matters set, once written, becomes a standing check, and a part below its mark there is withdrawn for that AI.
- Others of the same date: ask the member before a run continues only when the payer changes; a personal subscription must also be on the group's allowed list; a shared account may go on any project the member has joined; the beta offers every built part plus the intake interview, the case's account and the charge-or-rule answer, with investigating, extracting and exploring behind their bars; an estimate before and the actual after, "not measurable in money" where a plan reports none; when a provider is down, the member may choose to wait before switching; provider terms shown as optional reading.

**What the AI design lane's drafts propose: unadopted drafts, not in force.** The lane wrote module drafts, each marked "READY for PLANNING" and "Not a ruling"; none was adopted, and later rounds of its work were never taken into a plan. A contract writer should know they exist; none is a rule of this spec. In outline:

- A closed catalogue signed by Civicsmith: an entry is one model at one host; an entry moves listed, watch, lapsed, retired by signed notices; no group's copy can list an entry itself.
- A first test gate: a bank of synthetic items, its expected answers held privately by Civicsmith, scored by code, with a verdict per part of the assistant; pass marks set by Bob after measurement.
- Seven privacy and origin checks, set as rule 43a describes.
- Accounts: several per owner in an ordered list; each with a means of holding its credential; credentials checked against the gateway's log; a payment by the gateway's own credits stops the account until an administrator clears it.
- Cost: an estimate before and the actual after; provider-side limits counted as limits; thresholds and alerts.
- A run record naming the AI, account and payer of each segment, and a "How this run went" read.
- Named refusals for each way AI use can be refused; an unreadable state fails closed; never a silent degradation.
- A small Civicsmith service on Civicsmith's own account that publishes the signed list and receives sealed test results it cannot open.

**Open, as the canon records it:**

- A standing check over a project is not designed.
- The member-facing surface on which a run is requested and its productions reviewed is not designed.
- Whether `new-version` is among the kinds of suggestion the machine may make.

**Open, from the verification of 17 December 2026:**

- Provider terms on an application that holds a customer's key. This came from the AI design lane's hand-off, not the canon. Bob's later words on keys held by the gateway (rule 53b) bear on it; the lane records it as answered by those words and by terms shown as optional reading, the latter unverified on main.
- Whether a published case must say that AI was used. The record keeps that a text began as a machine draft and whether it was edited; no rule requiring disclosure at publication was found.
- "Four roles, and no others" (rule 6) against the six parts the lane's drafts assess and name to members: asking, drafting, reading inside documents, reading unclear pages, working through checks and plans, drafting a case's account. Most of the beta's assistant falls outside find, pursue, extract and check.
- "The one drafted text" (the case's account) against the many kinds of draft the lane's drafts list: the member's own words, a translation, an infraction draft, a bearing draft, a status report, a group description.
- That only looking is routed through `kernel/work`, against the parts of the beta's assistant that are not looking: asking, drafting, transcribing, the case's account.
- A catalogue curated centrally by Civicsmith and decided by Bob, against Design Requirement 1 (no central authority) and Design Requirement 14 (no single point of failure).
- The test gate's privately held answers, against Design Requirement 12's one gate, "mechanical, the same for everyone, and open to inspection". Whether a gate on which tools a group may use is a gate in Design Requirement 12's sense is for Bob.
- A hunch: rule 27 holds an ungroundable machine proposal "as a hunch". What grade a hunch carries, and whether one can stand under a leg, is not settled across the specs.
- The model of strength's axes differs across specs (a pair, capture and connection, in some; three in others; a derivation cap in others). An open question for Bob.

**Open, from the re-architecture:**

- Whether one provider catalogue fits both AI providers and file safety tools. Bob (17 December): "if appropriate". The lane's draft catalogue carries far more than file safety would need.

## In the new architecture

- **Tier and package:** the assistant is a slice, `slice/assistant`, with a fleet worker beside it in `fleet/agent`. The map places the provider adapter in `fleet/agent`, behind the one seam every model turn passes through. It names the catalogue as one of the assistant package's four jobs but places no old module or table for it.
- **`kernel/ops`:** the assistant is a caller class of its own. An op declares which classes may call it, and the assistant's class reaches only ops that look or propose.
- **`kernel/work`:** how any package asks for looking to be done, without importing the assistant. Routes register; the assistant's route exists only where a group enables it.
- **`kernel/credentials`:** the map places AI credentials here, later ("Sessions, passwords, signer keys now; AI credentials and security tally later"). This spec first named `kernel/authority`; the map does not place the credential class there. Where its task scope and the rule that it sees no more than the member it acts for are enforced is not placed.
- **Wave:** before the beta, after the first spine.
- **Storage scope:** only AI spend is placed: the split design's proposal puts `ai_usage` in the head. Runs, accounts and a project's account and limits are not placed.

## In the old code

- **Built:** the run as an object with bounds and a log; the credential class and its refusals; the choice of paying account; spend and limits; machine proposals and their labels; the refusal of machine attestation.
- **Built for one provider only:** every model call passes through one seam, which is shaped for Anthropic. No table has a provider field.
- **Designed, not built:** the member-facing assistant's flow and its first-message door; the provider catalogue.
- **Absent:** any general way to route looking between a member and the assistant. Today each module tests for a machine caller itself.
- **Modules** (harvest map §4): `ai-accounts`, `run-rules`, `ai-use`, `ai-runs`, `run-productions`, `capture-requests`, `reading-guides`, `skills`, `question-explorer` and `answers` to `slice/assistant`; `agent-harness`, `agent-model`, `agent-runner`, `agent-steps` and `agent-worker` to `fleet/agent`; AI credentials in `credentials`, to `kernel/credentials`. I did not read module source code.

## Sources

- `docs/architecture/BIO_Assistant_and_AI_Roles_v0_1.md`, whole.
- `docs/architecture/BIO_Investigation_v0_1.md` §1, §5, §6, §7, §9, §10, §11.
- `build/rulings-product/ai.md`.
- `docs/architecture/BIO_Content_Framework_v0_10.md` §14.4 (lines 1870-1887).
- `docs/architecture/BIO_Interaction_Constructs_v0_1.md`, lines 633-640.
- `build/rulings.md`, Bob's AI words of 14 October 2026 (line 3347), 17 October (3733), 18 October (3802), 21 October (4417, 4438, 4459) and 22 October (4618).
- `build/plan/lane-ai-design/` on branch `lane/ai-design`: `DECISIONS.md`, `RULINGS-FOR-BOB.md`, `QUESTIONS-FOR-BOB.md`, `HANDOFF.md` §0, the drafts' status lines and named rules; the rest by report (`docs/specs/verification/BRANCH-lane-ai-design.md`).
- `docs/harvest/PRINCIPLES.md` and `docs/harvest/HARVEST-MAP.md` in this repository, for the decisions of 17 December 2026.

## Corrections

### 17 December 2026, from verification

| Where | Change | Why (source) |
|---|---|---|
| Standing, Sources | Investigation sections made consistent (§1, §5, §6, §7, §9, §10, §11); Content Framework §14.4, Interaction Constructs and `build/rulings.md` added; `ai.md` marked stale on two points | Digest; `rulings.md` L4417 (failover), L4438, L3802 |
| Standing, lane row | Was "provisionally agreed, not ruled; through a report, not read by me". Now: Bob's direction, provisional; 27 October answers branch-only and unverified; drafts READY, never adopted; what was read directly | Branch `DECISIONS.md` AD2, AD43-AD58; `RULINGS-FOR-BOB.md` L3; `HANDOFF.md` L9-16; drafts' status lines; main's `rulings.md` ends at 27 October with none of the cited rulings |
| Rule 3a (new) | Minting the assistant's credential is a member's act; the record names it and its principal | AI Roles §3 rule 5, L66 |
| Rules 4a, 4b (new) | Refusals carry a named code and translation; the AI's rules approved by Bob, instructions only quote them, code checks | AI Roles §3 rule 10, L71; Investigation §6, L125 |
| Rule 5 | Adds: a surface shows a refusal it received, never computes one | Interaction Constructs L635-640 |
| Rule 17 | Adds: code checks that no guide loosens the rules | Investigation §6, L122 |
| Rule 19a (new) | Gathers about a person only when tied by a member, up to a fixed amount | Investigation §9, L149 |
| Rule 26 | Adds numbers and dates read by code and checked by the member; meaning is the member's reading at acceptance | Investigation §5, L107; AI Roles §3 rule 3, L55 |
| Rule 27 | A, B or C by how the link is established, never D; a machine reading never A; only an ungroundable proposal held as a hunch (was "never grants the top grade") | Content Framework §14.4, L1872-1886; AI Roles L55; Investigation L127 |
| Rule 31a (new) | No single confidence score, no density ranking; proposed connections never presented as connections | AI Roles §3 rule 9, L70 |
| Rule 33a (new) | A standing question running without a member's act only reads | AI Roles §8, L163 |
| Rule 35a (new) | One act, several steps; one estimate; a step at its limit stops and says so | Investigation §6, L124 |
| Rules 40, 40a, 41 | Failover along an owner's ordered list, Bob's words, provisional (was "never passes the act on"); switched-off use always refuses; another owner's account only by opt-in; record names the level that paid; unavailable says so | `rulings.md` L4417, L4438; AI Roles §6, L103 |
| Rules 42, 43a | Personal subscription never at project or group level nor on another's list; privacy and origin checks as Bob set them, provisional | `rulings.md` L4438 |
| Rule 45 | Disclosure per provider and host; undisclosed hop and unattended run wait | `rulings.md` L4438 |
| Rule 46a (new) | Who sees AI use | Investigation §6, L128 |
| Rule 47 | Adds: never silently degraded | AI Roles §6, L103 |
| Rules 53a-53c (new) | Ways of connecting, key custody, free-tier warning: Bob's answers, provisional | `rulings.md` L4417, L4438, L4459 |
| Rules 46, 48 | Not changed. Later answers (owners see members' use; a synthetic test gate) stated beside them under Settled and open | Their only source is branch `DECISIONS.md` AD43, AD44 (27 October), citing rulings absent from main; both relayed |
| Reading guides, Drafting | Library approved by Bob or someone he names; adopting group reviews its copy; AI drafts, never approves; unsupported sentences flagged, contradicted refused, never relabelled as bias | Investigation §6, L122; §11, L165; AI Roles L70 |
| Provider catalogue | "Add to the list" now "where the group permits"; marked a provisional requirement; Bob's later words added | Branch `REQUIREMENTS.md` AIR10, recorded by `rulings.md` L3733; L4417 |
| Settled and open | "Only looking is routed" attributed to the map author, not Bob; four AI policy choices marked answered; API-key reconciliation stated for Bob; branch-only answers stated as unverified; unadopted drafts summarised; "provider terms" marked as from the lane; `new-version` suggestion kind, AI-use disclosure, the five tensions with the lane's design and the Design Requirements, hunch and strength-axes lines added | HARVEST-MAP §2 L297-306, §6; `rulings.md` L3347, L3802, L4417, L4438; AI Roles §8 L158; PRINCIPLES §6; `BRANCH-lane-ai-design.md` §2, §4 checked against branch files; PRODUCT-BRIEF Design Requirements 1, 12, 14 |
| In the new architecture | Provider adapter in `fleet/agent`; catalogue unplaced; AI credentials `kernel/credentials`, not `kernel/authority`; storage: only `ai_usage` placed (head) | HARVEST-MAP §4 L555, L632; §2 L182, L285; SPLIT-DESIGN L41 |
| In the old code | Modules named | HARVEST-MAP §4 L554-555, L622-635 |
| Omitted rules not added | Suggestions off by default, the member's own switch (a limit of the read-only pilot, superseded for the investigative session); teammates see the running indicator, not the reasoning, and a hold stops deletion on every device (rule 50 already covers the hold) | Ten-rule limit; AI Roles §3 rules 6, 7, L67-68 |

