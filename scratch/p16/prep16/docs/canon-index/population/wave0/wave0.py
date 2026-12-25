"""Population wave 0: the foundation's distilled form (PLAN.md; harvest map §6 item 99).

Sources: docs/PRODUCT-BRIEF.md §§1-4, 7, 9 and docs/harvest/PRINCIPLES.md §§1-3.0, both of
17 December 2026, as corrected against the specs and Bob's rulings. One fold per foundation
group; each waits for Bob's approval in the viewer (the foundation is guarded).

  python3 wave0.py          writes fold-<group>.json beside this file
The map files (map/*.tsv) are written by map.py once the folds are applied and keys exist.
"""
import json, pathlib

HERE = pathlib.Path(__file__).parent
OLD = "civicsmith-copy:docs/architecture/"
BRIEF, PRIN = "docs/PRODUCT-BRIEF.md", "docs/harvest/PRINCIPLES.md"
DR, RM, SD, CF, INV, IDOC, SR, DB, CM, IC = (OLD + x for x in (
    "BIO_Design_Requirements_v2.md", "BIO_Complete_Roadmap_v5.md", "BIO_System_Design.md",
    "BIO_Content_Framework_v0_10.md", "BIO_Investigation_v0_1.md", "BIO_Intake_Doctrine_v1_1.md",
    "BIO_State_Rules_Consistency_v1_5.md", "BIO_Declared_Bias_v0_1.md", "BIO_Case_Making_v0_1.md",
    "BIO_Interaction_Constructs_v0_1.md"))

# Foundation groups in the hosted canon (made by the empty tree, item 98).
G = {"mission": "ntsc8t", "values": "7njecs", "op": "ay75c0", "doctrine": "kq2dnx", "dreqs": "kzpkr3",
     "objectives": "xw04k0"}


def e(title, body, why, sources, kind, unit, children=None):
    return {"title": title, "body": body, "why": why, "sources": sources, "kind": kind, "unit": unit,
            "children": children or []}


def grp(title, body, why, children, unit=""):
    return e(title, body, why, [], "group", unit, children)


# ---------- Mission and the stance ----------
MISSION = [
    e("Civicsmith's purpose",
      "Civicsmith exists to answer questions, make a case, tell a story, and take action to affect a living "
      "civic system. It is software a community team runs to hold local government, and those who work with "
      "it, to the law and to its own stated policies.",
      "Every capability is judged by whether it serves this purpose.",
      [(BRIEF, "§1"), (PRIN, "§1"), (SD, "§1")], "mission", "brief §1 purpose"),
    e("The path a member walks",
      "Civicsmith supports a member along one path: questioning, exploring, discovering, documenting and "
      "impacting the civic system they live in. A capability that does not serve that path is not obviously "
      "worth building.",
      "The path is the test of scope.", [(BRIEF, "§1"), (SD, "§1")], "mission", "brief §1 path"),
    e("The stance",
      "The objective is better government, through greater understanding, increased accountability, and the "
      "separation of narrative from evidence. All stakeholders are presumed to want better outcomes. Bad "
      "actors are identified by evidence, never assumed by role. Less narrative lets the full range of "
      "possibilities be seen and considered.",
      "A tool that presumed bad faith would become a weapon, not an instrument of accountability.",
      [(BRIEF, "§1 The stance"), (SD, "§1")], "mission", "brief §1 stance"),
    e("The product is the trustworthiness of the record",
      "A team captures what a public body published and can prove later that it said what the team claims. "
      "The record may hold any information that carries honest provenance, including what members bring and "
      "what arrives unasked. What a capture proves is that the bytes are unchanged since the team took them: "
      "it is the team's attestation of what the source served. A defect that lets the record claim more than "
      "it can support is worse than a missing feature.",
      "Accountability is built on credible facts; nothing else holds up.",
      [(BRIEF, "§1"), (PRIN, "§1"), (SD, "§1")], "mission", "brief §1 trustworthiness"),
    e("Who Civicsmith is for",
      "- **One person with a few hours a week,** who can learn the principles, reach public data, produce a "
      "compliant work product, start the escalation protocol and publish, without help or approval from "
      "anyone.\n- **A small team,** working together on shared questions.\n- **A larger organisation or a "
      "coalition,** on the same framework: nothing is added or changed in the framework as the network "
      "grows; storage grows through service levels, the principles and standards do not change.\n- **A "
      "stranger,** who holds no account and can still read a published case and check it.",
      "The system must be genuinely useful to a single individual, and scale without changing.",
      [(BRIEF, "§2"), (DR, "requirement 2")], "mission", "brief §2"),
    e("The framework and the software",
      "Believe in Oakland is the framework and the first community to adopt it. Civicsmith is the software. "
      "The framework is location-neutral, and other communities adopt it under their own names.",
      "The software serves any community; the first adopter's name is not the product's.",
      [(BRIEF, "§1 Names")], "mission", "brief §1 names"),
    grp("What Civicsmith is not",
        "What Civicsmith is not, stated so that no feature drifts toward it.",
        "The boundaries are as much a part of the product as its features.", [
        e("Not a hosted service", "Each team installs its own copy in its own account. The distribution model "
          "is the product.", "No single point of failure; the protocol is the authority.",
          [(BRIEF, "§9")], "mission", "brief §9 hosted"),
        e("Not an advocate for policy", "Civicsmith holds government to existing law and stated policy and "
          "takes no position on what policy should be. Candidate support and policy advocacy are outside it.",
          "Policy neutrality is what lets anyone trust the work.", [(BRIEF, "§9")], "mission", "brief §9 policy"),
        e("Not a carrier of narrative", "A case tells a story: the one its evidence and reasoning establish, "
          "with no narrative added.", "Narrative is what the evidence does not itself establish.",
          [(BRIEF, "§9")], "mission", "brief §9 narrative"),
        e("Not a judge", "Civicsmith assembles what a judgment is made from. Members judge what a finding "
          "signifies and whether to act.", "The machine looks; the member concludes.",
          [(BRIEF, "§9")], "mission", "brief §9 judge"),
        e("Not a gatekeeper", "No board, no approver, no ranking of teams or members.",
          "Quality comes from publishing standards and reproducibility, not gatekeepers.",
          [(BRIEF, "§9")], "mission", "brief §9 gatekeeper"),
        e("Not a tool for investigating private lives", "Civicsmith is not used to investigate private lives.",
          "Officials are investigated in their official acts; private persons are not subjects.",
          [(BRIEF, "§9")], "mission", "brief §9 private lives"),
    ], unit="brief §9"),
]

# ---------- Values ----------
VALUES = [
    e("Sustained attention", "Our government is held accountable only when we are paying sustained "
      "attention. There are no shortcuts and no substitutes.", "", [(BRIEF, "§3 value 1"), (RM, "§4")], "value", "brief §3 value 1"),
    e("The duty to verify", "It is our duty as citizens to verify that our government is acting lawfully. The "
      "law guarantees our right to do so.", "", [(BRIEF, "§3 value 2"), (RM, "§4")], "value", "brief §3 value 2"),
    e("Credible facts", "Accountability is built on credible facts. Nothing else holds up.", "",
      [(BRIEF, "§3 value 3"), (RM, "§4")], "value", "brief §3 value 3"),
    e("The law and stated policy", "Our government must follow the law and its stated policies. No exceptions.",
      "", [(BRIEF, "§3 value 4"), (RM, "§4")], "value", "brief §3 value 4"),
]

# ---------- Operational principles ----------
OPS = [
    ("Policy-neutral", "We hold government to the law and its stated policies. We take no position on what the policies should be."),
    ("Show your work", "Show your work. Always."),
    ("The clock runs", "The clock runs. Deadlines are deadlines."),
    ("Follow the evidence", "Follow the evidence wherever it goes. When the evidence changes, the findings change."),
    ("Credibility is demonstrated by the work", "Credibility is demonstrated by the work. Not by credentials, title, or assertion."),
    ("Accountability to completion", "We pursue accountability to completion. Compliance restored. Consequences addressed."),
    ("Every team commits to the principles", "Every team commits to the principles. No team speaks for Believe in Oakland."),
    ("Pressure is evidence", "Pressure against supporters is evidence, not a distraction. Document everything."),
]
OPERATIONAL = [e(t, b, "", [(BRIEF, f"§3 operational principle {i}"), (RM, "§5")], "principle",
                 f"brief §3 operational principle {i}") for i, (t, b) in enumerate(OPS, 1)]

# ---------- The design doctrine (brief §7 and PRINCIPLES.md §2, §3.0, merged) ----------
DOCTRINE = [
    grp("Evidence and the record", "What the record admits, keeps and says.",
        "The product is the trustworthiness of the record.", [
        e("Admission requires provenance, never relevance", "Anything that carries honest provenance may enter "
          "the record. Relevance to a stated need is not an admission criterion.",
          "A record filtered by what someone wanted to find can only confirm it.",
          [(PRIN, "§2"), (IDOC, "§1a")], "principle", "principles §2 admission"),
        e("No goal-directed collection", "A goal never filters what is recorded, retained, or shown.",
          "What was looked for must not decide what is kept.", [(PRIN, "§2"), (CF, "invariant 7")],
          "principle", "principles §2 goal-directed"),
        e("Every capture is kept and never altered", "Every capture is kept as evidence and never altered. "
          "Nothing is evicted. The one exception is expunging, on its stated grounds only, and it leaves a mark "
          "that it was done. Nothing captured is used before it has a file safety verdict.",
          "A record that can be quietly changed proves nothing.", [(BRIEF, "§7 item 10")], "principle",
          "brief §7 item 10"),
        e("Absence is recorded", "A look that found nothing is a finding, and it is said at which level nothing "
          "was found. An absence is recorded only with the authority it was looked for under; \"never looked\" "
          "is not stored as an absence.", "The negative result is a finding.",
          [(BRIEF, "§7 item 5"), (PRIN, "§2"), (CF, "invariant 9")], "principle", "brief §7 item 5"),
        e("Undetermined is a first-class answer", "Undetermined is a first-class answer, and is stated with "
          "its reason.", "Forcing an answer the record cannot support is a false claim.",
          [(BRIEF, "§7 item 1"), (PRIN, "§2"), (SD, "§1"), (IC, "")], "principle", "brief §7 item 1"),
        e("An outcome that costs nothing is not evidence", "An equality or outcome that costs nothing to "
          "produce is not evidence.", "What anyone could produce at will proves nothing.",
          [(BRIEF, "§7 item 2"), (PRIN, "§2"), (SD, "§1")], "principle", "brief §7 item 2"),
    ]),
    grp("Reasoning and strength", "How support is computed, and who may not set it.",
        "Reasoning is not a matter of anyone's opinion.", [
        e("Verification is mechanical", "Only a mechanical check run against the written artifact produces "
          "conformance. It is the same for everyone and open to inspection.",
          "A check that depends on who runs it is a gatekeeper.", [(PRIN, "§2"), (SR, "§8")], "principle",
          "principles §2 mechanical"),
        e("Derived things inform; authored acts bind", "What blocks a state transition, commits the team, or "
          "changes doctrine is always a member's authored act. What is derived informs it.",
          "Only someone who stands behind an act can bind the team to it.",
          [(BRIEF, "§7 item 3"), (PRIN, "§2"), (CF, "invariant 8")], "principle", "brief §7 item 3"),
        e("Strength is derived, never stated", "No act of a member declares an objective met; progress is "
          "computed from the record. Strength is never one number: it has three axes, reported side by side: "
          "capture (how well the documents are established), connection (how well the connections are), and "
          "testimony (what rests on a person's account). The weakest leg governs where legs are joined by "
          "\"and\"; independent branches joined by \"or\" are read differently.",
          "What a conclusion is worth is the evidence's to say, not the author's.",
          [(BRIEF, "§7 item 4"), (PRIN, "§2"), (INV, "§2")], "principle", "brief §7 item 4"),
        e("A supported case is easy, an unsupported one hard", "Make a supported case easy to build and an "
          "unsupported one hard to state.", "The design should pull members toward evidence, not away from it.",
          [(PRIN, "§2, §3.0"), (CM, "§4a")], "principle", "principles §2 supported case"),
    ]),
    grp("The four parties", "The four parties: the machine, the member, evidence and reasoning, and what each may "
        "never do.", "Both machine and member are fenced, by different things.", [
        e("Four parties, not two", "| Party | Its part | What it may never do |\n|---|---|---|\n| The machine | "
          "Looks, finds, proposes, prepares, points | Conclude, vouch, accept, attest |\n| The member | Asks the "
          "question, authors, concludes, stands behind | Make something true by saying so |\n| Evidence | What a "
          "conclusion must rest on: captured, with provenance, cited to the passage | Be asserted into being |\n"
          "| Reasoning | How support is computed from evidence: derived, mechanical, the weakest leg governing | "
          "Be a matter of anyone's opinion |",
          "People tend to insert and over-weight their own bias and narrative; Civicsmith admits a hunch or a "
          "bias, because an unproven one sometimes turns out true, but grades something as true only when the "
          "evidence supports it through solid reasoning.",
          [(BRIEF, "§6"), (PRIN, "§3.0")], "principle", "principles §3.0 four parties"),
        e("The machine looks; the member concludes", "The machine may do the looking; the member does the "
          "concluding.", "A conclusion is an act someone stands behind; a machine cannot stand behind anything.",
          [(BRIEF, "§6"), (PRIN, "§3.0")], "principle", "brief §6 machine looks"),
        e("Judgment has a limited object", "Judgment applies to what a finding signifies and whether to act on "
          "it, never to what the facts are. A member's act commits the team, but what it rests on is graded "
          "evidence held to the project's bar.", "The facts are the evidence's; their significance is the member's.",
          [(BRIEF, "§6"), (PRIN, "§3.0"), (INV, "§1")], "principle", "principles §3.0 judgment"),
        e("Every authored act is attributed", "Every authored act is attributed to the person who performed it.",
          "Standing behind an act means being named with it.", [(BRIEF, "§7 item 6")], "principle", "brief §7 item 6"),
        e("Bias is declared", "No process consults an undeclared lens, and bias never shapes what is captured or "
          "monitored, only how conclusions are weighed. A hunch is admitted, held and labelled, and never counted "
          "as support; a hunch presented as support is disqualifying. Every hunch is cleared before publication. "
          "Work made under a lens that has since changed carries bias debt: it is disclosed, travels with the "
          "work, and does not block publication. The declared bias is shown in a published case as a disclosure.",
          "The most dangerous bias is the denied one; the honest system makes the lens part of the record.",
          [(BRIEF, "§7 item 7"), (PRIN, "§2, §3.0"), (DB, "")], "principle", "brief §7 item 7"),
        e("The member is respected", "Inform once at the act; never nag. Nothing is preselected. An act a member "
          "cannot perform is absent, never greyed. Nothing measures a member. The weight of an act is felt in "
          "proportion to what it commits.", "Respect is what keeps a volunteer coming back.",
          [(BRIEF, "§7 item 14"), (PRIN, "§2")], "principle", "brief §7 item 14"),
    ]),
    grp("Publication", "What holds for every published case.", "Publication is where trustworthiness becomes "
        "public and irreversible.", [
        e("Publication is one-way", "Publishing is irreversible. A correction is a new edition. A withdrawal is "
          "not a correction, and is never lifted.", "What was published was seen; the record must say so.",
          [(BRIEF, "§7 item 8"), (PRIN, "§2")], "principle", "brief §7 item 8"),
        e("A case carries no narrative", "Narrative is what someone recalls, believes or wishes to convey that "
          "the evidence does not itself establish. The story a case tells is the one its evidence and reasoning "
          "establish.", "Narrative says where to look; it is never evidence.", [(BRIEF, "§7 item 9")],
          "principle", "brief §7 item 9"),
        e("Every number recomputes without Civicsmith", "Every number a case relies on recomputes without "
          "Civicsmith.", "A stranger must be able to check a case without trusting the software.",
          [(BRIEF, "§7 item 15")], "principle", "brief §7 item 15"),
    ]),
    grp("The product's boundaries", "What the product always does, and never does, whatever the feature.",
        "These hold whatever is built.", [
        e("The product works fully without AI", "The assistant is optional and, where enabled, a click away on "
          "every surface. Where it is not available to a member it is absent, never greyed, and nothing invites "
          "them again.", "No team may depend on a provider it cannot afford or trust.",
          [(BRIEF, "§7 item 11")], "principle", "brief §7 item 11"),
        e("A team can leave", "A team can leave with a verifiable copy of its record.",
          "A team owns its record; no one holds it hostage.", [(BRIEF, "§7 item 12")], "principle",
          "brief §7 item 12"),
        e("What a team's full copy depends on", "A full copy, unpublished thinking included, depends on the "
          "team's root of trust, which is not yet settled.", "Marks the gap in place.",
          [(BRIEF, "§7 item 12")], "principle", "brief §7 item 12 open"),
        e("No investigation of private lives", "No investigation has a private person's private life as its "
          "subject. Officials are investigated in their official acts.", "Accountability is about public power.",
          [(BRIEF, "§7 item 13")], "principle", "brief §7 item 13"),
        e("No jurisdiction in the product's code", "No jurisdiction is written into the product's code. What is "
          "particular to a place is data.", "The framework is location-neutral.", [(BRIEF, "§7 item 16")],
          "principle", "brief §7 item 16"),
    ]),
]
# Checked when the Worker flagged them: a group's own child, and a doctrine statement whose
# detailed rules have their home in the common ground (ORGANIZATION.md, "the machine looks").
DISTINCT = {"mission": ["ntsc8t"], "doctrine": ["zf5w1f"]}
STANDING = {"What a team's full copy depends on": "open"}

# ---------- The fifteen design requirements ----------
DRS = [
    ("Fully distributed", "No hierarchy, no headquarters, no central authority. The protocol is the authority. Each team runs its own copy. On a team's own copy, a second administrator is recommended, not required."),
    ("Works at every scale without modification", "The same framework for one person, a team and a federation."),
    ("Teams form and dissolve freely", "No registration, no approval, private operation allowed. A dissolved team's published work survives it."),
    ("Quality by publishing standards and reproducibility, not gatekeepers", "No review board. Any team publishes at any time. Compliance is checkable by anyone, by hand or by tool."),
    ("Each team keeps its own accepted body of work", "No canonical source of truth. Acceptance is public and traceable. Two teams may reach different judgments on the same verified evidence; a fork at the fact layer is a reproducibility problem to investigate."),
    ("Every published work product carries standard metadata", "Sources sufficient for independent retrieval; method sufficient to reproduce; relationships disclosed. People materially involved are named with their acts, positions, ties and financial interests, each with a recorded basis checked before publication; a person outside any role is named only where their documented act, tie or interest bears on a finding."),
    ("Escalation runs on defined stages with documented triggers", "Seven stages: Discovery and Documentation, Notification, Clock Starts, Response Evaluation, Escalation to Legal Tools, Sustained Attention, Political Accountability. A met trigger proposes the next stage; a member advances it. The protocol never advances itself."),
    ("Evidence is separated from legal strategy; actions are classified by risk", "Three tiers: file freely; file with caution; do not file without competent counsel. For the third, a counsel packet is prepared for counsel the team names, never published and never in a form that can be filed as it stands."),
    ("Multiple platforms; none essential", "Teams communicate and host where they choose."),
    ("A public directory and gateway", "A public directory by place. Entries appear without pre-approval. A team's record is shown as facts, never a score."),
    ("Starter materials sufficient for immediate participation", "Understandable with no prior civic experience, usable within one session."),
    ("Tools are advisory, transparent and optional", "All tools are advisory, transparent, and optional. No tool, and no person, has authority to approve or reject a member's work. No one outside a team decides who may form a team or who belongs to one; within a team, membership and project membership are the team's own acts, recorded and attributed. The one gate is the record's own: a work product carries only what its evidence supports through reasoning the record can show, and that check is mechanical, the same for everyone, and open to inspection."),
    ("Designed to function under active opposition", "Every design choice assumes attempts to disrupt, co-opt, discredit, infiltrate and legally harass the network and its supporters."),
    ("No single point of failure", "No person, team, platform, funder, attorney or relationship is essential."),
    ("Evolves through documented practice and broad consensus", "The system is subject to the same evidence-based evolution it demands of its work products."),
]
DREQS = [e(t, b, "The system fails if any design requirement is violated.",
           [(BRIEF, f"§4 requirement {i}"), (DR, f"§{i}")], "standard", f"brief §4 requirement {i}")
         for i, (t, b) in enumerate(DRS, 1)]

# ---------- Objectives ----------
OBJECTIVES = [
    e("The chain from documents to action",
      "The product's work forms a chain; each step rests on the one before it.\n\n| Step | What happens |\n|---|---|\n"
      "| Documents | The team captures what a public body published, with proof of what the bytes are, where they "
      "came from and when. Admission requires provenance, never relevance |\n| Content | The documents are read. "
      "Content is a reference to a part of a document, up to the whole, and is the unit everything else cites |\n"
      "| Meaning | What the content says about the world is held in the dimensions. What joins them is the "
      "obligation: who owes what, to whom, by when, under which authority |\n| Understanding | Data, reasoning and "
      "experience brought together for a member who is about to judge: what the record holds, what follows from "
      "it, and the hunches, leads and contradictions people bring |\n| Investigations | A project has an "
      "objective and a stated condition for meeting it. Members pose questions, take steps, draw on evidence and "
      "conclude. Progress is computed from the record, never reported |\n| Cases | A team stands behind its "
      "findings and publishes. A published case stands by itself: a stranger can check it, and another team can "
      "import it and recreate each finding |\n| Actions | The team turns what it has learned into what it does: a "
      "determination against the norm that binds, a plan, filings and communications, and escalation by stages. "
      "A team may act on compliance and success as well as on a breach: recognition is an action |\n\n"
      "Investigations and actions are processes on that data; steps are smaller operations within them.",
      "Every construct takes its place in this chain.", [(BRIEF, "§5"), (INV, "§4")], "objective", "brief §5"),
]

FOLDS = [
    ("mission", "Mission and the stance", MISSION),
    ("values", "Values", VALUES),
    ("operational", "Operational principles", OPERATIONAL),
    ("doctrine", "The design doctrine", DOCTRINE),
    ("dreqs", "Design requirements", DREQS),
    ("objectives", "Objectives and success measures", OBJECTIVES),
]
PARENT = {"mission": G["mission"], "values": G["values"], "operational": G["op"], "doctrine": G["doctrine"],
          "dreqs": G["dreqs"], "objectives": G["objectives"]}


def ops_for(node, parent, pos, ops, n):
    ref = f"r{len(ops)}"
    op = {"op": "add", "ref": ref, "parent": parent, "kind": node["kind"], "title": node["title"], "pos": pos,
          "why": node["why"], "body": node["body"], "standing": STANDING.get(node["title"], "settled")}
    ops.append(op)
    for doc, loc in node["sources"]:
        n.append({"op": "source", "key": "@" + ref, "document": doc, "locator": loc})
    for i, c in enumerate(node["children"], 1):
        ops_for(c, "@" + ref, i, ops, n)


def build():
    for name, title, nodes in FOLDS:
        ops, srcs = [], []
        for i, n in enumerate(nodes, 1):
            ops_for(n, PARENT[name], i, ops, srcs)
        fold = {"distinct_from": DISTINCT.get(name, []), "reason": f"Population wave 0: Foundation › {title}, from the product brief and the principles "
                          f"(their distilled form, 17 December 2026).",
                "source": "docs/canon-index/population/PLAN.md wave 0; " + BRIEF + "; " + PRIN,
                "ops": ops + srcs}
        (HERE / f"fold-{name}.json").write_text(json.dumps(fold, indent=1, ensure_ascii=False) + "\n")
        print(name, sum(o["op"] == "add" for o in ops), "entries")


if __name__ == "__main__":
    build()
