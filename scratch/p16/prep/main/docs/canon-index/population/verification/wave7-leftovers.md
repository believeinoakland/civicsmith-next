# Verification: wave 7, leftovers

Blind, read-only. Source: the leftovers in `docs/harvest/HANDOFF.md` "Now" (wave 7 bullet list), the maps the worker changed (02, 07, 08a, 11, 16, storage-and-platform, the three wave 6 maps), canon history on the keys (changes by `leftovers`), and the questions it raised (`q5qzevpj5`, `qbghr1h3r`). The worker's report was not read.

## Findings

1. **No map. Ruling: all eleven leftovers. Key: none.** `docs/canon-index/population/map/wave7-leftovers.tsv` does not exist ("No such file or directory"). The brief requires "Map: `docs/canon-index/population/map/wave7-<label>.tsv`" listing every unit read. The leftovers' outcomes are recorded only in the notes of other maps, and three items (the wizard steps, `9ybv8j`, `7a88x9`) are in no map. Fix: write the map, one row per leftover, with its keys and its change or question id (wizard steps: c6znf9gek, cc4wj3e95, cpt7r8e9c, cbthsh21z, cqsqanspw, cc8ae5k6c, cpjqt246e, cepja02tc, cadng49gs; `9ybv8j`: c2s9egy9e; `da63c0`: cz11kykk0; `jkdhqp`: cvtmtdcw1; `v32q5h`: c2zmbb88n; `rf0e22`: cz5nxxyrh and q5qzevpj5; `7a88x9`: qbghr1h3r). Then run the check with `--partial`.

2. **Held-address contradiction: an entry still settled. Ruling: K1899 (BOB #128, delegated) over K102 and K1880 (Bob). Key: `3r3zkk` (The routes by which a document arrives).** Its body says "Fetch for a capture request: the assistant asks, for an address the record already holds; the system fetches." It is `settled`, while `rf0e22`, `fz5105` and `rrsk3k`, which state the same rule, are provisional under q5qzevpj5 / qs8c7ke37. Fix: make `3r3zkk` provisional with a note naming the delegated narrowing, and add it to qs8c7ke37 (or a challenge pointing at q5qzevpj5) so Bob's answer settles it too.

3. **Held-address contradiction: siblings missed by the worker. Same ruling. Keys: `fz5105`, `rrsk3k`.** The worker made only `rf0e22` provisional (cz5nxxyrh). `fz5105` ("A capture it requests acts only on an address the store already holds") and `rrsk3k` were left settled; another worker caught them afterwards (c6tn82bb1, challenge qs8c7ke37, by fix-s6oq). Now resolved; recorded so the leftovers map (finding 1) names those keys and that change rather than claiming the leftover was closed by cz5nxxyrh alone.

4. **D320 left unresolved under a stale disposition. Ruling: "one quantity under one name (D320)". Key: none.** `wave6-objectives-priorities-engineering.tsv` keeps `later-wave` and ends "Left for wave 5 (architecture) and flagged for the coordinator". Wave 5 is done and wave 7 is the last. The worker's own search found that the phrase's only other use cites "BOB.md rule 7", a process rule (`BIO_Declared_Bias_v0_1.md` line 543: "one quantity under one name, never a proposed sha beside a later projection's hash (BOB.md rule 7)"). Fix: give the row a final disposition, `process` on that evidence or an explicit "unresolvable; for Bob" in the handoff, and drop "Left for wave 5".

5. **Stale notes in the wave 6 maps (nit). Keys: `qryvvg`, `4abrf4`.** The `qryvvg` row's note still reads "group: pending c5hq8r6z3: The origin, kept as reasoning". The preamble row (`4abrf4`) still says "entered provisional ... challenge q6sgxfx55", but `4abrf4` is now `mission · settled` (item 159, approved). Fix: update both notes to the resolved state.

## Checked and found sound

- **Wizard steps.** Every step key of the ten wizards in `ux-journeys-and-wizards.tsv` was checked with `canon sources`. Only Start and send's own keys (8jszq4, 6pgppp, w13n5m, rrq204, 2knfk9, cd2dxv, w0ac30, ek4ezv) still name WIZ-a8c349d7d71b6bb0, which is correct. Set up and claim's rows carry no id.
- **`da63c0`** (cz11kykk0). The body now matches K1483 (Bob, 5 Oct: "a person outside any official, professional or public role only where their documented act, tie or interest bears on it") and q9592d. No condition is lost, no id or name is in the body, and the edit has a note.
- **`t685k9`.** It already carries spec 07 rule 18; the map now lists it.
- **`jkdhqp`.** It now carries spec 16 rule 9 (cvtmtdcw1). Leaving `pb1xbd` out is sound: rule 9 says nothing about laws.
- **`9ybv8j`.** The unmarked §8.1 row is removed (c2s9egy9e) and the "(superseded)" row stays.
- **`v32q5h`.** Only the formatting changed (step labels became code spans), and the edit has a note. Map 12 and storage-and-platform both print "map and canon agree" (as do 08a and 16).
- **`rf0e22` / q5qzevpj5.** The challenge follows the brief's layout: both sides quoted and dated, what each choice means, and a recommendation. The quotes were checked against K102 (capture-requests.md purpose line), K1880 (Bob's words) and K1899. Attribution is right: K1899 is BOB #128's ("T35 plan, BOB's"), a delegated session, not Bob.
- **`7a88x9` / qbghr1h3r.** Items 145 and 149 are quoted correctly ("If you prefer one default for people and money alike, say which, and the interest checks entry will follow"). The question has a recommendation, and no entry was changed without Bob.
- **The wave 6 pending rows.** All resolved to keys. The titles were checked for 23 keys (72xg7m, nzhmby, 6ge3qs, qryvvg, y3a9s6, 1b0qw4, 3y2n41, 4abrf4, z05hrr, fyk4qr, hf2a4d, 7xe1tw, z9m9x6, 70jx38, ee8wqe, 9spyw0, yt098k, gk3fwm, nkmh8z, 12cqhc, pnhkh1, 13m135, bw8g24), and each matches the row it replaces.
- **The storage-and-platform §7 row.** Added as `process`, with "mapped in map/harvest-map.tsv".

## Sampled

There were fewer than 25 entered rows, so all of them were checked. Keys read with show, sources and history: rf0e22, fz5105, rrsk3k, 3r3zkk, 1g9bz7, t685k9, da63c0, jkdhqp, 9ybv8j, v32q5h, 7a88x9, and the ten wizards' step keys (about 90). Rulings read in the old repository: K102, K1483, K1880, K1897-K1899, capture-requests R2/R49. Bob's attributions found: K102, K1483, K1880, items 145, 149 and 159. Delegated: K1899.
