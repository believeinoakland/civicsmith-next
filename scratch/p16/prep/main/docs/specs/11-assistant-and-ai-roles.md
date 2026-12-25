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
| `build/plan/lane-ai-design/` on branch `lane/ai-design` (not on main; main holds 5 of its 38 files) | Bob's direction for several AI providers, provisional as above. His answers of 27 October 2026 to the lane's questions are recorded on the branch's own rulings log (`build/rulings.md` on `lane/ai-design`, lines 5423-5484), not on main; two answers (provider terms, Civicsmith's own small service) are in the branch's `DECISIONS.md` only. The lane's module drafts are marked "READY for PLANNING", each "Not a ruling"; on 27 October a session under delegation decided their points for Bob as the lane recommended and began folding them into the beta plan; the drafts are not rules of this spec except where Bob's answers rule a point | At correction, read directly: `DECISIONS.md`, `RULINGS-FOR-BOB.md`, `QUESTIONS-FOR-BOB.md` whole; `HANDOFF.md` section 0 and its last entries; each draft's status line; a few draft rules (the six parts of the assistant, the test bank's private answers, the closed catalogue, owners seeing members' use, the per-entry test bar). The draft bodies otherwise through a read-only worker's report (`docs/specs/verification/BRANCH-lane-ai-design.md`) |
| Bob's decisions of 17 December 2026 | Decided | First hand |

Not read: the level-2 documents beneath the construct (`INVESTIGATIVE-SESSION.md`, `ASSISTANT-PILOT.md`, `EXTRACTION-BREADTH-DESIGN.md`, the skill pack). This spec states the construct's rules and shape. The design of a run's internals needs those documents read whole.

## What it is

The assistant is the way a member is helped by a machine at every point on the path: questioning, exploring, discovering, documenting, impacting. The AI roles are what the machine may do there.

It is part of the system's definition, not a feature added to it, by Bob's ruling of 3 August 2026:

> AI is part of the system definition now, and the boundary is: the machine may do the looking; the member does the concluding.

The construct is, above all, a set of boundaries that hold whichever model, prompt or provider sits behind them.

## Why it matters

- It is one way in, on every surface, and central to what Civicsmith offers a team of one.
- It is optional. Teams range from wanting no AI at all to wanting all it can offer, and a team and its members may differ. Every capability must be fully reachable without it.
- Its work reaches the record, so its boundaries protect the one thing the product is: the trustworthiness of the record.

## Terms

| Term | Meaning |
|---|---|
| The assistant | The machine as a member meets it. It says "I" in conversation and is "the assistant" in every label and record, with who asked: "the assistant did this, at Rosa's request". It never says "we", which is the team's word |
| Run | A bounded, recorded piece of AI work that a member starts |
| Proposal | Anything the machine writes toward the record. Held apart until a member's act decides |
| Signal | The machine's own judgement of how a find bears on a question. Labelled, never a grade |
| Account | What pays for AI use: a project's, a member's own, or the team's |
| Keep-away | A limit that keeps a team's or a project's material from AI altogether |
| Reading guide | What to look for in one kind of document. A checklist by hand; what to read for, for the AI |

## Rules

**What the assistant is**

1. The assistant is not a trust boundary. It holds a credential of its own class and never a member's. The endpoint it calls is the fence.
2. The assistant is not an author. "The line is authorship, not writing." It may write, propose, structure, check and request a capture. It may never vouch.
3. The assistant is a named non-member. Its credential has no member behind it, holds no capabilities, and sees no more than the member it acts for.
3a. Minting a credential for the assistant is a member's act, never an AI's. The record names the credential and whether its principal is the team or a member.
4. A rule the assistant is told is an instruction. A rule the system refuses is a fence. Every boundary here is enforced by refusal, by name. No instruction or skill may hold a gate.
4a. Every refusal the assistant relays carries the system's named code and a prepared translation. An untranslated code is a failure.
4b. The rules the AI follows are approved by Bob in plain language. The AI's working instructions may only quote them, and code checks that they do.
5. The assistant holds no copy of the rules. It asks the system. A surface may show a refusal it received from the system; it never computes one.

**What it may do**

6. Four roles name what the machine does when it looks:
   - **Find:** search content and claims at all four levels, naming the level it searched and the level at which it found nothing.
   - **Pursue:** treat an unsupported claim as a standing objective, and return material that bears on it, supporting and cutting against.
   - **Extract:** turn a document into content by proposing passages, readings and structure.
   - **Check:** read the record adversarially and raise what it finds.
6a. The beta offers every built part of the assistant (asking, drafting, reading unclear pages, checks and plans) and three more: the intake interview, the case's account, and answers to "what does this charge or rule mean". Investigating, extracting and exploring stay behind their bars: investigating at no more than 20% false alarms, exploring only after investigating clears its bar, extracting only when a member asks. Each switches on for an AI as soon as that AI clears it under rule 48. Bob, 27 October 2026.
7. It may request a capture, only of an address the record already holds or a link inside a held capture. A page it found elsewhere it names to a member, who captures it.
8. It may initiate an act, which then runs with the member acting. "The assistant conducts and the member acts."
9. It may read any public site to plan research. Nothing it reads that way enters the record.
10. It reads inside a held document only as the text the system's own readers extracted, a few pages at a time within a reading limit. It never opens an embedded file, runs a macro or asks for a file's bytes.

**What it may never do**

11. It never concludes, determines or attests.
12. It never accepts. Every write it makes is a proposal.
12a. The assistant is a caller who is not an authenticated member. Nothing it sends becomes record state: its proposals are material held apart, as an inbox holds an outside caller's material, until a member acts. The member's act may carry the content and is held to the record's own checks. A capture it requests (rule 7) acts only on an address the store already holds. Bob, 17 December 2026 (harvest map §6, item 53).
13. It never writes a member's reason, and never hides why it thought there was one. Show the reasoning; never the sentence.
14. It never chooses the question. An objective is a member's.
15. It never touches the provenance chain and never performs a capture.
16. It never travels on a member's token.
17. It never approves a reading guide, and no guide can loosen its rules. Code checks that none does.
17a. A member's reading guide is usable by that member at once and becomes the team's when its author adopts it for the team. Another member's review of it is a recorded reading, attributed and shown beside the guide, not an approval: it is never a condition of adoption and never blocks it. A guide shared from another team becomes a team's own when a member of that team adopts the copy; a review of the copy is likewise a recorded reading shown beside it. Bob, 17 December 2026 (harvest map §6, item 73).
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
27. A connection the machine proposes carries the grade the record earns from how the link is established: A when the source's own link joins two captured documents, B when the same identifier is in both, C when only a name or a date is shared, plausible and flagged for a member to confirm. The machine never mints D. A reading the machine proposes is never A. Only a proposal the record cannot ground is held as a hunch: ungraded, and labelled so.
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

40. For a member's act, the paying account is the project's if it has one, else the member's own, else the team's. The account chosen is the one used, except along an ordered list (rule 41).
40a. The record names which account paid. When no account resolves, the capability is unavailable and says so.
41. An account at its limit refuses, unless its owner has declared an ordered list of accounts: then the work may carry on along that list. A use its owner switched off always refuses and never moves on. Another owner's account joins a list only with that owner's standing opt-in, off by default. Bob, 21 October 2026, provisional: "Failover versus [the earlier rule that an account at its limit refuses, never passing the act on]: allowed".
41a. When work moves along an ordered list, the member is asked only when the payer changes. A move to another account of the same owner goes ahead, is shown, and can be stopped. Bob, 27 October 2026.
42. A member's own subscription serves only that member: never at project or team level, and never as another member's account on an ordered list. Bob, 21 October 2026, provisional: "no CS members other then the personal subscription owner will be able to run their assistant using a member's personal subscription."
42a. A member's personal subscription is used for the team's work only if its AI is also on the team's allowed list. Bob, 27 October 2026.
42b. Once a team account's owner allows it, a member may add that account to the AI list of any project the member has joined, not only projects the member leads. Bob, 27 October 2026.
42c. When a call is found to have been charged to Cloudflare's own credits instead of the team's key, Civicsmith keeps that one answer, tells the team's administrators, and stops the account's further calls until an administrator clears it. Bob, 27 October 2026.
42d. API keys are a supported way to connect from the first build of the multi-AI assistant; no subscription route is a precondition. Bob's words of 21 October 2026 (rules 53a, 53b; OpenRouter; "both API and subscription"), as reconciled under delegation on 27 October 2026.
43. Keep-away binds every account.
43a. Privacy checks, provisional by Bob's words of 21 October 2026. The team's administrators decide which checks are required; a check they leave ticked cannot be unticked by a project or a member; one they untick a project or a member may tick. A check a project's owner ticks binds all work done directly in that project. The checks in force bind every account used for the work, a member's own subscription included. Models from Chinese developers follow the same rules as the privacy checks: "Yes, models from Chinese developers follow the same rules as the privacy checks."
44. A project's "no AI" covers what is its own. Material it shares with other projects follows the team's setting.
45. A member is told, before first use, that their questions and the material read go to the provider, and the host that serves it, under that account. Work that would move to a provider or host not yet disclosed to them waits, and a run with no member present waits too (agreed by Bob, 21 October 2026, provisional).
45a. Each provider's binding terms are shown at connection, quoted with page and date, as optional reading the member may open or not, as any website shows its terms at sign-up. They restrict nothing. Bob, 27 October 2026.
46. Before an AI act an estimate is shown, and after it the actual cost. Where a plan reports no money cost the cost reads "not measurable in money", never $0; a newly listed AI shows "no estimate yet" until measured. Spend against each limit, alerts at levels the owner sets, and what a move to another account would add are shown too. Who sees whose cost follows rule 46a. Bob, 27 October 2026.
46a. Use and cost are tracked per account, per member, per type of use, over time. A member always sees their own. The team's administrators, or a project's owners, see the use and cost of an AI account their team or project pays for, per member and by name, at any time, for the accounts they pay for only. A member's personal subscription's use stays the member's alone. Bob, 27 October 2026: "If the team or project is paying for the AI usage, then they should see who's using what so that they can manage usage with that member before it gets out of control."

**Without AI, and before AI**

47. Every capability works fully without the assistant. A member no account reaches has an assistant that says so. The assistant is never silently degraded.
47a. A member waiting on a provider that is down or very slow is told at once and offered the choices: wait, switch to another account she may use, move to another payer (asked first, rule 41a), or continue without AI. She may also choose to wait a set length first and switch only if the provider is still down; the switch then goes ahead, shown and stoppable. Work nobody is waiting on pauses and resumes by itself. Brief errors are retried a few times; nothing done is lost and a retry never writes twice. Bob, 27 October 2026.
48. A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part (the first test gate), scored by code, at pass marks Bob sets after the first measuring run. When the test set of real public matters (frozen with their documents, answers written by people) exists, it is published and becomes a standing accuracy check shown to teams, and a part that falls below its mark there is switched off for that AI. Bob, 27 October 2026, replacing for the beta the earlier rule that no AI part reaches members before it passes the real test investigations.
48a. Regular re-tests cover only the AIs teams actually use, each within a monthly cap Bob sets. The administrator whose accounts pay for the re-tests may switch re-testing off; while it is off, an item in that administrator's queue says so. Bob, 27 October 2026.
48b. The first test gate's method is transparent. Civicsmith publishes what it tests and why (its item groups, including restraint and civic work not refused), the scoring code, the pass marks Bob sets, every result for each part of the assistant with its interval, the retired items with their answers as they rotate out, and the set of real public matters once it exists. Only the answers to the current challenge items stay private, held by Civicsmith, so that results cannot be gamed. Bob, 17 December 2026 (harvest map §6, item 50).
48c. The first test gate does not gate a member's work. It decides which AIs Civicsmith offers for each part of the assistant, which is the list Civicsmith keeps (see the catalogue). Bob, 17 December 2026 (harvest map §6, item 50).
49. A member sees the assistant's progress as it happens, and its answer only after the system's check.

**Transcripts**

50. Transcripts are internal notes: kept on the device, time-limited, deleted at publication, never in the record. Deletion stops while a legal hold stands.
51. The observation log records where a search went. It is never a transcript.

**Providers**

52. The assistant supports several AI providers, chosen by team, project and member. Anthropic is one of them.
53. The rest of the system never names a provider.
53a. Provisional, by Bob's words of 21 October 2026. A team connects an AI by a pasted key, by the provider's own sign-in, or by the built-in Cloudflare AI, which is the default for a team with no outside account ("Agreed on how teams connect"). The interface describes or guides the connection: "It should never let the user to sort it out unsupported."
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

A guide says what to look for in one kind of document. Civicsmith ships a library, approved by Bob or someone he names, each guide included only after measured use shows it works. A team keeps its own: a member's guide is usable by that member at once and becomes the team's when its author adopts it (rule 17a). Another member may review it; the review is recorded and shown beside the guide as that member's reading, and is not an approval. Guides can be shared between teams: a team's copy becomes its own when a member adopts it, any review of it shown beside it the same way, and a guide many teams use may be proposed for Civicsmith's library. The AI may draft a guide but never approves one. When the AI reads a kind of document it loads that kind's guide, so the AI's reading and the by-hand checklist are the same thing.

### Drafting a case's account

The system may draft a case's written account from the evidence, in more than one framing, each labelled as the system's. The member writes the account, from a draft or from nothing, and it is published as the member's. Before publication every sentence is checked against the evidence it cites. A sentence the evidence does not support is flagged, and the member ties it to evidence or removes it. A sentence the record contradicts is refused outright. Framing that follows a declared bias statement may appear only in drafts and working products, marked in the text and tied to the statement. A published case carries no such framing. It prints the declared lens only as a disclosure, nothing in it rests on the bias, every finding stands with the bias removed, and every hunch is cleared before publication. An unsupported claim cannot be relabelled as bias. Lying is not bias. The case's account and the drafts of the assistant's drafting part (rule 6a) are allowed, each as a labelled proposal; assembling the member's own prior words is allowed too. A member's reason is never generated (rule 13).

### The provider catalogue

Civicsmith keeps the list of AIs, "standardized and controlled by CS" (Bob, 21 October 2026); adding an AI to it, or bringing one back, is Bob's decision. The team's administrator sets which listed AIs the team's members may use; a project may only narrow it; a member chooses among those allowed and adds their own accounts, not entries. The intended shape is one adapter per provider, with plans, prices and models held as data. By Bob's words of 20 and 21 October 2026, provisional: models are offered only where they meet the privacy requirements and Civicsmith's tests show them capable and efficient enough; a team's own unlisted endpoint reaches the assistant only through the test flow; and "The latest catalogue updates should be accessible at all times regardless of the CD software release schedule".

By Bob's answers of 27 October 2026:

- Each listed AI names an exact version. Civicsmith watches its re-tests, the provider's announced retirement dates, a different model answering than the one listed, and teams' results drifting from Civicsmith's; teams may opt in to send counts of errors and refusals, never their content.
- A standing rule lets Civicsmith mark an AI "watch", "lapsed" or "retired" when a stated trigger fires, telling Bob each time. A lapsed AI takes no new work, and nothing it already produced changes.
- A team sees its own test result at once, marked as reported by the team and not yet confirmed. The shared results page shows every AI teams have tested, listed or not; each team's result stays active for six months, and the active results are combined statistically into each AI's overall figures.
- A copy that cannot fetch the list keeps offering the last list it had, and says plainly after two weeks that the list is old.
- One small service on Civicsmith's own account publishes the signed list and its notices, and receives sealed test results it cannot open; opening and scoring happen apart from it.

## Who does what

| | Does |
|---|---|
| A member | Poses the question; starts a run; decides on every proposal; concludes; attests; captures |
| The assistant | Finds, pursues, extracts, checks; in the beta, answers questions, drafts, reads unclear pages, works through checks and plans, conducts the intake interview, drafts a case's account and explains a charge or rule (rule 6a); requests captures of what the record already points to; conducts an act the member performs |
| The system | Enforces every fence by refusal; bounds and logs each run; checks a run's output; captures; labels and grades; chooses the paying account; keeps the record |

## Settled and open

**Settled:** the boundary; the four roles as the names of what the machine does when it looks, and the beta's parts beside them (rule 6a); that every machine write is a proposal; who may deliver an attested act; capture by the system only; runs start at a member's act; the order of accounts, with failover along an owner's list and the member asked only when the payer changes; keep-away; signals and hunches, a hunch held ungraded; the product without AI; API keys as a supported way to connect (rule 42d); who sees AI cost (rule 46a); the first test gate before a part reaches members (rule 48), its method published and only the current challenge items' answers private (rule 48b); a reading guide the team's when its author adopts it, another member's review shown beside it and not an approval (rule 17a); a list of AIs kept by Civicsmith, listing decided by Bob, chosen and narrowed by the team; several providers with Anthropic as one ("Anthropic support will be included just like all other providers", Bob, 21 October 2026).

**Decided by Bob, 17 December 2026:** work routing lives in the kernel, and the assistant package has four jobs: a provider-neutral interface, a provider catalogue, account transition, and routing of work between a member and an AI. That only looking (finding, pursuing, extracting, checking) is routed was the harvest map author's derivation (map §2), not Bob's ruling; Bob's words route "work between a member and an AI", and the beta's assistant includes parts that are not looking (rule 6a). Routed work is work that produces proposals; a member's authored act is never routed.

**Provisional:** Bob's words on several providers, accounts, failover, privacy checks, ways of connecting, keys and free tiers (rules 41, 42, 43a, 45, 53a-53c and the catalogue). Recorded on main as provisional; of the direction he said "I agree with your recommendations for now, though this is a conversation in which they're bound to evolve" (Bob, 17 October 2026). The lane's requirement files are a working bar, not rulings.

**Answered since the canon was written:** the four AI policy choices the canon held as Bob's own research, not to be raised. Bob's later words answer each: the ways of connecting (rule 53a), providers in certain jurisdictions (first "At this point in time, Chinese models should not be considered as capable", then made a check under the privacy checks' rules, rule 43a), free tiers (rule 53c), and consumer subscriptions (rules 42, 42a). A session under delegation recorded on 27 October 2026, on the branch's rulings log, that none stays open; `build/rulings-product/ai.md` and `scope.md` on main still read as before.

**API keys.** On 14 October 2026 Bob ruled: "Do NOT add API support unless and until we get subscription support fully running and debugged. And make a note NOT TO ASK AGAIN. PERIOD!" His later words of 21 October (pasted keys, OpenRouter, a key held by the gateway, "both API and subscription") govern: API keys are supported (rule 42d). The 14 October ruling was given for the Anthropic-only assistant.

**Bob's answers of 27 October 2026** to the lane's questions are recorded on the branch's rulings log, not on main; two (provider terms, Civicsmith's own small service) only in the branch's decisions list. They are later than the rules they meet and govern: rules 6a, 41a, 42a-42c, 45a, 46, 46a, 47a, 48, 48a and the catalogue state them.

**What the AI design lane's drafts propose: not rules of this spec.** The lane wrote module drafts, each marked "READY for PLANNING" and "Not a ruling". On 27 October 2026 a session under delegation decided their points for Bob as the lane recommended and began folding them into the beta plan; where Bob's answers of that day rule a point, the rule is stated above. A contract writer should know they exist. In outline:

- A closed catalogue signed by Civicsmith: an entry is one model at one host; an entry moves listed, watch, lapsed, retired by signed notices (the moves now Bob's, see the catalogue); no team's copy can list an entry itself.
- A first test gate: a bank of synthetic items, its expected answers held privately by Civicsmith, scored by code, with a verdict per part of the assistant; pass marks set by Bob after measurement (now Bob's, rule 48; what stays private is now only the current challenge items' answers, rule 48b).
- Seven privacy and origin checks, set as rule 43a describes.
- Accounts: several per owner in an ordered list; each with a means of holding its credential; credentials checked against the gateway's log; a payment by the gateway's own credits stops the account until an administrator clears it (now Bob's, rule 42c).
- Cost: an estimate before and the actual after; provider-side limits counted as limits; thresholds and alerts (now Bob's, rule 46).
- A run record naming the AI, account and payer of each segment, and a "How this run went" read.
- Named refusals for each way AI use can be refused; an unreadable state fails closed; never a silent degradation.
- A small Civicsmith service on Civicsmith's own account that publishes the signed list and receives sealed test results it cannot open (now Bob's, see the catalogue).

**Open: gaps the entries never address:**

- A standing check over a project is not designed.
- The member-facing surface on which a run is requested and its productions reviewed is not designed.
- Whether `new-version` is among the kinds of suggestion the machine may make.
- Whether a published case must say that AI was used. The record keeps that a text began as a machine draft and whether it was edited; no entry requires disclosure at publication.
- Whether one provider catalogue fits both AI providers and file safety tools. Bob (17 December): "if appropriate". The lane's draft catalogue carries far more than file safety would need.
- Which kinds of draft count as a justification, which is never generated (rule 13). The lane's drafts list the member's own words, a translation, an infraction draft, a bearing draft, a status report, a team description. No entry sorts them.

**Closed: what passes through `kernel/work`.** Bob, 17 December 2026 (harvest map §6, item 83), three properties, each enforced once, for every AI call:

- Every model turn, a conversation included, passes the assistant package's one seam: the payer and the ordered list of accounts, disclosure, the estimate, the test gate and metering (rules 40 to 48).
- Every read the assistant makes goes through the ops its caller class may reach, so keep-away and the reading limits hold wherever it reads (rules 10, 20, 43, 12a).
- `kernel/work` routes only work a package asks for, which a member or the assistant may do and which returns a proposal. A conversation, or a draft or answer a member asks for from the interface, calls the assistant directly.

Whether anything enters the record is decided by the op that receives it, which holds what the assistant sends as a labelled proposal (rule 12a); the member's act decides. Edge cases, such as drafting inside a package's own flow, are settled when the `kernel/work` and assistant contracts are written.

**Closed: reading guides and Design Requirement 12.** The canon had a member's guide become the team's only after another member reviewed it (Investigation, 9 October 2026), which met Design Requirement 12's clause that no person approves or rejects a member's work. Bob, 17 December 2026 (harvest map §6, item 73): "A reading guide is the team's when its author adopts it; another member's review is a recorded reading shown beside it, not an approval." Rule 17a states it.

## In the new architecture

- **Tier and package:** the assistant is a slice, `slice/assistant`, with a fleet worker beside it in `fleet/agent`. The map places the provider adapter in `fleet/agent`, behind the one seam every model turn passes through. It names the catalogue as one of the assistant package's four jobs but places no old module or table for it.
- **`kernel/ops`:** the assistant is a caller class of its own. An op declares which classes may call it, and the assistant's class reaches only ops that look or propose.
- **`kernel/work`:** how any package asks for work that produces proposals, looking above all, to be done, without importing the assistant; a member's authored act is never routed. Routes register; the assistant's route exists only where a team enables it. It routes only work a package asks for; a conversation, or a draft a member asks for from the interface, calls the assistant directly, and the payer, keep-away and gate rules are applied at the assistant's seam and its read ops, not here (Bob, 17 December 2026 (harvest map §6, item 83)).
- **The one seam:** every AI call, a conversation included, passes the assistant package's one seam for payer, disclosure, estimate, gate and metering; the op that receives a result decides whether it enters the record, as a labelled proposal (Bob, 17 December 2026 (harvest map §6, item 83)).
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
- For Bob's ruling on the map revision's questions, 17 December 2026: `docs/harvest/MAP-QUESTIONS.md` question 5; `docs/specs/verification/MAPQ-5-kernel-work.md`.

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
| Rules 42, 43a | Personal subscription never at project or team level nor on another's list; privacy and origin checks as Bob set them, provisional | `rulings.md` L4438 |
| Rule 45 | Disclosure per provider and host; undisclosed hop and unattended run wait | `rulings.md` L4438 |
| Rule 46a (new) | Who sees AI use | Investigation §6, L128 |
| Rule 47 | Adds: never silently degraded | AI Roles §6, L103 |
| Rules 53a-53c (new) | Ways of connecting, key custody, free-tier warning: Bob's answers, provisional | `rulings.md` L4417, L4438, L4459 |
| Rules 46, 48 | Not changed. Later answers (owners see members' use; a synthetic test gate) stated beside them under Settled and open | Their only source is branch `DECISIONS.md` AD43, AD44 (27 October), citing rulings absent from main; both relayed |
| Reading guides, Drafting | Library approved by Bob or someone he names; adopting team reviews its copy; AI drafts, never approves; unsupported sentences flagged, contradicted refused, never relabelled as bias | Investigation §6, L122; §11, L165; AI Roles L70 |
| Provider catalogue | "Add to the list" now "where the group permits"; marked a provisional requirement; Bob's later words added | Branch `REQUIREMENTS.md` AIR10, recorded by `rulings.md` L3733; L4417 |
| Settled and open | "Only looking is routed" attributed to the map author, not Bob; four AI policy choices marked answered; API-key reconciliation stated for Bob; branch-only answers stated as unverified; unadopted drafts summarised; "provider terms" marked as from the lane; `new-version` suggestion kind, AI-use disclosure, the five tensions with the lane's design and the Design Requirements, hunch and strength-axes lines added | HARVEST-MAP §2 L297-306, §6; `rulings.md` L3347, L3802, L4417, L4438; AI Roles §8 L158; PRINCIPLES §6; `BRANCH-lane-ai-design.md` §2, §4 checked against branch files; PRODUCT-BRIEF Design Requirements 1, 12, 14 |
| In the new architecture | Provider adapter in `fleet/agent`; catalogue unplaced; AI credentials `kernel/credentials`, not `kernel/authority`; storage: only `ai_usage` placed (head) | HARVEST-MAP §4 L555, L632; §2 L182, L285; SPLIT-DESIGN L41 |
| In the old code | Modules named | HARVEST-MAP §4 L554-555, L622-635 |
| Omitted rules not added | Suggestions off by default, the member's own switch (a limit of the read-only pilot, superseded for the investigative session); teammates see the running indicator, not the reasoning, and a hold stops deletion on every device (rule 50 already covers the hold) | Ten-rule limit; AI Roles §3 rules 6, 7, L67-68 |


### 17 December 2026, by recency

Bob's instruction of 17 December 2026: where entries contradict, the most recent governs.

| Where | Change | Earlier entry (date) | Later entry (date) |
|---|---|---|---|
| Standing, lane row; Settled and open | The 27 October answers are recorded on the branch's rulings log (`origin/lane/ai-design:build/rulings.md` L5423-5484, K5429-K5490), not on main; no longer "unverified". AD57 and AD58 cite K5493, K5494, which that log does not hold (log ends at K5490): those two rest on the branch's `DECISIONS.md` only. Today's earlier Standing row and "branch-only, unverified" wording amended | Correction of this morning (17 Dec) | Branch rulings log, dated 27 Oct 2026 (document date) |
| Rule 6; rule 6a (new); Who does what; Settled | "and no others" dropped; the four roles stay as vocabulary for looking; the beta's parts added | DEC-24 (early Aug); AI Roles draft §2 (14 Sep); "and no others" the writer's | K5485 (Bob, 27 Oct, AI2) |
| Drafting a case's account | "The one drafted text" removed: the drafting part's drafts and the case's account are allowed as labelled proposals; rule 13 (no generated reason) stands | AI Roles r9 on D56 (Bob, 9 Oct) | K5485 (Bob, 27 Oct) |
| Rule 27 | A hunch is held ungraded | CF §14.4 "held at the hunch's grade" (in force; Bob 1 Aug "a temporary high enough grade") | K1467, K1487 (Bob, 5 Oct); `connection-grammar` R1 |
| Rule 41a (new) | Member asked only when the payer changes | K2352 "never passing the act on" (Bob, 8 Oct, rulings log date) | K4421 (Bob, 21 Oct); K5477 (Bob, 27 Oct, AI3) |
| Rules 42a, 42b, 42c (new) | Personal subscription only if on the allowed list; shared account on any joined project; gateway credits stop the account | Gaps; K5471 (2) drafted "owns" (delegated, 27 Oct) | K5479, K5486, K5478 (Bob, 27 Oct, AI5, AI11, AI4); K5486 settles K5471 (2) |
| Rule 42d (new); "API keys" paragraph | The reconciliation for Bob closed: API keys supported. Applied from a delegated entry (K5429) overriding Bob's own earlier ruling, resting on Bob's own later words | K3347 (Bob, 14 Oct) | AD17/K4421, K4443, K4464 (Bob, 21 Oct); K5429 (session under delegation, 27 Oct) |
| Rule 45a (new); open list | Provider terms shown as optional reading; the "provider terms" open item removed | Lane's question | AD30/K4464 (Bob, 21 Oct); AD57 (Bob, 27 Oct, AI15; branch `DECISIONS.md` only) |
| Rules 46, 46a | Rewritten: paying team's administrators or project's owners see each member's use and cost by name; personal subscription private; "not measurable in money"; limits, alerts. Reverses this morning's "Rules 46, 48 not changed" row | Investigation §6 L126, L128 (Bob, 9 Oct) | K5459 (Bob, 27 Oct, U1); K5488 (Bob, 27 Oct, AI13) |
| Rule 47a (new) | Provider down: the member's choices, wait before switching | Gap (rule 47) | K5489 (Bob, 27 Oct, AI14) |
| Rule 48; rule 48a (new) | Rewritten for the beta: Gate 1 at Bob's marks; real-matters set becomes a standing check; re-tests capped, switchable off with a queue reminder. Reverses this morning's row. PRINCIPLES §3.8's last bullet needs the same correction (not in this file) | Investigation §6 (Bob, 9 Oct); N829; K2479 (delegated, 9 Oct) | K5475 "supersedes N829's and K2479's gate for the beta"; K5480 (Bob, 27 Oct, AI1, AI6) |
| Provider catalogue | Civicsmith keeps the list, Bob decides listing, the team chooses and narrows, members add accounts not entries; status moves, results, stale list, issuer added. Reverses this morning's "where the group permits" for entries; drops the catalogue against Design Requirements 1 and 14 item | DR1, DR4, DR14 (Apr-Jun 2026); AIR10 (17 Oct) | AD10 (Bob, 20 Oct), AD11 (21 Oct); K5481, K5482, K5483, K5487 (Bob, 27 Oct); AD58 (Bob, 27 Oct, branch `DECISIONS.md` only) |
| Settled, "Decided by Bob"; In the new architecture, `kernel/work` | "Only looking is routed" replaced: routed work is proposal-producing work, authored acts never routed; whether asking, drafting, transcribing pass through `kernel/work` stays open (design) | HARVEST-MAP §2 L301 (proposal) | Bob 17 Dec, map §6 items 6, 9; K5485 (27 Oct) |
| Settled and open: drafts paragraph | "None was adopted" amended: a delegated session decided the drafts' points as recommended and began folding them into the plan; points Bob ruled marked | Correction of this morning | K5457, K5464 (session under delegation, 27 Oct) |
| Open list: strength axes | Removed: three axes govern | Case Making R2 (Bob, 2 Aug) | `strength` R1, R10; DEC-82 (Bob, 29 Sep) |
| Open list: hunch | Removed: a hunch has no grade | As rule 27 | As rule 27 |
| Open list: test gate and Design Requirement 12 | Stays open, narrowed: no conflict on gating (the gate is on a tool); whether the test must be transparent has no entry | AD13-AD15 (Bob, 21 Oct) | DR12 (Bob, 17 Dec) |
| Open list: standing check, run surface, `new-version`, AI-use disclosure, one catalogue or two | Stay open: gaps no entry addresses | — | — |
| Open list: which drafts count as justification | Stays open: no entry sorts the draft kinds | D56 (Bob, 9 Oct) | K5485 (Bob, 27 Oct) |
| Open list: reading guides and Design Requirement 12 (new) | Stays open: whether another member's review of a member's guide is approval of a member's work is a reading no verdict makes; if it is, the review stays recorded and shown and stops being a condition | Investigation §6, §11 (Bob, 9 Oct) | DR12 (Bob, 17 Dec) |

### 17 December 2026, Bob's rulings

| Where | Change | Ruling |
|---|---|---|
| Rule 48b (new) | Gate 1's method published: item groups, scoring code, pass marks, every result with its interval, retired items with answers, the real-matters set; only current challenge answers private | Bob, 17 December 2026 (harvest map §6, item 50) |
| Rule 48c (new) | Gate 1 gates a tool Civicsmith offers, not a member's work | Bob, 17 December 2026 (harvest map §6, item 50) |
| Rule 48 | The real-matters set "is published" as well as shown to teams | Bob, 17 December 2026 (harvest map §6, item 50) |
| Open list: test gate and Design Requirement 12 | Closed by rules 48b, 48c | Bob, 17 December 2026 (harvest map §6, item 50) |
| Settled list; lane drafts, first test gate | Gate 1's transparency added; the drafts' "answers held privately" narrowed to current challenge items | Bob, 17 December 2026 (harvest map §6, item 50) |
| Rule 12a (new) | The assistant, a caller who is not an authenticated member, writes no record state; its proposals are held until a member acts | Bob, 17 December 2026 (harvest map §6, item 53) |
| Open list: reading guides | Stays open; noted that the narrowed requirement settles who takes part, and keeps "no person approves or rejects a member's work" | Bob, 17 December 2026 (harvest map §6, item 48) |

### 17 December 2026, Bob's rulings on the open questions

| Where | Change | Ruling |
|---|---|---|
| Rule 17a (new) | A member's reading guide becomes the team's when its author adopts it; another member's review is a recorded reading shown beside it, not an approval or a condition; a shared guide's copy likewise becomes a team's own on a member's adoption | Bob, 17 December 2026 (harvest map §6, item 73) |
| How it works, reading guides | "Becomes the team's after another member reviews it" and "reviews its copy before it becomes its own" replaced by adoption, with the review shown beside the guide | Bob, 17 December 2026 (harvest map §6, item 73) |
| Settled list | Reading guides' adoption added (rule 17a) | Bob, 17 December 2026 (harvest map §6, item 73) |
| Open list: reading guides and Design Requirement 12 | Closed by rule 17a; the "no entry settles it" heading, now empty, replaced by the closing note | Bob, 17 December 2026 (harvest map §6, item 73) |

### 17 December 2026, readings checked against the canon

| Where | Change | Why (source) |
|---|---|---|
| How it works, drafting a case's account | "Only framing that follows a documented bias statement may stay, marked in the text" replaced: framing following a declared bias statement only in drafts and working products, marked and tied to the statement; a published case carries none and prints the declared lens only as a disclosure; nothing rests on the bias, every finding stands without it, every hunch cleared; an unsupported claim cannot be relabelled as bias; lying is not bias | `docs/specs/verification/CANON-READINGS.md` §2. Earlier canon (Investigation §11 L165, L168; Case Making L345; 9 Oct) superseded by Bob, 17 December 2026: PRINCIPLES §5 item 4; harvest map §6 items 23, 33 |

### 17 December 2026, Bob's rulings on the map revision's questions

| Where | Change | Ruling |
|---|---|---|
| Open: gaps | "Whether asking, drafting and transcribing pass through `kernel/work`" closed and removed; new "Closed: what passes through `kernel/work`": every model turn through the assistant's one seam, every read through the ops its caller class may reach, `kernel/work` routing only work a package asks for, and record entry decided by the receiving op as a labelled proposal | Bob, 17 December 2026 (harvest map §6, item 83) |
| In the new architecture | `kernel/work` bullet narrowed to work a package asks for; new bullet for the one seam | Bob, 17 December 2026 (harvest map §6, item 83) |
| Sources | `MAP-QUESTIONS.md` question 5 and `verification/MAPQ-5-kernel-work.md` named | Bob, 17 December 2026 (harvest map §6, item 83) |
