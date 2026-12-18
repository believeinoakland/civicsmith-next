# An indexed canon for Civicsmith: elements, brainstormed

18 December 2026. Bob's direction (his words, this conversation): Superpowers is not up to Civicsmith-scale development; brainstorm elements that improve Claude Code development of Civicsmith *without adding a process layer on top*. The harvest map is the source of truth for the architecture (tiers, packages, modules); the map and the cleaned specs are the initial substrate for an indexed canon and for porting code that conforms to standards. Elements needed during development are kept separate from historical elements, but consistent: two indexes, one for requirements and one for history, with the same key in both.

What follows is a proposal for Bob to shape. Nothing is adopted.

## The idea in one paragraph

One key space. Every element of the canon (a requirement, a rule, a principle, a convention, a UX standard, an architectural placement) has a permanent key that says where it sits in the tree. Under that key, the **canon** holds what is true now, in one well-written, properly grained statement, and nothing else. Under the same key, the **record** holds how it came to be: each ruling, its date, its authority, the wording it replaced, the reasoning, the source. Development reads the canon; the record is read only when something needs explaining (a walk step fails, a rule looks wrong, Bob asks why). The canon is folded; the record is appended, which is right for history and harmless because no development read passes through it.

## Elements

### 1. One tree, with the architecture as one of its branches

The canon's top levels are subjects, each self-evidently placed:

- **principles**: values, the fifteen design requirements, the machine-member-evidence relationship (`PRINCIPLES.md`, the brief).
- **product**: the constructs and dimensions, what Civicsmith does (from the 24 specs).
- **architecture**: tiers, packages, contracts, where each piece lives and what it may see (from the harvest map, its current content only).
- **conventions**: how code is written (narrow contracts, codes not words, registration, the store check, test naming).
- **experience**: what members see and how it reads (UX standards, words, the rung ladder, journeys).
- **platform**: the runtime's real limits and how the product meets them.

Keys are paths: `product.publication.edition.sign.3`, `architecture.kernel.store.exposure`, `conventions.contract.size`. A package's own folder carries the list of keys it implements, so the product branch stays shaped by what the product does and the architecture branch says where it is done. *Question for Bob: product-shaped tree with packages listing their keys (my recommendation), or a tree shaped by packages?*

### 2. Keys that never change meaning

A key is never reused. When an element moves, its old key stays in the record with a pointer to the new one, so every citation in code, tests and history still resolves. *Question for Bob: readable path keys with redirects on a move (my recommendation), or opaque ids with the tree position held separately (stable, but unreadable in a code comment)?*

### 3. Properly grained leaves

A leaf is one thing a builder or reviewer can act on: one testable requirement, one rule, one convention, one standard, written to stand alone. Guidance that carries judgment (a principle, a UX standard) is a leaf too. Each leaf has a size ceiling and no line longer than a sentence or two, so any leaf is a single small read. Grouping is the tree's job, not a long section's.

### 4. The index is generated, never written by hand

A script builds the index of each tree from the files: key, one-line summary, file. The canon's index is what a session reads first; it is small because it holds one line per leaf. Nothing about the index can drift, because nobody edits it.

### 5. Files on disk are the tree

One directory per branch, one file per small cluster of leaves, each leaf headed by its key. The record mirrors the canon's layout file for file. Plain Markdown: Claude Code reads it with no tool, Bob reads it as documents, git keeps its history for free.

### 6. Folding is checked by a script, not by instruction

A change to a canon leaf is an edit in place. The commit that makes it must add a record entry under the same key (who decided, when, the old wording, the reason, the source). A CI check refuses a canon change without its record entry, and a record entry that names a key the canon lacks. Appending to the canon happens only by adding a new key in its proper branch. This is "Rules aren't followed. Gates must be" applied to the canon itself.

### 7. Code and tests cite keys, and the citations are checked

A comment names the key that dictates the code (`// canon: product.publication.edition.sign.3`); a test names the key it proves in its title. Scripts report every cited key that does not exist (an error), every requirement leaf no test cites (a list to read, not a gate), and every place that cites a key (so a canon change finds the code it touches without telling everyone). The old test tree was a quarter organised by tranche; tests organised by key are organised by what they prove.

### 8. Locality of reference through Claude Code's own features

No process layer is needed to give a session the right reading; the repository's structure does it:

- Each package's folder has its own short `CLAUDE.md`: its contract, the canon keys it implements, its neighbours. Claude Code loads a folder's `CLAUDE.md` when it works in that folder, so a session working on one package gets that package's context and nothing else.
- Rules files scoped by path (`.claude/rules/` with `paths:`) carry the conventions that apply to a kind of file (contracts, tests, migrations) only when such a file is touched.
- Three small commands, written once: `canon show <key>` (the leaf, or a whole branch), `canon history <key>` (the record), `canon cites <key>` (the code and tests that cite it). A session reads the index, then pulls exactly the leaves it needs.

To confirm in a pilot: that nested `CLAUDE.md` and path-scoped rules load as described in cloud sessions.

### 9. The same split everywhere, not only for rules

The separation Bob describes applies to every document we keep:

| Today | Development side (current) | History side (record) |
|---|---|---|
| Specs | Their rules, folded into the product branch | Their Corrections tables and Sources |
| Harvest map | Its target architecture, into the architecture branch | Its revision notes, `MAP-CHANGES.md`, the measurements, the per-module harvest table once a module is ported |
| §6 decisions | Their effect, folded into the leaves they change | The decisions themselves, dated and attributed |
| `HANDOFF.md` | Work in flight only | Lessons move to `CLAUDE.md` or the conventions branch; the session log to the record |
| `OPEN-QUESTIONS.md` | Open items as marked gaps on their leaves | Questions asked, both versions, recommendations, rulings |

### 10. The record carries authority, which the canon does not

Each record entry says who made it: Bob, a session under his delegation, or a builder; with Bob's words quoted only where recorded. That keeps the attribution discipline the spec work needed, in one place, without loading it into every development read.

## How it would be built

- **The skeleton first, whole.** The top two or three levels of the tree, designed with Bob, before any leaf is written: this is the part that makes the organisation self-evident, and it is cheap to change while it has no leaves.
- **Leaves from the cleaned substrate.** The 24 specs (verified, Bob's rulings applied) and the harvest map's architecture fill the first leaves; their Corrections tables, sources and §6 seed the record. The old canon (15 MB) is not re-read wholesale: each leaf's record points to where in the old canon its reasoning lives, and that material is folded in when a wave's work needs it. *Question for Bob: fill every branch before porting starts, or fill the kernel's and the first spine's branches first and the rest wave by wave (my recommendation, since the specs already cover every construct at the rule level)?*
- **The branches the specs lack** (conventions, experience, platform) are written from the harvest map's rules, the old UX design lanes and the platform lessons (K5263), and are reviewed by Bob since they carry judgment.

## What this replaces in `PROCESS.md`

Phase 0 becomes building the canon tree's skeleton and its first branches, with the scripts in elements 4, 6 and 7. The porting rulebook then says: read the package's `CLAUDE.md`, pull its keys, cite them. The rest of `PROCESS.md` stands, pending Bob's ruling on it.
