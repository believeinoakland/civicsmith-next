# Wave 3: The dimensions (19 December 2026)

The seven dimension specs (17a to 17g), run as one workflow: for each spec, populate, then a blind verifier, then a fixer. It ran 21 agents with no errors, in about 85 minutes. Each spec's "Every dimension" block was already entered in wave 1 (`../map/17-shared.tsv`), so it is mapped same-as here.

## Units and dispositions

| Spec | Entered | Same as | Later wave | Other |
|---|---|---|---|---|
| 17a time and events | 103 | 29 | 5 | 1 process, 1 reference |
| 17b organisations and people | 128 | 51 | 4 | 1 reference |
| 17c money | 100 | 21 | 3 | |
| 17d obligations | 73 | 32 | 3 | |
| 17e norms | 191 | 15 | 2 | 1 reference |
| 17f analysis | 149 | 32 | 3 | |
| 17g contracts | 47 | 64 | 3 | 1 superseded |
| **Total** | **791** | **244** | **23** | |

Contracts is mostly same-as (64 of 115 units), because the spec draws its rules from law, money, obligations and norms, which already hold them. That bears out the handoff's note that the contracts dimension is thin.

## Verification

The verifiers found 25 defects. All were fixed, 3 of them by a challenge to Bob with the entry made provisional. Every fixer's check printed "map and canon agree". Two fixers added groups where the spec needed them: Regulators, commissions and agencies, under Norms › Judgments, and a split of rule 80 in time and events.

## Questions to Bob

Seven are open in the viewer:
- three from the fixers, on `nyrrff`, `m659tj` and `gf8az9`;
- four from the workers, on `rbda4a`, `wj61f9` and `7x50zn`, plus wave 2's challenge on `e2accy`.

The challenge on `m659tj` is meant to be answered together with the one on `wj61f9`.

Two challenges were withdrawn by sessions, each recorded as "not an answer from Bob" with the reason:
- `qvevr0r14`: it named the wrong author for each side; `q1xgk8pv5` replaces it.
- `qxct054ne`: it credited the wrong wording of design requirement 12; `qgf6dgp7p` replaces it.

## Left for later

- **Spec 16's map** (rule 9, line 39) may want `jkdhqp` and `pb1xbd` added, since `sdy0jj` no longer carries that rule's first sentence.
- **Spec 08a's entry `da63c0`** says "outside a public role", which is narrower than spec 17b.
- **`9ybv8j`** still carries a source row for Content Framework §8.1 that is not marked superseded, because the tool cannot remove a source row.

All three are for wave 7's recency pass.
