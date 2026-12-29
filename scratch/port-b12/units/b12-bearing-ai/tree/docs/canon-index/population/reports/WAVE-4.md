# Wave 4: Experience (19 December 2026)

Spec 12 went first, whole. Then five parts of the UX substrate in the old repository, which spec 12 had left almost unread: principles and standards; audiences and use cases; frames and screens; words; and, after the screens they link to, journeys and wizards. For each source: populate, then a blind verifier, then a fixer. The wave ran 18 agents with no errors, in about 2 hours 50 minutes. The substrate's files have no numbered rules for the check to count, so their maps list every unit themselves; the verifiers checked that coverage, and the check ran with `--partial`.

## Units and dispositions

| Source | Entered | Same as | Left out (reason in map) |
|---|---|---|---|
| Spec 12 (member surfaces and interaction) | 193 | 39 | 3 later wave, 2 process, 1 reference |
| Principles and standards (design principles, brand and voice, visual language, measures map) | 86 | 56 | 7 process, 5 reference, 4 superseded |
| Audiences and use cases (21 audiences, 172 use cases) | 224 | 5 | 1 process |
| Frames and screens (91 screens, the layouts, the surface rules) | 402 | 38 | 5 mechanism, 3 process, 1 reference, 6 superseded |
| Words (the rules about words, the glossary) | 9 | 117 | 2 mechanism, 1 process, 3 reference, 6 superseded, 1 later wave |
| Journeys and wizards (27 journeys, 23 wizards) | 54 | 32 | 37 process, 28 superseded |
| **Total** | **968** | **287** | |

- **Journeys and wizards count whole cards, not their steps.** Each journey is an entry whose steps (kind step) link `part_of` to the screen they happen on. "A team gets going", for example, has 10 steps. The 37 process rows are each journey card's build state ("Built now", "Still to come"), which belongs to the record.
- **The lexicon's 19,467 words stay a product asset.** Only the rules about words are canon.
- **Visual assets are in the canon's storage, attached to their entries:** the brand mark, the icon sprite, the palette and the two style sheets. The fonts are mapped as reference.

## Verification

The verifiers found 37 defects. All were fixed, 4 of them by a challenge to Bob, with the entry made provisional where the question is open. Several were settled by the recency screen and recorded as superseded source rows (for example, a surface rule of 1 October losing to Bob's S26 of 16 October). Every fixer's check printed "map and canon agree".

## Coordinator's corrections

- **Entry `6axazg` (the wizard libraries).** The spec 12 fixer had replaced "approved by Bob" with "approved by Civicsmith's maintainers", a role no source names. The approver is now dropped from the rule (change `chep3accg`); the approval stays in the entry's source rows.
- **The wizard steps' source rows** name the wrong wizard, the Start and send script. The tool now has an `unsource` op (pull request believeinoakland/civicsmith-next#17) to remove a row recorded in error. The rows are to be corrected in wave 7's pass.

## Questions to Bob

Thirteen challenges are open in the viewer. Six are from this wave:
- the importing team's approval of a shared script;
- the mark;
- where suggested options come from;
- a stored source login;
- connecting one's own AI account;
- the assistant's payment choice.

Seven are from waves 2 and 3.
