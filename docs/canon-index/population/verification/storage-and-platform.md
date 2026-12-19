# Verification: storage-and-platform

**Verdict:** the map covers every unit in scope and most entries are faithful. There are 11 findings: the check fails, two entries are marked settled while carrying proposals, Platform's standing contradicts its own "unverified" rule, and two contradictions are not noted.

Check run (`NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy`): it fails (exit 1) and does not print "map and canon agree".

## Findings

1. **The check fails.** Map: whole file. The check reports 14 sections with no row: HARVEST-MAP.md §§1, 3, 4, 5, 6 and 7, and measurements/cross-table-sql/RESULT.md §§1-8. The HARVEST-MAP sections are outside this map's scope, but the map gives no row saying so. RESULT.md is mapped as one row, section "0", so its sections 1-8 (totals, write pairs, top tables, named modules, dynamic names, string-carried names, all pairs) have no row. They are old-code measurements and could all be `reference` to 7shp06, but the map and the check do not agree.

2. **A settled entry still carries the contradiction that was raised on vkf4bz.** Row: SPLIT §1 "What is strictly per project is small" (yf6hy7, vkf4bz). Source: "What is strictly per project is small: working material, stances, milestones, drafts, plans, workbooks, determinations, escalations." Entry yf6hy7 (rule, **settled**) gives the same list, plans and workbooks included. That contradicts j5jjrt ("workbooks are records of the team, not of a project") and ep10xh ("A plan is the team's"), both settled. The challenge q3gpmgnrf was raised on vkf4bz (provisional) only. yf6hy7 states the contested list as settled, with no challenge and no note on its row.

3. **A proposal is entered as settled.** Row: HARVEST §2 "kernel: the store contract cannot assume one database" and STORAGE §6 Cheap 2 (pxc401). Harvest map §2 "Rules I would hold": "No package may assume the whole record is in one database. (§6 items 12, 13, 22; the shape of the scopes is `SPLIT-DESIGN.md`'s proposal.)" Entry pxc401 (**settled**): "...a package's handle is scoped, and a package cannot tell whether two scopes share an object." The first sentence is ruled. The scoped handle and the two-scopes clause are the scopes proposal, and they should be provisional or a separate entry.

4. **Platform's standing contradicts its own rule, and the rule over-claims.** Rows: STORAGE §2 "What the three are", "On Cloudflare today", §1 "SQLite cannot carry...", §5 (vyw0qw, 8jyaz5, jy57ep, xp577q, nn44h5, 0es1ps, ds5yjn, pwc60v), and §7 "Unverified: all Cloudflare facts" (51zy5w). Source §7: "All Cloudflare facts are from documentation and announcements ... not from use. Product names, limits and prices change." Every provider fact above is entered `platform · settled`, while 51zy5w says such a fact "is held as unverified". The Platform group's preamble says its contents are "real limits, measured". The contradiction is not noted. Separately, 51zy5w turns a caveat about this one document's evidence into a standing rule for all provider facts, which the source does not state.

5. **A contradiction is not noted.** Row: SPLIT §4 "4.4 ids" (d6fmy1). Source: "the ledger stays in the head, an id is minted before the commit that uses it". The source also proposes that no transaction spans two scopes (rule 1). The settled 5dx1qg says: "A creation refused after its id was allocated leaves the id counter and ledger unchanged." With the ledger in the head and the commit in another scope, a refused commit cannot leave the head's ledger unchanged. Neither the map note nor the entry mentions this.

6. **The source's "now" is dropped.** Row: STORAGE §6 "Expensive: reading Parquet inside the main Worker" (5ndf0v). Source: "Expensive to do now, and not worth it: ... Reading Parquet inside the main Worker." Entry: "Parquet is not read inside the main Worker." This states as permanent what the source limits to now. Compare 557ezf, which keeps "yet".

7. **A settled entry includes a proposal-only clause.** Row: SPLIT §2a "The step outside is deliberate and visible" (ejktdf). The ruled form (harvest map §2; §6 items 22, 29, 38) says only "always possible and always visible". The clause "the record of the look says that they did" comes from SPLIT-DESIGN alone, a proposal. Entry ejktdf (**settled**) includes it: "the record of the look says that it was taken."

8. **The map's own analysis is entered as settled.** Row: HARVEST §2 "kernel: private tables make the split possible..." and STORAGE §6 "The cost of not anticipating" (7shp06). This is the map author's and the assessment's analysis ("What this asks of the kernel"). §6 rules none of it, and item 26 leaves exposure cases to be decided as the work reaches them. Entry 7shp06 is `design · settled`.

9. **A same-as row drops an option.** Row: STORAGE §4 "Level 2 table: search across projects" (h231mb). Source: "Fan out to the member's projects and merge; or a shared index object". §7 repeats it: "Fan-out or a shared index at level 2". h231mb carries only the fan-out and says nothing of a shared index object, so the alternative is lost.

10. **The why adds a causal link the source does not state.** Row: SPLIT §2 "Table: the head" (6f95mq). Source: "Every call needs it first. It is small and must be fast." Entry why: "Every call needs it first, so it is small and must be fast." The source gives "small" as a fact about the head, not as a consequence of every call needing it.

11. **The entry narrows the source.** Row: SPLIT §2a "Confidentiality is separate from focus" and §7 question 2 (1kjdx3). Source (§7 q2) names two things kept out of sight: the project's thinking, and "the text of a policy captured from confidential material ... Confidential sources keep their own rules." Entry 1kjdx3: "A confidential project's thinking stays outside other members' sight until it is published; its evidence stays shared." It drops the policy-text exception and the separate rules for confidential sources. Its "see" link to wtjztg does not cover the flat statement in the entry's own body.

## What I inferred

- Item 25 ("I tend to favor") was read as favoured, not ruled, so 3w8gyg and its group being provisional is accepted. The worker followed wave 3 (3w3fb6) here.
- The level names Organization and Coalition were mapped to the canon's Institution and Enterprise (ttm7rx). This follows a settled entry, so it is not a defect.
- "bundle" is kept as an old word (6f95mq, ckmj2n, d6fmy1). The worker's report states this, and the canon already uses the word.
- The scopes being provisional, and the cut by kind of data being settled (§0, §7 q1, item 22), is consistent across the map.
- I checked units against the source text. I did not open source rows (`canon show` does not print them), so superseded source rows and §6 locators are taken from the map's notes.
