# flb2-foia: a records request goes by whose body is asked

Mends the flaw notice `nep78n9wa` (`Profile` of `found/jurisdictions`), for `70tr0q` and `3c0nw4`.

- `found/jurisdictions`, the profile of Oakland and Alameda: a request to a federal agency is a kind of its own, `federal_records_request`, under the Freedom of Information Act alone, with its two deadlines, its guide, a request and an appeal to start from, and a venue that is undetermined, with its reason. `records_request` is for a state or local body, and tells nothing of a federal one.
- `found/jurisdictions`: a records law says whom it binds (`binds`), and a venue and a deadline whose body they are for (`bodies`), by level. The Public Records Act binds state and local agencies (Gov. Code §§ 7920.510, 7920.525(a), 7920.540), so a state agency's request stands under it alone; the Sunshine Ordinance, its three days, the City's portal and the City's rule on receipt are the City's alone. The court of a petition for records is the local bodies' alone: a state agency's records may be in another county (§ 7923.100).
- `found/jurisdictions`: a kind that names a records law must have all of that said, and `validate` refuses laws, venues and deadlines paired across bodies, a law's own window for a body it doesn't bind among them (`laws_apart`). Where profiles combined give a kind two laws that bind no body in common, the view withholds its laws and tells each profile's.
- `found/jurisdictions`: a deadline whose count may start later than the receipt it is counted from says so (`start_delay`). The answer to a first federal request has it: up to 10 days (5 U.S.C. § 552(a)(6)(A)). The decision of an appeal has none: its days run from receipt.
- `found/jurisdictions`: the two federal deadlines leave out the holidays that 5 U.S.C. § 6103(a) names, the "legal public holidays" of the Act. The Friday or Monday that staff have off for one on a weekend, a legal holiday only for pay and leave (§ 6103(b)), is on a list of its own, `federal_observed`, counted beside the law's date as the City's days are for the Public Records Act. So a request received on 12 June 2026 is due on 13 July, and by the days kept on 14 July.
- `found/jurisdictions`, the like in the same profile, mended: the City's own notice of special meetings, the Brown Act's times and those for claims against a public entity were given with nothing on whose body they hold for; each says it now. The Brown Act's are a local body's, never the state's.
- `found/jurisdictions`, mended by the statute as read on 26 December 2026: an appeal's 20 working days can be extended by 10 as a request's can (5 U.S.C. § 552(a)(6)(B)(i)), which the profile left out; the guide says that the time to appeal is at least 90 days, when the agency's time starts and when it stands still.
- `found/jurisdictions`, the time to appeal is in the guide and in no deadline: the head of each agency sets it, and the Act only its least. A member states the date that the determination gives.
- `found/jurisdictions`: the Sunshine Ordinance was read in the copy the City published in 2020, and whom it binds says so.

## Must act

- `found/jurisdictions` `Profile` -> `slice/plan-replies`: a venue may have `undetermined`, the reason in words, in place of `name` and `how` (`federal_records_request` has it): `LegalBeside.venues`, which promises both as words, gives such a venue its reason instead, and each venue the bodies it is for.
- `found/jurisdictions` `ProfileFaultCode`, `ConflictCode` -> none: one fault more, `laws_apart`, and clearer words.
