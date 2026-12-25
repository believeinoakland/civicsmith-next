# rw-2: a reason kept in entities, contracts, norm-binding or judgments begins with no web address

## Met

- `substrate/entities` (`nwky52gwc`), `substrate/norm-binding` (`nrw7nje68`), `substrate/judgments` (`nkknwx6b0`), and `substrate/contracts`, which had the same flaw and no notice: every act that keeps a member's reason refuses one that begins with a web address (`text_malformed`), by each package's one `memberReason`. A proposal set aside in norm-binding refuses one too, before the proposal is looked for.
- `substrate/norm-binding`: a `why`, or a relation's reason, that a member gives where they propose, or edits where they take a proposal up, is refused alike. The assistant's own is taken, unchanged in an edit too.
- `substrate/entities`: two reasons under other names, which the notice doesn't name, are refused alike, since each is the words that the screens give as the act's own reason: the justification of a declared relation (`declareRelation`, "Why you say so") and the basis of a testimony (`testify`, "How you know").
- `edge/words`: `REASON_TEXT_MALFORMED` is the words of entities and contracts too.

## Must act

- `substrate/entities` `TextMalformed` -> `slice/contradiction`: `concludeCandidate` reports a wrong subject with the claim concluded as the reason (`reportSubject` in `src/questions.ts`, by `reportWrongResolution`) and drops the answer. A claim may begin with a web address, and such a reason is now refused, so the wrong subject would go unreported and nobody be told. Put a word of the program's before such a claim, say so in the contract, and don't drop a refusal unseen. After `claude/w8-question-family`, which changes the package now, has landed. Every other user passes the refusal on, or shows it by its code, and its words are in step.
- `substrate/contracts` `TextMalformed` -> none: as above.
- `substrate/norm-binding` `setAsideNormsProposal`, `proposeToNorms` -> none: their users show the refusal by its code, whose words name the cause already.

The same path of a member's own `why` stands open in `substrate/obligations`, `proposeToObligations`: a notice of its own, `nm1cw6qp9`, to be mended with `nrh3zb8ea`.
