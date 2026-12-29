# Wave 4: audiences and use cases (label w4-audiences)

Sources: `civicsmith-copy:docs/development/ux-substrate/ux-experience.json` keys `audiences` (21) and `useCases` (172); `civicsmith-copy:docs/development/ux-substrate/journeys.html` §§1-3. Map: `map/ux-audiences-and-use-cases.tsv`, 230 rows: entered 224, same-as 5, process 1. The canon gained 234 entries in 40 folds (change ids in the map's keys and in each entry's last change), plus one fold renaming two groups (c8dk1y0zf).

**Groups made** (under Experience › Audiences and use cases, cgr5n6, beside spec 12's dvxn51):
- Inside the team k232qn (7 audiences, the participant/outside-a-project states design yehea1, open xzjy5s); Invited in, and outside the team j2nj9k (8 audiences, residents design sxnrfv, open f55t0n). The two outer rings share one group, since "invited in" alone would hold two.
- Kinds of team tb8wcx (design); Where members start ywky51 (2s35ga, r56p84, 1rfg69).
- Use cases by layer, then by function, at most 10 per group: finding and holding information z94sk9 (d5d3pc, qevbnt, vascap, x38rz7, w3d01s, p36n4j, b73vdp); analysing what is held g1ndvp (gq4j4x, stpjxv, 29d4st, 0vvpgz, 5de9ap, f1yhj3, a6cwtn); acting on what is found y0pnyy (m50aqc, 2safjj, jn7hdh, pgt509, s3edzx, zexqnw, d712h8); across the work zy1023 (9xt99d, h7tm6n, y6nhx3, etdtng, b81cps).
- The wide path's eight rules in full: xwr2qz under Journeys and wizards › The wide path (0690v4), the wide path's one home. Five new rules; rules 2, 4 and 5 are same-as mrj45g, 4pa5z6, t6q5xx.
- Every use case links `meets` to the canon groups or rules that hold it (found by searching the canon, since the source's requirement ids name old modules). UC-002 and UC-003 are entered `open`: no requirement holds them.

**Old words kept or replaced:** "knocker" kept (the canon's word). Replaced: group → team; AI run → the assistant; daemon → the system's unattended fetching; obligation, queue finding and condition in the queue → To-do, Noticed item and Status item (canon 0pz5dx); "grounds" → sets of reasons; skill and module names (Context, Legal/Policy Lookup, Government Compliance Analysis, Compliance Evaluation, skill.md) removed.

**Contradictions met** (settled by recency unless marked raised; see Fixes for the two raised):
- Administrator profile (28 Sep, delegated): "keep at least two administrators". Bob's J9 ruling (5 Oct) and the canon (hd52ne, 2yqzb2) say one administrator is enough. Entered the later side.
- Newsroom: "J11 pending" was answered by Bob's ruling of 6 Oct (6skcb0). "Releasing a case when its story runs is not yet possible" is superseded by scheduled publishing (rab5ae, e4yyk8).
- Partner team: "no transitive trust" is superseded by fc2wc8 (trust through an intermediary is accepted when disclosed).
- UC-082: the source cites a published case as an inherited leg. The canon (tzstsc) refuses such a leg until an acceptance of that edition is in force. Entered the later side.
- Queue words (UC-033, UC-039 to UC-046, UC-122, UC-127): the canon's member-facing words are entered.

**Not entered:** the audience profiles' "Not stated" context lines (working notes). Build state ("built at the plane", "not yet met", "only CHECK mode is deployed"). The onboarding deferral (DEC-91, a scheduling decision; UC-148 entered and serves 0et86w). The forum problems specific to one city, which are reference. The journeys page's header and its notes on answers, which are process. Open audience lines that the canon now answers are listed in the map's notes (a9xshw, k9xjjb, 3w96wr, fbgt6k, f5vcfd, v66n04, 20c81h).

**Unsure:**
- The `meets` targets were chosen by me from canon searches, mostly at the level of subject groups. A verifier should spot-check them.
- UC-011 (supplying a source login so a refused capture is retried) has no canon home. The canon's rules for sources behind an account (x05tda, 129dhy) cover narrower sources, so I linked them `see` and did not raise the question. Bob may want to rule on it.
- How a flag on another team's work is raised and cleared: no canon entry was found.
- The AI "audience" is mapped same-as the assistant's common-ground entries, not entered as an audience.

## Fixes (w4-audiences-fix, after verification; folds cawkpqaas, cwc2ykbxg)
- 1, the assistant's profile (fixed and raised): the same-as row now names every key that carries a clause (74bbh4, 00kyqw, 3kj6zw, weerrh, 0m0wv0, rdgm2h and others). "Drafts no letter" in a planning run entered as px4gjz (K660 (3)). "Reads only that project's own plans" (Bob, K660 (4), 30 Sep) against t5hfra's "the team's own earlier plans" (action canon approved whole, K2775, 11 Oct, which named only K660 (2) as superseded): raised, t5hfra provisional, challenge qd1zftdes.
- 2, UC-011 (raised; the verifier's reason corrected): R55-R63 are not an unadopted draft but Bob's K103 (3), 26 Sep, built and tested. The later delegated reading K1449 (5 Oct) and x05tda, 129dhy, 2xchg0 narrow it to a member's own act with their own credential. drdgpk provisional, challenge q1d08p5an.
- 3, flags on another team's work (fixed): open entry c0y74n in j2nj9k.
- 4, lived problems (fixed): r56p84 now gives the question for dumping, the franchise and the bond measure.
- Found while checking (fixed): 3kj6zw (UC-163) said "the member asks for the next five" (K660 (2)), superseded by Bob's K2443 (9 Oct, yk45f5: every option, no cut-off); brought to the later side and linked meets yk45f5.
- The check runs with --partial (the sources have no numbered rules; without it the script cannot open "civicsmith-copy:" paths).
