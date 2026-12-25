# Verification: ux-words (Experience › Words; the glossary)

**Verdict:** every source unit has a row and the entered rules are faithful; 4 findings, all on glossary same-as rows (two contradictions with no note, one raised only to the coordinator, one key that does not carry the unit). The check prints "map and canon agree" only with `--partial`: without it, check.mjs cannot open `civicsmith-copy:` paths and fails with ENOENT. The other UX maps have the same limit.

Coverage: words.json `_note` (4 rows), `protected_rule` (3), `for_builders` (2), `counts`, `words`; the README `screens/` line (2); words-ux.md Status, K3472 (5), K446 (2); glossary terms 1-117 plus the internal-names/source columns. No unit lacks a row.

## Findings

**1. Scenarios: "up to three" against "any number", with no note.** Map rows 112 (89. Plan) and 121 (98. Scenario). Keys: ypnn56, nvzgn2; ztvdcy, h850gk.
- Source (glossary 89): "the options, which were chosen or declined and why, up to three scenarios". Source (glossary 98): "One of up to three ways of laying the chosen options out over time".
- h850gk: "A plan holds any number of scenarios." Its sources: spec 16 rule 174, and ACTION-PLAN.md scenarios marked "(superseded)".
- What is wrong: row 121 marks the unit same-as a key that says the opposite, and neither note records the contradiction. That breaks the brief's rule "Never settle a contradiction silently". Row 122 (99. Phase) cites mfsxfm, whose body still reads "Scenarios (up to three)", and bdq5z1 reads "Compare up to three ways". So the canon contradicts itself on this point, and the map does not say so.

**2. Path to publication: the members' word is lost, and a conflict is not noted.** Map row 87 (64. Path to publication). Keys: v32q5h, mfaaxz.
- Source: "release, stand behind, group into sets of reasons, conclude, accept, ratify, publish"; its src notes "member wording avoids 'grounds'".
- mfaaxz (Experience › Frames and navigation): "release, stand behind, ground, conclude, accept, ratify, then publish". ecw2mn: "No sentence shown to a member uses … 'ground' … Members read 'a set of reasons'."
- What is wrong: the unit's member wording "group into sets of reasons" is carried by neither key. In the member's view, mfaaxz names the step "ground", which ecw2mn forbids in members' text. The note says "Already held" and records no contradiction. (Spec 12's corrections keep rule 68 flagged as undefined.)

**3. Strongest first: the contradiction is noted but not raised in the canon.** Map row 140 (117). Keys: yk45f5, 3kj6zw, mfsxfm.
- Source: "all shown at once, strongest first (… no cut-off, no paging)", avoidConfusionWith "a cap of five (there is none; five is the size of a page)".
- 3kj6zw: "Suggestions come all at once, strongest first, with no score, and the member asks for the next five."
- What is wrong: the row marks the unit same-as a key that contradicts it. The note says "Reported to the coordinator", but no challenge or question stands on 3kj6zw, yk45f5 or mfsxfm (`canon questions` lists none). 3kj6zw stays settled. The brief's raise path (provisional standing and a challenge with both sides dated) was not followed.

**4. Grade (A-D): the note claims q23br9 holds a clause it does not.** Map row 39 (16). Keys: r6728c, 8399w9, gngw25, q23br9.
- Source: "Grade A is a ceiling, not a minimum (the venue sets the standard); a doorbell document has no fetched letter, only the member's authored letter, stated as authored." Also: "each with its own colour and icon, and are never added up".
- q23br9: "The venue sets the standard of evidence. No action is refused for its evidence grade." It says nothing of a ceiling.
- What is wrong: the note "'Grade A is a ceiling; the venue sets the standard' is q23br9" over-states what the key holds. The doorbell clause is carried by hdyjxk ("A received capture's grade is the member's authored letter, bounded by the computed ceiling"), which the row does not list. "Never added up" is in none of the listed keys.

## Inferred, not confirmed

- 3t497w (superseded row): I took spec 12 rule 146 to be Bob's later wording (spec 12 Corrections: "Design Requirement 12, new wording (Bob, 17 December 2026)"), so the recency screen holds. Rule 146 and 3t497w speak only of a word "changed from the assistant's draft". The source's other case, a word "typed without one", is no longer stated anywhere. I read it as covered by the dropped wait, but no entry says so.
- a7gkpc and mmg9wy carry more than `protected_rule` says (every mark, "Undetermined, because…", what an act does; "every language must say the same way"). That extra text comes from DEC-179 (4) and DEC-157/DEC-127, which they cite as source rows, so I did not count it as over-claiming. The map's unit text for the first `protected_rule` row paraphrases DEC-179 (4) rather than words.json.
- tb0cph's why ("a change of wording touches the word list alone") is not in the README. It is in K3365, which is a source row of tb0cph, so I accepted it.
- I compared the other glossary same-as rows on their main meaning. Small details are missing from the cited keys: the knocker secret's 20 characters (row 100, held in sx5m84), an addressee "never a private person" (row 128), "tier if legal" on an option (row 116), and the friction per rung (row 76, held in t6q5xx and siblings that the row does not cite). I did not count these as defects, because each is held elsewhere under the same subject.
- Row 24 (1. Group): "it can be one person" is held by t624x6 under qz8d70; confirmed.
