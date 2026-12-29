# MAP-CHANGES question 4, first six modules: verification

Checked 17 December 2026 against the old tree (`build/requirements/`, `build/modules.json`, `bio-plane/src/`), the map and specs 03, 09, 13. Paths under `old/` are in `neobobkrause/civicsmith-copy`; `map` is `docs/harvest/HARVEST-MAP.md`. Wave order is map:536-553 (0, 1, 2, 3, 4, S1, 5, 6, 7, then S2, U, M, C, I, dist, assistant, action).

## case-tensions (map:708, "later")
- Status: in force, split from `publication` (old/build/requirements/case-tensions.md:3).
- `publication` creates it and calls it inside its own acts: import (old/bio-plane/src/publication/index.mjs:123), `dischargeCaseFlags` in the publish path (:818), `attributionFacts` feeding the ratification attribution gate (:1832), creation and provider registration (:2867-2869). `case-authoring` imports it too (case-authoring/index.mjs:62, 93); modules.json also lists `ratification`, `docket`, `review`.
- Conflict: it imports `contradiction` (wave U, map:677) for R4 `caseTensions` alone (case-tensions/index.mjs:36, 46, 97; requirements R4 line 39).
- **Verdict: right, and firmer than "likely": wave 6.** It has to come with `publication`. R4 (tensions read through `contradiction`) either waits for U or is cut from what wave 6 delivers.

## review (map:723, "later")
- Status: in force, approved by Bob 2026-09-26 (K102) (review.md:3). Purpose: the review copy (review.md "Purpose").
- Uses `publication`, `ratification` (6), `case-account` (C), `case-inputs`, `local-facts` (S1) (modules.json). Reads the acknowledgement list and the what-changed drafts from `case-inputs` R1-R3 (review.md:3, T47-33).
- Spec 13 rules 95-100a design the review copy; rule 51 lets a review-copy recipient acknowledge; map item 69 (map:885) rules how a recipient's comment enters.
- **Verdict: right, wave C**, but only if `case-inputs` is in C or earlier (see below).

## case-inputs (map:721, "later")
- Status: drafted 2026-10-12, not yet met (case-inputs.md:3). A copy split from `case-authoring`, with the meaning unchanged.
- `case-authoring` (wave 6, map:722) imports it for `publishCase` and `publishPreflight` (case-authoring/index.mjs:8, 113-117, 290-295). Other importers: `review`, `consequences`, `action-replies`, `filings` (action).
- What it holds is beta publication doctrine: "what changed" on every edition after the first (spec 13 rules 5-6), and acknowledgements of the statement (rules 41, 50-53).
- Depends on `publish-schedule` ("later", map:710) for R4, the waiting edition (case-inputs/index.mjs:28, 41-42, 221).
- **Verdict: the recommendation is too weak.** The module is needed before the beta: its acknowledgement and what-changed parts (R1-R7, R11-R16) go in wave 6 with `case-authoring`. Its open requests and carried outcomes (R8-R10) can be settled with action's contract. The `publish-schedule` dependency has to be cut or that module moved, which bears on 4b.

## project-stage (map:713, "later")
- Status: in force, split from `publication` for size; owns no table and writes nothing (project-stage.md:3, Purpose).
- Uses `inquiry` (5) and `publication` (6). Importers: `link-sweep` (wave M, map:750; its R4 closed test, link-sweep/index.mjs:17, 28, 58) and `network-notices` ("later").
- Spec 03:205 makes a project's stage a record rule ("always computed from the questions the project holds and what it has published").
- **Verdict: before the beta, right. Wave C is wrong:** M comes before C, and M's `link-sweep` reads it. Place it in wave 6 with `publication`, where it came from.

## doc-clean (map:596, LIFT, "later")
- Status: in force, its requirements Bob's (K2315, K2333, K2334) (doc-clean.md:3). Pure; called only for files a member supplied (Purpose).
- `case-carriage` (wave 6, map:707, "fold into publication") imports `cleanDocument` and carries a member document whole only when there is nothing to strip (case-carriage/index.mjs:18, 67, 189, 288). modules.json also lists `case-disclosures`, `case-authoring` (6) and `scheduler` (1).
- Imports `image-cover`'s `stripMetadata` (doc-clean/images.mjs:6), and `image-cover` is "later" (map:595).
- **Verdict: before the beta, right. Wave C is wrong:** wave 6 at the latest. It is pure and LIFT, so it can come in early with `found/images`. `image-cover` (at least `stripMetadata`) must move with it, which bears on the 4b recommendation for `image-cover`.

## retrieval-browse (map:658, "later")
- Status: draft, not yet met; split from `retrieval` for size, meaning unchanged (retrieval-browse.md:3).
- The old `retrieval` (wave 4, REBUILD, map:659) imports it (retrieval/index.mjs:37, 53, 209, 797). Its kind matchers use `events` and `money` (S1) and `standards` and `people` (S2) (modules.json).
- Spec 09:268 says no canon designs it. Spec 09:327 calls browse "later", quoting the old map, not Bob (RECENCY-VERDICTS: none of the "after the beta" placements is Bob's).
- **Verdict: before the beta, right.** The wave is 4 with find, not M: nothing in M uses it. Each kind arrives when its dimension's reads land (S1, S2).

## Inferred, not read
- That item 1 ("every capability reachable through the interface") requires browse and "find in this" before the beta.
- That doc-clean protects confidential sources (item 32). Its Purpose names no sources; it names member-supplied files.
- That `case-tensions` R4 can be deferred to U without breaking the publish act: `publication` calls only R2 and R5 by name here.
- That the old import graph binds the new waves. `retrieval`, `publication` and `case-authoring` are REBUILD, so a rebuild could drop the call. The doctrine each module carries (spec 13 rules 5-6, 41, 50-53; spec 03:205) holds either way.
- Which `case-inputs` R-numbers split between wave 6 and action: read from its table (case-inputs.md:5-21), not checked against its code.
