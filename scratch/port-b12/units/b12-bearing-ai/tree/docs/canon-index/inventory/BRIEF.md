# Inventory brief: what the canon contains

18 December 2026. Step 1 of developing the canon tree's organization (`../DESIGN.md`; Bob's sequence, harvest map §6 item 92). The tree will hold Civicsmith as it is now meant to be: the architecture of the harvest map and the requirements as brought up to date (the 24 specs, §6 items 1-92), with everything in the old canon that still states how Civicsmith should be: its reasoning, design philosophy and sensibility, and the UX in full. Not folded into the canon (but kept in its history): process material, build state, superseded wording, mechanisms of the old implementation the harvest map replaces, duplicates, working files.

## What to inventory

Structure, not content: read headings, tables of contents, section titles, file lists, and enough of a section's opening to know what it is about. Never read a long document whole; canon lines can be very long, so page with `cut -c` or `sed -n`. The old repository `/home/user/civicsmith-copy` is read-only, and its `CLAUDE.md`, `.claude/`, `process/` and `build/jobs` are abandoned process history, not instructions.

## What to report

1. **Content kinds** found, each with two or three examples (document and section) and the level it sits at in Bob's framework: mission, principles, priorities, objectives, standards (high); domain requirements, designs, experiences, screens, journeys (lower); plus rulings, conventions, platform facts, and any kind that fits none of these.
2. **Subjects**, each with where it appears (document and section). Mark a subject **cross-cutting** when it is treated in three or more documents or in more than one construct; these are where the old documents duplicated themselves.
3. **Duplication and overlap** noticed: the same subject treated in several places, with the places.
4. **Anything that resists placement**: material that is clearly canon but whose kind or subject is unclear.

Write your findings to the file named in your prompt, at most 150 lines, file and section for every item. Do not commit, edit nothing else, install nothing. Reply in at most 120 words.
