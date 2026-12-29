# `slice/guides` expunging and the seven guides: blind verification

22 December 2026, commit 3534988a. 14 findings: 4 defect, 6 gap, 4 standard.

## V1 (defect)

- **Where:** packages/slice/guides/src/expunge.ts:95 (groundNamed), :100 (refusals); src/declare.ts:157-160
- **Wrong:** The kind of a lawful demand is never checked against the active profiles, so any invented kind is accepted, and with it confidential words are removed while a litigation hold stands.
- **Evidence:** Probe, hold standing, active profile listing only officer_privacy: ground confidential answers hold_in_place; ground {lawful_demand, demandKind: 'because_i_say_so', demand: 'x'} answers expunged: true, tombstone hold.stands true. Guides is given the profiles (GuidesStart.jurisdiction) and does not read lawful_demands. No refusal code exists for it, and the cases themselves use a kind no profile lists ('erasure', expunge.cases.ts:279). slice/looks appears to have the same omission (its groundNamed checks only that the text is not blank); not this branch's to change.
- **Breaks:** 9vk4q9 (a lawful demand 'of a kind the jurisdiction profile lists ... Any other ground is refused'); kernel/store contract.ts:696-697 ('The caller has checked the kind against the profile'); 5qbxm3

## V2 (defect)

- **Where:** packages/found/jurisdictions/src/profiles/oakland-alameda.ts:2249
- **Wrong:** The route to intervene in a state agency's hearing leaves out a deadline its source sets: where there is a prehearing conference, the motion must be made before that conference (and is decided at it). The route says only 'as early as practicable before' the hearing, so a member could follow it and be late. It also leaves out that copies must be served on all parties, a condition of the grant.
- **Evidence:** Fixture and archive text of § 11440.50(b)(2): 'If there is a prehearing conference, the motion shall be made in advance of the prehearing conference and shall be resolved at the prehearing conference'; (b)(1): 'with copies served on all parties'.
- **Breaks:** vh1bas; Cal. Gov. Code § 11440.50(b)(1), (2)

## V3 (defect)

- **Where:** packages/found/jurisdictions/src/profiles/oakland-alameda.ts:2458
- **Wrong:** The claims route leaves out what follows a missed six-month date: a written application for leave to present a late claim, within a reasonable time not over one year from accrual, and the petition to the court if that is denied. The guide reads as though the claim is lost at six months.
- **Evidence:** § 911.4(a), (b) and § 946.6(a) are in the same archive the basis cites (LAW_SECTION_TBL_11257.lob, _11142.lob). The § 945.4 text quoted in the fixture itself opens 'Except as provided in Sections 946.4 and 946.6'. The report does not list the omission.
- **Breaks:** vh1bas (lists the routes); Cal. Gov. Code §§ 911.4, 946.6

## V4 (defect)

- **Where:** packages/found/jurisdictions/src/profiles/oakland-alameda.ts:2257
- **Wrong:** The Public Utilities Commission guide gives only the motion as a way to become a party. The rule it cites lists others, left out: filing an application, petition or complaint; a protest or response to an application or petition; or comments in response to an order instituting rulemaking. The motion's own condition, that the contentions be reasonably pertinent to the issues already presented, is also left out.
- **Evidence:** Fixture text of rule 1.4(a)(1), (a)(2) and (b)(2). The report does not list the omission.
- **Breaks:** vh1bas; CPUC rule 1.4(a), (b)

## V5 (gap)

- **Where:** packages/found/jurisdictions/src/profiles/oakland-alameda.ts:2112 (and the routes 'Refer an audit report', 'Refer weak internal controls', 'Refer a payment of state money')
- **Wrong:** Four routes tell the member to refer a matter to the State Controller, but no cited text says that the Controller takes a referral from the public. The citations give only what the Controller may or shall do on its own. That no source was found is said in a code comment and in the report, never to the member.
- **Evidence:** §§ 12464(a), 12410.5, 12422.5(e) and 12410 as quoted: none mentions a report or request by a member of the public. Either word the routes as what the Controller may do, or say in the guide that no source read says how it takes a referral.
- **Breaks:** guides contract.ts, ProcedureItem ('the source that gives the route'); 0g18m6; the task's 'every statement sourced'

## V6 (gap)

- **Where:** packages/found/jurisdictions/src/profiles/oakland-alameda.ts:2300
- **Wrong:** 'two-thirds for a special tax' is stated of every levy, with no word that whether it binds a tax proposed by citizens' initiative turns on court decisions that were not opened. The report tells Bob so; the guide tells the member nothing, and a member could take a lawful tax for an unlawful one.
- **Evidence:** The report, 'A lawyer should check': 'the votes a special tax by initiative needs'. § 2(d) as quoted speaks of what a 'local government' may impose. For Bob or a lawyer to settle; I opened no decision either.
- **Breaks:** vh1bas; 0g18m6

## V7 (gap)

- **Where:** packages/found/jurisdictions/src/profiles/oakland-alameda.ts:2368 (route above it); packages/found/jurisdictions/test/fixtures/guides-law.ts:427
- **Wrong:** The False Claims route says that 'the local prosecuting authority proceeds with the action, or declines', but the text held for its citation stops at (c)(6), which is the Attorney General alone. The local path, (c)(7) and (8), is not quoted. The route also says the action is in the name of 'the state or the local agency whose money is involved', where the law gives the local agency's name only if its funds are exclusively involved; with any state funds it is the state's.
- **Evidence:** The archive's § 12652(c)(7)(D) does support the first statement, so it is true but the fixture does not show it; (c)(1), quoted, contradicts the loose reading of the second. The test passes because it compares only periods.
- **Breaks:** Test title 'every citation has its text as opened'; Cal. Gov. Code § 12652(c)(1), (7), (8)

## V8 (gap)

- **Where:** packages/slice/guides/src/expunge.ts:129-151; src/proposals.ts (open)
- **Wrong:** Expunging a guide taken up as proposed answers expunged: true while the same words stay in the proposal, and nothing tells the member. No read shows a decided proposal (openGuideProposals lists open ones only), and one from a project's run cannot be reached by a member who does not see the project.
- **Evidence:** Probe: Ann takes up a proposal from a run over her project; Bo expunges the guide; the words are still in guide_proposal_text; Bo's expunging of the proposal answers proposal_unknown. The contract does say each text goes by its own call, so this is what is promised, but the act gives no sign that a copy remains.
- **Breaks:** etn4a5 ('Silent retention is never the answer'); contract.ts, expungeGuideWords

## V9 (gap)

- **Where:** packages/slice/guides/src/procedures.ts:178 (s.kind IN (kind, ''))
- **Wrong:** A position made for one kind of action is accepted for another once the guide it names is expunged, where the contract says it is refused.
- **Evidence:** Probe: a position from records_request answers position_malformed for bylaw_complaint; after the guide it names is expunged, the same position is accepted for bylaw_complaint and answers a page. Low harm: nothing hidden is told.
- **Breaks:** contract.ts, PositionMalformed ('The position named is not one this read made'); no case tests it

## V10 (gap)

- **Where:** packages/found/jurisdictions/test/action-facts.test.ts:1481-1513
- **Wrong:** The test of the seven guides compares only the set of periods in a route with those in its texts. It passes with two periods swapped, and passes with a deadline left out, as V2 shows. Its name says 'every period stated is in a text cited', which is all it proves; nothing else guards the statements.
- **Evidence:** Read of PERIOD and held.includes(stated): membership only, so 'within one year ... six months' interchanged in the claims route would pass.
- **Breaks:** sb2bzx: gjgwft, 2nzkzj

## V11 (standard)

- **Where:** packages/slice/guides/src/tables.ts:41-161
- **Wrong:** The word columns of four tables (guide, act, review, proposal) were moved to five new tables by rewriting the first migration, with no forward migration and no test against the earlier shape, though the package is on main. A store made from main cannot be opened with this. The builder names the departure as a decision; it needs the coordinator's record, since the rule has no exception for a store nobody has installed.
- **Evidence:** git show origin/main:packages/slice/guides/src/tables.ts holds step 1 in the earlier shape; the report, Decisions 1.
- **Breaks:** h6t7f0

## V12 (standard)

- **Where:** packages/found/jurisdictions/src/profiles/oakland-alameda.ts:11, :2101
- **Wrong:** Comments carry process: 'the later procedure guides', 'The seven below were each written from sources opened on the day their basis gives'. They tell how and when the text was made; the basis already gives the day.
- **Evidence:** 253mer: a comment 'never carries process (... sessions, dates ...)'.
- **Breaks:** 253mer

## V13 (standard)

- **Where:** docs/engineering/slices/contracts/guides.md
- **Wrong:** The document that CLAUDE.md names for the contract's choices, limits and questions says nothing of expunging, of null words, or of missing, none_needed and says.
- **Evidence:** grep for expung, missing and not_given finds nothing in it. CLAUDE.md points to the build report instead, for part of it.
- **Breaks:** rgtx4a (every change leaves the package conformant)

## V14 (standard)

- **Where:** packages/slice/guides/contract.ts (doc comment of Guide); src/tables.ts (doc comment of GUIDE); packages/found/jurisdictions/src/profiles/oakland-alameda.ts:1944
- **Wrong:** Reflowed comments left with lines far over the 120 columns the rest keeps. Biome does not wrap comments, so its clean run does not show them.
- **Evidence:** Read of the lines.
- **Breaks:** vg78jc

## Checked and found sound

- **Sources.** I fetched every address again. All 75 quotes from the Legislature's archive match, by hash and by text. The federal rules, U.S. Code, Rules of Court, N.D. Cal. rules (effective October 2, 2026) and the City's statement of September 29, 2026 say what is quoted. For CPUC rule 1.18 and N.D. Cal. 7-2 a page footer or quote mark breaks an exact match; I read those by eye.
- **CPUC edition.** A draft resolution of April 2026 (ALJ-485) proposes changes to the Commission's rules. I saw no change to rules 1.4 or 1.18 in it. I could not tell whether it was adopted.
- **Ranking.** No route is ranked or preferred. No tier 3 route tells the member to file.
- **Expunging.** Text, kind name, review, reason and proposal words leave guides' tables and indexes. The confidential ground is refused under a hold, or where that cannot be told.
- **Missing, none needed, not given.** Told apart, for a member and for the assistant.
- **Workers safety.** No state between requests, no promise dropped, clock and randomness passed in. No old ids, TODOs or foreign SQL.

## Not checked

Court decisions: I opened none. The package's tests were not run, as told; the probes were three small cases of my own.
