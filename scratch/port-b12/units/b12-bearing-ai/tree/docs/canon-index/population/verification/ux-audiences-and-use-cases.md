# Verification: ux-audiences-and-use-cases

**Verdict:** coverage is complete and nearly every unit is faithful, but 4 defects remain: an assistant same-as row whose keys do not carry the unit, a contradiction kept out of the map note, an open gap that was dropped, and a design that lost two of its questions.

Coverage checked: all 21 audiences by name, all 172 use cases by UC id (one row each, keys current), and journeys.html §§1-3 (every audience card, "Folded in", "Newsrooms", "Across every ring", "Kinds of group", the eight wide-path rules, both "where members start" tables). I compared the goal, trigger and outcome of all 172 use cases with the entry bodies by script, and read every differing pair. Rewording only, "team" for "group", recency settlements already in the notes (administrator floor, scheduled publishing, UC-082 acceptance) and dropped build state are not reported. Group sizes are all 3-10. No entry text carries ruling ids, dates or attributions.

## 1. Same-as keys do not carry the assistant's clauses, and one clause contradicts the canon without a note
- Map row: "AI run as a principal (the assistant)", same-as dvxn51,yn8pms,d6nrjb,z0zmbm,x32gc3.
- Source (ux-experience.json audiences[18].whoTheyAre): "In a planning run it proposes strongest first with no score, reads only that project's own plans, and drafts no letter." Also from the same profile: "May recommend which respects of a contradiction may differ ... never which side is wrong", and "a wizard step highlights the real control and never fills or presses it".
- Canon: these clauses live outside the listed keys (74bbh4 under Understanding › Contradiction, 00kyqw under Marks and measures, 3kj6zw for "strongest first, with no score"). None of the five listed keys, or their children, says them.
- t5hfra ("Suggested options come from ... the team's own earlier plans") contradicts "reads only that project's own plans" (team against project), and the map note does not mention it.
- "Drafts no letter" in a planning run was not found anywhere in the canon (`find` "letter", "planning run").
- What is wrong: the same-as keys do not carry the unit; a contradiction is not noted and not raised; one clause has no entry.

## 2. A stored source credential is entered as settled, though the canon's own rules point the other way; not raised
- Map row: UC-011 "Supply a source login so a refused capture can succeed", entered, drdgpk (settled, no meets).
- Source: goal "Unblock a capture that needs credentials, without the secret ever being shown back"; outcome "The request retried under a scoped, encrypted, withdrawable credential"; requirementIds "capture-sources R55-R63".
- Entry: the same goal and outcome, standing settled, linked only `see` to x05tda and 129dhy.
- Old repository: the requirements it cites exist only as a draft for Bob (civicsmith-copy:docs/development/transition/drafts/capture-sources-credentials.md: "draft for BOB ... Every statement is not yet met", with open items). The new spec 02 has no source-credential rule.
- Canon: 129dhy says a site behind a login "is read only by a member's own act in their own browser"; x05tda says an account-gated legal source is read "only by a member's own act with their own credential"; 2xchg0 says a paywalled standard's text is taken "never by a machine credential".
- What is wrong: the map note admits that no canon rule holds the unit and that the canon's account-gated rules say the opposite for their sources, but it says "Not raised". The unit rests on an unadopted draft, which is a "raise it" case under the brief, and the system retrying under a member's stored credential is in tension with all three rules. It should be provisional with a challenge, or at least open, not settled.

## 3. An open gap was dropped: how a flag on another team's work is raised, answered and cleared
- Map row: "Activist or partner group (outside this instance)", entered, ba6par.
- Source (trustConcerns, basis open): "What accepting commits the group to, whether it can be withdrawn, and how a flag is raised, answered and cleared are Bob's to decide later."
- Entry ba6par says only: "as 'flagged' only from a member's recorded evaluation naming specific issues, never a machine's."
- Map note: "how a flag is raised, answered and cleared is not found in the canon, and is kept only as the profile's clause on who may flag."
- What is wrong: the source names this as an open gap, and the canon has no entry for it (`find` "flag is raised" finds nothing). The brief says open points become `open` entries. The note admits the gap and leaves it unentered.

## 4. The design for a problem a member lives with lost two of its questions
- Map row: §3 "A problem they live with (five problems ...)", entered, r56p84.
- Source (journeys.html §3, column "The question it becomes"):
  - illegal dumping: "Are reports cleared as the city says, and do the same places keep coming back?"
  - a franchise: "Is the hauler delivering what the franchise requires, what was committed against what was paid, and is the city enforcing it?"
- Entry r56p84 gives the question for streets and for bond measures, but for "Dumping that keeps coming back" and "A franchise the government holds" it gives only the first step, not the question it becomes.
- What is wrong: meaning lost. The note's reason for leaving things out (the city's own targets and ledgers are reference) covers the one city's facts. It does not cover the generic questions, which are the design's point ("turn it into a question ... the record can answer").

## Inferred rather than confirmed
- In finding 1, that "drafts no letter" is missing rests on full-text searches; other wording could carry it. That 74bbh4, 00kyqw and 3kj6zw carry the other clauses is confirmed.
- In finding 2, that the draft R55-R63 was never adopted is inferred from its "draft for BOB / not yet met" header and from its absence in spec 02. I did not search build/rulings.md for a later adoption.
- Use-case `meets` links were checked against requirementIds by subject. I did not open every linked requirement to confirm that it holds the cited R-numbers.
- I accepted the unflagged change "one team's" to "one project's" (UC-060, project participant) as the old word for a project. The canon (gqpn6w) says project.
- The check script (check.mjs, run with NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy) does not reach "map and canon agree". It stops with ENOENT because it opens the source path "civicsmith-copy:docs/..." relative to civicsmith-next, and the script cannot resolve that prefix. This is a limit of the tool, not a defect in the map, but the map is therefore unchecked by script.
