# `b6-docket`: what waits on a case's docket, and a filing whose words are gone

Mends `n5d9tr7mw` and `n0tw934wq`.

## Met

- `slice/docket-inbox`: `sentToCase` answers what was sent to one case's docket and waits, a page at a time, by `itemsWaiting` of `intake/inbox`.
- `slice/docket`: `FilingShown` gives the case and the edition always, and `kept` once the words were expunged.
- `ui/case`: Docket uses both, reads no JSON of another package's, and states an expunged filing anew on its own page.

## Must act

- `slice/docket` `FilingShown`, `filings`, `readFiling`, `FilingKept` -> none: fields are added, and `ui/case` shows them.
- `slice/docket` * -> none: comments.
- `slice/docket-inbox` * -> none: `sentToCase` and `SentWaiting` are added, and `ui/case` uses them.
