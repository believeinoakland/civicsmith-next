# Blind check of slice/case-judging (HEAD e2d82b52)

V1 | defect | packages/slice/case-judging/src/sentences.ts:12-19, 86-107 (PASSED_OVER, IRREGULAR, placeOf)
A denial in the claim's own words is missed when its tense brings another auxiliary. `is/was/has been`, `has/have/had` are not one stem and are not passed over, so the claim's stems no longer stand together. Probe: claim "The board voted on the lease": "The board did not vote on the lease" is contradicted, "The board has not voted on the lease" and "The board had not voted on the lease" give no fault. Claim "The lease was approved without a vote": "was approved with a vote" is contradicted, "is/has been approved with a vote" gives no fault. "The fees were waived" / "The fees are not waived": no fault. "The board had a quorum" / "did not have a quorum": no fault.
Breaks: contract.ts `SentenceContradicted` ("told where the sentence uses the claim's own words, in any tense"); x4f8n3.

V2 | defect | packages/slice/case-judging/src/stated.ts DATES y3/y4 (`(?<y3>\d{4})`), used by src/hour.ts timesBeside
A four-digit time after a day with no year is read as its year. Probe: exclusion "It came that Saturday, March 9th, 1430 hours." with the letter of March 9, 2024: no `hour_told`. The day is read as 1430-03-09, so no day of the material is seen. "March 9 at 14.30" is found.
Breaks: `hour_told` (such a day with a time of day beside it); tk2hrm.

V3 | gap | packages/slice/case-judging/src/hour.ts IN_WORDS (about line 160) and stated.ts h11
Common ways of giving a time of day beside the day are not told: "March 9, 2024 at 2 in the afternoon", "at two on March 9, 2024", "the morning of March 9, 2024" (which narrows the hour): no `hour_told`. "2:30 p.m.", "noon", "half past two" are found.
Breaks: `hour_told` ("Something tells the hour ... or narrows it"; "a day with a time of day beside it"); tk2hrm.

V4 | gap | packages/slice/case-judging/src/hour.ts ownOf (about line 315)
Words of the team's own that are neither judged nor listed among what only a reader can judge. Probe: "March 9, 2024 at 2:30 p.m." put in each text of `everyForm()`: nothing is found in `lens.statements[].justification` (a reason, which the contract lists), `chain[].falsifier.stated` (with acceptedAt that day), `calculations[].methodNote` and its parts, `determinations[].norms[].binding.because` and `inForce.because`, `chain[].legs[].standard.binding.because`, `accepted.missing[]` and `openIssues[]`, `materials[].author.basis` of a named source's document.
Breaks: `hour_told` (the team's own words "of what it did and chose ... a reason"; the closed list of what is not judged has none of these); tk2hrm.

V5 | standard | stale statements of where the checks and the case file are, made false by this change
packages/tool/case-checker/CLAUDE.md:31 (what each check says is `slice/case-document`'s), :44 (the reading for passages), :48; packages/tool/case-checker/src/specification.ts:2; packages/tool/case-checker/contract.ts:844 (`slice/case-document`'s `recordsNamed`), :906; packages/slice/determinations/contract.ts:479 (`determination_overstated` of `slice/case-document`); packages/slice/filings/contract.ts:843 (`slice/case-document`'s `checkSentences`); packages/slice/publication/contract.ts:1509 (`recordsNamed`); packages/slice/case-preparation/contract.ts:11 (the checks anybody can run), :703 (`CheckFault`); packages/slice/inquiry/src/earned.ts:613 (how a case file is laid out). None of these items is in slice/case-document any more.
Breaks: xh1y8s (the comment stands on its own, a user reads single items); BUILDERS.md rules 6 and 7 (mended, or a notice raised).

Checked and sound: contract.ts is the paper word for word but for the bindings; the case family's last paper is out; slice/case-document promises and holds nothing of the checks; the package keys; the words moved unchanged; JUDGED is a full Record over MomentPath; every check has a function; paths (leaving the file, other spellings), a manifest sound, with a file too many, too few, changed, out of order, twice, in no part, or of another team; figures, dates, signs, shares, quotations and names held and not held; no state between requests, no clock, no randomness.

# From the account

A1 | gap | docs/engineering/slices/port/owed/w2-case-judging.md, "Must act"
It names three comments and then says `slice/case-document` * -> none. The merge raises notices only to those named, so these stay false with nobody told: slice/determinations `CauseOfNoBreach` (contract.ts:479), slice/case-preparation's head (:11) and `FaultPlace` (:703, of `CheckFault`), tool/case-checker's `caseFileSpecification` (:906), src/specification.ts:2 and CLAUDE.md:31, 44, 48, slice/inquiry src/earned.ts:613. The account's "tool/case-checker needed no change" is wrong for the same reason.
Breaks: the building skill ("says in the same pull request which packages must still act"); BUILDERS.md rules 6, 8.

A2 | gap | account.md, "Notices in the way of landing"
n2ajsad55 (v0y95w) and npkpqvx27 (j69h1r) stand open on app/plane, a package this unit changes, and the account says they were not read. Both cite app/plane's code or tests.
Breaks: the building skill, Notices (harvest map 6 item 440): no unit's code merges while a notice that asks something of the code is open on a package it changes.
