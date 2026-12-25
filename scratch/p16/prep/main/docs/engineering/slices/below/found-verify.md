# `found/signatures` and `found/jurisdictions`: blind check

22 December 2026, on `c8191f0`. Read against the canon, the contracts, the four standards and the task. The packages' tests were not run; the probes were new small scripts outside the repository.

**Held up:** the eight namespaces are kept apart; an empty list of AI keys refuses every list; the nonce is compared as a number and never taken from the accuracy or the serial number; a time that is not a real UTC instant is refused; both reads are pure, with no state, clock or randomness. No old id, TODO or foreign SQL was brought.

**Not checked:** the sites of the codes were not opened, so the guides were judged only against the law the profile and its fixtures hold.

## V1 (defect)

- **Where:** `packages/found/jurisdictions/src/languages/en.ts:502`
- **What:** `\blies?\s+about\b(?!\s+\d)`, added by this change, finds a verdict in sentences that call nobody a liar.
- **Evidence:** Probed, each answers `verdict_phrases`: "Reporters must never lie about who they are.", "Do not lie about your sources.", "It is an offence to tell a lie about a budget.", "The town lies about halfway between the ports.", "The fault lies about equally with both." `slice/bias` refuses such a statement, and in a policy it is left over as a verdict. The file's header says the phrases are narrow because a wrong find refuses an honest statement.
- **Breaks:** v3j2jh (assigns a truth value to a source or speaker); 6pjqx3; contract.ts languageWordKinds, `verdict_phrases`

## V2 (defect)

- **Where:** `packages/found/jurisdictions/src/languages/en.ts:483`
- **What:** The wholesale verdict pattern matches any quantifier, any is/are and any falsity word within reach, so honest scrutiny is found to be a verdict.
- **Evidence:** Probed, each answers `verdict_phrases`: "Every document is checked for fabricated signatures.", "Each report is read for false statements before it is used.", "Check whether all of the figures are invented.", "Not every claim from the office is false.", "All budget figures are to be checked against propaganda." The speaker pattern (line 489) does the same: "Ask what evidence shows the witness is not credible." Lifted from the old pattern, but no test shows it and the new test's name promises no strength of doubt is caught.
- **Breaks:** 6pjqx3 (strong scrutiny language without a verdict passes); v3j2jh

## V3 (defect)

- **Where:** `packages/found/jurisdictions/src/languages/en.ts:483-502`
- **What:** The verdict patterns miss ordinary inflections and forms of the very cases the entry names.
- **Evidence:** Probed, none found: "The officials always lie.", "The officials never tell the truth.", "The officials lie.", "The mayor lied.", "The mayor is lying.", "The spokesman was a liar.", "The spokesman is a habitual liar.", "City Hall lies.", "Mayor Smith lies." (a two-word name without the/this/that), "The spokesman isn't credible.", "Everything the agency said was false.", "Everything from the U.S. Attorney is false." (the full stops in U.S. end `[^.]`). The singular forms of the first two are found.
- **Breaks:** v3j2jh ("X lies", "everything from Y is false", a speaker called a liar or never credible)

## V4 (defect)

- **Where:** `packages/found/jurisdictions/src/languages/en.ts:506-519`
- **What:** The threshold patterns miss most plain counts and grade floors, and all of the third form the entry names, a required strength.
- **Evidence:** Probed, none found: "A claim needs two sources.", "Two independent sources are required.", "At least four sources are needed." (words stop at three), "Three or more sources are needed.", "A minimum of two sources is required.", "At least two named sources are needed." (only `independent` may stand between), "Every finding needs more than two sources.", "At least grade B is required.", "Grade B or better is required.", "Assert nothing below grade B.", "Every claim must be supported by strong evidence before it is asserted." The port notes say the `required_strength` pattern was dropped as a field's code, with no English put in its place.
- **Breaks:** 9ntqgt (a count of sources, a grade floor, a required strength)

## V5 (defect)

- **Where:** `packages/found/jurisdictions/src/languages/en.ts:509`
- **What:** The threshold count pattern finds a count of sources that sets nothing.
- **Evidence:** Probed, each answers `threshold_phrases`: "More than one source has complained of this office.", "At least one source at the agency has a motive." The contract says the kind `sets how much support is enough`; the sentence would be refused as a statement or filed as a bar. No negative in the test holds a count.
- **Breaks:** 9ntqgt; contract.ts `threshold_phrases`

## V6 (gap)

- **Where:** `packages/found/jurisdictions/src/languages/en.ts:520-550`
- **What:** The inference, scrutiny and pattern lists miss plural, verb and contracted forms of their own words.
- **Evidence:** Probed, none found. Inference: "These omissions do not mean guilt.", "Charges are not evidence of guilt.", "Silence doesn't mean agreement.", "Don't assume the figure is final.", "Silence must not be treated as agreement." (`should not be treated` is found). Scrutiny: "The office verifies its figures.", "Verifying the figures comes first.", "Ask about their motives.", "Their track records matter.", "Treat it as unreliable.", "Double-check every figure." Pattern: "The offices have a history of late filing.", and usually, always, frequently, regularly, tends to. Each such sentence of a policy is left over as `neither`, or a pattern is not told as one.
- **Breaks:** contract.ts languageWordKinds (`inference_block_phrases`, `scrutiny_phrases`, `pattern_phrases`); r3byxf through slice/bias readPolicy

## V7 (defect)

- **Where:** `packages/found/jurisdictions/src/profiles/oakland-alameda.ts:2034-2036`
- **What:** The guide states 48 hours, not counting weekends and holidays, for every special meeting of a City body, although the profile holds a different rule for a Monday meeting.
- **Evidence:** The deadline `omc_special_meeting_monday` (same file, line 1474, § 2.20.070(C)) puts the last posting at noon on the Friday before. For a Monday 18:00 meeting the guide's 48 hours would give the Thursday before. The guide neither states nor cites (C), so a member would take a lawful Friday-noon posting for late. The test ties only `omc_special_meeting_notice` to the guide.
- **Breaks:** vh1bas (sourced guide); 3c0nw4; the profile's own cited rule

## V8 (gap)

- **Where:** `packages/found/jurisdictions/src/profiles/oakland-alameda.ts:1981-1986`
- **What:** The federal guide leaves out what the law does when the agency is silent: the requester is deemed to have exhausted the administrative remedies and may go to court.
- **Evidence:** The profile holds this, cited, as the `consequence` of `foia_response` and `foia_appeal_response` (5 U.S.C. § 552(a)(6)(C)(i)). The guide offers the district court only `where a federal agency still withholds records after the appeal`, after `affirmed` or `partial`. A member whose request or appeal went unanswered is told of no route, and the text reads as if an appeal were always first.
- **Breaks:** vh1bas (the replies to expect and the routes); 5 U.S.C. § 552(a)(6)(C)(i) as the profile cites it

## V9 (gap)

- **Where:** `packages/found/jurisdictions/src/profiles/oakland-alameda.ts:1973,1979,2068`
- **What:** Routes that also follow silence are hung only on outcomes of a reply received.
- **Evidence:** `after` is the outcomes of a reply (slice/guides contract.ts ProcedureItem), and `none_stated` is a reply that states no outcome, with the office's own wording quoted. The court routes under the Public Records Act, the Sunshine Ordinance and the Brown Act are `after: [denied, partial, none_stated]`, though the Brown Act route itself runs `of the end of its 30 days` when the body never answers. No data or text says these routes also stand where nothing came.
- **Breaks:** 23vax9 (a correspondence entry's outcome); Cal. Gov. Code § 54960.1(c)(3), (4)

## V10 (gap)

- **Where:** `packages/found/jurisdictions/src/profiles/oakland-alameda.ts:1991-2019`
- **What:** The grand jury guide has no route for the action it is a guide to.
- **Evidence:** The kind is labelled `complaint to the civil grand jury` (line 1320), but all four items are about reading an agency's answer to a finished report: none says how to complain or what reply to expect. The port notes own the like hole for public comment and not this one; they list the grand jury as done. Either a sourced route is added, or the report says the guide is partial.
- **Breaks:** vh1bas (a guide for each kind of action, with its replies and routes)

## V11 (gap)

- **Where:** `packages/found/jurisdictions/src/profiles/oakland-alameda.ts:1940-1944,1975-1980`
- **What:** The Sunshine Ordinance items leave out two things the held source states: the outer limit once more time is taken, and mediation.
- **Evidence:** The quote held in test/fixtures/actions-law.ts:85 gives § 2.20.230(B), no later than fourteen days after the written determination, which the guide cites yet does not state, and § 2.20.270(C), mediation, a route after a denial that is listed nowhere in the guide.
- **Breaks:** vh1bas; the profile's own source

## V12 (gap)

- **Where:** `packages/found/jurisdictions/test/action-facts.test.ts:1290-1334`
- **What:** The guide test cannot catch a guide that misstates its law's period.
- **Evidence:** It looks for the deadline's number anywhere in `expect`. The unit and how days count are not compared (`20 days` would pass for 20 working days, and 48 hours passes with or without the excluded days), and neither is the 14-day extension, nor the Brown Act's 15 days, which no deadline holds. The citation check adds one citation to the held text by hand (line 1300). V7 passed it.
- **Breaks:** 2nzkzj, gjgwft; the test's own name (`its days are the profile's own`)

## V13 (defect)

- **Where:** `packages/found/signatures/src/timestamps.ts:114-117`
- **What:** `parseTimestampResponse` still searches the whole token for the digest, so a token over another digest is granted, and the new reads then give that token's instant and nonce for this capture.
- **Evidence:** Probed: a token whose TSTInfo holds the imprint bb..bb, with aa..aa in an octet string outside the TSTInfo, asked with aa..aa: answered ok, then `timestampInstant` gave 2020-01-01T00:00:00.000Z and `checkTimestampNonce` ok. A short digest (`bb`) is also taken as bound. The search was there before this change, but this change adds the structural reader (`readTstInfo`), which passes over the imprint. The header it extends (lines 4-7) already says that binding is guaranteed.
- **Breaks:** mwv4q5; contract.ts NotBound and TimestampToken (`bound to the digest asked about`)

## V14 (gap)

- **Where:** `packages/found/signatures/src/timestamps.ts:160-175`
- **What:** The reader takes tokens that are not a TSTInfo as RFC 3161 lays it out, though the contract says anything else is malformed.
- **Evidence:** Probed: version 9 is read (only version 1 exists); two nonces are accepted, the first being compared; a nonce after the tsa field is accepted; a nonce INTEGER with needless leading zeros is accepted; a fraction with trailing zeros (`.500Z`, which DER and RFC 3161 forbid) is read. An empty nonce INTEGER answers `wrong-nonce`, not `malformed`. Either tighten the reader or state the leniency.
- **Breaks:** contract.ts Malformed (`a token that is not DER of signed data over a TSTInfo`)

## V15 (gap)

- **Where:** `packages/found/signatures/contract.ts:374-378`
- **What:** `AI_LIST_KEYS` rests on a fourth kind of key while the canon names exactly three, and nothing ties the code to that entry.
- **Evidence:** t1np75 is settled as three kinds of key, release, recovery and ratify; its fold is only asked for in the port notes. The constant cites 37103q alone, which speaks of the service and not its key, so `canon cites t1np75` does not find it when the entry changes. Cite t1np75 here and fold it before the merge.
- **Breaks:** t1np75; jjnbmj

## V16 (gap)

- **Where:** `packages/found/signatures/test/release-notice.test.ts:115-127`
- **What:** The promise that no list key is a release key is not tested, and the test is bound to break when the first key is added.
- **Evidence:** It asserts `AI_LIST_KEYS` is empty, under which separation from `RELEASE_KEYS` holds of itself. Whoever adds the key must rewrite the test, and nothing would then stop a release key being listed. Assert that no entry, by `normalizeKey`, is in `RELEASE_KEYS`; that holds now and later.
- **Breaks:** contract.ts AI_LIST_KEYS (`None of them is a release key`); 2nzkzj

## V17 (standard)

- **Where:** `packages/found/signatures/src/bytes.ts:28`
- **What:** A comment is made untrue by this change: `latin1` is said to be used only on fields the SSH wire format holds as ASCII.
- **Evidence:** src/timestamps.ts:182 now uses it on a token's GeneralizedTime.
- **Breaks:** 253mer; rgtx4a

## V18 (standard)

- **Where:** `packages/found/jurisdictions/src/languages/en.ts:476-477,504`
- **What:** Comments restate the canon beside its citation.
- **Evidence:** `A verdict is a truth value given wholesale to a source, or a speaker called a liar. Doubt, however strong, is none` is v3j2jh and 6pjqx3 over again; `A threshold counts sources or names a grade` is 9ntqgt, less the required strength it names, so the copy already differs from its source.
- **Breaks:** 7e3qd3

## V19 (standard)

- **Where:** `packages/found/jurisdictions/contract.ts:441-444`
- **What:** The doc comment of `LanguageWord` no longer reads as a sentence, so what a phrase kind promises is unclear.
- **Evidence:** `or for the kinds of phrase one tested alone against a sentence, with its own word boundaries and flags; for the kinds that carry one, its value`: `one` has no clear antecedent and the lines are badly wrapped. src/lists.ts:222-224 is broken the same way.
- **Breaks:** xh1y8s
