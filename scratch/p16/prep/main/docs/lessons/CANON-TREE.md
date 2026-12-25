# An indexed canon for Civicsmith: elements, brainstormed

18 December 2026, revised the same day after Bob's comments. Bob's direction (his words, this conversation): Superpowers is not up to Civicsmith-scale development; brainstorm elements that improve Claude Code development of Civicsmith *without adding a process layer on top*. The harvest map is the source of truth for the architecture; the map and the cleaned specs are the initial substrate for an indexed canon and for porting code that conforms to standards. Elements needed during development are kept separate from historical ones, but consistent: two indexes, one for requirements and one for history, with the same key in both.

A proposal for Bob to shape. Nothing is adopted.

## The idea

One key space. Every element of the canon has a permanent key. Under it, the **canon** holds what is true now; under the same key, the **record** holds how it came to be (each ruling, its date, its authority, the wording it replaced, the reason, the source). Development reads the canon; the record is read when something needs explaining, such as a failed walk step. The canon is folded; the record is appended, which suits history and costs nothing because no development read passes through it.

Both are reached **through a tool, never by reading an index file.** The tool holds the index in memory or a small database; a session asks it questions and gets back only what it asked for, so the cost in tokens is proportional to the question, not to the size of the canon.

## Elements

### 1. The tree is organised by subject, not by the old documents

The old canon's document boundaries (a Content Framework, a Case Making v0.1, an Action v0.2) are historical units, and the 24 specs inherit them. Several subjects are scattered across them today: attribution, grades, the AI as a class of caller, words and codes each appear in many specs. In the tree each has one home and is referenced from elsewhere. Top-level branches proposed: **principles**, **product** (constructs and dimensions), **architecture** (tiers, packages, contracts, from the harvest map), **conventions** (how code is written), **experience** (what members see), **platform** (the runtime's real limits). The documents we have are the input to the tree, not its shape.

### 2. Keys are permanent identifiers; the path is where they live now

Each element gets a short permanent key when it is created (for example `PUB-0142`) and a place in the tree (for example `product › publication › edition › signing`). Code and tests cite the key; the tool shows the path and title beside it. An element can then move to a better branch without changing any citation. An element is deleted only when it is obsolete **and** nothing in the code or tests cites it, which the tool checks; its history stays in the record. (This replaces the earlier proposal of path keys with redirects: with access through a tool, readability no longer needs the key to be the path, and Bob's deletion rule keeps the key space clean.)

### 3. Leaves small, context from the path, groups addressable

A leaf is one thing a builder can act on. What it needs in order to be used well comes from its ancestors: each group (an interior node of the tree) carries a short preamble saying what the group is for, how its leaves fit together and what to watch for. Asking for a leaf returns the leaf with the preambles above it, the way a paragraph in a well-written book is read with its chapter's opening. Asking for a group returns its preamble and all its leaves. So the grain is set per question: one rule, one group, or a whole branch. Preambles have a size budget, so the context stays proportionate.

### 4. The tool is the only way in, and the only way to change the canon

A small command-line tool, usable from any session or subagent through the shell (no plugin, no server to configure):

- **Navigate:** `canon ls <key or path>` lists children one line each; `canon show <key>` returns a leaf or a group with its context; `canon find <words>` searches.
- **Trace:** `canon history <key>` returns the record; `canon cites <key>` lists the code and tests that cite it; `canon keys <package>` lists what a package implements.
- **Evolve:** `canon add` (places a new element in its branch, first showing the nearest existing elements so a duplicate or a contradiction is caught before it is written), `canon amend` (folds the change into the element and writes the record entry in the same act: authority, date, old wording, reason, source), `canon move`, `canon split` (when an element has grown past its grain), `canon merge` (duplicates), `canon retire` (refused while anything cites the element).

Evolution is the lifeblood of the canon, so the tool's write operations matter as much as its reads: every change goes through an operation that keeps the tree, the record and the citations consistent, so integrity lives in code rather than in instructions. CI checks the same invariants on every commit as a backstop.

### 5. Storage: content in plain text under git, index built from it

The content stays in text files in the repository, one per element or small group, so that git keeps their history, Bob can read them as documents, and changes are reviewable as diffs. The tool builds its index (keys, paths, titles, preambles, citations) from the files into memory or a small database file, rebuilt whenever the files change. No session reads the index directly. *Alternative for Bob to weigh:* content in a database, exported to text for reading. I recommend text: it keeps one source of truth that people and git can see.

### 6. Code and tests cite keys, and the citations are checked

A comment names the key that dictates the code; a test names the key it proves in its title. The tool and CI report cited keys that do not exist (an error) and requirement elements no test cites (a list to read). `canon cites` lets a change to an element find exactly the code it touches.

### 7. Locality of reference through Claude Code's own features

How Claude Code uses `CLAUDE.md` files (official documentation, `code.claude.com/docs/en/memory.md`, checked 18 December 2026):

- **The root `CLAUDE.md`** (and any above the working folder) is loaded when the session starts, and is re-read and re-injected after compaction. Guidance: under 200 lines.
- **A `CLAUDE.md` inside a subfolder** is not loaded at start. It is loaded the first time the session reads, writes or edits a file in that folder (a shell read of a single file counts). After compaction it loads again the next time the session touches that folder.
- **Rules files** in `.claude/rules/` with a `paths:` pattern (such as `packages/**/contract.ts` or `**/*.test.ts`) load only when a matching file is read or edited.
- **Subagents** started by a session get the same `CLAUDE.md` files; the built-in Explore and Plan agents do not.

So in practice:

- The root `CLAUDE.md` holds what every session needs: Bob's standing rules, the conventions that apply everywhere, and one paragraph on using the `canon` tool.
- Each package's folder has a short `CLAUDE.md`: what the package is, where its contract is, the keys it implements (or the one command that lists them), its neighbours. A session porting `money` gets that file the moment it opens a file in `packages/money/`, and never sees the `CLAUDE.md` of a package it does not touch.
- Rules files carry conventions for kinds of file (contracts, tests, migrations), loaded only when such a file is touched.

What still needs a pilot: that this works as documented in cloud sessions, and how much accumulates when one session touches several packages.

### 8. The same split for every document we keep

| Today | Development side (canon) | History side (record) |
|---|---|---|
| Specs | Their rules, re-homed by subject | Their Corrections tables and Sources |
| Harvest map | Its target architecture | Its revision notes, `MAP-CHANGES.md`, the measurements, each module's harvest row once ported |
| §6 decisions | Their effect, folded into the elements they change | The decisions themselves, dated and attributed |
| `HANDOFF.md` | Work in flight only | Lessons to `CLAUDE.md` or conventions; the session log to the record |
| `OPEN-QUESTIONS.md` | Open items as marked gaps on their elements | Questions asked, both versions, recommendations, rulings |

### 9. The record carries authority; the canon does not

Each record entry says who made it (Bob, a session under his delegation, a builder), with Bob's words quoted only where recorded.

## How it would be built

1. **The tree's top levels, designed with Bob,** before any element is written: the part that makes the organisation self-evident, and cheap to change while it has no leaves.
2. **The tool,** reads and writes together, since evolution starts on day one.
3. **Elements from the cleaned substrate:** the 24 specs and the harvest map's architecture, re-homed by subject; their Corrections tables, sources and §6 seed the record. The old canon is not re-read wholesale; each record entry points to where its reasoning lives there, and that material is folded in when a wave needs it.
4. **The branches the specs lack** (conventions, experience, platform), written from the map's rules, the old UX design lanes and the platform lessons, reviewed by Bob.
5. **Order:** the whole skeleton first; the kernel's and the first spine's elements before porting starts; the rest wave by wave.

## Open for Bob

1. Permanent short keys with paths shown by the tool (recommended), or path keys.
2. Content as text files under git with the index built by the tool (recommended), or content in a database.
3. The tree's top-level branches as proposed in element 1.
4. Fill the kernel and first-spine branches before porting, the rest wave by wave (recommended), or fill every branch first.
