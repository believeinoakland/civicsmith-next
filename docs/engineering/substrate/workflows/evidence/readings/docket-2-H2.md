# docket, reading 2, part H2

As the checker returned it.

## H2-1

- Marked serious by the checker: yes (severity given: defect)
- File: /home/user/wt/p11-docket/packages/slice/docket/src/shown.ts:48 (statesShown; used at :64 by filings/readFiling and at :111 by filingFor); src/filing.ts:174-180 (isCopyPurged in seenOf); src/filing.ts:195-200 (standsOf's reason)
- Source: contract.ts filingFor: 'It gives words to no call that may not see the document they are said on'; restateFiling: 'all that is stated from then on ... told to whoever may see the copy'; rule 'who sees a filing'; canon 72kdx3, yw3b6b

SERIOUS. Once a redacted copy that is limited to a project is purged, everything the filing states becomes readable by everybody who sees the original document. Sight falls back to the document the filing was first on (seenOf, isCopyPurged). statesShown then gives the newest statement without asking whether the call could see the document it was said on. Only the history's reasons and the pressure note go through toldTo; `states` and `stands.reason` don't, nor does FilingDue.from.

Probed in workerd (/tmp/claude-0/s/763095083516/scratchpad/p11-docket/check-H2/probe.cases.ts, case 'copy purged'):
1. A document is limited to TIPS and an outcome is filed on it.
2. The filing is restated onto a redacted copy approved `as_original`, so also limited to TIPS, with new words.
3. The original is opened to the team. dee, who is outside the project, still gets `filing_unknown`.
4. The copy is purged. dee's readFiling and filings now answer `states.says` = 'SECRET of the project' and `states.reason` = 'SECRET why'. The history of the same answer withholds the restating's reason as `null`.

By reading, filingFor gives the same words, and the reason of a declining or taking back said on the copy is told too.

## H2-2

- Marked serious by the checker: yes (severity given: defect)
- File: /home/user/wt/p11-docket/packages/slice/docket/src/removing.ts:64-69 and 121-125 (with src/door.ts:122-125; src/tables.ts:87 CLAIM_REASON)
- Source: contract.ts ExpungedPlace ('why a claim was set aside, by its inbox item'), NothingThere ('Nothing is held at a place named, or the call may not see it'), expungeFromDocket ('removes it for good'); canon 9vk4q9, etn4a5; intake/sources' rule 'a copy put back'

SERIOUS. In a team's copy put back, why a claim was set aside can never be expunged. CLAIM_REASON is an `exported` table, so the member's words travel and stand in the copy. expungeFromDocket reaches them only through submissionOf, which reads the item from the inbox. intake/sources' rule 'a copy put back' says that no item of the inbox is in such a copy. So the act answers `nothing_there` on every ground, unlawful to hold and court order included, while the words are still held and go on into every later export.

Probed (same folder, case 'claim put back'): a claim was set aside with the reason 'SECRET three', and the intake_sources rows were emptied as in a copy put back. expungeFromDocket({at:'claim', item}) answered {ok:false, code:'nothing_there'}, and the words were still in meaning__slice_docket__claim_reason. CLAIM holds the item and its case by itself, so the inbox isn't needed to know that something is held.

## H2-3

- Marked serious by the checker: yes (severity given: defect)
- File: /home/user/wt/p11-docket/packages/slice/docket/src/acts.ts:66-70 (linkKept), applied at :114 after the judging; held so by test/workers/acts.cases.ts, 'a link to a filing the caller may not see is neither told nor lost'
- Source: contract.ts NothingReplaced: 'was not listed as received without its text, or is another's. What a filing states of this already isn't judged again as it is restated, from the same'; canon ytjbfz

SERIOUS. A response restated as from somebody else keeps, unjudged, its link to another person's filing. linkKept puts the hidden `inPlaceOf` back whenever both statements are responses, and never compares `from`. statedJudged had judged the statement with `null`, so `nothing_replaced` was never asked.

Example, which the package's own test asserts: the Port Board's response stands in place of the Board's receipted filing, whose document is limited to a project. A member outside that project corrects the sender to Ada Voss. The record then holds that Ada Voss's response stands in place of the Board's, and says so to everyone who sees both. For a caller who sees the link the same restating is refused as `nothing_replaced`. Keeping the link is promised only for the same sender, and leaving it out where the sender changed would tell the caller nothing either.

## H2-4

- Marked serious by the checker: no (severity given: standard)
- File: /home/user/wt/p11-docket/packages/slice/docket/CLAUDE.md, 'How it is built', the point 'Every row of a filing goes with the document it was first filed on' (against src/removing.ts:95-102)
- Source: canon pg6v0z (the package's CLAUDE.md names its contract and what it is responsible for), 253mer; canon 5qbxm3

Not serious. The page says of a filing 'Its hold is asked of the whole store'. overOf asks the whole store only where the filing has no document or its acts rest on more than one; otherwise it asks of the one document. The package's own test relies on that ('The hold is over the other's document alone'), and the code is right by 5qbxm3. Whoever builds by the page would widen the hold, and refuse confidential expungings that no hold covers.
