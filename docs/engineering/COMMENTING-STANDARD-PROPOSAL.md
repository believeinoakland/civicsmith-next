# The commenting and citation standard

19 December 2026. The next step in Bob's sequence (harvest map §6 item 92): "a commenting standard that uses index references rich enough that all constraints and requirements can be readily understood". It follows the coding standard (`CODING-STANDARD-PROPOSAL.md`, adopted) and the indexing research (`INDEXING-RESEARCH.md`, adopted). **Adopted.** Bob agreed with all nine recommendations (19 December 2026; harvest map §6 items 161-169). Its rules are entered in the canon under Engineering (item 169); where this file and the canon differ, the canon governs. Entered as change `crxthwfhe` (19 December 2026), under The commenting and citation standard: `n51h7f` (rule 1), `2807jn` (2), `7e3qd3` (3), `xh1y8s` (4), `253mer` (5), `c5whws` (6), `s6cae3` (7), `pz5jfw` (8).

## What it must meet

1. **Rich enough** that every constraint and requirement on a piece of code can be readily understood from it (item 92).
2. **When a citation is owed** (item 130): code cites a canon key where a change to that entry would require a change to the code; a test cites the requirement it proves; technical code cites nothing.
3. **Citations attach to declarations, not lines** (item 135), so they survive refactoring and join a key to the contract item that contains the citing code.
4. **The index is built from the source** by our own small extraction in `canon` (item 138), and the viewer shows each entry's citations (item 139).
5. **Consistency by process, not checks** (items 122, 124): a citation is kept right by the fold's work list and the update notices (item 140), not by a scan.
6. **Packages carry codes, not words; "team" in prose, `group` in identifiers** (items 60, 132).

## What the old code teaches

Measured in `neobobkrause/civicsmith-copy` (19 December 2026): of about 55,000 comment lines in its `.mjs` source, about 14,000 cite an id, in five id spaces:
- `R` requirement numbers (about 9,600 lines);
- `K` rulings (1,700);
- `DEC` decisions (1,000);
- `T` tranches (1,200);
- `N` notes (760).

A typical one reads:

> `// R33 (T51 CR-17; K4120; amends R19): ...`

Three faults follow, and each is a reason for a rule below:

- **Bare ids.** A reader has to look up five kinds of id to learn what a line is held to.
- **Process in the code.** Tranches, fix rounds and "amends" record how the code came to be. That is git's job and the record's, and it rots as the code moves on.
- **No one place.** A requirement's history is spread across the comments that cite its stages.

## The standard

### 1. One citation form, everywhere

```ts
// canon:k7m2qx — Only an owner of the project sets its bar
```

- A line comment, `canon:`, the key, a dash, and the entry's title.
- It sits **directly above** what it is about:
  - a declaration (function, op, type, constant);
  - a test;
  - a statement inside a body, where one step meets one entry.
- The extraction attaches it to the nearest enclosing declaration (item 135). Several citations stack, one per line.
- The form is the one the `canon` tool already reads (`canon:` and a six-character key), so nothing in the tool's reading changes.

**Why one form.** A single, fixed shape is what lets the extraction be small and certain, and lets a person or a session spot a citation at a glance. I considered a doc-comment tag (`@canon`): it suits declarations but not a statement or a test call, which would need a second form.

### 2. The title travels with the key, kept current by the tool

**Rule.** A citation carries the entry's title. When an entry is retitled, `canon` rewrites the titles in its citations mechanically, as part of the fold's work list.

**Why.**
- The canon's own rule is that a key is never seen bare (`../canon-index/DESIGN.md`, Keys). The title tells a reader, without a call, what the line is held to.
- Rewriting a title is mechanical: no judgment, no builder. It costs one command after a retitling fold. Entries are retitled often during population (items 105-120 retitled several), so leaving titles to drift would soon make them misleading.
- The alternative is key only: shorter, never stale, but bare to anyone reading without the tool.

### 3. Richness comes from the join, not from the comment's text

A comment never restates what the canon says. What makes every constraint "readily understood" is three things together:

1. **The citations name every entry that governs the code** (rule 1 and item 130), including platform facts from the Platform branch where a measured limit shapes the code.
2. **One call returns the rest.** `canon show <keys>` gives each entry with its group's preamble, the overlays that hold over it (common ground, shared rules, principles), its properties, and its reasons upward. A reader with the keys has the whole constraint set in one call, current as of now.
3. **The contract states its promises in full** (rule 4), because other packages read only the contract.

**Why not copy the requirement into the comment.** A copy is a second statement of the same rule, and the old canon's duplication is what made it unreliable (`GATES.md`, measured risks). The canon is the one place. The citation points to it, and the title says enough to read on.

### 4. Every contract item is documented where it is declared

```ts
/**
 * Sets the bar a project's evidence must meet.
 * Refuses: not_owner, no_project, bar_below_floor.
 */
// canon:7zybq2 — An owner of the project declares, changes or withdraws its bar, with a reason
export const setBar: OpHandle<SetBarInput, SetBarAnswer> = ...
```

**Rule.**
- Each item in `contract.ts` carries a doc comment saying what it promises: what it takes, what it returns, and each refusal code it can answer with.
- Where the item serves an entry, the item also carries that entry's citation.
- A technical item has the doc comment and no citation (item 122).

**Why.** Other packages and their sessions read the contract, never the source (rule B). So the contract is where a user learns everything it may rely on. The refusal codes are listed because callers must handle each (rule D).

### 5. What a comment says, and what it never says

A comment says what the code and the canon can't:
- **how** this code meets an entry, when that is not evident from the code;
- **a technical reason** for a choice the canon doesn't govern;
- **a warning** a reader would otherwise miss.

A comment never says:
- **what the code plainly does.**
- **process:** tranches, rounds, sessions, dates, authors, pull requests, "fixed", "amends", "was". Git and the record hold history.
- **old ids** (`K`, `N`, `DEC`, `R`, `T`, `D`, `REC`, `C`). A canon key replaces them.
- **open work:** no `TODO`, `FIXME` or `XXX`. A gap in the requirements goes to architecture as a question (`canon ask`). Work owed on the code goes in a notice (item 140). A builder never settles a requirements question in code, and never leaves it buried there.
- **words a member reads.** Those are bound at the edge (rule D).

Prose in comments says "team". Code identifiers keep `group` (item 60).

**Why.** Each "never" is one of the old code's faults. Process comments are what made 14,000 lines read as history rather than explanation. A `TODO` is a backlog nobody can see: open work belongs where it can be routed and closed.

### 6. Tests cite what they prove

```ts
// canon:7zybq2 — An owner of the project declares, changes or withdraws its bar, with a reason
test("a member who is not an owner cannot set the bar", ...)
```

**Rule.** The citation sits directly above the test. The test's name says, in plain words, what it shows, and never repeats the key.

**Why.** The citation lets coverage see which requirement a test proves (item 137). The name is for whoever reads a failure.

### 7. Each package's `CLAUDE.md` names the keys it is responsible for

**Rule.** Each package's `CLAUDE.md` names its contract and lists, with titles, the keys its package entry `implements` (rule B; item 136). Entries that govern the whole package are cited there and not repeated in every file.

**Why.** A builder entering a package gets its whole remit in one file, loaded when it first touches the folder. Citing a package-wide entry on every declaration would bury the citations that matter.

### 8. Ported code is recommented, not lifted with its comments

**Rule.** When the port carries old code over, its comments are rewritten to this standard:
- old ids are replaced by canon keys, found through `canon find` and the canon's `source` rows, which map old documents to entries;
- process text is dropped.

**Why.** Lifting the old comments would bring the five id spaces and their history into a codebase that has one. The port's own plan already says "no process comments" for code lifted as it is (`../lessons/process/P4-shape-of-the-work.md`).

## Changes to the `canon` tool this needs

All of them are small, and they belong with the extraction of item 138:

1. **The citation index** records the enclosing declaration and the package, not the line (item 135).
2. **`canon cites <key> --retitle`** rewrites the titles in a key's citations from the canon (rule 2).
3. **Publishing to the viewer** is incremental by package (item 139).

None is needed before there is code to cite.

## Decisions, ruled as recommended (Bob, 19 December 2026, items 161-169)

1. **One citation form, `// canon:key — Title`, directly above what it is about** (rule 1). I recommend it. The alternative is a doc-comment tag, which can't sit above a statement or a test call.
2. **The title travels with the key, rewritten by the tool when an entry is retitled** (rule 2). I recommend it. The alternative, key only, is never stale but always bare.
3. **Comments never restate the canon; richness comes from the citations, `canon show` and the contract** (rule 3). I recommend it.
4. **Every contract item has a doc comment with its promise and refusal codes** (rule 4). I recommend it.
5. **No process text, no old ids, no `TODO`: gaps become questions or notices** (rule 5). I recommend it.
6. **Tests cite above the test; the name says what it shows** (rule 6). I recommend it.
7. **Package-wide entries are cited once, in the package's `CLAUDE.md`** (rule 7). I recommend it.
8. **Ported code is recommented to this standard** (rule 8). I recommend it.
9. **Where it lives:** its rules as entries under Engineering › The commenting and citation standard, beside `jjnbmj` (when code owes a citation), as with the coding standard (item 133). I recommend it.
