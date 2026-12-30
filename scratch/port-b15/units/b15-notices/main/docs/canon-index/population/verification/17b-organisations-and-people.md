# Verification: spec 17b, Organisations and people

**Verdict:** faithful on the whole (184 rows, every numbered rule and section mapped, the check prints "map and canon agree"); four defects, all in same-as rows whose keys do not carry the whole source unit.

## Findings

**1. Rule 101: same-as key narrows the roles.**
- Map row: `rule 101`, same-as `da63c0`.
- Source: "A person outside any official, professional or public role is identified only where their documented act, tie or interest bears on the finding."
- Entry `da63c0`: "Publication names a person outside a public role only where their documented act, tie or interest bears on a finding."
- Wrong: the source restricts only persons outside all three roles (official, professional, public); the entry restricts everyone outside a public role, so a person acting in a professional role (counsel, an auditor) falls under the narrow test in the canon but not in the source. The foundation's `35wj4m` says "outside any role", agreeing with the source. The row's note discusses Investigation §9 but not this difference.

**2. Rule 108: the same-as half is not in the keys, and that key narrows the protection.**
- Map row: `rule 108`, entered `1rd2xv`; note: "the published-text and whistleblower sentences are same-as yvg4gd (spec 16)".
- Source: "Published text names them only with their consent or where rules 99 to 102 allow. A source or whistleblower stays protected."
- Entry `yvg4gd`: "... A whistleblower who is a source stays protected."
- Wrong: (a) `yvg4gd` is not in the row's keys column, so the map does not record which key carries these sentences (the check cannot see it); (b) the source protects a source *or* a whistleblower; the entry protects only a whistleblower who is a source. A source is covered by `0x2dz0`, but a whistleblower who is not a source has no entry protecting them.

**3. Who does what, the assistant: "at a member's request" is dropped.**
- Map row: `Who does what` / `The assistant, where enabled`, same-as `ab57jr,qgp0q3,02pqdd`.
- Source: "Proposes people, roles and lines, labelled, at a member's request. It never explores a person on its own."
- Entries: `ab57jr` (machine words labelled until a member keeps them), `qgp0q3` (never explores a person on its own), `02pqdd` (gathers only once tied).
- Wrong: none of the keys says the assistant proposes people, roles and lines only at a member's request; a search of the canon ("assistant proposes request") found no other entry that does. The condition is lost.

**4. Settled and open, "a line's grade": the reconciling clause is lost.**
- Map row: `Settled and open` / `Most recent: a line's grade`, same-as `xw2sj3,fxhp1g,xndp3h`.
- Source: "A connection's one letter (spec 06) is the weaker end's, held as the first part, each end in the second."
- Entries: `xw2sj3` (two parts, not axes of strength; strength's three axes), `fxhp1g` (a connection takes the weaker end's letter, each end's grade beside it), `xndp3h` (three axes).
- Wrong: no key says how spec 06's one letter sits in the two-part grade (held as the first part, each end's resolution in the second). That is the settled point that reconciles the "one letter" and "two-part" forms; without it the two entries stand side by side unreconciled.

## Inferred rather than confirmed

- Source rows (`canon show` does not print them) were not inspected; that dates, ruling ids and attributions are confined to source rows is inferred from bodies, titles and whys, which carry none.
- Rule 86 / `z2ac1w` ("government sites are also read automatically") beside `fxff9d` ("no government site is read unless standing intent names it"): taken as compatible, as the row's note says (automatic reading, scheduled by standing intent), not as a contradiction; the open gap `pvcbj7` covers scheduling.
- Rule 36 (`gadwf3`) entered settled as a delegated extension of a ruling of Bob's: accepted on the note's reading that it extends rather than overrides; the earlier ruling (K1443) was not read.
- Rule 42 "member or user" against `z76t7x` "member": "user" occurs only once in the spec and nowhere else in the specs, so taken as a synonym, as the note says.
- Entity same-as `scf38y`: the source's "It has aliases" is not in `scf38y` but is carried by `me5rsg` and the group "Aliases and declared relations" (`kf1cjd`); not reported.
- Why it matters: Bob's quote "If somebody signed an order that was against a stated policy or law, then that's very important fact" is not visibly carried by any listed key's why; taken as covered by the construct's why on accountability for the person who acted.
- Shared-rule keys for rules 1 to 11 match those `17-shared.tsv` gives them.
