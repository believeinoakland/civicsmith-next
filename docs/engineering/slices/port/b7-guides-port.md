# `slice/guides`: expunging and missing guides; the seven guides owed

22 December 2026, branch `claude/s-guides-owed`, from `claude/below6`. `slice/guides` and `found/jurisdictions` changed.

## Done

1. **`expungeGuideWords`** (`9vk4q9`, `etn4a5`): removes a guide's text, one review, the reason for one act, or a proposal with the reason it was set aside. Who and when stay.
2. **A missing guide reads apart from one not needed** (`vh1bas`): `procedureGuides` answers `missing`, `none_needed`, or `not_given` for a kind no active profile holds.
3. **Seven procedure guides**, 53 routes, in the first profile. No kind of it is missing a guide now.

## For Bob to read, before the first release

Each guide is legal information, unranked. The text quoted for each citation is in `packages/found/jurisdictions/test/fixtures/guides-law.ts`.

- **State Controller referral.** No source opened says how the Controller takes a referral from the public, or when it answers: its site turns this machine away. The guide gives what the law lets the Controller do, says that the law is silent on referrals, and adds the auditor's hotline and the State Auditor. *Look at:* whether to add an address or form.
- **Litigation support.** The canon doesn't say what this kind covers. I read it as helping someone else's case without joining it: declarations, certified copies, subpoenas, friend-of-the-court briefs. *Look at:* whether that is what you mean.
- **Party participation.** State and federal courts, state agencies' hearings, the Public Utilities Commission. *Look at:* the Commission's rules are its May 2021 edition, and the guide says so; and whether another venue belongs, such as a City board.
- **Assessment challenge.** Ballots, protests, written objections, votes, initiative, actions in court. *Look at:* the objection route (a 2025 law can bar a suit by someone who didn't object in time). Refund claims for property tax are left out: the text doesn't say whether they reach assessments.
- **Taxpayer action.** § 526a, writ of mandate, validation, False Claims Act, attorneys' fees. *Look at:* the False Claims route warns that a case built on public records may be dismissed.
- **Consent decree motion.** *Look at first:* the City reported on 29 September 2026 that the court ended its oversight of the police, with a final dismissal to come. The guide says so, with the date. I found no dismissal order. You may ask whether Oakland still needs this kind.
- **Constitutional claim.** Federal and state actions, the Bane Act, the claim to the agency first, notice to the Attorney General. A missed six-month claim date has its own routes: leave to present the claim late, then a petition to the court. How long a § 1983 claim may wait is left out: no text opened says.

In the four tier 3 guides a route names the action the law gives ("An action to stop…"), never "File…", since counsel files there (`372vkk`).

**A lawyer should check** what only court decisions settle. I opened none. The assessment guide tells the member so of the votes a special tax by initiative needs; the guides are silent on whether a § 1983 suit needs a claim to the agency first, which contracts validation reaches, and who may enforce a decree they aren't party to.

## Sources

All read on 22 December 2026; each basis gives the day and address. State law is the Legislature's own archive of 20 December 2026. The network blocked these sites. Bob approved adding nine hosts to the "Civicsmith" environment, on two cards: `leginfo.legislature.ca.gov`, `downloads.leginfo.legislature.ca.gov`, `courts.ca.gov`, `www.sco.ca.gov`, `uscode.house.gov`, `www.uscourts.gov`, `www.cand.uscourts.gov`, `cand.uscourts.gov`, `docs.cpuc.ca.gov`. The first and fourth answer with a robot check, which I did not try to pass, so they can be removed.

## Contract changes (`slice/guides`; no package uses it, so no notice is needed)

| Item | Change |
|---|---|
| `expungeGuideWords`, `GuideWordsItem`, `WordsUnknown`, `NothingToExpunge` | new |
| `Guide.body`, `GuideReview.words`, `GuideAct.reason` | `null` once expunged |
| `GuideReview.n`, `GuideAct.n` | new: the number an expunging names |
| `GuideAct.did` | new `text_expunged` |
| `ProfileGuides` | new `missing`, `none_needed`; `undetermined` gains `says`; `not_given` narrowed. New `ProcedureSaid` |
| `ProposalUnknown` | also a proposal whose text is expunged |
| `DemandKindUnlisted` | new: a lawful demand of a kind no active profile lists |
| `WordsExpunged` | new: the act's answer, which also says where the same words still stand |

## Tests

`slice/guides` 101 and `found/jurisdictions` 227 pass, the fixes below included; types and Biome clean. Added before the fixes: 8 cases for expunging, 1 for its arguments' forms within a test that stood, 2 for procedure guides (one replaces the case that held `not_given`), 2 in `found/jurisdictions`: every citation has its text and every period stated is in a text cited for it; no tier 3 route tells the member to file. Dropped: none. The old code has neither feature, so nothing was ported. Changed on purpose: the first profile's list of missing kinds is now empty.

## Notices, close-ready

On `slice/guides`: `n5hsy9zme` (`vh1bas`), done here; `n0hvbrrec` (`Sight.keptAway`), `n9v3zp7b7` and `nrsn912jr` (`IdKind`), nothing to change: a proposal has one project, and the guide's id has no earlier form. None is open on `found/jurisdictions`.

## Decisions (technical), with tradeoffs

1. **Words moved to tables of their own, in the first migration, with no second step.** The store lets no migration take a column from an append-only table, and nothing is installed. *Cost:* a store made from today's `main` can't be opened with this; `h6t7f0` strictly asks for a step.
2. **Expunging a guide's text retires it.** *Against:* the team's guide leaves force by one member's act.
3. **Any member who contributes may expunge another's words** they may read, as in `intake/capture`. *Cost:* one member can remove another's guide for good; the tombstone names them.
4. **A hold on a project covers its proposals; any hold covers the rest** (`5qbxm3`).
5. **Where profiles differ on whether a kind follows a procedure,** each one's word is shown. A guide only one of them gives is not: the view withholds it. *Cost:* the member can't read it.
6. **An expunged guide answers to no purpose or kind,** since a kind may be a member's own words. A page that ended at one goes on.
7. **A file given away is beyond reach,** and the same file may be brought in again.

## Questions

- `9vk4q9`, **for Bob**: who may expunge? It is question Q3 of `contracts/capture.md` for documents. *Recommend* one answer for all. Kept in one place here: `refusals` in `src/expunge.ts`.
- `vh1bas`, technical: should a guide that quotes a dated event, as the consent decree's does, carry a date to confirm it by? *Recommend* yes; the profile's form has no field for it on guides.

## For others

- **Whoever keeps litigation holds** tells the administrators of an unlawful-to-hold expunging under a hold. **Edge:** words for `missing`, `none_needed`, `text_expunged`, `words_unknown`, and for text that is expunged.

## Fixes

From the blind verification, `b7-guides-verify.md`: 14 findings, 13 fixed, 1 rejected. Each source was read again in the Legislature's archive or the Commission's rules.

| Finding | | Why |
|---|---|---|
| V1 | fixed | A lawful demand of a kind no active profile lists is refused, `demand_kind_unlisted`. A kind the profiles differ on is listed by each. |
| V2 | fixed | The route gives the prehearing conference as the earlier limit, and that all parties named in the pleading are served. |
| V3 | fixed | Two routes added: leave to present late a claim that was due within six months (§§ 911.4, 911.6), and the petition to the court (§ 946.6), with their times. |
| V4 | fixed | A route added for becoming a party without a motion; the motion's says that the contentions must be pertinent. |
| V5 | fixed | Each of the four referrals tells the member that the law cited does not say whether, or how, the Controller takes one. |
| V6 | fixed | The guide says that the words cited do not settle the votes for a tax by initiative, and that court decisions do. |
| V7 | fixed | § 12652(c)(7) and (8) are quoted and the local authority's times stated; the local agency's name only where its money alone is involved. |
| V8 | fixed | The act answers where the same words still stand (`remains`): the proposal, or the guide it became. Each is still expunged by its own act, since a hold may cover one and not the other. |
| V9 | fixed | A position is bound to the kind it was made for, so another kind's is refused though the guide's own kind is gone. |
| V10 | fixed | A new test pairs each time limit a guide states with its source's words, event included, and fails on any limit in a cited text neither stated nor listed as left out. Tried with two periods swapped and with V2's limit removed: it failed on both, and the older test passed the swap. It also found the 45 days before an election on a property-related fee, now stated. |
| V11 | rejected | `slices/BELOW.md` (harvest map §6 item 311) decides it for this port: "Nothing is installed anywhere, so no stored data needs migrating; a table may simply change." It is later than the item behind `h6t7f0` (187), and `b5`, `below2` and `below3` rest on it. Nor could a step do this: the store lets none take a column from an append-only table. |
| V12 | fixed | Both comments say what the addresses and the guides are, and nothing of when or in what order. |
| V13 | fixed | `contracts/guides.md` has the limits (24 to 28), the choices and the canon coverage of expunging, null words, `missing`, `none_needed` and `says`. |
| V14 | fixed | The long comments named, and the others over 120 columns in the files changed here, are wrapped. |

Contract changes: `DemandKindUnlisted` (V1) and `WordsExpunged` (V8), both on `expungeGuideWords`. No package's contract uses it.

**For others.** `slice/looks` (`groundNamed` in `src/expunge.ts`) checks only that a demand's kind is not blank, as this did; it needs the same check and a reader of the profiles. The other packages that take a ground from a member (`intake/capture`, `intake/sources`, `substrate/organisations`) have no code for an unlisted kind in their contracts; whether each leaves the check to its caller is to be settled once for all of them.
