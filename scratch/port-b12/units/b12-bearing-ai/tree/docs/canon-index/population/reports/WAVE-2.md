# Wave 2: The work (18-19 December 2026)

The twelve construct specs (02, 04, 05, 06, 08, 08a, 09, 10, 13, 14, 15 and 16), run as one workflow: for each spec, populate, then a blind read-only verifier, then a fixer. It ran 36 agents with no errors, in about three hours. Each spec's report and verification are beside this file; each map is in `../map/`.

## Units and dispositions

| Spec | Entered | Same as | Later wave | Left out (reason in map) |
|---|---|---|---|---|
| 02 intake, capture and provenance | 202 | 35 | 4 | 2 reference, 2 superseded |
| 04 content | 130 | 19 | 1 | 2 process |
| 05 document profile and extraction | 131 | 33 | 1 | 3 process, 1 superseded |
| 06 meaning | 116 | 21 | 2 | 5 reference, 1 superseded |
| 08 intent and inquiry | 200 | 25 | 2 | 1 reference |
| 08a investigation | 83 | 26 | 1 | 1 superseded |
| 09 retrieval | 142 | 18 | 2 | 2 process |
| 10 standing intent and monitoring | 100 | 31 | 4 | 1 reference |
| 13 publication and import | 209 | 83 | 6 | 1 process, 1 reference, 2 superseded |
| 14 scheduler and operations | 112 | 15 | 2 | 1 process, 1 reference |
| 15 distribution | 155 | 22 | 4 | 7 process |
| 16 action | 256 | 27 | 2 | 1 process, 2 superseded |
| **Total** | **1,836** | **355** | **31** | |

The high same-as counts (13: 83; 02: 35; 05: 33) are rules already homed in the common ground by wave 1, now linked rather than restated.

## Verification

The verifiers found 63 defects. The fixers fixed 61, rejected 2 with reasons (an 08 placement that stands; a 14 note overtaken by Bob's ruling), and raised 4 to Bob. As in wave 1, the commonest defects were dropped clauses and reasons the source does not state. Every fixer's check printed "map and canon agree".

## Questions to Bob

- **Raised during population and answered:** 14 of harvest map items 106-120 came from this wave's workers, all answered "as recommended" and applied. Item 116 (design requirement 9) was approved by Bob in the viewer.
- **Raised by the fixers:**
  - Authority at capture (item 120): answered and applied.
  - Which hunches hold publication (item 141): answered and applied. `vhkcwf` was retired, and spec 13 rule 27 is mapped same-as `h3n85m`.
  - The web domain as an administrator's act (item 142): answered and applied.
  - Whether a determination reads "undetermined" once its findings are voided or changed (on `e2accy`): **open**.

## Notes

- The check needs `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy` in its environment; without them it reports every key as missing. It is slow on large maps, about one canon request per key.
- Several reports run past the brief's 40 lines, because of the added Fixes sections.
- The spec 02 fixer noted a possible contradiction it did not raise: how the assistant reads a held address. It is in that spec's report, for wave 7's recency pass.
