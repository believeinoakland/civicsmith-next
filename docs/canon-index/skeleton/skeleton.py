"""The canon's empty tree: the organization's skeleton and its rules (Bob's sequence, step 4).

One source for three outputs, written beside this file:
  fold-1-branches.json    the seven branches below the foundation, their groups, and the
                          common ground's and shared dimension rules' overlay links (applied
                          under delegation)
  fold-2-foundation.json  the foundation, the organizing rules, the conventions, the property
                          vocabulary, the foundation's overlay links, and guarded = bob (waits
                          for Bob's approval in the viewer, which applies it with his authority)
  SKELETON.md             the same, for reading

Fold 2 links to keys made by fold 1, so fold 1 goes first and its keys are written to
keys-1.json by the run; fold 2 is generated from them. Run:
  python3 skeleton.py                 # fold 1 and the view
  python3 skeleton.py keys-1.json     # fold 2, once fold 1 is applied
Text drawn from ORGANIZATION.md (locked in, harvest map §6 item 93) and DESIGN.md (item 97).
"""
import json, sys, pathlib

HERE = pathlib.Path(__file__).parent
SOURCE = "docs/canon-index/ORGANIZATION.md (harvest map §6 item 93); docs/canon-index/DESIGN.md (item 97)"


def g(title, body, why="", children=(), ref=None, kind="group"):
    return {"kind": kind, "title": title, "body": body, "why": why, "children": list(children), "ref": ref}


# ---------- the organizing rules (ORGANIZATION.md, "The organizing rules", locked in) ----------

RULES = [
    ("Place an entry at the highest level where it holds without exception",
     "Place an entry by what it is about, at the highest level where it holds without exception. True of "
     "everything Civicsmith does: the foundation. True of every party or every record: the common ground. "
     "True of every dimension: the dimensions' shared rules. Otherwise: its construct.\n\n"
     "**Overlays.** The common ground, the dimensions' shared rules and the foundation lie over the "
     "constructs like overlays: the construct holds how it works; the common ground holds only what every "
     "other part must respect. An entry is read together with every overlay that applies to it (`applies_to` "
     "links, which `canon show` lists with it), so a builder never reads a construct without its overlays.",
     "So that where an entry belongs is self-evident, and so that a rule that holds everywhere is stated once "
     "and still read everywhere."),
    ("One home for each subject",
     "Each subject has one home. Anywhere else it comes up, a link, never a restatement.",
     "Restatement is how the old canon's documents drifted apart."),
    ("Within a construct, group by subject, not by kind",
     "Within a construct, group by subject, not by kind. A requirement, the design that meets it and the "
     "reasons for both sit together, so one call returns all a builder needs. Kind (requirement, design, "
     "rule, reason) is a field of the entry, not a branch.",
     "Locality: a builder working on one subject reads one place."),
    ("The experience branch follows the member's view",
     "The experience branch follows the member's view: audiences, frames, journeys, screens. Each screen "
     "lives in its frame; each journey is a sequence of steps that link to the screens in their frames. Each "
     "screen and journey links to the requirements it meets.",
     "That is how the experience was designed, as one whole, and how the edge tier is built."),
    ("The architecture branch follows the tiers and packages",
     "The architecture branch follows the tiers and packages of the harvest map. Each package entry carries "
     "the keys it implements (`implements` links), which is how the canon and the code meet.",
     "So that a package's responsibilities, and who is affected by a change, can be read from the canon."),
    ("The canon holds no history",
     "The canon holds what is true now. Rulings, superseded wording, authority, dates and build state go to "
     "the record under the same key. An entry carries only a standing: settled, provisional or open (an open "
     "entry marks a gap in place).",
     "A reader needs the current rule without its history; the record keeps the history without cluttering "
     "the rule."),
    ("The canon describes the product, not one team's world",
     "Facts about a particular place (a city's officials, a city's web site, one state's records law) are "
     "data a team holds in its record; jurisdiction lives in data. They are kept as reference material "
     "outside the canon.",
     "Civicsmith serves any community team; what is true of one place is not true of the product."),
    ("Names are the product's own words",
     "Names are the product's own words (team, norm, dimension, the members' words), never old ids, "
     "document names or version numbers.",
     "Old ids and document names go stale and mean nothing to a new reader."),
    ("Bounds on the tree and its entries",
     "A group has roughly 3 to 12 children; the tree is at most five levels below its top branches; an entry "
     "is one statement with its own reasons, sized to be read in one short call.",
     "Every read stays proportional to the question."),
]

# ---------- conventions: what an entry, a link and a key are (DESIGN.md, item 97) ----------

CONVENTIONS = [
    ("What an entry carries",
     "Every entry, groups included, has a place in the tree (its group), a kind, a standing, a one-line "
     "title, its own reason in a sentence or two (`why`), and its statement (`body`). A group's body is its "
     "preamble: what the group is for and how its entries fit together.\n\n"
     "**Kinds:** group; mission, value, principle, standard, objective, priority; requirement, rule, design; "
     "experience, audience, use-case, journey, step, screen, wizard; convention, platform, package, "
     "property. Kind is a field, never a branch.\n\n"
     "**Standings:** settled (holds); provisional (holds until confirmed); open (a gap, marked in place).",
     "So that every session reads an entry the same way."),
    ("Links and what they mean",
     "Links answer \"why is this so?\" and \"what does this bear on?\". Reasons flow up toward the principles, "
     "properties flow down the tree, overlays flow across it.\n\n"
     "- `because`: justified by.\n- `serves`: serves an objective or principle.\n- `meets`: meets a "
     "requirement.\n- `part_of`: a step of a journey, pointing to the screen in its frame.\n- `implements`: "
     "from a package's entry in the architecture branch to a requirement it is responsible for.\n- "
     "`applies_to`: an overlay; a foundation, common-ground or shared-dimension entry that every entry under "
     "the target must respect.\n- `see`: related, without a claim.",
     "Justification lives in the canon as links, so a session can walk from a rule to its reasons in one call."),
    ("Keys",
     "A key is six characters from a 32-letter alphabet with no confusable letters, assigned when an entry is "
     "created and never reused. It carries no prefix, so nothing in it goes stale when the tree changes. A "
     "key is always shown with its title and its path. An entry is retired only when it is obsolete and "
     "nothing cites it; retired keys stay in the record.",
     "Code and tests cite keys; a key that changed or was reused would break every citation."),
    ("Changes and their record",
     "Every change is a fold, recorded with its reason, source, the session that made it and its authority "
     "(Bob's own approval in the viewer, or a session under his delegation), and with every entry's before "
     "and after. A mistake is undone by backing the change out, which is itself recorded. Where an entry "
     "came from in the old canon is kept as a pointer into the old repository, not as full text.",
     "The canon holds no history (the organizing rules); the record holds all of it, under the same key."),
    ("Guarded branches",
     "A branch with `guarded = bob` (inherited down the tree) takes a change only with Bob's approval, given "
     "in the viewer; the approval applies the change with his authority. Setting or clearing a guard is itself "
     "guarded. No session can give a change Bob's authority.",
     "Bob's word is recorded only where he gave it himself."),
]

# ---------- the property vocabulary (DESIGN.md: names are entries of kind property) ----------
# Title must equal the property's name exactly: the Worker checks names against these titles.

PROPERTIES = [
    ("guarded", "`guarded = bob`: a change to this entry or anything under it waits for Bob's approval in the "
     "viewer. Built into the Worker; defined here so it reads like every other property.",
     "Bob's own branches are changed only on his word."),
    ("tier", "The architectural tier an entry belongs to, as the harvest map names the tiers. Set on a group "
     "in the architecture branch and inherited by its packages.",
     "So a builder can tell which tier's rules of dependency hold."),
    ("audience", "Who an experience entry is for, in the experience branch's audience names. Set on a group "
     "and inherited by the screens and journeys under it.",
     "Screens and words differ by audience."),
    ("in_beta", "`yes` or `no`: whether the entry is part of the beta, as Foundation › Priorities and quality "
     "says what the beta holds. Set on a group and inherited.",
     "So a builder can tell what the beta needs without reading the priorities whole."),
    ("acceptance", "How to tell the entry is met: the observable result a test proves.",
     "A requirement without a test of its own is a claim, not a requirement."),
    ("measure", "A metric, its threshold and its period, for an objective, a success measure or a quality "
     "target.", "So an objective can be checked, not only stated."),
]

# ---------- the seven branches below the foundation (fold 1) ----------

PARTIES = g("The parties",
    "Who acts in Civicsmith and what holds for each of them wherever they appear: members and their roles, "
    "teams, projects, the assistant, people who are not members, the stewards. How a construct uses a party "
    "is the construct's; what every part must respect about a party is here.",
    "The parties appear in every construct; what holds for each of them is stated once.",
    [g("Members and their roles", "Members of a team and the roles they hold; what each role may do everywhere."),
     g("Teams", "The team: the community group that runs Civicsmith in its own account, and what holds for it everywhere."),
     g("Projects as a focus on the record", "A project is a focus on the team's record, not a separate store; what that means for every part."),
     g("The assistant", "The assistant as a class of caller: the operational rules that apply the principle that the machine looks and the member concludes."),
     g("People who are not members, and the inbox", "People outside the team who write to it or are written about, and the inbox through which they reach it."),
     g("The stewards", "The stewards and their service, and what holds for them wherever they appear.")],
    ref="parties")

RECORD = g("The record",
    "What holds for every record a team keeps, whichever construct writes it: the one write path, evidence, "
    "grades, attribution, absence, sight and the fence, contradiction, expunging. A construct says how it "
    "uses the record; it never restates these.",
    "These rules were restated in up to 22 specs and drifted; here they have one home.",
    [g("One write path and its checks", "Every record is written through one path, and the checks it applies."),
     g("Evidence and provenance", "What counts as evidence and how its origin is kept."),
     g("Grades, strength and their ceilings", "How grades are earned, never set, and the ceilings that bound them."),
     g("Attribution", "Who did an act, and how it is shown."),
     g("Undetermined", "How a record says that something is not yet known."),
     g("Absence", "How a record holds the absence of something, and what absence may and may not show."),
     g("Sight, confidentiality and the fence", "Who may see what, confidential sources, and the fence between what is shared and what is not."),
     g("Hunches and declared bias", "Hunches as a member's own, and how a member declares a bias."),
     g("Contradiction", "How the record holds two things that cannot both be true."),
     g("Expunging", "How a record is removed, and what remains of it."),
     g("No scores of people", "Civicsmith never scores a person.")],
    ref="record")

SHARED_RULES = g("Shared rules",
    "What holds for every dimension, stated once: each dimension links here rather than restating it.",
    "The \"every dimension\" block was restated in five specs.", ref="dimshared")

DIMENSIONS = [
    g("Time and events", "Time, dates and events as an inquiry draws on them.", ref="d_time"),
    g("Organisations and people", "Organisations, offices and the people who hold them.", ref="d_orgs"),
    g("Ties", "Ties between organisations and people.", ref="d_ties"),
    g("Money", "Money: amounts, flows and trails.", ref="d_money"),
    g("Obligations", "Obligations: what a body or person is bound to do.", ref="d_obligations"),
    g("Contracts", "Contracts: commitments made by agreement, their terms and deadlines.", ref="d_contracts"),
    g("Analysis", "Analysis: what is derived from the other dimensions, and its limits.", ref="d_analysis"),
    g("Norms", "Norms: what a body or person is expected to follow. The shared core holds for every kind of norm.",
      children=[g("Shared core", "What holds for every kind of norm."),
                g("Laws and regulations", "Laws and regulations as norms."),
                g("Standards", "Standards as norms, including a body's commitment to a standard."),
                g("Policies", "A body's own policies as norms."),
                g("Judgments", "Judgments of courts and other bodies as norms.")], ref="d_norms"),
]

BRANCHES = [
    g("Common ground",
      "What holds for every part of the product: the parties and the record. This branch is an overlay: it "
      "holds only what every other part must respect, and every entry in the work, the dimensions, the "
      "experience and the architecture is read with it.",
      "Rules that hold everywhere are stated once and read everywhere.", [PARTIES, RECORD], ref="common"),
    g("The work",
      "The constructs of the chain, in the order a team meets them. Each construct holds how it works, grouped "
      "by subject; what every part must respect is in the common ground, and the construct links to it.",
      "A builder working on one construct reads one place.",
      [g("Intake and capture", "How material enters the record, file safety included."),
       g("Content and extraction", "Content, the unit the record points at, and how bytes become readable text and readings."),
       g("Meaning", "Entities, graded resolutions and connections, progressions, identifier spaces and themes."),
       g("Finding", "Retrieval: the store as a read-through cache, and search."),
       g("Inquiry and investigation", "From goal to case: questions, legs, findings, and the investigation."),
       g("Understanding", "The data, reasoning and experience brought together for a member who is about to judge, with an optional AI."),
       g("Publication and import", "How a team publishes what it has found, and imports another team's case."),
       g("Action", "Where the record becomes civic effect."),
       g("Standing intent and monitoring", "How the record stays current without anyone asking."),
       g("Operations and scheduling", "How an instance keeps itself current and recovers by state."),
       g("Distribution", "The installer, releases and the fleet of sovereign instances.")], ref="work"),
    g("The dimensions",
      "What an inquiry draws on: time and events, organisations and people, ties, money, obligations, "
      "contracts, analysis, and the norms. The shared rules hold for every dimension and lie over each.",
      "The dimensions are shared by every inquiry; their common rules are stated once.",
      [SHARED_RULES] + DIMENSIONS, ref="dimensions"),
    g("Experience",
      "What members see and do, organized by the member's view: principles and standards, audiences, frames "
      "and navigation, journeys and wizards, screens by frame, and words. Each screen and journey links to the "
      "requirements it meets.",
      "The experience was designed as one whole and is built in the edge tier.",
      [g("Principles and standards", "The experience's own principles and standards.",
         children=[g("The nine principles", "The nine principles of the experience."),
                   g("Accessibility", "Accessibility, to WCAG 2.2 AA."),
                   g("Voice and naming", "How Civicsmith speaks and what it calls things."),
                   g("The visual language", "Marks, type, colour and layout.")]),
       g("Audiences and use cases", "Who uses Civicsmith and what for."),
       g("Frames and navigation", "The frames screens live in, and how members move among them.",
         children=[g("The queue", "The queue: what awaits a member."),
                   g("Acts and their weight", "The acts a member performs, and the weight each carries."),
                   g("Marks and measures", "Marks and measures shown to members."),
                   g("The assistant's panel", "Where the assistant appears and what it offers.")]),
       g("Journeys and wizards", "Journeys, each a sequence of steps linking to the screens in their frames, and wizards."),
       g("Screens", "Screens, each in its frame.",
         children=[g("Working frame", "Screens of the working frame."),
                   g("Setup frame", "Screens of the setup frame."),
                   g("Public frame", "Screens of the public frame."),
                   g("Published frame", "Screens of the published frame."),
                   g("Dock frame", "Screens of the dock frame."),
                   g("Imported frame", "Screens of the imported frame.")]),
       g("Words", "The conventions for the words members read. The lexicon itself is a product asset in the edge tier, governed from here.")],
      ref="experience"),
    g("Architecture",
      "Where each thing lives: the tiers, the packages and their contracts, tables and their exposure, storage "
      "and scale, the capture boundary, one set of operations for two clients. Each package entry links to "
      "the requirements it implements.",
      "The canon and the code meet at the packages.",
      [g("Tiers", "The tiers and the order of dependency among them."),
       g("Packages and their contracts", "Each package, its contract, and the keys it implements."),
       g("Tables and exposure", "Which package owns each table and how others reach it."),
       g("Storage and scale", "How the record is stored, and what it must hold."),
       g("The capture boundary", "What crosses into the record at capture, and how."),
       g("One set of operations for two clients", "The same operations serve both clients.")], ref="architecture"),
    g("Engineering",
      "How code is written: the coding standard, the commenting and citation standard, tests, and words as codes.",
      "So that code anyone writes reads as if one hand wrote it, and every constraint can be traced to the canon.",
      [g("The coding standard", "The coding standard."),
       g("The commenting and citation standard", "How code and tests cite canon keys, richly enough that every constraint can be understood."),
       g("Tests", "What tests prove and how."),
       g("Words as codes", "Packages carry codes, not words; words are the experience's.")], ref="engineering"),
    g("Platform",
      "The runtime's real limits, measured, and how the product meets them.",
      "Designs must fit what the platform actually does.", ref="platform"),
]

# ---------- the foundation (fold 2) ----------

FOUNDATION = g("Foundation",
    "Why Civicsmith is as it is: its mission, values, principles, the fifteen design requirements, its "
    "objectives, priorities, and how this canon is organized. Every other entry's reasons lead here. The "
    "principles and the design requirements lie over every other branch. Guarded: a change here waits for "
    "Bob's approval.",
    "The reasons every other entry walks up to.",
    [g("Mission and the stance", "Civicsmith's purpose, what it is not, and its origin, kept as reasoning."),
     g("Values", "The values Civicsmith holds to."),
     g("Principles", "The operational principles, the design doctrine stated once, and the engineering "
       "philosophy. They lie over every other branch.",
       children=[g("Operational principles", "How Civicsmith works, in principle."),
                 g("The design doctrine", "The design doctrine, stated once."),
                 g("The engineering philosophy", "How Civicsmith is built, in principle.")], ref="principles"),
     g("Design requirements", "The fifteen design requirements: the system fails if one is violated. They "
       "lie over every other branch.", ref="dreqs"),
     g("Objectives and success measures", "The chain from documents to action, the functional analysis, and "
       "the two success measures."),
     g("Priorities and quality", "What the beta holds; the quality bar and speed targets; the premises (who "
       "maintains Civicsmith, what AI costs)."),
     g("How this canon is organized", "The rules that place every entry, what an entry, a link and a key are, "
       "and the property vocabulary. Every fold follows them.",
       children=[g("The organizing rules", "The nine rules that make placement self-evident.",
                   children=[g(t, b, w, kind="rule") for t, b, w in RULES]),
                 g("Entries, links and keys", "What every session must read the same way.",
                   children=[g(t, b, w, kind="convention") for t, b, w in CONVENTIONS]),
                 g("Properties", "The property vocabulary: an entry's optional facts. A property set on a group "
                   "holds for everything below it unless an entry sets its own. A property is used only once "
                   "it is defined here.",
                   children=[g(t, b, w, kind="property") for t, b, w in PROPERTIES])])],
    ref="foundation")

# Overlays (rule 1). Common ground and the dimensions' shared rules in fold 1; the foundation's in fold 2.
OVERLAYS_1 = [(src, dst) for src in ("parties", "record") for dst in ("work", "dimensions", "experience", "architecture")] \
    + [("dimshared", d["ref"]) for d in DIMENSIONS]
OVERLAYS_2 = [(src, dst) for src in ("principles", "dreqs")
              for dst in ("common", "work", "dimensions", "experience", "architecture", "engineering", "platform")]


def ops_for(node, parent, pos, out):
    ref = node["ref"] or f"e{len(out)}"
    node["ref"] = ref
    op = {"op": "add", "ref": ref, "kind": node["kind"], "title": node["title"], "pos": pos,
          "why": node["why"], "body": node["body"]}
    if parent:
        op["parent"] = "@" + parent
    out.append(op)
    for i, c in enumerate(node["children"], 1):
        ops_for(c, ref, i, out)


def fold1():
    ops = []
    for i, b in enumerate(BRANCHES, 2):
        ops_for(b, None, i, ops)
    ops += [{"op": "link", "src": "@" + s, "rel": "applies_to", "dst": "@" + d} for s, d in OVERLAYS_1]
    return {"reason": "The empty tree, step 1 of 2: the seven branches below the foundation, their groups as "
                      "the locked-in organization names them, and the overlays of the common ground and the "
                      "dimensions' shared rules.",
            "source": SOURCE, "ops": ops}


def fold2(keys):
    ops = []
    ops_for(FOUNDATION, None, 1, ops)
    ops += [{"op": "link", "src": "@" + s, "rel": "applies_to", "dst": keys[d]} for s, d in OVERLAYS_2]
    ops.append({"op": "prop", "key": "@foundation", "name": "guarded", "value": "bob"})
    return {"reason": "The empty tree, step 2 of 2: the foundation and its groups, the nine organizing rules, "
                      "the conventions for entries, links and keys, the property vocabulary, the overlays of "
                      "the principles and the design requirements, and guarded = bob on the foundation.",
            "source": SOURCE, "ops": ops}


def md(node, depth, lines):
    mark = "" if node["kind"] == "group" else f" *({node['kind']})*"
    lines.append(f"{'  ' * depth}- **{node['title']}**{mark}: {node['body'].splitlines()[0]}")
    for c in node["children"]:
        md(c, depth + 1, lines)


def view():
    lines = ["# The empty tree: the skeleton as proposed", "",
             "Generated by `skeleton.py`; the folds are the authority. Groups carry their preamble; the "
             "rules, conventions and properties are shown by their first line.", ""]
    for b in [FOUNDATION] + BRANCHES:
        md(b, 0, lines)
    titles = {}
    def walk(n):
        titles[n["ref"]] = n["title"]
        for c in n["children"]:
            walk(c)
    for b in [FOUNDATION] + BRANCHES:
        walk(b)
    lines += ["", "## Overlays (`applies_to`)", ""]
    for s, d in OVERLAYS_1 + OVERLAYS_2:
        lines.append(f"- {titles[s]} → {titles[d]}")
    lines += ["", "`guarded = bob` on Foundation, inherited by everything under it.", ""]
    return "\n".join(lines)


if __name__ == "__main__":
    if len(sys.argv) > 1:
        keys = json.loads(pathlib.Path(sys.argv[1]).read_text())
        ops_for(FOUNDATION, None, 1, [])  # assign refs
        (HERE / "fold-2-foundation.json").write_text(json.dumps(fold2(keys), indent=1, ensure_ascii=False) + "\n")
    else:
        (HERE / "fold-1-branches.json").write_text(json.dumps(fold1(), indent=1, ensure_ascii=False) + "\n")
        ops_for(FOUNDATION, None, 1, [])
        (HERE / "SKELETON.md").write_text(view())
