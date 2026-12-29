# Verification: ux-principles-and-standards

Verdict: every unit of the four pages has a row and most entries are faithful, but 6 defects need fixing: 4 clauses lost, 1 widening and 1 same-as row whose keys do not carry the unit.

Scope: map `docs/canon-index/population/map/ux-principles-and-standards.tsv` (158 rows) against civicsmith-copy:docs/development/ux-substrate/design-principles.html, brand-and-voice.html, visual-language.html and measures-map.html. All 193 keys were read with `canon show`. Every unit has a row: the 58 principles, the nine family statements, G1-G5, V1-V4, and each numbered section of every page. `check.mjs --partial` prints "map and canon agree". The full check cannot read `civicsmith-copy:` paths (ENOENT), so unit coverage was checked by hand. No entry body holds an old id, a date or an attribution, and none says "group".

## Findings

1. **Row 48, principle 6.7, same-as `p6cndm` (with 33gkza, 37g14z, 3f44sq, ka5293): meaning narrowed.**
   - Source: "Wherever wizards begin, a standard mark sits in a standard place: hover shows the wizards that start there and how often members finish them; a click starts one, or records a new one from there."
   - Entry p6cndm: "Wherever wizards begin, a standard mark in a standard place shows them, starts one, or records a new one."
   - Wrong: what the hover shows (the wizards that start there, and how often members finish them) is missing, and `canon find` "finish" or "how often" turns up no other entry that holds it. The note mentions only the authoring change, so the clause was dropped silently.

2. **Row 47, principle 6.6, same-as `vdmvsy,3n3ar6,41emm8,mrj45g`: a clause lost.**
   - Source: "it opens each screen, says what to do there and why, checks the step is done, and moves on."
   - 41emm8 has opening the owning surface and saying what, why and how it serves. No key, and no sibling under Wizards: guided walks on the real screens (`canon find` "step is done", "moves on"), says that the wizard checks the step is done before it moves on.

3. **Row 128, visual language §6 "How hard the group is being tried", entered `3xma62`: meaning lost.**
   - Source key to the hour grid: "at or below the usual · up to 5 times the usual · 5 to 50 times · over 50 times".
   - Entry: "Each hour's square names its count and the usual, and the highest step is textured as well as coloured".
   - Wrong: the entry never defines the grid's four steps, so "the highest step" has no referent. `canon find` "times the usual" or "50 times" finds nothing, in a48ekq or anywhere else.

4. **Row 135, visual language §8 Frames, entered `0wgzgq`: a condition dropped.**
   - Source band: "This is a test Civicsmith. Parts of its assistant haven't yet passed Civicsmith's tests, and each answer they give says so."
   - Entry: "a band ... saying it is a test Civicsmith and that parts of its assistant have not yet passed Civicsmith's tests."
   - Wrong: the per-answer disclosure ("each answer they give says so") is gone, and no other entry holds it. nyh9e4, 1rzmzs and the assistant group were searched.

5. **Row 69, principle 9.7 "Your standard", entered `8nyb4r`: over-claimed.**
   - Source (principle and page status): "Every screen in steps 2 to 5 is checked against this page before it comes to you", and "Every screen and wizard script in steps 2 to 5 is checked against this page before it comes to you."
   - Entry: "Every screen and wizard script is checked against these principles before it is accepted."
   - Wrong: the source describes a review in the design phase (steps 2 to 5, before Bob sees the screen), and row 2 disposes of that same status line as `process`. The entry turns it into a standing product rule for every screen and every wizard script, for all time. Only accessibility (8.1, n7xh77) is stated as checked at acceptance.

6. **Row 73, G4 "Wizards without the AI", same-as `3n3ar6,1y40v2`: the keys do not carry the unit.**
   - Source: "Wizard scripts run for every team with no AI and no key; the assistant adds free-form planning where a key is set."
   - 3n3ar6 carries the first half. 1y40v2 is about what replaces the assistant when it is absent ("Find and count", templates, standing questions); it says nothing about planning.
   - The second half is held by 37g14z ("Where an account allows it, the assistant may plan a wizard on the fly"), which the row does not name.

## Inferred rather than confirmed

- Row 7 (1.4, same-as ey2qg5) leaves out "The system still refuses it underneath". I assume capability enforcement on the server is held under Common ground (membership and authority), but I did not trace the entry.
- Row 102 (V1) was raised as a same-date contradiction. The page orders the two rulings: sections 1-5 were approved and V2-V3 answered (DEC-125), "then" the plumb bob was chosen (DEC-126). So recency may settle it. Raising it is allowed, not a defect, and I did not read the challenge on rjceq5.
- Rows 96 and 97 (Words: Use, Avoid) list their same-as keys only in the note, not in the keys column. I sampled qczjb6, n8h7sd, 0nkwpc, dcpr8s and k1v50d, and they hold the items. I did not open every key the note names.
- Row 124: the particular looks of the five gaps (half-filled circle with dashed outline, redaction bar, empty grade, dotted lens, Refused in rust) are left to the attached stylesheet asset. I took the asset to count as their home.
- Spec 12's narrower readings were taken as the later side and not counted as defects: w872jp (weight marks), g0dss1 (drafts only in own-words fields), 922p09 ("or that no date is set") and 3t497w (translation).
