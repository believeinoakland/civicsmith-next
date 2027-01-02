# Findings on 6a685cd53, 140197a8f, 364e1cbd7 (written before body.md and left.md were read)
1. FLAW, silent denial. Words exact, citation without a number of the list's own ("Cal. Gov. Code § 54954.2" for the list's "§ 54954.2(a)(1)"; "the Brown Act") -> `none`, the same as "no list published". The team isn't told why. The same where several lists have the words. Mend: a citation may stop at the section; any other mismatch is told (`other_citation`, with the lists).
2. FLAW, another city's text. "Marlow Code § 4-21" holds the digits 21, so it finds P.E.B.L. § 21; so does "§ 21A". Mend: a section's number is compared whole.
3. FLAW, a PDF's joined letters ("oﬃcer") make another wording. phrases.ts of rule-questions folds them; this doesn't. Mend.
4. `other_wording` only for a citation written exactly as the list's. Mend: also where the code is named alike and the section is the same.
5. FLAW, plain accusations missed: "is not following its own policy", "has not been following the law", "hasn't been complying", "has not been in compliance", "the rule was ignored", "is broken every year", "the rules are not being followed", "not in accordance with the charter", "not consistent with state law", and a rule named by section ("did not follow § 2.20.080", "contrary to § 21", "broke Section 5").
6. Harmless ones stopped: "failed to appear", "failure to appear", "failed to agree on a date", "could not keep order", "red light violations".
7. Two versions: an older copy reads a newer list as `not_known`, a copy with the newer reads the older as `corrected` with each change. As the contract says; the caller can see that the version named is above its own. No change.
8. Correction chain, digests, validate, union of profiles, samples of the two lists: right as far as read. readList over every shipped list stands in rule-questions' tests.

# Second reading: 6dff20d2c, 0a24c22a9, 51b258a36 (all mended, each with a test)
1. FALSE "NOT FOLLOWED": the contracts list looked for a vote, and for an emergency order, in the 12 months before the signing alone, and the rule sets no such bound: one voted 13 months before read as no vote. Now nine years, past the bylaw's making.
2. FALSE "NOT FOLLOWED": "not exceeding" alone named the contract's amount, so an insurance's "sum not exceeding £1,000,000" could put a £48,000 contract over the limit. Now "pay a sum not exceeding".
3. WRONG PLACE: a body seeded from another place's profile was taken by its name alone.
4. WRONG BODY: a `whose` that names a part ("Finance Department") matched any place's of that name. Now only beside its city.
5. WRONG PLACE: any profile in the view could say whose a list is. Now its own place's alone. (`validate` can't refuse it: tests copy a profile under another id.)
6. WRONG CITATION: "Bylaw 21, § 9" found § 21; "§ 54954.2, subdivision b" and "§ 54954.2.b" found (a)(1).
7. Missed accusations: "the law is being broken"; "never kept the records law" (let through by the exception for records).
No date is asked of the lookup: the list's own days (`stood`) are held against the act's in found/rule-questions, and can only take an outcome away.
