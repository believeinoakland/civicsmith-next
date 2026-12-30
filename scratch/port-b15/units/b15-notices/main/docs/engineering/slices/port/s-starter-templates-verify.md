# Blind check of the starter templates

23 December 2026, branch `claude/s-starter-templates`, on `a68f84a7`. `T` is `packages/found/jurisdictions/src/profiles/oakland-alameda-templates.ts`, `P` is `oakland-alameda.ts` beside it.

**Read again at the source:** every code section and constitutional article cited in `T` (the Legislature's archive `pubinfo_2027.zip`), the Sunshine Ordinance, the staff guide, the City's five pages, the Public Utilities Commission's rules cited, Fed. R. Civ. P. 24, 60, 71, Fed. R. Evid. 602, 901, and 42 U.S.C. § 1983. Every number of days cited in the templates' words and notes matches. No template claims a review or an approval, all 19 carry the label, no private person is named, and all citations carry their entry's current title.
**Not reached:** `www.hjta.org`, `firstamendmentcoalition.org`, `grandjury.acgov.org`, `oaklandca.nextrequest.com`, `library.municode.com` (this session's network refuses them); `www.sco.ca.gov` (403). The package's tests were not run.

## Defects

**V1. The follow-up letter can state a wrong legal date from 1 January 2027.** `P`:1488-1506, 2032; `T`:171, 81-82. The letter prints `{{dates}}`, "the dates we have for it", from the clocks an action runs under. The profile still counts 10 calendar days and a 14 calendar day extension, and its guide says "within 10 days". Gov. Code § 7922.535 as amended by Stats. 2026, ch. 899 says 10 and 14 **business** days from that day. The template's own note says so, so one profile tells a member two rules. The port report raises it and leaves it open. Breaks `twx33c`, `dt1s1b`.

**V2. A lawyer's review of only part of a template takes the label off.** `src/templates.ts`:8-10; `contract.ts`:351-355. `scope` is never looked at. Probe: a review with `scope: "the heading only"` validates, and `needsLawyerReview` answers `false`. Breaks `mnvwe4` ("once a lawyer has reviewed the draft"). The contract doesn't say it either; no test shows it.

**V3. A later lawyer's objection to the same version doesn't bring the label back.** `src/templates.ts`:8-10. `some` stops at any review with no concerns. Probe: one lawyer `no_concerns` on 24 December, another `changes_requested` on 25 December, same version: label off. The contract's words allow it, but a member is then shown no warning on a version a lawyer has asked to change. Breaks `mnvwe4`'s purpose; untested.

**V4. Three letters say their facts come from the public record, whatever they rest on.** `T`:337 ("these facts from the public record"), 367 ("What the public record shows"), and 373 ("We can send you the records"). `{{account}}` and `{{findings}}` are filled from the team's record, which may hold a person's word alone (grade D) or a document that can't be shared. Sent unchanged, the public comment or the letter to an outlet may then be false, or promise what the team can't give. No note warns of it.

**V5. The grand jury complaint says records are listed with it, always.** `T`:273: "The records are listed with this letter, each with where it came from." With no exhibit the sentence is false, and `slice/filings`' `Exhibit` holds a piece (its document and address), its grade and its standing at the venue, and doesn't say where it came from. No note says to remove it.

## Gaps

**V6. Two notes leave out what the City's page says about going to court.** `T`:183, 214. Both say that the Public Ethics Commission asks for mediation "before a complaint to it". The page says a person "must try mediation first before they can file a complaint with the PEC **or go to court**". The reconsideration note discusses a petition at 213 and is silent on this; only the briefing for counsel (594) tells it, with the ordinance's contrary § 2.20.270(A)(3).

**V7. A person may review their own template as its lawyer.** `src/validate.ts`:990-993. `approved_by` may not equal `authored_by`, but `reviewer` may. Probe: `reviewer: "Civicsmith", kind: "lawyer"` validates and takes the label off. A profile could so show a review no person made. `mnvwe4`, `7j4qch`.

**V8. The motion for party status leaves an instruction where the signature goes.** `T`:535-536. "Signature, with the signer's name and office in {{team}}:" stands in the filed words, followed by `{{contact}}`, which `BlankName` defines as how the team can be reached. No blank takes the signer's name and office. Rule 1.8(a), (c) needs a signature, the signer's address and telephone number, and an officer.

**V9. That motion's notes leave out form rules the edition read does set.** `T`:541-543. Rule 1.5: type of at least 12 points, one and a half or double spacing, numbered pages, margins. Rule 1.13: the Docket Office's address and copies, or PDF/A with the certificate of service as a separate attachment.

**V10. The Controller letter cites a power that doesn't reach school districts.** `T`:310, 317. § 12422.5(f) defines "local agency" for § 12422.5(e) as excluding a school district. The letter says "a local agency's controls" and no note says so, so a referral about a school district that keeps this paragraph is wrong.

**V11. The legal organizations and legal aid entries were not re-read, and none takes a consent decree motion.** `P`:2584-2598 and `pointers` after it. The task's part 3 asks for them. Howard Jarvis Taxpayers Association is still `UNMEASURED`, the First Amendment Coalition `NOT_YET_REREAD`. I couldn't confirm that either is open or takes such cases: both sites are blocked here too. The hosts need allowing, or the reading done elsewhere.

**V12. A profile's template with a blank nobody can fill passes the validator.** `src/validate.ts`:948-1025. Probe: adding `{{nonsense}}` to a template's text validates. The contract doesn't name the blanks. Only a copy of the list in `test/templates.test.ts`:76-99 holds it, for the two shipped profiles, and nothing keeps that copy in step with `slice/filings`' `BlankName`. `gjgwft`.

**V13. The portal's note says less than was known.** `T`:80. It asks the member to see whether the portal shows a request to anyone. The old draft records the portal as read on 13 October 2026 and showing request text to anyone (`build/jobs/T47/filing-templates.md`). The staff guide, read for this change, says at step 5 that released records are generally published for the public to see. The note gives neither.

**V14. `lawful_demands` cites a section that is not in the codes.** `P`:1953, there before this change. Gov. Code § 7928.215 has no row in the archive of 21 December 2026, nor has § 7928.210; § 7928.205 has. A member would be shown a law that can't be found. The port report raises it. `dt1s1b`.

## Standards

**V15. The file's header claims what one template breaks.** `T`:3-4: "The words avoid what a list of phrasings points out". `TPL-oakland-brief-taxpayer-action` (625, 627) holds "unlawful" and "illegal", both in `PHRASINGS.en.assertion`. No other template matches any. Say it of letters, not of briefings, or change the words. `253mer`.

**V16. Tests check English and a date that will move.** `test/templates.test.ts`, 164: `/already been distributed to the public/` checks our own wording (`jfr22y`); the heading is the ordinance's and is fine. Line 192 matches `/^2026-12-23 https/`, so the next honest re-reading fails it (`wenq8a`, `rvfa3c`); the shape of a dated reading is enough.

**V17. A comment tells the state of the work.** `packages/slice/filings/src/phrasings.ts`:3: "None has been measured on real letters". Open work goes in a notice. `253mer`.
