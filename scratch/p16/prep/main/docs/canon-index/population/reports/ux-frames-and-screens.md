# Wave 4: frames and screens (label w4-screens)

Sources: `civicsmith-copy:docs/development/ux-substrate/screens/registry.src.py` (91 screens, 6 frames), `civicsmith-copy:docs/development/ux-substrate/layouts.html` (§§ head to 8, §6 rows and §7 S1-S22 one by one), `civicsmith-copy:docs/development/ux-substrate/ux-experience.json` key `surfaceRules` (21 surfaces, 295 lines). Map: `map/ux-frames-and-screens.tsv`, 455 rows: entered 399, same-as 42, superseded 5, mechanism 5, process 3, reference 1. The canon gained 88 screens, 28 other entries and 12 groups in 39 folds (change ids in `last change`), plus one fold of six frame preambles (c2m84a0h2).

**Groups made.** Frames and navigation › The working screen: masthead, band, rail, the work and the dock 4v7egn (6 entries). Screens › Working frame (6pfpz0), by what a member is doing: Home and dashboards r2vrgw (3 screens and 5 rules: one home, never zero, four areas, three tiers and two tests, what reads at a glance); Settings, help and finding your way 7y30z8; The queue, finding and asking s7kpvv; Bringing material in c27bqt; Documents and the record's subjects vdqea7; Projects, questions and the team's lens 18x2gg; Deciding and acting natwjf; Preparing and publishing a case tgd0zy (with one signing 28se92 and the Photos step jbyp51); Members and each member's own account zp1xv9; The team's settings xxcvcq (with the security screen's design a48ekq, places not yet held p8gvwb); AI accounts and providers 14zzgx (with keep-away seen by members 1z1391). The other frames' screens sit directly in Setup, Public, Published, Dock and Imported.

**Elsewhere** (by subject): Explanations where a mark appears gained 95p2xs, 7nyfjr, 6214yv, 75ds8y, 0ggwx5, gzqdcx; the act's four beats ne7r9a; Visits and the estimate ybe348; File safety tools b9ywkf, zwx918; Cover and handle n94zrj; Wizards 2t76ny.

**How a screen reads.** Title the registry's name (distinct_from the convention of the same name); body its purpose, its acts by label, and, where a surface rule covers it, "It must show" and "It must never show or do" in the product's words. Each screen `meets` the canon entries that home those rules (found by searching the canon) and a few found for screens with no surface rule. No `why`: the registry states none.

**Old words replaced:** group → team; obligation, queue finding, condition (queue classes) → To-do, Noticed item, Status item; plane → the system; instance → the team's Civicsmith; daemon → unattended fetching; subjects (plan page) → matters; versions (of a question) → readings; skill version → the version of the instructions. Act and producer names (op names, error codes) are mechanism, kept out.

**Contradictions met** (all settled by recency; none raised):
- Rail width: 232 px (an earlier design session's shell) against 184 px and each member's own (DEC-155, 6 Oct 2026, design session on Bob's comment). Later entered; earlier a superseded source row on brkp55.
- Information levels: the lighter level hides guidance (DEC-162, Bob, 6 Oct) against waits longer (DEC-175, Bob, 7 Oct). Later entered (75ds8y).
- Handles: S18 change allowed until published (Bob, 8 Oct) against S19 never changed or reused (Bob, 12 Oct). S18 superseded.
- Places: S5 A for now (Bob, 6 Oct) against layered places after the alpha (Bob, 21 Oct). Later entered (p8gvwb).
- Assistant panel: "budget recorded, never shown" (AI roles, Sept 2026) against spec 11's shown use and cost and the account panels' limits and meter (DEC-188, DEC-215, Oct). Superseded.
- Published case: "a print version carrying the full narrative" (surface rule, 28 Sep, delegated) against "A case carries no narrative" (0d6pq9). Entered as a print version carrying the whole case.
- Contradiction screen: "never offer conclude" (surface rule, 28 Sep) against the later registry's "Conclude the question" (the contradiction's own act). Entered so both hold.
- The alpha's one-provider screens (connect, teamai, projectai) against the first beta's AI screens (DEC-420, later). The three are superseded, mapped to aimine/aiconnect, aiproviders and aiproject.

**Not entered:** the page head and viewer (process); sample data (Lakeshore Tenants, "Ben"); counts of the build (69 screens, 923 words, 17 scripts); §5 and §8 (process); the old setup page's forms (mechanism); release staging ("First beta:", "after the alpha", "waits until a real team asks"); facts about one place (California and Oakland held).

**Unsure:**
- The meets links were chosen from canon searches; a verifier should spot-check them, the queue's most of all (about 40).
- Surface lines stated on a screen and also homed elsewhere are restated, as the task asks a screen to state what it must show; their home is in each row's note and the screen meets it. If Bob prefers links only, the lists can be cut to their homes.
- Dock frame (2 screens) and Imported frame (1) are below the bound of three; the registry has no more.
- The matter page's lines come from a design view its source says was not stated as approved; entered as settled only where the canon already settles them.
- S12 and S13 (address checks, known-bad sites) and the handle field were placed in The work and Common ground groups, as their subjects; they are layouts rulings with no spec home.

## Fixes (w4-screens-fix, after verification)

All ten findings were checked against the source and found real; all fixed, none raised, none rejected. Folds ca2rdg724, c76hsmqsk, cpctzptfn, czarx3fr9, c5d0kpk0g; every edit and unlink carries a note.
- 1, 2: the capture refusal line moved from the setup screen f02fb3 to Add y550ez (meets bva8mf); the refusal-before-install line moved to the install screen 7n78m9; f02fb3's meets to fk45kv and bva8mf removed.
- 3: the act's pips contradiction noted in row 129 (surface rule, delegated, by 1 Oct, against S26, Bob, 16 Oct); settled by recency, the earlier side a superseded source row on w872jp.
- 4: y7tt9b now says never "pending approval". 5: new rule g69h93 (no place, law or venue in Civicsmith's own wizard text; from the team's profile and templates), in Voice and naming.
- 6: new design 05dwjr (the row panel) and rule mpt612 (words never promise; evidence never changes a figure; "When it moved" from the event), in Acting on a set.
- 7: Objective 8kxkt0 meets v93nft, 2dqpv4, f4mp44, vtmew6; Can't open this ch7f9n meets 8vc2p7. 8: the plan page mfsxfm states "suspected or determined" and "an outline, not a graph (a graph view may come later)".
- 9: row 432 now superseded: DEC-188's "summed without naming anyone" against spec 11 rule 46a (Bob, 27 Oct) by name; a superseded source row on jghyy1. 10: the joining screen cvq9k8 must show, before a handle is chosen, that it never changes.
