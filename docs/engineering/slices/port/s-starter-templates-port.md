# The starter set of the Oakland and Alameda County profile

23 December 2026, branch `claude/s-starter-templates`. Bob's ruling in item 393, contract first.

## Needs somebody before 1 January 2027
**The closure lists of 2027.** The profile holds no judicial and no City list for 2027, so a records request whose time runs into January has no date worked out: the answer is "undetermined", with why. Nothing wrong is shown, but nothing is counted either. Needed: the days of Code Civ. Proc. § 135 and the City's own closures for 2027.

The time to answer, which changes that day, is now in the profile (V1 below).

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
None raised. For Bob to overturn if he reads item 393 otherwise: the first two decisions above.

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

**OWED.md:** the row on § 7928.215 is met. New: the closure lists of 2027, above.

**Decided here:**
- **Business days are counted on the closures the rule already names** (judicial, with the City's beside it as practice), and Saturdays are not among them. The section doesn't say which days are business days. *Against:* the date may be a day or more later than an agency's own count, or than one that takes Saturdays in.
- **A concern of the same day keeps the label on.** *Against:* a lawyer who asks for a change and clears the version the same day must review it again.

**Questions for Bob:** none raised. The two label decisions listed above stand as they were, for him to overturn.
