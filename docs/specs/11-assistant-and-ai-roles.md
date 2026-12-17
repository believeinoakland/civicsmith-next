# The assistant and the AI roles

## Standing

Distilled 17 December 2026.

| Source | Status | How it was read |
|---|---|---|
| `BIO_Assistant_and_AI_Roles_v0_1.md` | Draft awaiting Bob's review. It rules nothing itself: every rule in it is restated from a ruling made elsewhere | Whole |
| `BIO_Investigation_v0_1.md` §5, §6, §9, §10 | In force; approved by Bob, 9 October 2026 | Whole |
| `build/rulings-product/ai.md` | Bob's product rulings on the assistant and AI accounts | Whole |
| `build/plan/lane-ai-design/` | Requirements for several AI providers; provisionally agreed, not ruled | Through a separate investigation's report, not read by me |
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
4. A rule the assistant is told is an instruction. A rule the system refuses is a fence. Every boundary here is enforced by refusal, by name. No instruction or skill may hold a gate.
5. The assistant holds no copy of the rules. It asks the system.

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
17. It never approves a reading guide, and no guide can loosen its rules.
18. It never infers a cause. Cause is stated by a source or established by a concluded finding.
19. It never explores a person on its own.
20. It never reads material under a keep-away limit.

**Attested acts**

21. An attested act, such as ratifying a finding or a case, is delivered only by a person's own signed-in session. Never by a machine credential and never by a bearer token, even one carrying a member's valid signature. "The signature proves who authorised; the credential that delivers it decides when the record changes."
22. The record states both the signer and the session that delivered the act.

**How its work reaches the record**

23. One accepting act covers every kind of proposal. The member takes it up as proposed, takes it up edited, or writes their own, and the record keeps which.
24. Where accepting would make a member vouch for a legal or authored statement, the member writes it in their own words.
25. Machine work is labelled as machine work wherever it is shown.
26. A fact the AI found loses no strength for that. A passage whose words are the publisher's own, verified in the document by code, keeps the document's capture grade. "The machine only pointed."
27. A connection the machine proposes carries only the grade the record can earn for it. The machine never grants the top grade.
28. Text the AI read from a picture of a page is graded "undetermined" until its accuracy is measured. A member who checks a passage against the page may confirm it.
29. A machine-proposed row is part of a finding only when a member cites it. An uncited one is a proposal: never deleted, never counted as coverage.
30. The ratio of what the machine proposed to what members cited is published, per run and per project.

**Signals and hunches**

31. The system's judgement of a find is a labelled signal, shown with how it was worked out and its measured false-alarm rate. It is never a grade, never a stored score, and never used to hide or rank what members see.
32. The system's hunches and hypotheses are kept apart from members', under their own heading. A member who takes one up holds it as their own, noted as having come from the system.

**Runs**

33. Every AI run starts at a member's act. The exceptions are a member's own standing question, and exploring that an account's owner has switched on.
34. A run is a recorded object. It keeps the conditions it was formed under: the bias in force, the project's bar, the question as it stood, and the version of its instructions.
35. A run is bounded, and the bounds are recorded as allowed and consumed. When a bound stops a run, the log says which and where.
36. Control flow is code; judgement is inside a step. The model decides what to search for and what a report means. Code decides how many passes, when the loop stops, and every fence. The model never decides when to stop.
37. A run checks its own work before proposing, and the checks are the system's own.
38. Partial results survive. A resumed run reads its own log and continues.
39. A run interrupted and resumed is resumed only under the credential that opened it.

**Accounts, limits and cost**

40. For a member's act, the paying account is the project's if it has one, else the member's own, else the group's. The account chosen is the one used.
41. An account at its limit, or with that use switched off, refuses. It never passes the act on to the next.
42. A member's own subscription serves only that member.
43. Keep-away binds every account.
44. A project's "no AI" covers what is its own. Material it shares with other projects follows the group's setting.
45. A member is told, before first use, that their questions and the material read go to the provider under that account.
46. Before an AI act an estimate is shown, and after it the actual cost. Both are shown only to the paying account's owners. Nobody sees another member's spending.

**Without AI, and before AI**

47. Every capability works fully without the assistant. A member no account reaches has an assistant that says so.
48. No AI part reaches members before it passes Civicsmith's own test investigations: real public matters, frozen with their documents, with answers written by people.
49. A member sees the assistant's progress as it happens, and its answer only after the system's check.

**Transcripts**

50. Transcripts are internal notes: kept on the device, time-limited, deleted at publication, never in the record. Deletion stops while a legal hold stands.
51. The observation log records where a search went. It is never a transcript.

**Providers**

52. The assistant supports several AI providers, chosen by group, project and member. Anthropic is one of them.
53. The rest of the system never names a provider.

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

A guide says what to look for in one kind of document. Civicsmith ships a library, each guide included only after measured use shows it works. A group keeps its own: a member's guide is usable by that member at once and becomes the group's after another member reviews it. Guides can be shared between groups. When the AI reads a kind of document it loads that kind's guide, so the AI's reading and the by-hand checklist are the same thing.

### Drafting a case's account

The system may draft a case's written account from the evidence, in more than one framing, each labelled as the system's. The member writes the account, from a draft or from nothing, and it is published as the member's. Before publication every sentence is checked against the evidence it cites. This is the one drafted text allowed; no justification is ever generated.

### The provider catalogue

A catalogue of known providers lets administrators and members choose, and add to the list. The intended shape is one adapter and one catalogue entry per provider, with plans, prices and models held as data. The group's administrator sets what is offered; a project narrows it; a member chooses or adds.

## Who does what

| | Does |
|---|---|
| A member | Poses the question; starts a run; decides on every proposal; concludes; attests; captures |
| The assistant | Finds, pursues, extracts, checks; requests captures of what the record already points to; conducts an act the member performs; drafts where drafting is allowed |
| The system | Enforces every fence by refusal; bounds and logs each run; checks a run's output; captures; labels and grades; chooses the paying account; keeps the record |

## Settled and open

**Settled:** the boundary; the four roles; that every machine write is a proposal; who may deliver an attested act; capture by the system only; runs start at a member's act; the order of accounts and that a limit refuses; keep-away; signals and hunches; the product without AI; several providers with Anthropic as one; that only looking is routed to the assistant.

**Provisional:** the requirements for several providers are a working bar, not yet ruled.

**Open, as the canon records it:**

- A standing check over a project is not designed.
- The member-facing surface on which a run is requested and its productions reviewed is not designed.
- Four AI policy choices are Bob's own research and are not to be raised: the ways of connecting, providers in certain jurisdictions, free tiers, and consumer subscriptions.
- Provider terms on an application that holds a customer's key.

**Open, from the re-architecture:**

- Whether one provider catalogue fits both AI providers and file safety tools.

## In the new architecture

- **Tier and package:** the assistant is a slice, `slice/assistant`, with the provider adapters and the catalogue inside it and a fleet worker beside it.
- **`kernel/ops`:** the assistant is a caller class of its own. An op declares which classes may call it, and the assistant's class reaches only ops that look or propose.
- **`kernel/work`:** how any package asks for looking to be done, without importing the assistant. Routes register; the assistant's route exists only where a group enables it.
- **`kernel/authority`:** the credential class, its task scope, and the rule that it sees no more than the member it acts for.
- **Wave:** before the beta, after the first spine.
- **Storage scope:** runs, accounts and spend are group-wide; a project's account and limits belong to the project.

## In the old code

- **Built:** the run as an object with bounds and a log; the credential class and its refusals; the choice of paying account; spend and limits; machine proposals and their labels; the refusal of machine attestation.
- **Built for one provider only:** every model call passes through one seam, which is shaped for Anthropic. No table has a provider field.
- **Designed, not built:** the member-facing assistant's flow and its first-message door; the provider catalogue.
- **Absent:** any general way to route looking between a member and the assistant. Today each module tests for a machine caller itself.

## Sources

- `docs/architecture/BIO_Assistant_and_AI_Roles_v0_1.md`, whole.
- `docs/architecture/BIO_Investigation_v0_1.md` §1, §5, §6, §7, §9, §10, §11.
- `build/rulings-product/ai.md`.
- `build/plan/lane-ai-design/` (requirements and charter), by report.
- `docs/harvest/PRINCIPLES.md` and `docs/harvest/HARVEST-MAP.md` in this repository, for the decisions of 17 December 2026.
