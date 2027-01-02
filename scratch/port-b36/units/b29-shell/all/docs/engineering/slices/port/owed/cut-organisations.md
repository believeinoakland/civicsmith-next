# `cut-organisations`: `substrate/organisations` in two, with `substrate/organisation-forms` beneath it

By [`organisation-forms.md`](../../splits/organisation-forms.md). 76 types went by a script, which shows each of the 165 items in one contract, word for word. The contracts came to 71,599 bytes (`substrate/organisations`) and 34,504 (`substrate/organisation-forms`).

## Must act

- `substrate/organisations` * -> none: every item is as it was, 75 of them passed on from `substrate/organisation-forms`. The 76th type that went, `CandidateNamed`, was never exported.
