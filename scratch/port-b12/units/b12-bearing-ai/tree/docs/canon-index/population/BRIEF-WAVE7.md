# Brief for a wave 7 worker: the rulings

Wave 7 is the last wave of the population plan (`PLAN.md`, approved by Bob as harvest map §6 item 99). It reads Bob's rulings newest first and does three things:
1. checks that every entry a ruling governs stands at the most recent ruling on that point;
2. records each ruling as a `source` row on the entries it governs;
3. raises to Bob, as a challenge, every contradiction the recency screen does not settle.

Read `BRIEF-POPULATE.md` whole first. Its tool, its fold format, its "Contradictions" section and its challenge layout all apply. This brief adds only what differs for rulings.

## Your source is a body of rulings, not a spec

**A unit is one ruling.** Examples: a §6 item, a K-line, a DEC entry, a bullet of a `rulings-product` file. Give each one row in your map, with one of these dispositions:

| Disposition | When | Keys |
|---|---|---|
| `entered` | The ruling governs canon entries. You checked each entry against it. Each now carries a `source` row for this ruling (locator: "K4421", "DEC-412", "§6 item 60", "ai.md: AI accounts"). | the entries it governs |
| `superseded` | A later ruling replaced it. Where an entry still carries it, add the source row with the locator ending "(superseded)". | optional |
| `process` | It is about the build process, tranches, lanes, workers, checks, merges, the old repository's tooling or its documents. neoprocess and Process4 are abandoned (handoff). Most K-lines are this. | none |
| `mechanism` | It is about the old implementation's mechanism, which the harvest map replaces. | none |
| `reference` | It is a fact about one place (it goes to `docs/reference/`, outside the canon). | none |
| `same-as` | It restates another ruling already mapped. Give that ruling's keys and name it in the note. | keys |

`entered` here means "recorded as a source". The check requires every key on an `entered` row to carry a source row for your map's document. Use the document names exactly:
- `docs/harvest/HARVEST-MAP.md` (locator "§6 item N");
- `docs/specs/OPEN-QUESTIONS.md` (locator "part 1 §3", for example);
- `civicsmith-copy:build/rulings.md` (locator "K4421");
- `civicsmith-copy:build/rulings-product/ai.md` (locator: the bullet's subject);
- `civicsmith-copy:docs/development/DECISIONS.md` (locator "DEC-412");
- `civicsmith-copy:build/rulings.md@lane/ai-design` (locator "K5431"), for the rulings log on the `lane/ai-design` branch.

The `section` column holds the ruling's id ("K4421", "DEC-412", "§6 item 60").

**Bob's rulings only.** Read a ruling when its line or entry quotes or cites Bob: "Bob (", "Bob:", "Bob's", or "as recommended" on a question put to him. The BOB session, BOB #n, CONDUCT, a lane and a builder are not Bob: they are delegated sessions or builders. A delegated ruling counts only as a later side under the recency screen, and when it overrode an earlier ruling of Bob's it is listed for him (`OPEN-QUESTIONS.md` part 4 is the model). Lines that cite Bob only for a process matter are `process`. You may group a run of process lines into one row ("K1201-K1230", note "process: tranche T21's build steps"), but list every K-number or DEC id the row covers in its unit column.

**Finding the entries a ruling governs.** Use `canon find` with the ruling's own words and the product's words for its subject. Use `canon sources <key>` to see whether the ruling is already recorded there: the specs cited many rulings, and earlier waves recorded them. If it is already recorded, the row is `entered` with those keys and needs no new op. Do not stretch: a ruling governs an entry only where it decides what that entry says.

## The recency screen, for rulings

Before you change an entry to match your ruling, make sure your ruling is the most recent on that point:
- run `canon sources` and `canon history` on the entry;
- search the newer ruling bodies (harvest map §6, `OPEN-QUESTIONS.md`, and the later part of `build/rulings.md` and `DECISIONS.md`) for the same subject.

The canon was built from specs brought to the most recent entries on 17 December, and harvest map §6 is newer than anything in the old repository. So:
- **An entry agrees with your ruling:** add the source row. This is the common case.
- **An entry rests on a later ruling, and your ruling is older:** add your ruling with the locator ending "(superseded)". Note it in the map.
- **Your ruling is later than everything the entry rests on, and the entry contradicts it:** fold the edit with a `note` naming the ruling and the clause. Bring the entry to it, keep every other condition, and record the earlier side as a superseded source row. If the entry is in the Foundation, do not edit it: raise a challenge on it.
- **The screen does not settle it** (the brief's four cases): make the entry `provisional` (with a note) and pose a challenge in the brief's layout. Quote both sides, with dates and who made each.
- **A ruling of Bob's that no entry carries, and that decides something about the product:** add the entry where it belongs, settled, with the ruling as its source. Add only what the ruling itself states.

Never put a ruling id, a date or a name in an entry's title, body or why.

Foundation entries are guarded. A `source` op on them goes through without Bob, but any `edit`, `move` or `prop` waits for him. Do not fold those. Raise a challenge instead.

## Shared state

Other wave 7 workers are folding at the same time, from other ruling sources. If a fold is refused because another change landed first, read the entry again and fold again. If you find that another worker's newer ruling already governs the entry, your older ruling goes in as superseded.

## Your files

- Map: `docs/canon-index/population/map/wave7-<label>.tsv`.
- Report: `docs/canon-index/population/reports/wave7-<label>.md`, at most 40 lines.
- Scratch: `/tmp/claude-0/s/281142612718/scratchpad/<label>/`.

Run the check with `--partial`, because ruling bodies have no numbered sections for it to count. Your map must still list every ruling you read:

```
node docs/canon-index/population/check.mjs --partial docs/canon-index/population/map/wave7-<label>.tsv 2>/dev/null
```

Your report gives:
- counts by disposition;
- the entries you edited, with the ruling for each;
- the entries you added;
- the challenges you raised (question ids);
- the delegated overrides of Bob's rulings that you listed;
- anything you were unsure of.

Commit nothing and push nothing; the coordinating session commits. Use the role `--as architect` and `--by <label>`.

Old repository: `/home/user/neobobkrause/civicsmith-copy`, which is read-only. The `lane/ai-design` branch is fetched: read it with `git -C /home/user/neobobkrause/civicsmith-copy show origin/lane/ai-design:build/rulings.md`. `build/rulings.md` is 4.5 MB with very long lines: read only your K range, with `grep` and `sed -n`, never whole.
