# Brief for a populating worker

You enter one source into the Civicsmith canon, a database of requirements, and you prove that the source and the canon map onto each other. Read this brief whole. Then read the canon's own rules: run `canon show` on the entries under Foundation › How this canon is organized. Do that before you enter anything.

## The tool

From `/home/user/civicsmith-next`:

```
node tools/canon/cli/canon.mjs ls [key]              # a group's children (top branches without a key)
node tools/canon/cli/canon.mjs show k1,k2,k3         # entries with path, preamble, overlays, links (several keys per call)
node tools/canon/cli/canon.mjs find words            # full-text search
node tools/canon/cli/canon.mjs fold file.json --as architect --by <your label>
node tools/canon/cli/canon.mjs ask <key> file.txt --kind challenge --as architect --by <your label>
```

Call it bare and alone on its line, from the repository root: the environment sets `NODE_USE_ENV_PROXY=1` and `CANON_TOKEN=proxy`, and an allow rule matches only the bare call (no `VAR=`, `export`, alias, `cd … &&`, pipe or redirect). Add `--json` for machine-readable output; ignore the harmless proxy warning rather than redirecting it. Put long text in a file, never on the command line. Work in your scratch folder, `/tmp/claude-0/s/337208508309/scratchpad/<your label>/`.

**A fold** is one JSON file, applied whole or not at all:

```json
{"reason": "Population wave 1: spec 03, rules 1-9 (Identity), into Common ground › The record",
 "source": "docs/specs/03-the-record.md",
 "distinct_from": [],
 "ops": [
  {"op": "add", "ref": "g", "parent": "<group key>", "kind": "group", "title": "Identity", "pos": 1,
   "why": "...", "body": "What this group holds and how its entries fit together."},
  {"op": "add", "ref": "r1", "parent": "@g", "kind": "rule", "title": "...", "pos": 1, "why": "...", "body": "...", "standing": "settled"},
  {"op": "source", "key": "@r1", "document": "docs/specs/03-the-record.md", "locator": "rule 1"},
  {"op": "link", "src": "@r1", "rel": "because", "dst": "<foundation key>"}
 ]}
```

- **The other ops:**
  - `edit` takes `key` and the fields to change.
  - `move` takes `key`, `parent` and `pos`.
  - `retire` takes `key`.
  - `unlink` takes `src`, `rel` and `dst`.
- **Who still owes something:** a fold also carries `owes` (`tools/canon/README.md`, "Update notices"), and is refused without it.
- **Kinds:** group, mission, value, principle, standard, objective, priority, requirement, rule, design, experience, audience, use-case, journey, step, screen, wizard, convention, platform, package, property.
- **Standings:** settled, provisional, open.
- **Links:** `because` (justified by), `serves` (an objective or principle), `meets` (a design meets a requirement), `see` (related), `applies_to` (an overlay; do not add these in this wave), `part_of`, `implements`.
- **The duplicate check.** An `add` whose title closely matches a current entry is refused. Read the matches.
  - If one says the same thing, link to it instead of adding: mark your unit `same-as` that key.
  - If yours is truly distinct, fold again naming the matches in `distinct_from`.
- **Retries.** If a fold is refused because another change landed first, fold it again.
- **Mistakes.** Undo a whole fold with `$C back-out <change id> --reason-file f.txt --as architect`.
- **A reason on each change to an existing entry.** Give every `edit`, `move`, `retire`, `unlink` and `prop` op a `"note"` saying why that entry changes, for example "the source (rule 12) keeps the condition 'only after capture'; the entry had dropped it". Bob reads each one on its own card. The Worker refuses a change to a guarded branch without notes.
- **Size.** Keep each fold to one subject group, 5 to 40 operations. A mistake can then be undone without touching anything else.

## Where things go

1. **The highest level where it holds without exception.**
   - True of every party: Common ground › The parties.
   - True of every record: Common ground › The record (11 subject groups).
   - True of every dimension: The dimensions › Shared rules.
   - Otherwise: the construct's own group under The work, The dimensions or Experience.

   Your spec may be the home of a common-ground subject (spec 03 for the record, 01 for members and roles, 07 for hunches and declared bias, 11 for the assistant). If so, put its rules into the common-ground groups, and only what is about the construct's own working into the construct.
2. **The Foundation is not yours.** It is guarded: any change there waits for Bob. Link to its entries (`because`, `serves`), never edit them. If your source contradicts the Foundation or needs a foundation entry, pose a challenge on that entry (`ask --kind challenge`).
3. **Group by subject, not by kind.** Your spec's subject headings in its Rules (for example "**Identity**") are the natural groups. Put a requirement, the design that meets it, and their reasons together.
4. **Bounds.** A group holds 3 to 12 children; split a larger subject into subgroups. Stay at most five levels below a top branch.
5. **One statement per entry, in the product's words.** The title is one line. The `why` is the reason in one or two sentences, from "Why it matters" or the rule's own reason. The `body` is the statement, faithful to the source. Never narrow it, never widen it, and keep every condition.
6. **Keep these out of entries:**
   - ruling ids (DEC-, K-numbers, D-, REC-, IC-, AD-, N-numbers, "BOB #");
   - dates, and who said it;
   - old document names and version numbers.

   These belong to the record: give them as `source` rows.
7. **"Team", not "group",** when the word means people. Where the spec uses an old implementation's word (such as "bundle"), keep it if neither the spec's Terms nor `docs/harvest/HARVEST-MAP.md` gives the product's word, and add the word to your report.
8. **Standing.**
   - `settled`: stated as ruled.
   - `provisional`: a proposal, a builder's choice, or anything the spec marks unconfirmed.
   - `open`: a gap the spec names under "Settled and open". Enter it as a short entry in the group it concerns.

## How each part of a spec is handled

| Spec section | Disposition |
|---|---|
| Rules | Each numbered rule is entered (as one or more entries) or marked `same-as` an existing key |
| What it is; Why it matters | The construct's preamble and the `why` of its entries: `entered`, with the keys that carry it |
| Terms | Each term becomes a `convention` entry in the group of its subject, or `same-as` an existing entry. Note: the check script allows "group" only in code spans, so a term about teams must say "team" |
| How it works | `design` entries in the subject group they explain, linked `meets` to the rules they serve |
| Who does what | Rules about the parties: entered or `same-as` |
| Settled and open | Open points become `open` entries; settled points are `same-as` the entries they settle |
| In the new architecture | `later-wave` (wave 5, architecture) |
| Standing, Sources, Corrections, In the old code | Not units; the record holds them |

**Sources in the record.** Every entry gets a `source` row with the spec's path and its locator: "rule 12", or "How it works: <subsection>". Where a rule's Corrections row or the spec's text names the ruling that settled it, add a second `source` row for that ruling, for example `docs/harvest/HARVEST-MAP.md` with locator "§6 item 60", or `civicsmith-copy:build/rulings.md` with "K4949".

## Contradictions (Bob, harvest map §6 item 99)

The sources, taken as a body, contradict one another. When two statements cannot both hold:

1. **Date both sides,** and note who made each one: Bob, a session under his delegation, or a builder.
2. **Screen by recency.** The most recently made edit is likely the correct stance. Enter it, and give the earlier side as a `source` row with the locator ending "(superseded)".
3. **Raise it instead** where the screen does not settle it:
   - the two sides have the same date, or one side has none;
   - the later side is only a proposal or an unadopted draft;
   - a later delegated or builder's entry overrides an earlier ruling of Bob's;
   - the later side looks like a slip rather than a decision.

   For these, enter the entry as `provisional` and pose a challenge on it: both sides quoted and dated, and your recommendation.
**How to write a challenge.** When and by whom a question for Bob is raised: the root `CLAUDE.md`, "Questions for Bob". Bob reads it in the viewer beside the entry, and answers "as recommended" or in his own words. Write it so he needs nothing else, in this layout (the viewer renders blank-line paragraphs, `- ` lists and `**bold**`):

```
<One sentence: what is in question, in plain words, and why the recency screen does not settle it.>

**Earlier side** (<who: Bob, a delegated session, or a builder>, <date>, <source>): "<quote>"

**Later side** (<who>, <date>, <source>): "<quote>"

- If you keep the earlier side: <what the entry says, and what that means for the product>.
- If you accept the later side: <the same>.

**Recommendation:** <which, and why, in a sentence or two>.
```

4. **Never settle a contradiction silently.** Every contradiction goes in your map's `note` column.

The specs were already brought to the most recent entries on 17 December, so most contradictions you meet will be between your spec and an entry another worker made. In that case read theirs, apply the screen, and raise it if it does not settle.

## The map, and the check

Write `docs/canon-index/population/map/<map name>.tsv`. It is tab-separated, with this header:

```
source	section	unit	disp	keys	note
```

- `section` is "rule 12" for a rule, or the spec's section heading for anything else ("Terms", "How it works").
- `disp` is one of: entered, same-as, superseded, process, mechanism, reference, later-wave.
- `keys` are comma-separated.
- `note` gives the reason for anything not entered, and any contradiction.

Every numbered rule needs a row, and every section needs at least one.

Then run the check until it prints "map and canon agree":

```
node docs/canon-index/population/check.mjs docs/canon-index/population/map/<map name>.tsv 2>/dev/null
```

## Your report

Write `docs/canon-index/population/reports/<map name>.md`, at most 40 lines:
- counts by disposition;
- the groups you made, with their keys;
- old words kept;
- contradictions met, and how each was settled or raised;
- anything you were unsure of.

Commit nothing and push nothing: the coordinating session commits. Edit no file other than your map and your report. Reply with the report's path and one line of counts.
