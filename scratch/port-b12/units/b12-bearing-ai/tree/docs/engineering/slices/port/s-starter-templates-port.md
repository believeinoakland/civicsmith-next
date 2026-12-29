# The starter set of the Oakland and Alameda County profile

23 December 2026, branch `claude/s-starter-templates`. Bob's ruling in item 393, contract first.

## Needs somebody before 1 January 2027
**The City's own closures of 2027.** No list of them was found: the Council's calendar of 2027 gives its recesses, not the days offices close. From 1 January, an immediate disclosure request and the City's own notice times (`closures: "city"`) have no date worked out: "undetermined", with why. Nothing wrong is shown.

The judicial days of 2027 are in, so an ordinary records request is counted: one received on 4 January 2027 is answered by 19 January. The time to answer, which changes on 1 January, is in too (V1 below).

## Done
- **Contract and validator.** A template that nobody reviewed or approved is taken. A review says its version and may be a `lawyer`'s. Each source has where and when it was read. `needsLawyerReview` answers the label.
- **`slice/filings`' contract** offers such a template and gives its label where templates are listed, read, offered and used. `src/phrasings.ts` holds the old English lists (15, 10 and 6), unchanged and still measured on no real letters; the finder waits for that package's code.
- **Data:** 19 templates. Records request (4: initial, immediate disclosure, follow-up, asking again), grand jury, State Controller, public comment, news outlet, request for comment, account, offer to fix, thanks, Brown Act demand, party status at the Public Utilities Commission, and five briefings for counsel. A kind that thanks (`thanks`). What eight kinds' venues ask of evidence. The records venue and its receipt rule re-read.
- All are by "Civicsmith", unreviewed and unapproved, each with its label.

**The two drafted letters were wrong in places, and are corrected.** The immediate one serves only for records *already distributed to the public*, needs a telephone number, email or fax, and opens with set words, which go on the envelope too (Oakland Mun. Code § 2.20.230(B), (C)); it had neither the limit nor the contact. A format may be asked for only if the agency has used it for copies (§ 7922.570(b)(2)).

## Sources
Read whole or by section on 23 December 2026, each address with its template: the Legislature's archive (which already holds the 2027 text), the Sunshine Ordinance in the City's copy of 2020 (the same words as the old repository's capture of the codifier, October 2026), the City's staff guide of 2025 and four of its pages, the Public Utilities Commission's rules of May 2021, the federal rules of civil procedure and evidence, 42 U.S.C. § 1983.

**Not reached,** and so left out or said in the template's notes: `grandjury.acgov.org` (its form and instructions), `library.municode.com`, `oaklandca.nextrequest.com`, `www.alameda.courts.ca.gov`, `www.hjta.org`, `firstamendmentcoalition.org`, `oag.ca.gov`, `www.gao.gov`, `www.spj.org`, `www.auditor.ca.gov`, `probation.acgov.org` (this session's network does not allow them); `www.sco.ca.gov` and `webapi.legistar.com` (they refused). No filing by another requester or party was read, and no court decision.
Thin: the letters to an outlet and of thanks rest only on one City news release, read as an example of form.

## Still owed
- **Legal organizations: nothing re-read.** The two are as they were (`UNMEASURED`, `NOT_YET_REREAD`), and so is every legal aid entry of `pointers`, whose sites were not tried after those two were blocked. Nobody takes `consent_decree_motion`.
- `lawful_demands` cited a repealed section: met, V14 below.
- `slice/filings`' code: starter templates are read by it, with the blanks and the purposes below. `edge`: the label's words; and the immediate request's first words stand at the top of the page, above any line printed before a text.
- A second profile with its own letter for the same kind and purpose has both withheld (`0qst79`). Harmless with one place; a second one will meet it.
- OWED.md rows met: the template with no approver; `slice/filings`' contract; templates, phrasings and the kind that thanks.

## Contract changes
| Item | Change | Used by |
|---|---|---|
| `found/jurisdictions` `needsLawyerReview` | new | `slice/filings`, to come |
| its template data | `approved_by`, `approved_at` optional, together; `sources` required, each `{citation, basis}`; reviews need `version`; kind `lawyer` | no code reads templates yet |
| `template_unattributed` | its words | nobody by name |
| `slice/filings` `BlankName` | `reference`, `account`, `remedy`, `interest`, `contact`, all filled by a member. The ordinance wants a contact; the rest had no place | nobody |
| `TemplateVersion`, `TemplateListed`, `TextShown.template`, `beforePreparing` | `needsReview`; `versions` say it one by one; `sources` with their basis (`TemplateSource`, new); `at` may be `null` | nobody |
| `TemplateReview`, `reviewTemplate` | `asLawyer` | nobody |

Every package that depends on `found/jurisdictions` type-checks (101 tasks).

## Tests
`found/jurisdictions`: 244 kept, none dropped, 11 added (`test/templates.test.ts`); 255 pass. Changed for the ruling or the new data: a template needs no approver; the first profile was asserted to hold no templates and no evidence, and its records venue to be not re-read. No old test was ported: the old module's tests of templates came with the package. `slice/filings`: five type tests added; it has no code to run.

## Notices taken, to close with the pull request
`found/jurisdictions`: `n5vwcebsv`. `slice/filings`: `n5dnp82q2`, `nbm9f61x2`, `neb7dstag`, `nf7sbfng2`, `ns405f7v6`; `npzbft85j` asks nothing.

## Decided, each with its tradeoff
- **A lawyer's review that found concerns, or asked for changes, leaves the label on.** Item 393 says it "may be removed once a lawyer reviews". *Against:* a lawyer who objects to a detail keeps it on until the next version.
- **A lawyer's review that a member records takes the label off in that team alone.** Nobody checks that they are a lawyer, as with every review. *Against:* a wrong word removes it.
- **A team's own template never has the label,** one made from a starter draft too; what it was made from is shown. *Against:* the warning is lost by copying.
- **`account` and `chance_to_fix` stand on the kind `other`,** and are offered for that purpose alone. *Against:* an action of another kind isn't offered them.
- **Records petitions and all four tier 3 kinds have briefings only** (`20c81h`, `w37m75`). Taking part as a party is drafted for the Utilities Commission alone. *Against:* none for a court or another agency.
- **Which grades fit a venue is Civicsmith's reading;** no venue uses our scale. Courts: A and B accepted, C and D contestable. Elsewhere all are accepted, since the law asks for no proof. *Against:* it looks more exact than the law is.
- **Letters avoid the phrases a list points out,** so a member settles only their own words.

## Questions
One for Bob, raised when item 408 was recorded: `q5epdvcbv`, when the label comes off, and whether a team's template made from a starter letter keeps it (the first and third decisions above). That a lawyer's review recorded by a member counts in that team stands as decided.

## Fixes
23 December 2026, from the blind check (`s-starter-templates-verify.md`). 16 fixed, 1 not fixable from here.

| | | Why |
|---|---|---|
| V1 | fixed | Real. A deadline may now hold what its law says from a known day (`amended`), and `found/civil-time` counts by it. `records_response`, `records_help` and the guide carry the 10 and 14 business days. A request received before and still open is counted both ways, and its date lies between the two, as `9d0fng` does where a source leaves a count open. |
| V2 | fixed | Real. A review says whether it covers the whole (`whole`); one of a part leaves the label on. |
| V3 | fixed | Real. A lawyer's later concern on the same version, or one of the same day, brings the label back until a later review of the whole finds none. |
| V4 | fixed | Real. The letters no longer say that their facts are from the public record, nor promise the records; a note says to state what each fact rests on. The same words were wrong in the grand jury complaint, the Controller's letter, the account and the offer to fix. |
| V5 | fixed | Real. The sentence is gone. |
| V6 | fixed | Real. Both notes give what the page says of court and what the ordinance says, and leave which holds to a lawyer. |
| V7 | fixed | Real. A reviewer is neither the author nor "Civicsmith", and the same now holds for whoever approves. |
| V8 | fixed | Real. A blank for the signer's name and office (`signer`); the instruction is out of the filed words. |
| V9 | fixed | Real. Rules 1.5 and 1.13 are in the notes, read again in the edition cited. |
| V10 | fixed | Real. The note says that the power doesn't reach a school district. |
| V11 | not fixed | Real, but no fact may take a date nobody read it on (`wenq8a`). The sites of both organizations and of the eight legal aid entries tried are refused by this network (list below); the other entries were not tried. The entries stay marked as not re-read. A search shows both organizations active, which is no reading. Nobody was found for `consent_decree_motion`. |
| V12 | fixed | Real. The contract names the blanks (`templateBlanks`), the validator refuses any other, and `slice/filings`' `BlankName` is that list. |
| V13 | fixed | Real. The note gives what was seen on 13 October 2026 and what the staff guide says. |
| V14 | fixed | Real. Stats. 2025, ch. 200 (AB 1521) repealed § 7928.215 from 1 January 2026, by the courts' own summary of that year's laws (courts.ca.gov, `2025-summary-final.pdf`). What it added (Civ. Code § 1798.84.1, Penal Code § 76.5) gives no demand to take down. The entry is out. Two demands that do stand are in, read in the archive: Gov. Code §§ 6208.1(b) and 6218(b). Neither states a time, so `within` is optional. |
| V15 | fixed | The header now says it of letters; a briefing uses the law's own words. |
| V16 | fixed | The English check is out, and a dated reading is checked by its form. |
| V17 | fixed | The sentence is out. That the phrasings are unmeasured on real letters stands under Done, above. |

**Contract changes**

| Item | Change | Why | Contracts that use it |
|---|---|---|---|
| `found/jurisdictions` `templateBlanks`, `TemplateBlank` | new | V12, V8 | `slice/filings` |
| `needsLawyerReview`, and a review's data | `whole` required; a later concern counts; a reviewer or approver is another person | V2, V3, V7 | none by name |
| deadline and `records_help` data | `amended`, optional | V1 | `found/civil-time` |
| `lawful_demands` data | `within` optional | V14 | none; `slice/guides` and `substrate/organisations` read only the kind |
| `found/civil-time` `TimeRule`, `RuleTrace`, `NoteCode`, `ReasonCode` | `amended`; `rule_amended_open`; `rule_amended` | V1 | none by name; no exhaustive use of the codes |
| `slice/filings` `BlankName`, `TemplateReview`, `reviewTemplate` | the profile's list, with `signer`; `whole` | V2, V3, V8, V12 | none by name |

`slice/filings` now depends on `found/jurisdictions`. Every package that depends on it type-checks (101 tasks). Tests: `found/jurisdictions` 260 pass, `found/civil-time` 73 pass, `slice/filings` has type tests only.

**Hosts to allow, for V11:** `www.hjta.org`, `firstamendmentcoalition.org`, `www.alrp.org`, `homelessactioncenter.org`, `www.apilegaloutreach.org`, `baylegal.org`, `www.centrolegal.org`, `fvlc.org`, `www.sfbar.org`, `www.lrcl.org`; and `oaklandca.nextrequest.com` for the portal.

**OWED.md:** the row on § 7928.215 is met. New: the City's closures of 2027, above.

**Decided here:**
- **Business days are counted on the closures the rule already names** (judicial, with the City's beside it as practice), and Saturdays are not among them. The section doesn't say which days are business days. *Against:* the date may be a day or more later than an agency's own count, or than one that takes Saturdays in.
- **A concern of the same day keeps the label on.** *Against:* a lawyer who asks for a change and clears the version the same day must review it again.

**Questions for Bob:** none raised. The two label decisions listed above stand as they were, for him to overturn.

## Landing

Merged with `main` at pull request 300, 23 December 2026. The one conflict was in `OWED.md`, and there is no package that both sides changed; the whole tree type-checks.

**Added: the judicial days of 2027** (`oakland-alameda.ts`), from the Judicial Council's schedule (`courts.ca.gov/about/court-holidays`) and Code Civ. Proc. § 135 as amended by Stats. 2026, ch. 596, in the Legislature's archive. Farmworkers Day, 10 April, a Saturday, is kept on Friday 9 April. Two tests that listed the profile's years now list this one, and one new check holds the days. `found/jurisdictions` was run again for it: 260 pass. Five tests of `found/civil-time` took the missing list as their example of a year nobody holds. They now leave it out themselves, and one counts by the real list, so it answers 19 January and not 18: 73 pass. The City's list was looked for and not found.

Nothing else listed for others was both small and settled.

**Questions for Bob:** none raised. Item 393 settles who may take the label off and that a letter goes out without review; the readings of it are below. Since asked of him: `q5epdvcbv` ("Questions").

## Each template, and what a lawyer should check first

Every address and the day it was read stand with the template, in `oakland-alameda-templates.ts`. "Records Act" is Gov. Code § 7920.000 and following; "Ordinance" is the Oakland Sunshine Ordinance, Oakland Mun. Code ch. 2.20.

| Template | Sources | Check first |
|---|---|---|
| Records request (`TPL-oakland-records-request`) | Records Act §§ 7920.000, 7920.520, 7921.300, 7922.000, 7922.525, 7922.530, 7922.535, 7922.540, 7922.570, 7922.575, 7922.600; the City's staff guide, 2025 | The time for a request received before 1 January 2027 and still open; which days are business days; whether the promise to pay costs binds the team or a member |
| Immediate disclosure (`…-request-immediate`) | Ordinance §§ 2.20.230 to 2.20.250; Records Act §§ 7920.520, 7922.530, 7922.570, 7922.575; staff guide | That the ordinance still reads as in the copy of 2020; that what counts as "already distributed to the public" is said right |
| Follow-up (`…-records-follow-up`) | Records Act §§ 7920.520, 7922.000, 7922.535, 7922.540, 7922.600; staff guide; the Ethics Commission's mediation page; Ordinance § 2.20.270 | Whether mediation must come before court: the Commission's page says so, and the ordinance seems to say otherwise |
| Asking again (`…-records-reconsideration`) | Records Act §§ 7920.520, 7922.000, 7922.525, 7922.540; Ordinance §§ 2.20.240, 2.20.250, 2.20.270; mediation page | Whether asking again affects any time to petition |
| Request for comment (`…-request-for-comment`) | Penal Code § 933.05(a), (d), for the form of the answers alone | Defamation: accusing words sent to an office before the facts are settled |
| Grand jury complaint (`…-grand-jury`) | Penal Code §§ 916, 924.1, 924.2, 925, 925a, 929, 933.5, 939.9 | The grand jury's own form and instructions, not read; whether the team may publish its complaint |
| State Controller (`…-controller-referral`) | Gov. Code §§ 12410, 12410.5, 12422.5, 12464(a); the City Auditor's hotline page | Whether the Controller acts on a referral by the public, and by what door; the site was not read |
| Public comment (`…-public-comment`) | Gov. Code § 54954.3; the City's speaker page | Whether a comment by a team touches lobbying or campaign rules |
| Letter to a news outlet (`…-media`) | One City news release, for form alone | Defamation and privacy |
| Account of what happened (`…-account`) | Penal Code § 933.05(a), for the form of the answers alone | Defamation; what an account may later be used for in court |
| Offer to put it right (`…-chance-to-fix`) | Penal Code § 933.05(b); Gov. Code § 54960.1(b), (c) | That it can't be taken for a threat, or for a legal notice that starts or misses a time |
| Thanks (`…-thanks`) | One City news release, for form alone | Little: nothing legal is asserted |
| Brown Act demand (`…-brown-act-demand`) | Gov. Code §§ 54954.2, 54956, 54960.1, 54960.2 | **First of all:** the 90, 30 and 15 days, and the sections it serves for; whether a team without legal form is an "interested person" |
| Party status at the Public Utilities Commission (`…-party-status-cpuc`) | The Commission's rules 1.4, 1.5, 1.6, 1.8, 1.13, 1.18, 11.1, May 2021 | **Second:** whether the rules changed since 2021; who may sign for a team, and whether that is practicing law; what a party is then bound to |
| Briefing: records petition (`…-brief-records-petition`) | Records Act §§ 7922.000, 7923.000, 7923.100, 7923.115; Ordinance § 2.20.270; mediation page | Whether the ordinance's steps must be exhausted first; the time to file, which no section read gives |
| Briefing: tax, assessment or fee (`…-brief-assessment-challenge`) | Cal. Const. art. XIII C § 2, art. XIII D §§ 4, 6; Gov. Code §§ 53759, 53759.1 | Shorter times to sue; the vote a tax by initiative needs, which court decisions settle |
| Briefing: unlawful expenditure (`…-brief-taxpayer-action`) | Code Civ. Proc. §§ 526a, 860, 863, 1021.5 | Which taxes give standing; the 60 days of validation |
| Briefing: consent decree (`…-brief-consent-decree`) | Fed. R. Civ. P. 24, 60, 71; the Mayor's statement of 29 September 2026 | Whether the police settlement still stands, from the docket; whether its text lets anyone who is not a party enforce it |
| Briefing: constitutional claim (`…-brief-constitutional-claim`) | 42 U.S.C. § 1983; Civ. Code § 52.1; Gov. Code §§ 905, 911.2, 945.4, 945.6 | The time to sue under § 1983, which the statute doesn't give; to which claims the government claims rule applies |

**For all of them:** no court decision was read. Whether a team without legal form may ask, demand or sign in its own name is not settled by any source read. Nor is whether filling in a tier 2 letter comes near to legal advice. The Brown Act demand and the motion ask in their own notes for a lawyer to read them before they go.

## Text for harvest map §6

Recorded as item 408.

> **The starter letters for Oakland, as built** (23 December 2026, decided by the session under Bob's delegation, items 208 and 243, on his item 393; `../../engineering/slices/port/s-starter-templates-port.md`, which lists each letter, its sources and what a lawyer should check first). 19 templates, all by Civicsmith and all labeled; five are briefings for counsel. The package that offers them, `slice/filings`, has a contract and no code. *Open with Bob* (`q5epdvcbv`), since item 393 says only that the label may be removed once a lawyer reviews a draft. What stands meanwhile: (a) the label comes off a version when a lawyer reviewed the whole of it and found no concerns, and a later concern brings it back; (b) by the contract, a team's own template never has it, one copied from a starter letter too. *Decided:* (c) *By the contract, a member may record a lawyer's review, which takes the label off in that team alone; nobody checks that the reviewer is a lawyer.* *Tradeoff:* a wrong word removes it. (d) *What a venue asks of evidence is quoted from its law; which of our grades fit that is Civicsmith's reading,* since no venue uses our scale. *Tradeoff:* it looks more exact than the law is. (e) *From 1 January 2027 a records request is counted in business days, on the courts' closures,* since the law doesn't say which days are business days. *Tradeoff:* it may differ by a day or more from the agency's count. (f) *A request still open across that day is counted both ways; where the two dates differ, its due date is uncertain between them.*
