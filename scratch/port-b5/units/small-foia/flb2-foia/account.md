flb2-foia: nep78n9wa mended, committed on claude/sm-b2-foia (067e1ef30, 8e46d15f8); not pushed, no pull request opened. It stands on claude/sm-b2-p (900), which lands first; origin/main was not merged in.

DONE (package found/jurisdictions only; edge/words needed nothing)
- A request to a federal agency is its own kind, federal_records_request (tier 1, shape "records_request"): FOIA alone, both FOIA deadlines, its own guide, a request letter and an appeal letter, evidence. Its venue and receipt are undetermined, each with its reason and citation; nobody is sent to the City's portal.
- records_request: each records law now says whom it binds (binds). CPRA: state, county, city, district (Gov. Code 7920.510, .525(a), .540; not the Legislature or courts). Sunshine: city alone. The portal with its receipt rule and the 3-day deadline are the city's alone (bodies). So State and County: CPRA, 10 calendar days + 14; City: that and Sunshine's 3 business days; federal: 20 working days + 10, for a request and for an appeal.
- Statute read today (5 U.S.C. 552, 551(1), 6103(a), uscode.house.gov). Mended: the appeal deadline lacked the 10-day extension ((a)(6)(B)(i) covers both clauses). The guide now tells the 90 days at least to appeal, when the time starts (the 10-day limit) and tolling. The FOIA law and deadlines carry today's reading as basis, so they fall due for re-reading 2027-12-26. Days left out: federal legal public holidays, the profile's list as it was.
- The like in the same profile, mended: the City's special-meeting rules (city), Brown Act times (county, city, district), claims against a public entity (state and local) had nothing on whose body they hold for; each says it now. The test profile and every-place.ts have no such case.
- validate refuses wrong pairings.

CONTRACT CHANGES
- Profile: comment alone (binds, bodies, shape records_request, undetermined venue and receipt).
- ProfileFaultCode: new code laws_apart; level_unknown's comment widened. ConflictCode: comment.
- "Must act" is on docs/engineering/slices/port/owed/flb2-foia.md. The dry run raises four notices, all on Profile:
  slice/action-keeping (own and evidenceSeeking from shape), slice/action-dates (leave out a rule for another level), slice/action (venue and laws by level), found/civil-time (the venue's cutoff and receipt only for its bodies).

WHAT STAYS WRONG UNTIL THEY ACT
- Federal: until action-keeping answers own from shape, slice/action refuses every stage of the new kind, and action-dates counts an appeal's decision from the request. The flaw is mended for members only then.
- County or State: action-dates still proposes Sunshine's 3 days, and civil-time still applies the City's receipt rule, as both did before.

NOTICES: nep78n9wa taken. nwjgwyrq1 and nbcp6gg6e on this package are 900's.

DECISIONS (technical)
- A second kind, not levels within one: users key laws, stages, venue, receipt, deadlines and guide by kind, and a federal agency has no level in any profile. Cost: a member picks the right kind.
- City against County/State by level fields, not a third kind: one rule (records_response) serves both, and calendar finds rules by key alone. Cost: users must read bodies.
- The time to appeal is in the guide, not a deadline: the agency's head sets it, the Act only its least. Cost: no date is proposed; the member states the one in the determination.
- The start of a federal request's time can be up to 10 days after first receipt; the date is counted from the receipt recorded, and the reason stands on the venue. Cost: it may show early.
- Two federal letters were written, which the task didn't name: tier 1 has a template (372vkk) and the CPRA letters are wrong there. No lawyer has reviewed them, and they carry the label.
- A law's window must be of a request that names the law only where some request does: an existing test needs the looser case.

TESTS: new test/whose-body.test.ts (four levels; refusals). Rows changed in seven files where the kind or the re-read basis changed; one control in federal-records-law.test.ts, that records_request may name FOIA, is gone, since that is now refused. pnpm check packages/found/jurisdictions passes, biome clean. Users' tests that read these entries pass: civil-time worked and rules, kernel/instance place-lists, answer-check guides.

SOURCES: leginfo.legislature.ca.gov (section pages) refused the program with 403 on each of 7 sections; not sent again. Read instead in the Legislature's bulk file on downloads.leginfo, which the profile already cites. Sunshine was read in the City's 2020 copy; whether it has changed since was not checked.

QUESTIONS FOR BOB: none.
