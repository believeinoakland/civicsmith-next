# Wave 7: the leftovers (leftovers)

The eleven leftovers the handoff gives to wave 7. Changes are all applied (none waits for Bob); two questions are open for Bob.

1. **Wizard steps' source rows.** 138 step rows named the Start and send script's id (`WIZ-a8c349d7d71b6bb0`) under another wizard's name. Each was removed with `unsource` and added back with the wizard's own id, checked against `library.json`: 22 changes, one per wizard (`cnqkspmdh`, `c6znf9gek`, `cc4wj3e95`, `cpt7r8e9c`, `cbthsh21z`, `cqsqanspw`, `cc8ae5k6c`, `cpjqt246e`, `cepja02tc`, `cadng49gs`, `chwgtwae4`, `c5vsk3h95`, `c698q32bx`, `c6rcsatjz`, `c395nr5db`, `c6z3jhpbv`, `cy79bajp4`, `c435r6ksz`, `c1wc07tex`, `c8rt5fg8k`, `c63hz3kt6`, `ctcqeadmb`). Start and send's own 7 rows were already right. The map was not changed.
2. **Spec 07 rule 18.** `t685k9` already had the source row. Map 07's row now lists `ft70ch,t685k9`.
3. **Spec 16 rule 9.** Added `jkdhqp` (a policy or standard that nothing puts in force is a benchmark), which carries the rule's first sentence. Source row in `cvtmtdcw1`. `pb1xbd` (laws) was not added because the rule says nothing about laws. Spec 17e refines the sentence for laws, and that is not a contradiction. The map row was updated.
4. **`da63c0`.** Brought to "outside any official, professional or public role" (`cz11kykk0`, with a note), with a source row for 17b rule 101. Its own ruling, K1483 (Bob, 5 Oct 2026), uses the broad words. Spec 08a's narrower wording was a slip in its summary, not a decision. Map 08a's rule 49 note records this.
5. **`9ybv8j`.** The "(superseded)" row was already there, so only the unmarked §8.1 row was removed (`c2s9egy9e`).
6. **D320.** It does not exist in the old repository. `build/` and `docs/` hold "D320" only in Capability Ladders §10's closing paragraph. Their only "D-320" is a build decision of 25 Sep 2026 about a JPEG decoder, which is unrelated. The phrase appears once more, in Declared Bias, where it cites the kickoff's `BOB.md` rule 7 (a process rule: a design that compares a quantity names it and proves both sides mean the same). No source row names D320, so nothing needed fixing. The wave6-doctrine row's note now records this.
7. **Wave 6's "pending" keys.** 44 references resolved by exact title, each title matching one entry only, all in the Foundation: `72xg7m`, `nzhmby`, `6ge3qs`, `qryvvg`, `y3a9s6`, `1b0qw4`, `3y2n41`, `4abrf4`, `z05hrr`, `fyk4qr`, `hf2a4d`, `7xe1tw`, `z9m9x6`, `70jx38`, `ee8wqe`, `9spyw0`, `yt098k`, `gk3fwm`, `nkmh8z`, `12cqhc`, `pnhkh1`, `13m135`, `bw8g24`, `sv77hc`. The doctrine and requirements maps then failed on secondary keys that had no source row. Source rows were added in `cyvwdgae9`: `0xnnfv` (twice), `ab57jr`, `8qs4rb`, `yez18h`, `de5427`. The objectives map also had three rows (19, 38, 41) with no reason; each now has one.
   - One failure remains, in wave6-mission-values-requirements row 50: `kzpkr3` has 16 children, against a bound of about 12. The group is guarded, so only Bob can change it (see 11).
8. **Held addresses (spec 02).** The two sides:
   - Earlier, Bob: 26 Sep 2026 (K102, the capture requests module's purpose, "a public address under the question") and 6 Oct (K1880, capture is delegated to the system).
   - Later, a delegated session: 7 Oct (K1899, R49, held addresses only).

   This is a later delegated entry over Bob's ruling, so the recency screen does not settle it. `rf0e22` was made provisional (`cz5nxxyrh`, with a note and a source row for spec 02's Corrections row). **Challenge `q5qzevpj5`** recommends the later side. The notes in maps 02 and 11 (rule 7) record it.
9. **Map 12, `v32q5h`.** "group" there is the step's verb ("group into sets of reasons"), not people, so it was not made "team". The step labels were set as code spans instead (`c2zmbb88n`). **Map storage-and-platform.** Added a process row for HARVEST-MAP §7, plus rows for §1 and §3-6, which the full check also requires. Those sections are mapped in `harvest-map.tsv`.
10. **Interest checks (`7a88x9`).** Bob's rulings leave the default undecided. Item 145 waits for "one default for people and money", and item 149 aligned only patterns. Raised **question `qbghr1h3r`**, recommending off until a member taking part switches a check on.
11. **`kzpkr3`.** Not edited. Its preamble still reads true: there are fifteen design requirements, and the sixteenth child, `pc29b0`, is an open point about requirement 15 (`jwxktq`), not a sixteenth requirement. Moving `pc29b0` under `jwxktq` would make the count and the wording agree and clear the bound in 7, but only Bob can make that change.

**Checks** (the full check unless marked partial): map and canon agree for 02, 07, 08a, 11, 12, 16, storage-and-platform, ux-journeys-and-wizards (partial), wave6-objectives-priorities-engineering (partial), wave6-doctrine (partial). wave6-mission-values-requirements (partial) fails only on the bound noted in 7.

The canon was slow to answer and sometimes refused under load. The checks were run with a copy of `check.mjs` that retries a failed canon call and makes no other change.

## Verification

1. **No map: fixed.** `map/wave7-leftovers.tsv` written, one row per leftover with its keys, changes and question ids; `check.mjs --partial` prints "map and canon agree".
2. **`3r3zkk` still settled: raised (`qtcgdkhx8`).** Its capture-request route states the delegated held-address rule; made provisional with a note and an OPEN-QUESTIONS part 4 source row (`cc35jdstp`); the challenge defers to `q5qzevpj5`.
3. **`fz5105`, `rrsk3k` missed: fixed in the map.** Already provisional under `c6tn82bb1` / `qs8c7ke37` (fix-s6oq); the map's held-address row now names them and those changes.
4. **D320 under a stale disposition: fixed in this map, rest for the coordinator.** The row here is `process`, unresolvable as a product ruling (its only other use cites a process rule). The stale row is in `wave6-doctrine.tsv` row 44 (not the objectives map); it is outside this fixer's files and should be set to `process`.
5. **Stale notes for `qryvvg`, `4abrf4`: real, for the coordinator.** Both are in `wave6-mission-values-requirements.tsv` (rows 5, 15); `4abrf4` is settled under item 159 and `c5hq8r6z3` is approved. Outside this fixer's files; recorded in the map's row 7.
