# Context weight of building one package

Main at `bd4f2e1c`, 24 December 2026, 01:00 UTC. Nothing was built, tested, pushed or changed.

**Verdict.** The load on a builder no longer grows with the size of the program. It grows with the package's own size and with how many providers it uses, at about a quarter of the old rate. That part scales. It is not yet light: the largest units still to come sit at 60-75% of the 1M window by the end, and three things outside the lookup still grow or repeat without need (section 5).

## 0. Units and their limits

- **Tokens = bytes / 2.8.** Calibrated once: 29,000 bytes of `slice/case-signing`'s contract added 10,300 tokens to my own context. The repository's own figures use characters / 4, which **understates by about 40%**: the "16,000 tokens a contract" in the building skill (line 11) is 22,000 real tokens. To compare with older reports, multiply mine by 0.7. The ratio was measured on one contract; I apply it to code, canon and prose too (inferred).
- **Measured:** file sizes; `canon outline` and `canon item` output; `canon show` output for the keys each package lists or cites in its contract (every key answered); imports; the prompt as rendered from `units.js` and the committed arguments; git history; Port #8's table `ctx.txt`.
- **Inferred:** what a package with no code yet will look up (below); one search of 3.6 KB per provider (from the contract-lookup report: 42 searches for 39 providers, 37,200 tokens at characters / 4); everything said of what the workers actually read, since their transcripts are not on this machine.
- `canon item` is measured as one call for everything. Several calls repeat contract heads, so real use is higher.

## 1. One builder, item by item (thousands of tokens)

| | `found/calc` | `kernel/record` | `slice/steps` | `slice/projects` | `slice/case-signing` |
|---|---|---|---|---|---|
| Providers declared | 2 | 4 | 19 | 30 | 13 |
| Canon entries (count) | 8 (20) | 62 (131) | 41 (81) | 90 (179) | 38 (61) |
| Own contract + CLAUDE.md | 11 | 57 | 32 | 56 | 16 |
| Four standards groups | 15 | 15 | 15 | 15 | 15 |
| Prompt + two skills | 8 | 8 | 8 | 8 | 8 |
| **Providers, old: contracts whole** | **27** | **69** | **531** | **994** | **444** |
| **Providers, new: items + searches** | **6** | **33** | **182** | **80 to 256** | **38 to 111** |
| New as a share of old | 21% | 48% | 34% | 8-26% | 9-25% |
| Own code and tests, if it exists | 94 | 219 | 158 | (to write) | (to write) |

- For merged packages, the items are those their code and tests import today. For `projects` and `case-signing`, the low figure is what their contracts import; the high one applies what built slices use, a median of 7,300 tokens a provider (inferred).
- The old way was impossible for `slice/projects`, not just dear: 994,000 tokens of contracts against a 1M window.

**`ui/screens` will not be built as one package.** Item 431 split it into fourteen, none importing another (the canon still has one package). For a screen package (`ui/entry`, `ui/signing`; from `screens1.json`):
- listed files 47-48, contracts of `ui/shell` and `ui/assets` whole 19, standards 15;
- the Experience group (`s5kpxm`): up to 524 if its whole tree is read. The unit asks only for principles, voice, frames, acts and marks, and its own screens.
- `ui/feed`, a contract so far: 9 providers, 218 old, 23 new (contract imports only).

**With each unit's own reading list** (wave1-wave4 arguments), reading before any code is written, without the harness:

| Unit | Listed files | Total new | Total old |
|---|---|---|---|
| `slice/case-preparation` (40 providers) | 120 | 373-599 | 1,594 |
| `slice/projects` | 107 | 351-527 | 1,265 |
| `slice/assistant` | 109 | 338-506 | 1,184 |
| `slice/action` | 92 | 310-488 | 1,165 |
| `slice/understanding` | 93 | 277-446 | 1,080 |
| `slice/determinations` | 66 | 222-366 | 938 |
| `slice/case-signing` | 74 | 184-258 | 591 |

## 2. Distribution over 109 packages (thousands of tokens)

| | median | 90th percentile | largest |
|---|---|---|---|
| Contract | 17 | 45 | 72 |
| Own source | 46 | 149 | 498 |
| Own tests | 44 | 104 | 316 |
| Providers (count) | 7 | 26 | 80 |
| Canon entries listed or cited (count) | 43 | 133 | 231 |
| Canon text | 23 | 69 | 114 |
| Provider items | 28 | 164 | 364 |
| Provider contracts whole | 127 | 765 | 1,949 |

**Heaviest, own contract + source + tests + canon + provider needs** (in order): `found/formats`, `edge/words`, `intake/capture`, `slice/inquiry`, `intake/acquisition`, `slice/import`, `slice/following`, `slice/registers`, `found/jurisdictions`, `slice/docket`.

**Too large for one worker to read whole** (own contract, code, tests, canon, provider needs, standards, prompt; no harness, no Foundation):
- over 150: **72** of 109 with tests, 62 without. Own contract, code and tests alone pass 150 in **43**.
- over 400: **29** with tests: `app/plane`, `edge/words`, `found/formats`, `found/jurisdictions`, `intake/acquisition`, `capture`, `fetch`, `file-safety`, `slice/ai-accounts`, `assistant`, `case-document`, `case-drafts`, `case-preparation`, `content`, `contradiction`, `docket`, `find`, `following`, `import`, `inquiry`, `operations`, `projects`, `registers`, `steps`, `substrate/analysis`, `norms`, `obligations`, `organisations`, `time`. Without tests, 19.
- Own contract, code and tests alone pass 400 in three: `found/formats`, `found/jurisdictions`, `intake/capture`.

This matters for later changes, not first builds: a change to a merged package need not read all of its code.

## 3. The growth law

- **With the number of packages: no,** but for two places. `edge/words` (80 providers) and `app/plane` (68) take from nearly every package, so each new package makes them heavier (provider items 364 and 238). And `canon show` prints everything that links to an entry, which for broad groups lists every implementing package.
- **With its providers: yes.** Provider items against provider count correlate at 0.88; against own source size, 0.40.

| Providers | packages | items (median) | contracts whole (median) |
|---|---|---|---|
| 1-5 | 35 | 6 | 28 |
| 6-10 | 24 | 42 | 147 |
| 11-20 | 17 | 94 | 333 |
| 21-40 | 10 | 181 | 654 |

- **With its own size: yes,** through its contract and its canon entries.

**Documents sessions read** (KB, at 01:00 UTC each day; "-" = did not exist)

| | 20 Dec | 21 Dec | 22 Dec | 23 Dec | 24 Dec | Who is told to read it |
|---|---|---|---|---|---|---|
| `port/OWED.md` | - | - | - | 20 | **58** | the coordinator, and every unit of the waves and screens I read |
| `port/owed/` pages | - | - | - | - | 4 | the same; emptied into OWED.md |
| `HARVEST-MAP.md` | 169 | 193 | 330 | 169 | 180 | by item; §6's index is 64 of it |
| `rulings/` | - | - | - | 536 | 692 | one file at a time |
| `HANDOFF.md` | 23 | 25 | 47 | 5 | 7 | the coordinator |
| `slices/SUMMARY.md` | - | - | - | 17 | 22 | the discussion session's page names it; no builder's prompt I read does |
| `tools/canon/README.md` | 4 | 9 | 11 | 12 | 20 | nobody whole |
| `units.js` | - | - | - | 13 | 19 | rendered: 11 a builder |
| building skill | - | 2 | 3 | 3 | 7 | every builder |
| Contracts, all | - | 0.5 | 1,200 | 6,265 | 6,773 | by item |

- **Grows without bound and is read whole: `OWED.md`.** It nearly tripled in a day, and is 21,000 tokens for each worker told to read it, most of it about other packages.
- `rulings/`, the harvest map and the contracts grow too, but are read by item, so they cost a builder little.
- The handoff and the rulings split worked: 47 KB to 7, and 330 to 180.
- The rules themselves are growing: the building skill, `units.js` and the canon README rose 1.5 to 2.2 times in a day. Small today.

## 4. What still tells someone to read something whole

1. **"and the contracts of the packages it rests on"**: `docs/engineering/slices/workflows/wave1.json` lines 19, 38; `wave2.json` 19, 38, 57; `wave3.json` 19, 38, 57; `wave4.json` 19, 36. It reaches the worker inside step 1 of the prompt (`units.js` line 44), which says two sentences later to look items up. The instructions contradict each other; taken literally it is 994,000 tokens for `slice/projects`.
2. **`OWED.md` "and the files in port/owed"** in every wave and `screens1.json` unit: 21,000 tokens where the package's own rows would do.
3. **Old port and verify reports and surveys** in the same `read` lists: with OWED.md, 66,000 to 120,000 tokens a slice.
4. **Contracts named whole** in `screens1.json` (`ui/shell`, `ui/assets`, `dist/bundler`, `app/plane`, `kernel/credentials`, others) and in wave2's `found/signatures`.
5. **Building skill line 8: "Read the Foundation and the Common ground".** Their full trees are 80,000 and 383,000 tokens. Peaks show nobody reads them whole, so each worker is choosing for itself what this means.
6. **`canon show` is mostly furniture.** Of what it prints for `slice/projects` (90,000 tokens), 20% is the entry's body and reason and 7% its title. The rest is the group's preamble repeated for each sibling (18%), the last change (16%), links in (15%), overlays, paths and lists. `kernel/record` and `slice/steps` are alike.

## 5. The coordinator's two questions

### (a) The 72-77K a worker holds before reading anything

My own first call was 65,085 tokens; four other workers of this session, 65,052 to 65,503. From the sizes the transcript records:

| Part | bytes | ~K tokens |
|---|---|---|
| Repository: CLAUDE.md | 2,900 | 1.0 |
| Repository: descriptions of its skills | ~900 | 0.3 |
| My task, with what was copied in | ~4,000 | 1.4 |
| Harness: list of skills, nearly all not the repository's | ~20,000 | 7.1 |
| Harness: names of deferred tools | 6,600 | 2.4 |
| Harness: system prompt | ~7,200 | 2.6 |
| Harness: memory rules and index | 4,900 | 1.7 |
| Environment and the rest | ~1,500 | 0.5 |
| **Remainder: tool definitions, by subtraction** | | **~48** |

- **The repository's own part is under 2K, about 2%.** The unit's rendered prompt adds about 4K (11 KB). About 90% is the harness, most of it definitions of tools and connectors a builder never uses.
- The connectors' instructions (27 KB) came after my first call, so they are on top of the 65K here. Whether Port #8's workers get them earlier, which could explain the rest of 73 against 65, I can't tell.
- It is resent every turn, but from cache. In `ctx.txt`, first context times turns is 24% of all input tokens over 35 workers, near Port #8's 27%.
- Cutting it is a matter of the session's connectors and tools, not of the repository.

### (b) Needed reading against the measured peaks

A peak is the start, plus the worker's own output (its code, edits, commands and any retained reasoning), plus what tools returned. From `ctx.txt`:

| Worker | Peak | Start | Own output | Tool results | My estimate of needed reading |
|---|---|---|---|---|---|
| `s-projects` (running) | 636 | 73 | 151 | 412 | 351-527 |
| `s-understanding` (running) | 624 | 73 | 148 | 403 | 277-446 |
| `s-ui-entry` (running) | 562 | 73 | 117 | 372 | not estimated |
| `access` | 612 | 73 | 114 | 425 | not estimated |
| `s-ui-signing` | 290 | 73 | 43 | 174 | not estimated |

- For the two slices I can compare, **tool results fall inside my range**. At the low end, 61K (`projects`) to 126K (`understanding`) is left for the old code, test output, and repeated reads; at the high end, nothing is. So most of the peak is asked-for reading, roughly 45-65%; own output is about 24%, the start 12%.
- I can't split the leftover into command output and repeated reads without those transcripts.
- Two things in the asked-for reading are avoidable: the listed reports and OWED.md (93-107K), and the furniture of `canon show` (roughly 50-60K for `projects`).
- **No compaction risk yet,** since it is set at 97% of 1M, but `s-projects` was still running at 636K. `slice/case-preparation`, by my estimate up to 72K heavier in reading, is the one to watch: about 700-750K at the same output (inferred).
- **Waiting is a separate cost.** Most workers write to cache about 0.9 times their peak, which is what one pass costs. `notices-3a` wrote 3.6 times its peak and `notices-3c` 5.4, both over 71 minutes: probably the cache lapsing during long waits, then the whole context written again (inferred).

## 6. What would change the picture

No check or measurement is proposed. These are deletions and trims:

1. Take "and the contracts of the packages it rests on" out of the wave arguments.
2. Give a unit its own rows of OWED.md, not the page.
3. Drop old port and verify reports from the `read` lists where the contract already carries what they say.
4. Have `canon show` print, for a builder, the title, body, reason and properties, and a group's preamble once a call.
5. Say in the building skill which entries of the Foundation and Common ground a builder reads.

Items 2 to 4 would save `slice/projects` up to about 150K of its 636K.
