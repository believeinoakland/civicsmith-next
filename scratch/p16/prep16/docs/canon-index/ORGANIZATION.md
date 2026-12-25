# The canon tree's organization: a proposal

18 December 2026. Step 2 of Bob's sequence (harvest map §6 item 92): propose, evolve and lock in a self-evident organization. Drawn from the four inventories in `inventory/` (I1 the current frame; I2 the old canon's mission and construct designs; I3 the level-2 designs, rulings and module requirements; I4 the UX substrate). Locked in by Bob, 18 December 2026 (harvest map §6 item 93).

## What the inventories show

- **The framework's levels are all present**, but scattered. Mission and the stance (Roadmap §§1-3, System Design §1, an archived `CLAUDE.md`); values and operational principles (Roadmap §§4-5, restated in Design Requirements); design doctrine in five parallel lists that each say "stated once" (System Design §7, Capability Ladders §10, Assistant §3, Publication §3, Action §4); the fifteen design requirements with their reasoning; success measures (Content Framework §1.1, §9); the engineering philosophy (Technical Architecture §1); UX principles in three places (Roadmap §12, `UI-KICKOFF.md` verbatim, the nine of `design-principles.html`).
- **About 33 subjects cut across constructs** (I1): attribution appears in 18 specs, grades in 22, confidentiality and the fence in 15. These are where the old documents duplicated and drifted, and where the tree must give one home.
- **The UX is a coherent body of its own** (I4): nine principles, a voice, a visual language, 21 audiences, 172 use cases, 27 journeys, 91 screens, 23 wizards, a lexicon of 19,467 words. Spec 12 absorbed almost none of it.
- **Some canon-shaped material is not product canon** (I2, I3): facts about Oakland and its officials, the City's web site, California's records law; the build order; status and build state; mechanisms of the old implementation; the rulings themselves.

## The organizing rules

These are what make placement self-evident. They become the first entries of the canon itself, so every later fold follows them.

1. **Place an entry by what it is about, at the highest level where it holds without exception.** True of everything Civicsmith does: the foundation. True of every party or every record: the common ground. True of every dimension: the dimensions' shared rules. Otherwise: its construct.
   **Overlays.** The common ground, the dimensions' shared rules and the foundation lie over the constructs like overlays: a construct holds how it works; the common ground holds only what every other part must respect (Bob, 18 December). An entry is read together with every overlay that applies to it, and the tool shows them with it (`applies_to` links), so a builder never reads a construct without its overlays.
2. **One home.** Anywhere else the subject comes up, a link, never a restatement.
3. **Within a construct, group by subject, not by kind.** A requirement, the design that meets it and the reasons for both sit together, so one call returns all a builder needs. Kind (requirement, design, rule, reason) is a field of the entry, not a branch.
4. **The experience branch follows the member's view** (audiences, frames, journeys, screens), because that is how the UX was designed and how the edge tier is built. Each screen and journey links to the requirements it meets.
5. **The architecture branch follows the tiers and packages of the harvest map.** Each package entry carries the keys it implements, which is how the canon and the code meet.
6. **The canon holds no history.** Rulings, superseded wording, authority, dates and build state go to the record under the same key. An entry carries only a standing: settled, provisional or open (an open entry marks a gap in place).
7. **The canon describes the product, not one team's world.** Facts about a particular place (Oakland's officials, a city's web site, one state's records law) are data a team holds in its record; jurisdiction lives in data. They are kept as reference material outside the canon.
8. **Names are the product's own words** (team, norm, dimension, the members' words), never old ids, document names or version numbers.
9. **Bounds:** a group has roughly 3 to 12 children; the tree is at most five levels below its top branches; an entry is one statement with its own reasons, sized to be read in one short call.

## The recommended tree (top two levels)

1. **Foundation**: why Civicsmith is as it is.
   - Mission and the stance (purpose, what it is not, the origin as reasoning)
   - Values
   - Principles (operational principles; the design doctrine, stated once; the engineering philosophy)
   - Design requirements (the fifteen: the system fails if one is violated)
   - Objectives and success measures (the chain from documents to action; the functional analysis; the two success measures)
   - Priorities and quality (what the beta holds; the quality bar and speed targets; the premises: who maintains it, AI pricing)
   - How this canon is organized (the rules above)
2. **Common ground**: what holds for every part of the product.
   - The parties (members and their roles; teams; projects as a focus on the record; the assistant as a class of caller; people who are not members and the inbox; the stewards)
   - The record (one write path and its checks; evidence and provenance; grades, strength and their ceilings; attribution; undetermined; absence; sight, confidentiality and the fence; hunches and declared bias; contradiction; expunging; no scores of people)
3. **The work**: the constructs of the chain, in the order a team meets them.
   - Intake and capture (with file safety); content and extraction; meaning; finding; inquiry and investigation; understanding; publication and import; action; standing intent and monitoring; operations and scheduling; distribution
4. **The dimensions**: what an inquiry draws on.
   - Shared rules (the "every dimension" block, once); time and events; organisations and people; ties; money; obligations; contracts; analysis; norms (the shared core; laws and regulations; standards; policies; judgments)
5. **Experience**: what members see and do.
   - Principles and standards (the nine principles; accessibility; voice and naming; the visual language)
   - Audiences and use cases
   - Frames and navigation (the queue, acts and their weight, marks and measures, the assistant's panel)
   - Journeys (27) and wizards (23)
   - Screens (91, by frame)
   - Words (the conventions; the lexicon itself is a product asset in the edge tier, governed from here)
6. **Architecture**: where each thing lives.
   - Tiers; packages and their contracts; tables and exposure; storage and scale; the capture boundary; one set of operations for two clients
7. **Engineering**: how code is written.
   - The coding standard; the commenting and citation standard; tests; words as codes
8. **Platform**: the runtime's real limits and how the product meets them.

## Hard cases, placed

| Case | Placed under | Why, by the rules |
|---|---|---|
| A confidential source's grade can never equal a named source's (§6 item 32) | Common ground › The record › Grades | It is about a grade's ceiling (rule 1); Confidentiality links to it |
| The "every dimension" block, restated in five specs | The dimensions › Shared rules | True of every dimension (rule 1); each dimension links to it (rule 2) |
| A contract's deadline is a commitment, never a legal deadline (§6 item 77) | The dimensions › Contracts | About what a contract's deadline is; Obligations and Time link to it |
| The machine looks, the member concludes | Foundation › Principles (the doctrine); its operational rules under Common ground › The parties › The assistant | A principle and the rules that apply it, joined by a `because` link |
| The contradiction screen; contradiction rules | Experience › Screens; Common ground › The record › Contradiction | The screen follows the member's view (rule 4); the rules hold across constructs (rule 1) |
| WCAG 2.2 AA | Experience › Principles and standards | A UX standard (rule 4) |
| Speed targets of 2 and 15 seconds | Foundation › Priorities and quality | Product-wide (rule 1) |
| Oakland's officials; the City's site; the CPRA request template | Outside the canon, as reference data | About one place, not the product (rule 7) |
| What the beta holds; the build waves | Beta scope: Foundation › Priorities. Waves: not canon (a plan that expires) | Rule 6 for the plan |
| The 19,467 interface words | The lexicon: a product asset (edge tier); its rules: Experience › Words | Words are data the code uses (rule 5) |
| "Codes, not words" in packages | Engineering › Words as codes; Experience › Words links to it | How code is written (rule 1) |
| Status labels ("Bob's own", "under delegation") | The record (authority of each change); the entry carries only its standing | Rule 6 |

## Two alternatives, and why not

- **Construct first** (the specs' shape: one branch per construct, a common branch, UX inside each construct). Close to what exists, so cheap to fill. But the UX would be cut into pieces that were designed as one whole (journeys and the home, queue and finder screens span many constructs), and the cross-cutting rules tend to drift back into the constructs, which is how the specs came to restate the "every dimension" block five times.
- **Level first** (Foundation, then Requirements, Designs and Experience as top branches, each subdivided by construct). Faithful to the framework's levels, but every subject appears in three or four branches, so a builder working on editions must read three places. It defeats locality, which is the point of the index.

The recommended tree keeps the framework's levels where they are cross-cutting (the foundation and the common ground) and groups by subject everywhere below, with kind as a field.

## Where it is weakest

- **The line between Common ground and The work.** Projects, the inbox and the assistant each have a construct of their own and also rules that hold everywhere. Bob's rule: the construct holds how it works; common ground holds only what every other part must respect; the two are overlays, and builders must read them so. Expect a few contested placements early; each settled one becomes an example in "How this canon is organized".
- **Screens:** each screen lives in its frame (working, setup, public, published, dock, imported); each journey is a sequence of steps that link to the screens in their frames (Bob agreed, 18 December).

## For Bob

1. The organizing rules (nine), as the canon's first entries.
2. The eight top branches and their second level.
3. Experience as its own branch following the member's view, rather than UX inside each construct.
4. Reference data about particular places kept outside the canon.
