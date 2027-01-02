A case can name somebody in no public role with nothing that shows why.

`SHOWN` (`src/checks.ts`) lists the bases of which the case itself has to show something: act, position, tie, interest. `private_party` isn't among them, and `person_without_basis` of `slice/case-checks` (`src/checks.ts`, `isBorneOut`) passes it as it passes consent and prior publication. So an entry "Jane Doe, a private party", with an empty list of cites, passes both, and the case is published with her name.

What it breaks: `da63c0` and `q9592d`, by which such a person is named only where their documented act, tie or interest bears on a finding. `277yj4` lists "a private party" among the bases, which says what kind of person it is, and doesn't lift the other two.

What has to change: `private_party` needs at least one cite that the case resolves, in both places; and the comment of `NamedPerson` (`slice/case-document`) says so. `tool/case-checker` takes it from here.

Part 4 of `docs/engineering/slices/contracts/case-people-answers.md` mends it. Read in the code of `main` and of claude/br-6b2; nothing was run.
