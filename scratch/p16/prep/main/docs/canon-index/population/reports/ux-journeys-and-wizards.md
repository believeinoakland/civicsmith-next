# Wave 4: journeys and wizards (w4-journeys)

Sources: civicsmith-copy:docs/development/ux-substrate/journeys.html §4 (27 journeys) and §5 (17 wizard outlines); civicsmith-copy:docs/development/ux-substrate/screens/library.src.py (23 wizard scripts, the front doors); ux-experience.json `journeyExperience` (11); civicsmith-copy:build/plan/action-design/UX-ANSWERS.md. Map: `map/ux-journeys-and-wizards.tsv`.

**Map rows (151):** entered 54, superseded 28, process 37, same-as 32.
**Entries made (391):** 27 journeys with 186 steps, 23 wizards with 145 steps, 7 families, 2 parts of one wizard, 1 design. Every step links `part_of` to its screen. Each journey `meets` 1 to 4 requirements. Each wizard `meets` "Any multi-step journey can be walked with a wizard" (vdmvsy) and its own requirements, and links `see` to the journeys it walks. A step that starts a side trip links `see` to the wizard it starts.

## Groups made (under Experience › Journeys and wizards, 925s07)
- Journeys: a team's first days d9egt6 (journeys 1-5, 16, 27); from a problem to evidence b6xvz1 (6-14); daily work, the assistant and acting k842z0 (17-20, 22); cases, published and shared bkca5h (15, 21, 23-26).
- Wizards for a team's first days 3rc1zc; for finding and checking yt9jmg (with the design "The wizards each of the door's choices offers"); for publishing and acting txccx0.
- Set up and claim (dbccz9) has 16 steps, so it is held in two parts: installing gp8jqk (4) and claiming and setting up xm97kp (12).

## Old words kept and replaced
- "group" (people) became "team". "The city" became "the government", as the audiences worker did.
- Legistar became "the government's meeting system, where it is one Civicsmith reads". The Oakland "Immediate Disclosure Request" was dropped as a fact about one place; the library's general wording is used instead.
- Ruling mentions ("your ruling of 6 October", DEC and K ids) went to source rows. Each journey carries a row with its card's source list.
- The cards' "What changed", "Built now" and "Still to come" are process, mapped one row per journey.

## Contradictions
1. **One AI provider against several (raised).** The connect wizard, journey 4, and AI lines in journeys 1, 3, 6, 15, 17, 18 and 22 and in setup wizard steps 11-12 name Claude and Anthropic. The earlier side is the library and the journeys page, dated 5 to 27 October. The later side is Bob's K4623 of 22 October (several providers, first beta), designed in DEC-420. I entered provider-neutral wording. The wizard ycy6d8 and journey xpsma8 are provisional, with a challenge on ycy6d8 (qr7pg55h2) recommending the later side.
2. **Settled by recency.** Three journey steps follow the library's later wording:
   - journey 1 step 3: "the assistant's container" became "its file scanner";
   - journey 7 step 4: the general wording for a faster request;
   - journey 15 step 10: "signs in the browser" became "signs with their key".

   The 17 §5 outlines are superseded by the library's later scripts. The 11 `journeyExperience` journeys (28 September) are superseded by the journeys they fed. Their step rows are research behind the design, and their rules come from the specs.
3. **Welcome a new member** is provisional because the library holds its final words until the redesign settles (DEC-91, as a source row).

## Unsure
- Screens for journey steps are my reading, because the journeys page names none. The wizard steps' screens come from the library. Steps whose screen is least certain: journey 6 step 3 (Find); journey 22 step 4 (Standard); journey 25 step 7 (the ceremony, for sharing a pack); journey 27 step 2 (the queue, where endorsing is an act).
- UX-ANSWERS.md is mapped entirely same-as; its answers were already entered by spec 16 and the audiences and screens workers.
- The duplicate check matched journey and wizard titles against same-named screens and use cases ("Publication ceremony", "Your ties", "Start and send"), and wizard steps against each other ("Approve the text"). I read each match and named it in distinct_from.

## Fixes (w4-journeys-fix, after verification)
1. **§6 and "Questions for you" had no rows (finding 1, fixed).** 27 rows added: ruled gaps and J7-J13 same-as their entries, build state process, and the one unrecorded rule entered as b7wmbz in The wide path ("Until a gap closes, the journey states the limit honestly at the step where a member meets it").
2. **"Their own account" dropped (finding 2, fixed as an unnoted contradiction).** The cards of journeys 6, 15, 17 and 22 (5 Oct, under K1502) are superseded by Bob's K1755 (6 Oct: a team's API key serves members with no account of their own), which journey 4, the Connect wizard and spec 11 (fhxaxx) follow. The entries keep "where they can reach the assistant"; the card's words are superseded source rows with K1755. xd0ppz's front door now carries journey 4's condition "where the team offers no API key". Notes added to the map.
3. **Rewording beyond the provider's name, and steps outside the challenge (finding 3, fixed and raised).** 08g75k restored to "Your team, with one API key" and "paste the key"; er5np5 and wk5zpd to "the team's API key"; wk5zpd keeps "made in a web browser". g4gssw, dtzytt, 08g75k, c8zyk7 and 6h9fgw are now provisional, with challenge qy7y3pagg on 08g75k extending qr7pg55h2. Not changed: w94q8r, m585ys, xd0ppz, 6wbqws and 5rzpvj no longer depend on the provider once finding 2 settles by recency.
4. **Found while fixing, not fixed:** every wizard step's source row names the Start and send id (WIZ-a8c349d7d71b6bb0) and not its own wizard's id. The wizard groups' own rows are right. A fold cannot remove a source row, so the fix waits for a remove op or a back-out by the coordinator.
