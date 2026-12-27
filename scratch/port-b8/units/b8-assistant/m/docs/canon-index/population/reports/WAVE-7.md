# Wave 7: the rulings (19 December 2026)

Bob's rulings, read newest first:
- harvest map §6 and `OPEN-QUESTIONS.md` first;
- then the old repository's rulings: the product rulings files and the `lane/ai-design` log; `build/rulings.md` in four parts by K range; `DECISIONS.md` in two parts.

Each part was populated, verified blind and fixed. The handoff's leftovers ran beside the December pass. The workflow ran 27 agents with no errors, in about 2 hours 20 minutes. The brief is `BRIEF-WAVE7.md`. Every wave 7 map prints "map and canon agree" (`--partial`).

## What was read, and what it gave

| Part | Rulings with a row | Entered (as a source) | Superseded | Process / mechanism / reference |
|---|---|---|---|---|
| §6 items 1-169 and OPEN-QUESTIONS.md | 250 rows | 164 (+69 same-as) | 0 | 17 |
| Product rulings files and `lane/ai-design` K5429-K5490 | 89 | 55 | parts only | 34 |
| `rulings.md` K4500-K5420 | 259 | 21 | 1 | 236 |
| `rulings.md` K3000-K4499 | 379 | 44 | 5 | 329 |
| `rulings.md` K1500-K2999 | 332 | 65 | 5 | 258 |
| `rulings.md` K1-K1499 | 342 | 71 | 4 | 266 |
| `DECISIONS.md` DEC-300 to DEC-453 | 154 | 9 (+1 same-as) | 0 | 144 (the design session's own detail) |
| `DECISIONS.md` DEC-1 to DEC-299 | 243 | 108 | 4 | 131 |

- **Most of `build/rulings.md` is process:** tranches, lanes, merges and checks of the abandoned build process.
- **Most of `DECISIONS.md` is the design session's own detail** for the old interface. It was mapped as mechanism, and counts only as a later side under the recency screen.
- **Several hundred rulings are now source rows** on the entries they govern. Earlier rulings that later ones replaced are recorded on their entries with the locator ending "(superseded)".

## What changed in the canon

- **About 45 entries added.** These are rulings of Bob's that no entry carried. Examples: file formats and size limits, a scanned page turned upright, an invited member's refused act, a team's stake in one matter, the accuracy of the assistant's explanations measured over time, and the open entry on which package owns a person's ties. Each report lists them.
- **About 25 entries edited.** Each carries a note naming its ruling. The commonest case was a clause a later ruling added and the spec had dropped. Examples: home addresses kept in a member's notes but never published; imports whole or in part; the four factors in a record's size; places following the team's focus.
- **Item 170** (Bob, during the wave) replaced the delegated held-address rule for the assistant's capture requests. It is applied to `rf0e22`, `fz5105`, `rrsk3k` and `3r3zkk` (`rulings/APPLIED-170.md`).
- **Leftovers, all done** (`wave7-leftovers.md`):
  - the 138 wizard-step source rows now name their own wizard;
  - `da63c0` is brought to spec 17b;
  - `9ybv8j`'s stray row is removed;
  - wave 6's "pending" keys are resolved;
  - map 12 and storage-and-platform pass;
  - D320 does not exist: its only other use cites a build-process rule, so the row is `process`.

## For Bob

**One Foundation change, approved by Bob:** `cy3nsq2a8` moves the open point on how broad consensus is reached (`pc29b0`, item 160) under the requirement it concerns (`jwxktq`). Design requirements then holds the fifteen requirements its preamble names. Wording and standing are unchanged.

**Ten questions are open in the viewer**, each with both sides and a recommendation:

| Question | Entry | In short | Recommended |
|---|---|---|---|
| `q9g6ccpcs` | `ft70ch` Bias is declared (Foundation) | every hunch cleared before publication, or only those the case leans on (item 141) | the later side |
| `q15jcz7xg` | `2f53y2` Keys (Foundation) | may an entry that code cites be retired (items 122, 134) | the later side |
| `qbghr1h3r` | `7a88x9` interest checks | off for a project until a member switches one on, like detectors and patterns | off until switched on |
| `qqzjpchg0` | `2cw2bn` work-product metadata | does it still carry the facts / analysis / judgment classification | keep the removal |
| `qg0w9x9ra` | `mp168w` test signing key | two same-day answers; the second drops it | the later side (retire) |
| `qcnm8r1hq` | `w40nt5` outcome grade | "event" is only something in the world; the grade was renamed | keep the earlier side: one meaning for "event" |
| `qsky9pf45` | `rvqh7x` oversized files | kept with text undetermined, or refused before adding | the earlier side: refuse over the kind's stated limit |
| `q1eyze0vn` | `98qqtz` "Get ready" guide | explain every step to a non-technical founder | the earlier side: your later, fuller ruling |
| `qbpdqn2er` | `xjdx5a` unread formats | is refusing RAR files and programs by name still an exception to the capture gate | the later side: keep every file |
| `q5e1v38eh` | `fz0wsb` American English | all of Civicsmith's words, or only the word Bob named | the later side: all of them |

**Not raised, for design:** item 170 guards the capture path, not the assistant's open-web reading (`sepgak`). Whether a run that reads the open web may also hold private record material is design work for the assistant's packages.

## Verification

The verifiers found 108 findings across the nine parts:
- 97 fixed by the fixers and 2 by the coordinator;
- 6 raised as challenges;
- 4 rejected, each with the reason in its report.

The commonest defects were:
- rulings filed as process that decide the product (Bob's D13-D15, K446, K102);
- entries a ruling governs that the map missed;
- delegated work credited to Bob.

The coordinator resolved the stale notes in two wave 6 maps.

## Final check

Every population map, waves 0 to 7, was re-run against the canon after the wave. All agree except `wave6-mission-values-requirements.tsv`, which flags Design requirements (`kzpkr3`) for having 15 children against a bound of about 12. The fifteen requirements are the group's content by design, so this failure is accepted rather than fixed.
