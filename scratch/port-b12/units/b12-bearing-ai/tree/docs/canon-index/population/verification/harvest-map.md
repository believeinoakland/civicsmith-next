# Verification: harvest-map.tsv (docs/harvest/HARVEST-MAP.md into Architecture)

**Verdict:** sound. Every unit has a row, and the check prints "map and canon agree". There are 7 findings: one contradiction between §2 and §4 that the map does not note, three entries that change or over-claim the source, one same-as row that narrows its unit, one same-as row that drops an open point, and one note that names a key that does not exist.

## Findings

1. **A contradiction the map does not note: the one seam is placed in two packages** (tsv lines 46, 47, 135; keys 7rnmsg, fzfabr, 5h706m).
   - Source §2, the assistant package: "Every AI call, conversation included, passes the package's one seam, which applies the payer, the ordered list, disclosure, the estimate, the gate and metering."
   - Source §4: `agent-model` goes to `fleet/agent`, "The one seam every model turn passes through".
   - Entries: 7rnmsg and fzfabr place the seam in the assistant package (`slice/assistant`). 5h706m says `fleet/agent` holds "the one seam every model turn passes through".
   - What is wrong: the seam applies the payer and metering, which need state. The fleet is in the foundations tier, which is proposed pure (6dcx6m), though where it sits is open (77eh8j). The source is inconsistent, and the canon now gives the seam two owners with no note or challenge. Under BRIEF "Never settle a contradiction silently", this belongs in the note column.
2. **A same-as row narrows its unit** (tsv line 6; key m4sfwh).
   - Source: "Every proposal below is to be judged against that, and against the full set of architectural and operational tradeoffs, not against a rule applied for its own sake."
   - Entry: m4sfwh covers table exposure only ("Whether to expose a table ..."). The Architecture preamble (s7r4j2) does not state the directive, and r5xmbv carries only the objective, as the reason for the tier rule.
   - What is wrong: a directive on every architectural proposal is held only for tables. The row's note admits the narrowing ("Stated where the map applies it").
3. **A why the source does not state** (tsv line 137, also line 36; key gas6th).
   - Source §1: there are four couplings; the shared database is one of them ("All four have the same cure").
   - Entry why: "Tables read by modules that did not own them were the centre of the old tree's hidden coupling."
   - What is wrong: "the centre" over-claims. It also rests the why on old-code evidence, not on the rule's stated reason, which is Bob's "the aim is narrow package interfaces".
4. **A changed reason** (tsv lines 25, 152; key k7jj2s).
   - Source: "Its sources include a court's order, measured practice and a dependency as well as a law (17d rule 23), so it may rest on any of the four norms or on none."
   - Entry body: "The obligation is held once, and every other dimension attaches to it, so it may rest on any of the four norms or on none."
   - What is wrong: the clause about sources is dropped, and "so" now follows from the wrong premise.
5. **Narrowed: "needs only wave 1 modules" became "needs only the kernel"** (tsv line 187; key assynq).
   - Source §3 and the `stewards` row: "It runs apart from every team's copy, with its own database, and needs only wave 1 modules."
   - Entry: "... and needs only the kernel."
   - What is wrong: wave 1 also holds `setup-words`, whose target is `edge/words`. The entry restates a build-order fact as a tier claim, and that claim is narrower than the source.
6. **A same-as row whose keys drop an open point** (tsv line 59; keys 3c03sk, 0xnnfv, 581nzs).
   - Source: "A draft is never a reason ... and which draft kinds count as justification is open."
   - Entries: none of the three states the open point. It is held in dfk3b4, which the row does not list.
7. **A note names a key that does not exist** (tsv line 199).
   - Note: "the Open list's design work is entered as open entries (x_first, mnm1vy, ef105m)".
   - What is wrong: `canon show x_first` answers "not a key". The Open list's first item, "whether any write must stay atomic across scopes", is vz104c. Its second, "which of the five most-read kernel tables are exposed", is 3vespq, which the note also leaves out.

## What I inferred

- Coverage is complete:
  - every subsection of §2 has rows;
  - each target package named in §4's Target column has a row and an entry, 72 in all; the six dropped modules are one mechanism row;
  - every asset in §5 has a row;
  - §1, §3, §6 and §7 are mapped as wholes (process, later-wave).
- Standing follows §6 item 88 as the map's line 2 states. Rows that the source labels a proposal are provisional: kernel/work, kernel/scheduler, kernel/dimension, the intake halves, foundations' purity, read-only exposure, the expected cases and the binding of the engine. Ruled points are settled.
- Two supersessions are dated and recorded, each as a later ruling of Bob's over the map's own proposal:
  - x1cjnm, by §6 item 104;
  - the SQL build check, by §6 items 126 and 134.
- I did not check the storage worker's rows (lines 74 to 94) beyond confirming that their keys exist and carry the units. Their own verification applied.
- I took earlier-wave entries in Common ground (the provider catalogue and the payer rules) as given. Where the source marks rules 40 to 42 provisional but vm0wjs and fhxaxx are settled, that difference comes from spec 11, not from this map.
- I found no old ids, dates or attributions in the bodies of the Architecture entries. "Bob's decision" appears only in 89h4n5, an earlier-wave entry quoting spec 11.
