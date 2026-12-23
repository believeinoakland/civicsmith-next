# The starter set of the Oakland and Alameda County profile

23 December 2026, branch `claude/s-starter-templates`. Bob's ruling in item 393, contract first.

## Needs somebody before 1 January 2027
**The time to answer a records request changes that day,** and the profile still has the old one. AB 1821 (Stats. 2026, ch. 899) makes it 10 **business** days, and an extension 14 **business** days (Gov. Code § 7922.535). Read in the Legislature's own archive. Not changed here: a deadline has no day it starts from, a request received in 2026 is counted by the old rule, and the words read don't say which holds for one still open. What must change: `deadlines` `records_response`, `records_help`, the `records_request` guide, and the worked examples in `found/civil-time`. *Recommend* a deadline that says from which day of receipt it holds. The new letters name the section and no number.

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
- **`lawful_demands` cites Gov. Code § 7928.215, which is not in the codes as archived on 21 December 2026,** nor is § 7928.210. No section with its 48 hours was found by a search of the words. This answers OWED's row in part: a member would be shown a section that isn't there.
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
