# Wave 5: storage and platform (w5-storage)

Sources: `docs/harvest/SPLIT-DESIGN.md` (whole), `docs/harvest/STORAGE-ASSESSMENT.md` (whole), `docs/harvest/measurements/cross-table-sql/` (four files), and the Storage and scale subsection of `docs/harvest/HARVEST-MAP.md` §2. Map: `map/storage-and-platform.tsv` (181 units), checked with `--partial`.

**Counts by disposition:** entered 129, same-as 23, reference 18, process 8, mechanism 3. 78 entries and 12 groups added in 18 folds (two by w5-storage-fix). Standing: the split design's scopes, write path, sight, ids, upgrade and kernel promises are provisional (a proposal). These are settled because a §6 ruling settles them: the record stays in SQLite (item 13), the cut is by kind of data and never per project (items 22, 29 and Bob's direction in §0), background search (item 14), the one extra hop (item 37), kernel contracts written for the split (item 21), the four size factors, and the focus rules. Six entries are open.

**Groups made:**
- Architecture › Storage and scale (`cq5856`):
  - The engine and the storage roles `v1984v` (9); Bulk data: Parquet and Iceberg `89r0qy` (7); Scopes of the record `b65mjf` (10)
  - Rules across scopes `s6ss6b` (6); The write path across scopes `h1vyhc` (5); Sight and ids across scopes `00cpvd` (4); What reaches every scope `df8zpv` (3)
  - The upgrade from level 1 to level 2 `5cx1vt` (3); What the split asks of the kernel contracts `azre2v` (9)
- Architecture › Tables and exposure (`pz1dba`): `egtn5n` and `7shp06`; under three children until the harvest map's tables section is entered.
- Platform (`nz9chz`):
  - Durable Objects and their SQLite store `9w1c1f` (6); Parquet, Iceberg and the provider's Iceberg products `tqey67` (5)
  - Three entries directly under Platform: `51zy5w` (provider facts held as unverified), `pwc60v` (128 MB), `5ndf0v` (no Parquet in the main Worker).
- Common ground › The parties › Projects as a focus on the record › The focus: a selection by reference `gceadn` (6). Placed there by organizing rule 1, because it holds for every project. It is outside the Architecture branch the task named.

**Old words kept:** "bundle" (the head's list of bundles; the canon already uses it in The record). The provider's product names are kept in Platform: Durable Object, R2, D1, FTS5, Basin Catalog, Basin SQL and Basin Pipelines. The level names Organization and Coalition are given as the canon's Institution and Enterprise (`ttm7rx`). Package names `kernel/store`, `kernel/record`, `kernel/authority` and `kernel/ops` appear in code spans.

**Contradictions:**
1. **Raised.** Challenge `q3gpmgnrf` on `vkf4bz`. The split design puts plans and workbooks in a project's own scope. The canon holds them as team records with the project as focus (`j5jjrt`, `ep10xh`). Both sides are dated 17 December and the later is a proposal. Recommendation: keep the canon's side.
2. **Settled by recency.** The assessment's "a package's SQL is its own business" (17 Dec) yields to the coding standard's `mxqax7` "No package issues SQL" (Bob, §6 item 134, 19 Dec). The clause is a superseded source row on `9ev30d`.
3. **Settled by recency, inside the split design.** §2a fences a confidential project's "material"; §7 question 2, corrected the same day, fences only its thinking. `1kjdx3` carries the later side.
4. **Settled by recency.** "One object per project" (the assessment, and the October levels) is superseded by the scopes, as the assessment's own status line says. It is a superseded source row on `yf6hy7`.
5. **Not a contradiction, noted.** `ejktdf` and `sj96jq` are settled on the harvest map's "Bob agreed the idea". Spec 09's `kqqm58` says the same for search and is provisional.

**Unsure:**
- Platform entries `vyw0qw` and `pwc60v` restate limits that wave 2's `wn9m3w` also lists, in its account of what limits a copy. I took Platform to be the facts' own home and linked `see` to `wn9m3w`.
- Old-code measurements (416 MB for 496 documents, 19%, 283 ms against 5 ms, 2.0 bytes per byte, 147 bytes a cell, 30 ms and 4,800 rows, the cross-table SQL counts) are source rows on the entries they justify, not entries.
- Package entries still to be made should take `implements` links to `x5344y`, `qhey1v`, `220rgy`, `b5zd75`, `pxc401`, `g38qjw`.

**Fixes** (w5-storage-fix, after verification; folds c1s6r8y5t, c84wh7d5d, c1myxrn75; 9 fixed, 1 raised, 1 partly rejected):
- 1: RESULT.md §§1-8 given `reference` rows. Rejected for harvest map §§1, 3-7: outside this map's scope, which is why it runs `--partial`.
- 2: `yf6hy7` (settled) drops the contested list; it stays in the provisional `vkf4bz` under `q3gpmgnrf`. 3: `pxc401` narrowed to the ruled clause; the scoped handle moved to the provisional `x5344y`.
- 4: provider facts `vyw0qw`, `8jyaz5`, `jy57ep`, `0es1ps`, `ds5yjn`, `pwc60v` made provisional; `51zy5w` restated as the assessment's own caveat. Rejected for `xp577q`, `nn44h5` (format facts, not Cloudflare's). Platform's preamble ("measured") is not this map's to edit.
- 5: raised, challenge `qhmcmctps` on `d6fmy1` (against `5dx1qg`; same date, later side a proposal). 6: `5ndf0v` keeps "now". 7: the record-of-the-look clause moved from `ejktdf` to the provisional `ec0aqr`.
- 8: `7shp06` provisional. 9: the shared index option entered provisional as `je71ys`. 10: `6f95mq`'s why restored to the source's words. 11: `1kjdx3` keeps the policy-text exception and confidential sources' own rules.
