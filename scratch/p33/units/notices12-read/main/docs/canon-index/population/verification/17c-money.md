# Verification: 17c Money

**Verdict:** the map and the canon carry the spec faithfully. All 124 rows were checked against `canon show`, and the check prints "map and canon agree". There is one finding, in a challenge's quotation.

## Findings

### 1. The challenge on rule 27 quotes Design Requirement 12 in wording that entry kd939c does not hold, and the map does not note the difference

- **Map rows:** 52 (rule 27, gf8az9, challenge qxct054ne) and 124 ("added by the re-architecture: grades", same-as `...,kd939c,...`).
- **Source** (Settled and open, "Added by the re-architecture"): "No tool, and no person, has authority to approve or reject a member's work or to gate who takes part. The one gate is the record's own: ..."
- **Entry kd939c** (Foundation › Design requirements, folded by Bob on 18 December, after the spec): "All tools are advisory, transparent, and optional. No tool, and no person, has authority to approve or reject a member's work. No one outside a team decides who may form a team or who belongs to one; within a team, membership and project membership are the team's own acts, recorded and attributed. The one gate is the record's own: ..." `docs/harvest/PRINCIPLES.md` line 169 has the same text.
- **Challenge qxct054ne** gives its later side as "(Bob, 17 December 2026, Design Requirement 12's new wording, entry kd939c)" and quotes the spec's text, including "or to gate who takes part". kd939c does not contain those words.
- **What is wrong:**
  - The canon's later wording replaces "or to gate who takes part" with a narrower clause: no one outside a team decides who belongs, and membership within a team is the team's own act. So the spec's quotation and kd939c are two dated wordings of one requirement. Row 124 marks the unit same-as kd939c without noting that difference, and the challenge credits the spec's wording to kd939c.
  - Bob reads the challenge beside the entry, so he is shown a quotation the entry it names does not hold.
  - The challenge's argument still stands on the clause the two wordings share ("No tool, and no person, has authority to approve or reject a member's work"). The defect is the misquotation and the difference left unnoted, not the recommendation.
- **Fix:** quote kd939c as it stands, or say that the spec quotes the 17 December wording and kd939c holds the 18 December wording. Note the difference in row 124.

## Checked and found sound

- **Rules 1 to 11** are mapped same-as the keys 17-shared.tsv gives them: 3h8fv8; dsw1m7, x1cjnm, nvqmnn, tx0bf8; wg4kft, 0ntazy; zxxqde; r6qz6p; 3ztqd4; vf1wqe; ab57jr; 25zm7h; twx33c; 93ykcq, 681wem; rw0sg1. Each key carries its rule. Rule 1's parenthesis is carried by gcc1fk.
- **Rules 12 to 69:** every clause and condition is kept, including the closed lists, "consistent" within the coarser precision, the cited threshold or "undetermined", the 20% gate on a named gold set, and the banned words.
- **Same-as rows:** rule 15 (88e4xr, wp5k15, 8x80j0) and rule 64 (5we7sp) carry their units.
- **Recency rows:** rule 25 and rule 55 have their (superseded) source rows. So does the trails row (7gkfw3).
- **Raised rows:** rule 27 (gf8az9) and rule 57 (wj61f9) are provisional, each with a challenge in the brief's layout. Rule 57 falls under the brief's rule "a later delegated entry overrides an earlier ruling of Bob's".
- **Every unit has a row:** the Terms (all 16), How it works, the ladder, Who does what, every Settled and open point, and every lettered rule.
- **Old ids, dates and names:** none appear in titles, whys or bodies. They are held only as source rows.

## Inferred, not confirmed

- **m659tj** (Analysis, "switchable off per project") contradicts wj61f9. It was added at 03:42, after this spec's fold at 03:18, and the 17f map notes it (row 108). So I did not count it against this map.
- **The why on zh6z2q** ("An auditor's figure is quoted as the auditor gave it ...") generalises the spec's statement about the founding case's figure. I took this as the organizing rule on one team's world (333z12), not as an over-claim.
- I did not read the Ladders, the rulings log or the requirements files. Rulings are dated as the spec and the challenges give them.
