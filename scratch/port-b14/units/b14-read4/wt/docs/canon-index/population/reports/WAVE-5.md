# Wave 5: Architecture and Platform (19 December 2026)

Storage and platform went first: the split design, the storage assessment, the measurements and the harvest map's "Storage and scale". Then the harvest map whole, into Architecture. For each: populate, then a blind verifier, then a fixer. The wave ran 6 agents with no errors, in about 55 minutes. Engineering was left to the coding-standard session (harvest map §6 item 133); code rules are mapped same-as its entries, or later-wave.

## Units and dispositions

| Source | Entered | Same as | Left out (reason in map) |
|---|---|---|---|
| Storage and platform | 129 | 23 | 8 process, 18 reference, 3 mechanism |
| Harvest map (whole) | 117 | 53 | 19 process, 7 later-wave, 1 mechanism, 1 reference, 1 superseded |

- **Architecture** now holds the tiers (7 entries), packages and their contracts, tables and exposure, storage and scale, the capture boundary, and one set of operations for two clients.
- **Platform** holds the runtime's facts. Every fact the storage assessment drew from the provider's documentation, rather than from use, is provisional and says so.
- **The split design** is a proposal, so its design is provisional except where a §6 ruling settles a part.
- **The harvest map's §§1, 3 and 7** (measurements of the old code, the waves and totals, what was examined) are process. **§6** (the rulings) is wave 7's.

## Packages and "needs building" (item 136)

There is one entry per target package, grouped by tier, with its tier as a property. Each links `implements` to the canon groups the harvest map supports:
- a whole construct's or dimension's group where the package owns it all (Action, Money, Obligations, the four norms, The assistant);
- otherwise a subject group, or a single entry, from the old modules' stated purposes.

Finer links, one per requirement, come with each package's contract. Three packages are technical and implement nothing (`found/runtime-limits`, `app/plane`, `e2e/journeys`); they link `see` to the entries they serve.

**An architecture gap for Bob.** No package implements Meaning › Themes, Machine-proposed readings, Audit or Members' ties, because the harvest map names no module for them.

## Verification

The verifiers found 18 defects. Fifteen were fixed. Two were raised to Bob: where the one provider seam lives (`5h706m`), and a storage question (`d6fmy1`). Two were partly rejected, as outside the map's scope or as not about the provider. Both checks print "map and canon agree".
