# Verification: ux-journeys-and-wizards

**Verdict:** the 27 journeys (186 steps), 23 wizards (145 steps), the front doors and the UX-ANSWERS rows are entered faithfully, and every step links part_of to a screen in its frame. There are 3 findings: one block of the source has no row, and the provider-neutral rewording both widened a condition and went beyond what the challenge covers.

## Findings

1. **No rows for journeys.html §6 "Gaps to close" or for "Questions for you" (J1-J13, "Design detail, decided", "Answered and recorded" and the closing sources paragraph).** The task gives the source as "§4 onward". The map stops at §5. No other map has rows for these sections either (checked all maps). Most of what they hold is build state or a ruling that the specs already carry, for example "One administrator is enough" (hd52ne), "Only the last administrator may not step down" (2yqzb2), "A project owner may ask for a check by naming an expertise" (v1cqjq) and "Civicsmith never claims more protection than there is" (wr2gex). That would make them `process` or `same-as` rows, but they need rows. One design rule in §6 is found nowhere in the canon (full-text search for "limit honestly", "honestly", "gap", "does not do yet"): "Until a gap closes, the journey states the limit honestly at the step where a member meets it." That rule is unrecorded.

2. **The provider-neutral rewording dropped the condition "their own account". This widens who gets the assistant's help, and the contradiction is not noted.** The rows and keys are:
   - row 14 (j6) w94q8r, source: "With their own Claude account connected, they can ask the assistant to look in what the group holds"; entry: "Where they can reach the assistant, they can ask it to look…";
   - row 32 (j15) m585ys, source: "With their own Claude account connected and suggestions switched on, the assistant can suggest some"; entry: "Where they can reach the assistant and have switched suggestions on…";
   - row 36 (j17) xd0ppz, source: "Who: a member with their own Claude account"; entry: "a member who can reach the assistant". Its step 6wbqws, source: "It runs on their own Claude account, and only for them"; entry: "It serves only them";
   - row 46 (j22) 5rzpvj, source: "with their own Claude account, may also ask the assistant for suggestions"; entry: "where they can reach the assistant".

   Neutral wording would be "their own AI account". "Can reach the assistant" also takes in members served by the team's own key or account, whom the source deliberately leaves out: the cards' own "What changed" lines say "The assistant suggests only for a member who connected their own account and switched suggestions on" (j15) and "The assistant helps only a member with their own account" (j6, j22). The source also lets a member who skips use the team's key (j1 step 8, j4 step 3), so the source is inconsistent with itself here. That inconsistency is a contradiction to date and to settle or raise. The map's notes call these changes only "provider-neutral", so the contradiction is never named.

3. **The contested provider wording is entered as settled outside the two entries that were challenged, and the neutralising goes past the provider's name.**
   - The worker raised the one-provider contradiction as a challenge (qr7pg55h2). Its "earlier side" (the library, to 27 October) postdates the "later side" (K4623, 22 October), so the recency screen does not settle it.
   - The challenge, and the provisional standing, cover only ycy6d8 (row 88) and xpsma8 (row 10). The same reworded text is settled in g4gssw, dtzytt and 08g75k (row 79, Set up and claim steps 1, 11 and 12) and in c8zyk7 and er5np5 (row 4, j1), 6h9fgw (row 8, j3), w94q8r, m585ys, xd0ppz, 6wbqws and 5rzpvj. The challenge's two options do not mention any of these. If Bob keeps the earlier side, they stay wrong with nothing open on them.
   - The rewording also changed things that are not provider names:
     - 08g75k: source "choose “Your team, with one API key” and paste the key"; entry "choose to serve the team with its own AI account and give its key". The option's label is lost, and a team-held API key becomes "an AI account".
     - er5np5 and wk5zpd: "the group's API key" / "If the group offers its API key" became "the team's own AI account".
     - wk5zpd: "their own Claude API key, made in a web browser" lost "made in a web browser".

## Checked and found sound
- Coverage:
  - every journey 1-27 has a row, with step counts equal to the cards';
  - all 23 library wizards (by WIZ id) and the 17 §5 outlines have rows;
  - every section and table row of UX-ANSWERS.md has a row;
  - DOORS has a row (s3azyf matches all six doors).
- Text:
  - the wizard steps' "what" and "why" are verbatim apart from team/government/provider wording, and the one draft (Get a record step 6, the team's records-request template) is carried;
  - every heavy-step chip is carried;
  - the journeys' summary, who, front door and wizard are carried;
  - the whys appear only where the card states them (j2, j5, j8, j9, j13).
- Placement: every step has exactly one part_of, to a current screen under Experience › Screens in its frame, and the screen ids map consistently (install→Create your Civicsmith team, setup→Set up your team's Civicsmith, connect→Your AI / Connect an AI, and so on).
- Forbidden content: no ruling ids, dates, Bob, Oakland, Legistar, Claude, Anthropic, "journey N" or "group" in any of the 404 keyed entries.
- Same-as rows 2, 58, 77 and 115-125: the keys carry the units, with one gap: "joint action recorded and deferred until a coalition asks" (row 125) has no entry. Spec 16 (later) says that joint approval is "designed and not built", so this is build state, not lost meaning.
- Dispositions:
  - the superseded §5 outlines and journeyExperience (a)-(k) are acceptable;
  - the outlines' substance, for example publishing at a set time and the protected-word check, is in the library entries;
  - the process rows for "What changed / Built now / Still to come" hold. Their design content is either in the steps (j2's "locks nothing", j20's protected source link) or elsewhere in the canon (1cztmj, vkn739, 4ehffh). j18's unsettled search-only standing question was settled later by 1y40v2.
- The check: as in the frames-and-screens verification, a normal run crashes on the "civicsmith-copy:" paths (ENOENT). Run with --partial, it printed "map and canon agree". I did the coverage step by hand.

## Inferred rather than confirmed
- That §6 and "Questions for you" were meant to be covered by this map: the task says "§4 onward", and no other map claims them.
- That "can reach the assistant" includes the team's own key. I took this from j1 step 8, j4 step 3 and Connect wizard step 1; I did not trace it to a canon rule.
- The ordering of the library date ("to 27 October") against K4623 comes from the challenge text. I did not check it against the old repository's history.
- The four journey families, and the worker's own reading of which screen each journey step sits on, are allowed grouping. I did not judge the screens the worker listed as least certain (j6 step 3, j22 step 4, j25 step 7, j27 step 2) beyond confirming that each is a real screen in its frame.
