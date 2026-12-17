# Civicsmith: product brief

Distilled 17 December 2026 from the old repository's canon, chiefly the Design Requirements, the System Design and the Investigation document, and from Bob's decisions of 16 and 17 December 2026. It states what the product is and what it must always be. It rules nothing: where it and its sources differ, the sources and Bob's rulings govern.

This is a first distillation. I read the Design Requirements, the Investigation document and the Assistant and AI Roles document whole. The rest of the canon is drawn on here only through the System Design's summary of it, and each construct's spec will correct this brief where it is wrong.

## 1. What Civicsmith is

Civicsmith is software a community group runs to hold local government, and those who work with it, to the law and to its own stated policies.

> Civicsmith exists to answer questions, make a case, tell a story, and take action to affect a living civic system. (Bob, 1 August 2026)

It supports a member along one path: questioning, exploring, discovering, documenting and impacting the civic system they live in. A capability that does not serve that path is not obviously worth building.

**The stance.** The objective is better government, through greater understanding, increased accountability, and the separation of narrative from evidence. All stakeholders are presumed to want better outcomes. Bad actors are identified by evidence, never assumed by role. Less narrative lets the full range of possibilities be seen and considered.

**The product is the trustworthiness of the record.** A group captures what a public body published and can prove later that it said what the group claims. A defect that lets the record claim more than it can support is worse than a missing feature.

**Names.** "Believe in Oakland" is the framework and the first community to adopt it; the canon abbreviates it BIO. Civicsmith is the software. The framework is location-neutral, and other communities adopt it under their own names.

## 2. Who it is for

- **One person with a few hours a week.** The system must be genuinely useful to a single individual, who can learn the principles, reach public data, produce a compliant work product, start the escalation protocol and publish, without help or approval from anyone.
- **A small group,** working together on shared questions.
- **A larger organisation or a coalition,** on the same framework. Nothing is added or changed in the framework as the network grows. The software's storage grows through service levels; the principles and standards do not change.
- **A stranger,** who holds no account and can still read a published case and check it.

## 3. The values and principles

**Core values**

1. Our government is held accountable only when we are paying sustained attention. There are no shortcuts and no substitutes.
2. It is our duty as citizens to verify that our government is acting lawfully. The law guarantees our right to do so.
3. Accountability is built on credible facts. Nothing else holds up.
4. Our government must follow the law and its stated policies. No exceptions.

**Operational principles**

1. We hold government to the law and its stated policies. We take no position on what the policies should be.
2. Show your work. Always.
3. The clock runs. Deadlines are deadlines.
4. Follow the evidence wherever it goes. When the evidence changes, the findings change.
5. Credibility is demonstrated by the work. Not by credentials, title, or assertion.
6. We pursue accountability to completion. Compliance restored. Consequences addressed.
7. Every group commits to the principles. No group speaks for Believe in Oakland.
8. Pressure against supporters is evidence, not a distraction. Document everything.

## 4. The fifteen design requirements

"The system fails if any requirement is violated." On conflict with any other document, these govern.

| # | Requirement | What it means for the software |
|---|---|---|
| 1 | Fully distributed. No hierarchy, no headquarters, no central authority | "The protocol is the authority." Each group runs its own copy. On a group's own copy, a second administrator is recommended, not required |
| 2 | Works at every scale without modification | The same framework for one person, a group and a federation |
| 3 | Groups form and dissolve freely | No registration, no approval, private operation allowed. A dissolved group's published work survives it |
| 4 | Quality by publishing standards and reproducibility, not gatekeepers | No review board. Any group publishes at any time. Compliance is checkable by anyone, by hand or by tool |
| 5 | Each group keeps its own accepted body of work | No canonical source of truth. Acceptance is public and traceable. Two groups may reach different judgments on the same verified evidence; a fork at the fact layer is a reproducibility problem to investigate |
| 6 | Every published work product carries standard metadata | Sources sufficient for independent retrieval; method sufficient to reproduce; relationships disclosed. People materially involved are named with their documented acts, each with a recorded basis checked before publication |
| 7 | Escalation runs on defined stages with documented triggers | Seven stages: Discovery and Documentation, Notification, Clock Starts, Response Evaluation, Escalation to Legal Tools, Sustained Attention, Political Accountability. A met trigger proposes the next stage; a member advances it. The protocol never advances itself |
| 8 | Evidence is separated from legal strategy; actions are classified by risk | Three tiers: file freely; file with caution; do not file without competent counsel. For the third, a counsel packet is prepared for counsel the group names, never published and never in a form that can be filed as it stands |
| 9 | Multiple platforms; none essential | Groups communicate and host where they choose |
| 10 | A public directory and gateway | Now at believeincities.org by place. Entries appear without pre-approval. A group's record is shown as facts, never a score |
| 11 | Starter materials sufficient for immediate participation | Understandable with no prior civic experience, usable within one session |
| 12 | Tools are advisory, transparent and optional | See below |
| 13 | Designed to function under active opposition | Every design choice assumes attempts to disrupt, co-opt, discredit, infiltrate and legally harass the network and its supporters |
| 14 | No single point of failure | No person, group, platform, funder, attorney or relationship is essential |
| 15 | Evolves through documented practice and broad consensus | The system is subject to the same evidence-based evolution it demands of its work products |

**Requirement 12 in its current form.** Bob approved this wording on 17 December 2026, to recognise that evidence and reasoning are a gate on what enters a work product:

> All tools are advisory, transparent, and optional. No tool, and no person, has authority to approve or reject a member's work or to gate who takes part. The one gate is the record's own: a work product carries only what its evidence supports through reasoning the record can show, and that check is mechanical, the same for everyone, and open to inspection.

## 5. What a group does with it

The product's work forms a chain. Each step rests on the one before it.

| Step | What happens |
|---|---|
| Documents | The group captures what a public body published, with proof of what the bytes are, where they came from and when. Admission requires provenance, never relevance |
| Content | The documents are read. Content is a reference to a part of a document, up to the whole, and is the unit everything else cites |
| Meaning | What the content says about the world is held in dimensions: time, money, organisations and people, ties, and the norms conduct is measured against (laws, standards, policies, judgments). The Investigation document calls these "the maps" |
| Understanding | Data, reasoning and experience brought together for a member who is about to judge: what the record holds, what follows from it, and the hunches, leads and contradictions people bring |
| Investigations | A project has an objective and a stated condition for meeting it. Members pose questions, take steps, draw on evidence and conclude. Progress is computed from the record, never reported |
| Cases | A group stands behind its findings and publishes. A published case stands by itself: a stranger can check it, and another group can import it and recreate each finding |
| Actions | The group turns what it has learned into what it does: a determination against the rule that binds, a plan, filings and communications, and escalation by stages |

"Investigations and actions are processes on that data. Steps are smaller operations within them." (Investigation §4)

## 6. The four parties

The relationship at the centre of the product is among four parties, not two.

| Party | Its part | What it may never do |
|---|---|---|
| The machine | Looks, finds, proposes, prepares, points | Conclude, vouch, accept, attest |
| The member | Asks the question, authors, concludes, stands behind | Make something true by saying so |
| Evidence | What a conclusion must rest on | Be asserted into being |
| Reasoning | How support is computed from evidence | Be a matter of anyone's opinion |

"The machine may do the looking; the member does the concluding." (Bob, 3 August 2026)

People tend to insert and over-weight their own bias and narrative. Civicsmith lets a hunch or a bias into an investigation, because an unproven one sometimes turns out to be true, but it grades something as true only when the evidence supports it through solid reasoning. "A member's act commits the group, but what it rests on is graded evidence held to the project's bar. Judgement applies to what a finding signifies and whether to act on it, never to what the facts are." (Investigation §1)

`harvest/PRINCIPLES.md` sets out the full rules.

## 7. What must always be true

1. **Undetermined is a first-class answer,** and is stated with its reason.
2. **An outcome that costs nothing to produce is not evidence.**
3. **Derived things inform; authored acts bind.**
4. **Strength is derived, never stated.** No act of a member declares an objective met.
5. **Absence is recorded.** A look that found nothing is a finding, and it is said at which level nothing was found.
6. **Every authored act is attributed** to the person who performed it.
7. **Bias is declared.** A hunch is held and labelled, and never counted as support. Every hunch is cleared before publication. The declared bias is shown in a published case as a disclosure.
8. **Publication is one-way.** A correction is a new edition.
9. **A case carries no narrative.** Narrative is what someone recalls, believes or wishes to convey that the evidence does not itself establish. The story a case tells is the one its evidence and reasoning establish. (Bob, 17 December 2026, correcting the canon's earlier wording, "no stories".)
10. **Every capture is kept as evidence** and never altered. Nothing captured is used before it has a file safety verdict.
11. **The product works fully without AI.** The assistant is optional and, where enabled, a click away on every surface.
12. **A group can leave** with a verifiable copy of its record.
13. **No investigation has a private person's private life as its subject.** Officials are investigated in their official acts.
14. **The member is respected.** Inform once at the act; never nag. Nothing measures a member.

## 8. The seventeen constructs

The canon divides the system into seventeen major constructs. Each gets one spec in `docs/specs/`. Specs marked "written" exist; the others are to come.

| # | Construct | In one line | Spec |
|---|---|---|---|
| 1 | Membership and authority | Who may perform which act, and what an act is worth | to come |
| 2 | Intake, capture and provenance | How material enters the record; the record's trust root | to come |
| 3 | The record | The shape everything is stored in and checked against | to come |
| 4 | Content | The unit the record points at: "the heart of the system" | to come |
| 5 | Document profile and extraction | How bytes become readable text and readings, honestly | to come |
| 6 | Meaning | Entities, connections and progressions, each with a grade | to come |
| 7 | Declared bias | What a member brings to the record, stated | to come |
| 8 | Intent and inquiry | From goal to case: questions, legs, findings, contradiction | to come; `08a-investigation.md` is written |
| 9 | Retrieval | The store as a read-through cache; search at four levels | to come |
| 10 | Standing intent and monitoring | The record stays current without anyone asking | to come |
| 11 | The assistant and the AI roles | What the machine may do, and never do | `11-assistant-and-ai-roles.md`, written |
| 12 | Member surfaces and interaction | How a member reaches the record and walks the path | to come |
| 13 | Publication, audiences and communications | Where trustworthiness becomes public and irreversible | to come |
| 14 | Scheduler and operations | The instance keeps itself current and recovers by state | to come |
| 15 | Distribution | The installer, releases and the fleet: sovereign instances | to come |
| 16 | Action | Where the record becomes civic effect | to come |
| 17 | People, events, money and obligations | The dimensions, each with its one owner and one shared shape | to come, one spec per dimension |

## 9. What Civicsmith is not

- **Not a hosted service.** Each group installs its own copy in its own account. The distribution model is the product.
- **Not an advocate for policy.** It holds government to existing law and stated policy and takes no position on what policy should be. Candidate support and policy advocacy are outside it.
- **Not a carrier of narrative.** Civicsmith exists, among other things, to tell a story, and a case tells one. It is the story the evidence and reasoning establish, with no narrative added.
- **Not a judge.** It assembles what a judgment is made from. Members judge what a finding signifies and whether to act.
- **Not a gatekeeper.** No board, no approver, no ranking of groups or members.
- **Not a tool for investigating private lives.**

## 10. Words used throughout

| Word | Meaning |
|---|---|
| Record | Everything a group's copy holds, from captured documents through to understanding. Global to the group by default |
| Capture | A document taken into the record with proof of what it is and where it came from |
| Content | A reference to part of a document, up to the whole |
| Dimension | A body of knowledge an investigation traverses: time, money, organisations, ties, and the norms |
| Norm | Anything conduct is measured against: a law, a standard, a policy or a judgment |
| Understanding | Data, reasoning and experience brought together for a member about to judge |
| Project | A focus on the record with an objective. It owns its own thinking and little else |
| Question | What a project poses in pursuit of its objective. Several projects may draw on one question |
| Step | Work done in pursuit of an answer. Never evidence in itself |
| Leg | A piece of support a member draws for a conclusion, with its grade |
| Finding | A question concluded |
| Bar | The grade a project requires before it will publish |
| Grade | How directly something is established. Earned, never asserted |
| Hunch | A connection held ahead of its evidence. Kept apart, never counted |
| Narrative | What someone recalls, believes or wishes to convey that the evidence does not itself establish. It says where to look. It is never evidence and never in a published case |
| Case | What a project produces and the group publishes |
| Edition | One published state of a case. Never changed; superseded by a new one |
| Construct | One of the canon's seventeen major parts of the system |
