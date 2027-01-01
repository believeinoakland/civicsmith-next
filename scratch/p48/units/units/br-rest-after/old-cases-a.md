# The older cases against 1396's joined head, half A: packages/slice and the test worlds it uses
By reading alone; no test ran. Head read: 781b992ce2.

## Sure failures, mended in the test (commit 22f40c297f)
1. slice/determinations test/workers/event-withdrawn-joined.cases.ts, "one joined to another after it was withdrawn ...": the world's clock stood still between the determination and Bo's withdrawal, and `tellsOfAct` (src/spelling.ts) takes what was made in that same instant as made since, so `act.event` read null to Bo. A second passes now. The code is right: a real withdrawal comes later. Sure but for one thing: I read that nothing in between moves the clock; if something does, the second is harmless.
2. slice/review-copies test/workers/copies.cases.ts, "a reader is handed where what is stated against an office stands ...": a made-up act without `named`, past its type (`evidence`), which `officeCalled` (slice/case-document src/determinations.ts) reads now through `againstOfficePlaces`: a TypeError. It has `named` now. slice/review-copies isn't in left.md's list by changed code: its suite is due by the contract of slice/case-document.

## Looked at, by each behavior that changes
Read whole or at the lines that reach the change; nothing else found to fail.
- An event withdrawn: every older case with `withdrawEvent` in slice (determinations, breach-effects, filings, action-keeping, plans, success-records, case-checks; project-journal and reevaluation rest on no determination). All but the one above let a second pass first.
- `newer_edition_*`, `causes`, `told`, `line`: every test that reads these feeds picks fields, none compares a whole answer.
- success-records: moved, outcomes-over, for-cases, why-out, ended, uncarried, undone-unseen, cause-undone, look-not-told, event-withdrawn, withdrawn-holds, withdrawn-since, and the helper given.ts, held against src/moved.ts, over.ts, for-cases.ts, withdrawn.ts. The rest of that folder only by search.
- escalation (already_escalated, breach_ended), action, filings (calledOutside, rulesToldOtherwise), counsel-packets: no older case of action, filings or counsel-packets links a cure; whole answers of none hold the new fields.
- case-checks (way-went, after, outcome-over, stand-ins in world.ts), case-preparation (`rules` stands only where there are some, so the whole `state` compared holds), case-document (figure-typed, evidence, rules), case-judging (counts).
- Every made-up act in slice's tests and the worlds, for `named.office.numbers`.
- docket-signing (owed, family, meant, deleting, preparing, accusing), docket-inbox filing, docket (publishing, contacts, expunging, sent-here), public-docket: `unread`, `messages`, `holds`, `bytes`, `noWords`, `isUnread`. Each place that starts slice/docket-signing and prepares a response has the inbox.
- registers, import, import-arrivals: `act` in the feeds; renditions: `uncoverable`, `unseen`, `clean-3`.

## Less sure, left as they are
- success-records whole.cases.ts: only its expectations on `state` and `moved` were looked at, not its course.
- Cases found by search and not followed step by step: success-records choosing, act-told, outcomes; plans and plan-replies but cure-withdrawn; litigation-holds; case-signing.
- Nobody but me has read the two mends.
