# flb2-foia: a records request goes by whose body is asked

Mends the flaw notice `nep78n9wa` (`Profile` of `found/jurisdictions`), for `70tr0q` and `3c0nw4`.

- `found/jurisdictions`, the profile of Oakland and Alameda: a request to a federal agency is a kind of its own, `federal_records_request`, under the Freedom of Information Act alone, with its two deadlines, its guide, a request and an appeal to start from, and a venue and a receipt that are undetermined, each with its reason. `records_request` is for a state or local body, and tells nothing of a federal one.
- `found/jurisdictions`: a records law says whom it binds (`binds`), and a venue and a deadline whose body they are for (`bodies`), by level. The Public Records Act binds state and local agencies (Gov. Code §§ 7920.510, 7920.525(a), 7920.540), so a state agency's request stands under it alone; the Sunshine Ordinance, its three days, the City's portal and the City's rule on receipt are the City's alone. `validate` refuses laws, venues and deadlines paired across bodies (`laws_apart`).
- `found/jurisdictions`, the like in the same profile, mended: the City's own notice of special meetings, the Brown Act's times and those for claims against a public entity were given with nothing on whose body they hold for; each says it now. The Brown Act's are a local body's, never the state's.
- `found/jurisdictions`, mended by the statute as read on 26 December 2026: an appeal's 20 working days can be extended by 10 as a request's can (5 U.S.C. § 552(a)(6)(B)(i)), which the profile left out; the guide says that the time to appeal is at least 90 days, when the agency's time starts and when it stands still.
- `found/jurisdictions`, the time to appeal is in the guide and in no deadline: the head of each agency sets it, and the Act only its least. *Cost:* no date is proposed for it, and a member states the one that the determination gives.

## Must act

- `found/jurisdictions` `Profile` -> `slice/action-keeping`: answer `own: "records_request"` from `kindNow`, and `evidenceSeeking` with it, for a kind whose `shape` is `records_request`. Until then a request to a federal agency has no stages in `slice/action`, and `slice/action-dates` counts the decision of its appeal from the request.
- `found/jurisdictions` `Profile` -> `slice/action-dates`: leave out a rule's date where the rule's `bodies` don't have the level that the profile's `counterparties` give the office spoken to; where they give none, propose it as now. Its tests need not rewrite the laws of a profile to reach an appeal's date: `federal_records_request` has it.
- `found/jurisdictions` `Profile` -> `slice/action`: a kind's venue is shown for an office only where the venue's `bodies` have that office's level, or it states none; a law offered for an action is one that binds the office's level, by the law's `binds`.
- `found/jurisdictions` `Profile` -> `found/civil-time`: use a venue's cutoff and receipt rule only where its `bodies` have the level of the office counted for, or it states none; with an office of another level, count from the day given. Until then a request to the County that arrives on a Saturday is counted by the City's rule. Where `receipt` is `undetermined`, say so in the trace with its reason.
- `found/jurisdictions` `ProfileFaultCode`, `ConflictCode` -> none: one fault more, `laws_apart`, and clearer words.
