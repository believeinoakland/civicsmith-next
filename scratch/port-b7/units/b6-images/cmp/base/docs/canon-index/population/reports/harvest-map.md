# Wave 5: harvest map into Architecture (w5-architecture)

Source: `docs/harvest/HARVEST-MAP.md`, whole (sections 0-7). Map: `map/harvest-map.tsv`, 199 units, checked without `--partial`: "map and canon agree". 26 folds plus one edit (`ccndf8pd4`); none touches a guarded branch.

**Counts by disposition:** entered 117, same-as 53, process 19, later-wave 7, superseded 1, mechanism 1, reference 1. Added 13 groups, 22 entries in §2's subject groups, and 72 package entries (one per target in §4's Target column and §2's tables; old modules are `source` rows, locator "§4 Old layer N: `module`").

**Groups made** (all under Architecture `s7r4j2`):
- Tiers `8y3z48`: 7 entries (five tiers and the import rule `r5xmbv`, one per tier, the fleet's tier open `77eh8j`).
- Packages and their contracts `nzy8gr`, with the `tier` property on each tier's collection: Foundation packages `kr4e3c` (foundations; its parts Engines, profiles and signatures `jydw22`, Formats, recognisers and readers `2scgy0`, The fleet's packages `9191zw`); Kernel packages `hx5g53` (kernel, 11); Substrate packages `prhh8k` (substrate; The norms `kp42a9`); Slice packages `hdn4pz` (slices; Intake and content `ywmjnp`, Finding, inquiry and understanding `de4wrd`, Cases `z5e3v3`); Edge packages `5nqts2` (edges; Distribution packages `9grwvg`).
- Entries added to Tables and exposure `pz1dba` (7), The capture boundary `1815qk` (3), One set of operations for two clients `sntkac` (4).
- Storage and scale: the storage worker's harvest-map rows are copied as same-as their keys.

**Standing.** Item 88 makes the map the source of truth, so what it no longer labels a proposal is settled. Its explicit proposals are provisional: pure foundations, `kernel/dimension`'s contract, `kernel/work`'s name and shape, `kernel/scheduler`, the intake package's two halves (§6 item 42, "leaning"), read-only exposure, and the expected exposure cases. Open: the fleet's tier, the most-read kernel tables (`3vespq`), and whether inquiry stands for investigations (`py1ncz`).

**`implements` and "needs building" (item 136).** Each package links to the canon groups the map supports. That is a construct's or dimension's group where the package owns the whole (Action, Money, Obligations, the four norms, The assistant). Otherwise it is a subject group or a single entry, drawn from the old modules' stated purposes: for example `kernel/record` links to the bundle, the one write path, the cascade, State and Edges, plus the split's `qhey1v` and `g38qjw`. Per-module purposes are as fine as the map goes. Links finer than that, one per requirement, come with each package's contract when it is written. Three packages implement nothing, because they are technical: `found/runtime-limits`, `app/plane` and `e2e/journeys`. Those three link `see` to the entries they serve. No package implements Meaning › Themes, Machine-proposed readings, Audit or Members' ties, because the map names no module for them.

**Old words kept:** none new. Package and old-module names appear only in code spans or `source` locators. "Bundle" is kept as The record has it.

**Contradictions, three settled by recency, one raised (see Fixes):**
1. The map says the record computes every grade and no op sets one (its own proposal, 17 Dec). §6 item 104 (Bob, 18 Dec) is later and governs: `x1cjnm`. Mapped as superseded.
2. The map says relationship kinds closed or registered is open (17 Dec). §6 item 102 (Bob, 18 Dec) is later and governs: the kinds stay closed, and a reviewed package registers a kind. `kernel/dimension` states that.
3. The map has a build check fail undeclared SQL (proposal, 17 Dec). §6 items 126 and 134 (Bob, 19 Dec) are later and govern: enforcement is by construction (`mxqax7`, `rzqj80`).

**Unsure:**
- The tier of `tool/case-checker` is not given by the map or figure 3. It is placed with the case slices.
- `intake/*` packages are placed in the slices tier: figure 3 shows "intake" among the slices.
- Organisations implements Ties › Lines (`9frqtq`), because the map sends the old module there. The canon files Lines under Ties.
- Rules from the first commit with no Engineering entry are mapped later-wave rather than added. Engineering is another session's. They are: central lists assembled from registrations; a size budget per package; and measurement discipline (§6 item 28).
- What the beta holds (§3) is mapped later-wave, for Foundation › Priorities and the `in_beta` property. That branch is guarded.

## Fixes (w5-architecture-fix, after verification)

Folds `ca912d0qh` and `czt8vx375`, challenge `qtz00svsx`; every edit carries a note. All 7 findings were checked against the source and are real; 6 fixed, 1 raised, none rejected.
1. Seam in two packages: raised. §2 and §6 item 83 (Bob, 17 Dec) put it in the assistant package; §4's `agent-model` row (undated) in `fleet/agent`. `5h706m` made provisional, challenge posed (recommended: the assistant package); noted on rows 46, 47, 135.
2. The directive narrowed to tables: now stated in the Architecture preamble `s7r4j2`; row 6 entered (`s7r4j2`, `m4sfwh`).
3. `gas6th`'s why was old-code evidence over-claiming §1: cleared, not rewritten.
4. `k7jj2s` dropped the obligation's sources: the clause is restored, so "may rest on any norm or none" follows from it.
5. `assynq` "needs only the kernel": the clause is removed; "needs only wave 1 modules" is build order, mapped process in the note.
6. Row 59 now lists `dfk3b4`, the open point on which draft kinds count.
7. Row 199's note now names `vz104c`, `3vespq`, `mnm1vy`; `x_first` did not exist and `ef105m` (the alarm) is not on the Open list.
