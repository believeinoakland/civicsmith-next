Nobody whom a member's signed account of a document names is held to a recorded basis, though the published case prints that account.

`namedWithoutBasis` (`src/persons.ts`), by which `person_without_basis` looks for people named without a basis, takes of a document only what `SAID_OF_A_DOCUMENT` lists. The words of a signed account (`materials[].attestations[].signed.statement`) aren't there. What a member observed, which the case carries whole and in their words, isn't looked through either.

Example: Ann signs "I photographed this at the counter; Dana Ruiz let me in." Dana Ruiz isn't among the people that the case gives a basis for. The case prints the account, and nobody is told.

What it breaks: `277yj4` (every person a case names has a recorded basis, checked before publication) and `0pq0q9` (the check covers every place a case names someone, authored statements among them).

What to do: look through the signed account as the case's other words are. `isMembersText` of `slice/case-judging` already calls it a member's, and by it a document's other fields come along without a list written by hand. The owners then give the person a basis, or the member signs another account. Whether an observation's words are "a place a case names someone" or a document that stands as it is, the entries don't say: ask that before building it.

Read in the code of claude/br-material; it was so before that unit too. Nothing was run.
