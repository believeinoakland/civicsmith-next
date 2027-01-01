# Wave 1: the common ground (18 December 2026)

Sources: specs 01 (membership and authority), 03 (the record), 07 (declared bias), 11 (the assistant, with PRINCIPLES.md §§3.1-3.8 and §6), and the "every dimension" block of the 17-series. They were run as a workflow: populate, then a blind read-only verifier, then a fixer. Each source's report and verification are beside this file; its map is in `../map/`.

## Units and dispositions

| Source | Entered | Same as an existing entry | Later wave | Left out (reason in map) |
|---|---|---|---|---|
| 01 membership and authority | 215 | 11 | 1 | 1 process |
| 03 the record | 152 | 5 | 2 | 3 mechanism, 1 reference |
| 07 declared bias | 164 | 14 | 2 | 1 mechanism, 1 superseded |
| 11 the assistant | 140 | 18 | 4 | 9 reference, 2 superseded |
| Every dimension (17a-17g) | 20 | 43 | 0 | 2 reference |

The check passes on all five maps: every rule and section has a row, and every key is current and points back to its source.

## Verification

| Source | Verifier's findings | Fixed | Raised to Bob | Rejected |
|---|---|---|---|---|
| 01 | 8 | 8 | 0 | 0 |
| 03 | 7 | 6 (2 by Bob's rulings 102-103) | 0 | 0; 1 needed no change |
| 07 | 14 | 14 | 0 | 0 |
| 11 | 6 (second verifier) | 6 | 1 | 0 |
| shared | 0 defects, 4 inferences | 2 notes | 0 | 2 |

The most common defects were reasons (`why`) the worker wrote itself, which the source does not state. The fixers cleared them rather than rewriting them. After that, the next most common were clauses dropped or narrowed in a rule's body.

## Questions to Bob

- **Answered "as recommended" and applied** (harvest map §6 items 101-104): the administrator's false-alarm rate; the closed vocabulary of relationship kinds; expunging reaches history; a member's grade letter is bounded by a computed ceiling.
- **Open:** whether an AI credential's principal may be the team or only a member (on entry `fpr392`).

## What went wrong, and what changed

- **The spec 01 fixer declined its task.** Bob's mid-run message about the viewer was relayed into its context as "the request". The spec 11 worker's first run left no map, so its fixer populated the spec, and a second, independent verifier was then run on that work. Both were re-run, with prompts stating that the work is Bob's approved plan and that relayed messages about other work are the coordinator's to handle. Later waves carry the same statement.
- **The first launch omitted medium effort for the workers.** It was stopped before anything was entered, and relaunched.
- **One map is stale.** Spec 07's map still maps rule 18 to `ft70ch` only. The spec 11 fixer also entered "Lying is not bias" (`t685k9`), which belongs to that rule. This is corrected in wave 7's recency pass, or sooner if another worker touches spec 07.
