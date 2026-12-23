# The canon index: design, first iteration

18 December 2026. Step 1 of Bob's sequence (harvest map §6 item 92): evolve the design until it meets the requirements and is super lightweight. A proposal for Bob to evolve; the organization of the tree is step 2 and is not designed here.

## Requirements (from Bob's words, §6 items 87-92, and this conversation)

1. One place for everything development needs: mission, principles, priorities, objectives, designs, requirements, experiences, screens, journeys, and the justification behind each, "so that every change is the right change". The old canon documents become obsolete.
2. Two indexes with one key: the **canon** (what is true now) and the **record** (history: authority, date, the prior wording, the source).
3. Read surgically, through a tool, at a cost proportional to the question; no index is ever read whole.
4. Small entries that still carry the context needed to use them; some keys return a group.
5. Evolution is the normal case: folding is a session's judgment (modify, add, remove, or a combination), applied through the tool; mistakes can be backed out.
6. Keys stay consistent: an entry is never deleted, though its content may evolve (Bob, 19 December 2026, harvest map §6 items 122 and 134, superseding "deleted only when it is obsolete and nothing cites it").
7. In a database, hosted on Cloudflare.
8. A self-evident organization (step 2).
9. Code and tests cite keys richly enough that every constraint can be understood (steps after population).
10. No process layer: a tool and a few lines of instruction, nothing more.

## What the tool is for: two roles, one ordinary Claude Code flow

The tool hides the product's scale, so that every session follows the same steps Claude Code follows on any project: read what bears on the task, change it, test it, commit. It adds no phase, gate or ritual to that flow; it is a command like `git` or `grep`, called when a session needs it. Rules that must hold are enforced by the Worker and CI, never by steps a session must remember.

- **Architecture** (Bob, with Claude Code) evolves the requirements inside the multi-level framework: principles, objectives, standards and priorities above; domain requirements, designs and UX below. Its work product is the canon, and the tool is its gateway: `find`, `show` and `why` to see what is there and why; `fold` to change it, with the record written in the same act.
- **Building** (Claude Code) implements the requirements in code, tests and other resources that conform to the designs and principles. Its entry point is the package it works in: the package's `CLAUDE.md` names its contract and its keys; `show` and `why` give each key's requirement and reasons; the code and tests cite the keys they implement and prove. A builder does not fold requirements; a gap or conflict it finds goes to architecture as a question.
- **The citations are the bridge.** Code to canon: a key in a comment says why the code is as it is and where it fits. Canon to code: when architecture changes an entry, `cites` lists exactly the code and tests the change reaches, which is the builder's work list. Nobody else is told.
- **The interfaces index** (to be explored with the coding standard) extends the same idea to packages: if each package declares what it provides, with the keys each operation serves, the tool can answer "who provides this" and "who uses this", and a contract change reaches exactly its users.

**Efficiency is a requirement of the tool, not an afterthought:** each call answers in well under a second and returns a few lines by default; several keys can be asked for in one call; `cites` and the interfaces index are computed from the repository locally, with no round trip; reads are cached per session and refreshed only when a change lands; a builder working inside one package should need a handful of calls per task.

## The shape: a tree for place, properties for facts, links for reasons

Three things carry meaning beyond an entry's text, and each flows a different way. **Properties** are facts about one entry and flow **down** the tree: a group's `tier` or `audience` holds for its children. **Overlays** (`applies_to` links) are rules that hold over other parts and flow **across**: a common-ground rule linked to a construct's group holds for everything in it. **Reasons** (`because`, `serves`, `meets`) flow **up**, toward the principles. `canon show` returns all three with the entry.

- Every entry has one **place** in a tree. The tree answers "where does this belong?" and gives every entry its context: a group's **preamble** says what the group is for and how its entries fit together.
- Entries are also joined by a few kinds of **link**, which answer "why is this so?" and "what does this bear on?". A requirement links to the objective and principle it serves; a design links to the requirements it meets; a screen links to the journey it belongs to. Justification is therefore in the canon, as entries and links, and a session reading a requirement can walk up to its reasons in one call.
- The tree and the links together carry the judgment the old documents carried in prose, without one subject living in several documents.

## Data model (Cloudflare D1, eight tables, and R2 for visual assets)

| Table | Holds |
|---|---|
| `entry` | Every entry, groups included: `key` (permanent id), `parent` (key of its group), `pos` (order among siblings), `kind`, `standing` (`settled`, `provisional`, `open`), `title` (one line), `why` (its own reason in a sentence or two, besides any `because` links), `body` (the statement, Markdown), `status` (`current` or `retired`) |
| `property` | Optional metadata: `key`, `name`, `value`. Names come from a fixed vocabulary that is itself defined in the canon (Foundation › How this canon is organized), so every session reads them the same way; for example `audience`, `tier`, `in_beta`, `measure` (a metric, threshold and period), `acceptance` (how to tell the entry is met), `risk_tier`. A property set on a group is inherited by everything below it unless an entry sets its own |
| `link` | `from`, `to`, `rel`: `because` (justified by), `serves` (an objective or principle), `meets` (a requirement), `part_of` (a step of a journey, pointing to the screen in its frame), `implements` (from a package's entry in the architecture branch to a requirement it is responsible for), `applies_to` (an overlay: a common-ground, shared-dimension or foundation entry that every entry under the target must respect), `see` |
| `question` | a question or challenge posed about an entry, from the viewer or a session: `id`, `key`, `text`, `by`, `when`, `state` (`open`, `answered`, `folded`), `answer`; an architecture session takes open questions, answers them, and folds any change |
| `change` | one row per fold: `id`, `when`, `by` (the session), `authority` (Bob; a session under his delegation; a builder), `reason`, `source`, `state` (`applied` or `backed_out`) |
| `history` | one row per entry touched by a change: `change`, `key`, `op` (`add`, `edit`, `move`, `retire`, `link`, `unlink`), `before`, `after` |
| `source` | where each entry came from in the old canon: `key`, document, locator; the mapping that population confirms |
| `asset` | visual material an entry carries (a screen, a mark, a layout, an element of the visual language): `id`, `entry`, `kind`, `caption`, and the object's name in a Cloudflare R2 bucket beside the database. `show` lists an entry's assets; the Worker's pages display them |

The record index is `change` plus `history` plus `source`, read by the same key as the canon. Full-text search runs on `entry` (SQLite FTS5, which D1 supports). `kind` is a short fixed list (group, mission, principle, priority, objective, design, requirement, rule, experience, screen, journey, convention, platform fact), set in step 2 with the organization.

## Keys

A short random id, for example `k7m2qx` (six characters of a 32-letter alphabet: a billion keys, no confusable letters), assigned when an entry is created and never reused. No prefix, so nothing in the key can go stale when the tree changes. The tool always shows a key with its title and its path in the tree, so a key is never seen bare.

## The tool

A small command-line program in the repository, `canon`, that every session and subagent calls through the shell. It talks to a small Cloudflare Worker in front of D1, which applies every write as one transaction and refuses one that breaks a structural rule.

**Read** (each returns only what was asked):

- `canon ls <key>`: a group's children, one line each (key, kind, title).
- `canon show <key>`: the entry with its group's preamble and its path, and the titles of every overlay that applies to it (common ground, shared dimension rules, the principles it serves); for a group, the preamble and all its entries.
- `canon questions`: open questions and challenges, for an architecture session.
- `canon why <key>`: the entries it links to by `because`, `serves` and `meets`, upward to the principles.
- `canon find <words>`: matching entries, one line each.
- `canon history <key>`: the record for the key.
- `canon cites <key>`: code and tests that cite it (read from the repository, not the database).

**Write** (one verb):

- `canon fold <file>`: applies a change, a short file the session writes after doing the judgment: the reason, the authority, the source, and a list of operations (add, edit, move, retire, link, unlink). All of it is applied, with its record, or none of it is.
- `canon back-out <change>`: applies the inverse of a change as a new change, so a mistake is undone and the record shows both.

**Structural rules the Worker enforces** (never judgments of meaning): a key exists before it is edited, moved or linked; a group cannot be retired while it has current children; every change carries a reason and an authority; links point at current entries.

## Folding: the session's judgment, the tool's integrity

1. The session finds the entries the new material bears on (`find`, `ls`, `show`, `why`).
2. It decides whether the material modifies an entry, adds one, retires one, or a combination, and whether it belongs in the canon at all or only in the record (superseded material, the history of a decision).
3. It writes the change file and calls `fold`.
4. Anything contested goes to Bob as a question with options and a recommendation; his ruling is folded with `authority = Bob`.

## Hosting and access

- One D1 database, one R2 bucket and one Worker in the Cloudflare account `biocloudflare@neologic.com` (Bob, §6 item 97), with a token held in the cloud environment as a secret (never in the repository) and the Worker's host added to the environment's network allowance.
- **The viewer** (Bob's requirement, 18 December): an HTML page the Worker serves, for reading the whole canon in a browser.
  - The tree with collapsible branches, opened to any depth.
  - A full-text search box (FTS5), with results shown in place in the tree.
  - Visual distinctions for an entry's kind and standing (colour, weight, style), with a legend.
  - On hover, an entry's reasons (`because`, `serves`, `meets`), the overlays that apply to it, its standing, and its last change; a click opens its full record.
  - Journeys shown as steps linking to each screen in its frame.
  - A way to pose a question or challenge on any entry, stored in `question` for an architecture session to answer and fold.
- The canon is not exported: the database is the one copy (Bob, 23 December 2026, harvest map §6 item 419, in place of the nightly export this design had).

## Size of the thing

Eight tables, one R2 bucket, one Worker of a few hundred lines, one command-line program of a few hundred lines, and one paragraph in the root `CLAUDE.md` on how to use `canon`. No other instruction, skill or step.

## Settled by Bob (18 December 2026, harvest map §6 item 97)

1. The link kinds as listed above.
2. Six-character random keys with no prefix.
3. The database, R2 bucket and Worker live in the Cloudflare account `biocloudflare@neologic.com`.
4. Retired old canon passages are kept in the record as a pointer into the old repository, not as full text.

The organization of the tree is locked in (`ORGANIZATION.md`, §6 item 93); the list of entry kinds and the property vocabulary are set with it when the tree is built.
