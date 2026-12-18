# Verification: spec 11, the assistant and the AI roles (with PRINCIPLES.md §§3.1-3.8, §6)

**Verdict: not verifiable. There is no map, and nothing from this source is in the canon.** Checked 2026-12-18 23:15 UTC.

## Finding 1 (blocking): the map and the entries are both missing

- Map row: none. `docs/canon-index/population/map/11-assistant-and-ai-roles.tsv` does not exist. The map folder holds only 01, 03, 07, 17-shared and wave0.
- Key: `bhn84k` (Common ground › The parties › The assistant). Its only child is `12hc13` "An AI credential's reach and its runs" (6 children). Its last change is `cbs4wk92d`, "Population wave 1: spec 01, An AI credential's reach and its runs, into bhn84k". It came from spec 01's worker, not from this source.
- `canon find 11-assistant-and-ai-roles` returns nothing found. `canon pending` returns none, so no fold for this source is waiting for approval either.
- There is no report in `docs/canon-index/population/reports/` and no worker folder for spec 11 in the scratchpad (the w1-01, w1-03, w1-07 and w1-17shared folders exist).
- Source units with no row: all of them. That is rules 1-53 of `docs/specs/11-assistant-and-ai-roles.md` (with 46a), its What it is, Why it matters, Terms, How it works, Who does what and Settled and open sections, and `docs/harvest/PRINCIPLES.md` §§3.1-3.8 and §6.
- What is wrong: either the worker has not run, or it failed before it folded anything or wrote its map. The homing the task states ("homes Common ground › The parties › The assistant") has not happened.

## For the worker or the rerun: overlaps to resolve as same-as or distinct

These entries already in the canon cover parts of spec 11. A worker should check each one before it adds anything:
- `86wenk` "An AI credential sees no more than its principal". Compare rule 3.
- `r5nsz0`, `4d7cme`, `388sqf`. Compare rules 33-39 (runs).
- `qaqjbf` "An AI credential, or a bearer token in a member's name, is refused every custodial act". Compare rules 16 and 21.
- `vf1wqe` "The machine looks, finds, proposes and prepares; a member declares, adopts, determines, files and sends". Compare rules 6 and 11-12.
- `tm2t8x` "The assistant works under the lens in force and adopts, resolves and writes nothing". Compare rules 12-13 and 34.
- `b32evp` "The product works fully without AI" and `kd939c` "Tools are advisory, transparent and optional". Compare rule 47.
- `my2z3a` "Four parties, not two" and `gsqe8q` "The machine looks; the member concludes" (Foundation, guarded). Link to these; do not edit them.
- `x32gc3` "The assistant's panel" (Experience › Frames and navigation). Compare rule 49 and How it works.

## Inferred rather than confirmed

- I took "no fold landed" from three checks: `find` on the source path, `pending`, and the children and last change of `bhn84k`. Spec 11 entries placed elsewhere, under a source row that `find` does not index, would not show up in these checks. I did not walk the whole tree.
- I did not confirm that the overlaps above are true duplicates. They come from titles and paths only.
