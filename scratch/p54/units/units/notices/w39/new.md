##### nfbd4kbjt edge/words requirement vkn739 2026-12-30T15:08:03.262Z sender=ct5t4ebc6 sources=['ct5t4ebc6']


##### n2tp5h0qg fleet/agent requirement j5fgvq 2026-12-30T20:18:26.889Z sender=cmhwsdr99 sources=['cmhwsdr99', 'cskxerdvn']


##### n6q08ppxt fleet/agent requirement mhtmea 2026-12-31T16:35:22.641Z sender=cke83ajad sources=['cke83ajad']


##### nggfvbkkt fleet/keyholder requirement x25wvn 2026-12-30T15:17:19.637Z sender=c3me3pa5m sources=['c3me3pa5m']


##### nrs4r6ptd fleet/keyholder requirement rkzt3a 2026-12-30T15:17:19.637Z sender=c3me3pa5m sources=['c3me3pa5m']


##### ndaa5cdqj fleet/provider-programs flaw j5fgvq 2026-12-31T16:26:00.616Z sender=3z91de sources=['report by vm:13159 2026-12-31T16:26:00.616Z']
Claude Code is offered with one of its ways of signing in only. Its row in `src/programs.ts` says `takesKey: false`, so `src/hold.ts` answers `openKey` with "way-not-offered", and the adapter names no `keyName`.

`j5fgvq` asks that the program stay as Anthropic publishes it, "with none of its ways of signing in taken away". Anthropic's page (https://code.claude.com/docs/en/legal-and-compliance, read 31 December 2026) says that customers "may not remove, disable, or restrict any authentication method built into it (including methods that permit signing in with a Claude account or the user's own API key)". The binary is unmodified, but whoever uses it through Civicsmith can't use their own key with it.

To mend: `takesKey: true` and `keyName` for `claude-code`; the rule in CLAUDE.md that only a key "that no model's address takes" counts gets this exception, with its reason; `slice/ai-catalog` then offers `program_key` for it, and the test that looks for a program with `takesKey` and `signInEnds` is looked at. See in the same piece of work whether signing in through Bedrock, Google Cloud or Microsoft Foundry, which the page names too, is restricted by how the program is run, and tell Arch.

The subscription way stays exactly as it is. Before a plan is offered to a real team; not before the first walk.

##### nsnkz0kjt found/ai-gate requirement mhtmea 2026-12-31T16:35:22.641Z sender=cke83ajad sources=['cke83ajad']


##### n8tz6fynh found/redaction flaw RedactDetail 2026-12-30T16:14:48.746Z sender=n86pp6 sources=['report by vm:19498 2026-12-30T16:14:48.746Z']
Left over from `nv6zyxj29`, which mended this for compact fonts (Type 1C). `redactFile` still refuses a covered copy of a PDF (`font_tells`) where a letter was covered in a simple font whose program is of the oldest kind (Type 1, `FontFile`), and what is left shows a glyph without a plain Latin name: "Th" as one glyph, a hyphen named by its Unicode number, Greek, a letter of Central Europe.

Whom it meets: LaTeX (pdfTeX), and OpenType fonts as LibreOffice carries them (the fixture `type1.pdf` is one). Where no such glyph is left the copy is given, in a font of the reader's, and says so (`fonts`).

The same refusal is left for a compact program that isn't understood: one that makes a letter of two others (an accented letter of a converted older font), that has its glyphs by codes in a simple font, or that uses one of the two lists of names for expert fonts.

To mend: read a Type 1 program (its encrypted part, its parts and its glyphs' outlines, which are written in an older kind of code) and write its letters left as a compact program, by `packNamedGlyphs`' form (`src/pdf/compact.ts`): the outlines have to be turned into the newer code, flexes and accents of two glyphs among them. Some 250 lines and two cases.

##### nj1cb581b slice/ai-accounts requirement 7gsw18 2026-12-30T15:17:19.637Z sender=c3me3pa5m sources=['c3me3pa5m']


##### nv5yx395b slice/ai-accounts requirement j5fgvq 2026-12-30T20:18:26.889Z sender=cmhwsdr99 sources=['cmhwsdr99', 'cskxerdvn']


##### njyc51773 slice/ai-accounts flaw KeyNotFound 2026-12-31T16:06:47.119Z sender=kafe1f sources=['report by vm:12233 2026-12-31T16:06:47.119Z']
Whoever says that an account's key was entered can be told "No key was found where one should be. Enter the key again." though nobody could look. `held` of `KeyStore` answers `null` "when that cannot be told", and the act (src/connect.ts, `(await keys.held(keyDue)) !== true`) refuses that with `key_not_found`, as it does where the store is known to hold none. The contract says so of the code ("or cannot say"), but its words in `edge/words` (src/words/refusals.ts) say only that no key was found. Found by reading the code, not by a run.

What it breaks: the member is told something that isn't known, and is led to enter a key that may be there already.

To mend: refuse `null` with `key_store_unavailable`, which the act may answer already, and take "or cannot say" out of the comment of `KeyNotFound`; a case for each of the two. It lies in the packages held by items 1306 to 1312, so it waits for Arch's word.

##### n3r2qc5f8 slice/ai-catalog requirement j5fgvq 2026-12-30T20:18:26.889Z sender=cmhwsdr99 sources=['cmhwsdr99', 'cskxerdvn']


##### n12gmg13v slice/ai-use requirement j5fgvq 2026-12-30T20:18:26.889Z sender=cmhwsdr99 sources=['cmhwsdr99', 'cskxerdvn']


##### nmhz80r4f slice/assistant requirement 5sn82d 2026-12-30T16:20:53.014Z sender=c81jj0de3 sources=['c81jj0de3']


##### n3e4gjrxp slice/assistant requirement mhtmea 2026-12-31T16:35:22.641Z sender=cke83ajad sources=['cke83ajad']


##### nc0vjnr8f slice/case-checks flaw composeCase 2026-12-30T15:45:16.736Z sender=1jgapv sources=['report by vm:17069 2026-12-30T15:45:16.736Z', 'report by vm:20669 2026-12-31T16:14:13.643Z']
A case can say that a rule binds an office, or that the office didn't follow it, while a paper limited to another project says otherwise, with nothing beside it. `boundOver` (src/bound.ts) leaves out whatever doesn't count in the project, and compares only what counts with what may go; it never compares either with the whole record. So where a paper of another project says that the vote by which the rule was adopted, or enacted, was reversed, or that the office is outside the rule, the leg says "binds" and gives its ground. The outcome of a determination that the case carries has the same by `slice/norm-answers` (`uncountedOf`, `boundOn`), and `slice/success-records` leaves the hidden paper out of what it rests on (`countingIn`). Neither the case nor its owners are told. For a duty's law item 1286 decided this: the case states a conflict with a record not shown, and each owner is warned before signing. Found by reading the code, not by a run.

To mend: as `endOwn` (src/ended.ts) does for a duty: whether the rule was in force and bound the office on the act's days is asked in the project's own sight (`ownSight`) and by the whole record; where the two differ, `conflicts.ts` states `record_not_shown` for each finding that the leg or the determination stands on, an owner has to acknowledge it, and `whatMoved` asks again, since no feed tells it. `nb0k0387x` waits for this, since its mend makes more such answers firm.

A case can say that a standard binds an office by a paper that doesn't count in its project, or that may not go out with it. `restingElse` in src/bound.ts leaves out a law that imposes the standard, an act that adopted it, or the standard itself, only where a document of its *text* doesn't count or may not go (`normDocuments`). It never asks for the other papers by which that norm is in force on the day: the source of a record that it was known to be in force through a date (`knownThroughOf`), and the document or the event that gives its first day (`period.start`, and the captures or the enactment of `basis`). `boundOver` then finds "binds" both by what counts and by what may go, and the leg says so to the public, with nothing beside it.

Example: the Harbour Act imposes the harbour rules on the city. Its text states no end. That it was in force on the day of the act is known only by a record whose source is a letter that a member of the project received in confidence, and that may not be published. The case says that the rules bind the city. Without the letter the answer is "undetermined". The same happens where the source was limited to another project after it was recorded, and where the Act begins at an event that only another project's papers date.

What it breaks: that a leg is told by what counts in the project and may go alone, and never says another thing than a rule (rule: the rules of a case; `bindingStated` in src/cited.ts). `slice/norm-answers` does ask for these papers (`aloneCounts` in src/list.ts), so for the same norm and day a determination's rule reads "not known" and the leg "binds". The owners aren't told that the sentence rests on a paper that was refused, and a statement about a government goes out that no published paper carries. Where the source is the project's own, a comparison of the project's sight with the whole record's (item 1304) finds no difference, so it doesn't catch this.

The other way round, a codifier's copy whose current-through date only a hidden paper gives reads "undetermined" past that date, in `slice/case-checks` and in `slice/norm-answers`, and so tells that something hidden bears on the law. This is rarer: the paper has to have been limited after the law was entered.

To mend, after `npn2recxk`: `uncounted` of `InForceAsk` (`substrate/norms`) also passes over a known-through record by its id, and a current-through date by its document; with `npn2recxk` it already takes a first day away by its event or its document. `mayEndBy` of `substrate/norm-binding`, or `restingElse` itself, names these for the norm, each of `laws` and the norm of each of `provisions`, with their papers. An answer then only gets less firm, but for the current-through date, where the conflict with a record not shown (item 1304) has to stand beside it. One case: the letter above, first allowed to go ("binds"), then refused ("undetermined").

Found by reading the code, not by a run.

##### nts1wwfe5 slice/case-checks flaw DeterminationsForCases 2026-12-31T16:28:39.781Z sender=1jgapv sources=['report by vm:19562 2026-12-31T16:28:39.781Z']
A case judges an act by the day that the papers which count in its project give it (`acted` of `offices`, by `actsHere` of `slice/norm-answers`). Where only a paper limited to another project gives the act another day, or shows that it was called off, the case says that a rule was in force, that it bound the office, or that it wasn't followed, on the project's day, and says nothing of that paper. Neither do its owners learn of it before signing.

Example: the project's minutes give a contract's signing as 10 June 2020. Another project holds the signed page, dated 10 June 2018, before the rule began. The case says that the office didn't follow the rule. Item 1304 made a case say that a record not shown is in conflict where such a paper tells otherwise how the rule stood, and item 1286 where it tells the end of a duty's law; both compare on the act's day as the project has it, so neither finds this.

To mend: `offices` also gives each act's event. src/rule-apart.ts then takes the act's days once by the project's own papers and once by the whole record, and asks how the rule stood on each; where the two differ, the conflict with a record not shown is stated at the determination. The mark kept of a prepared case (`rulesStood`) takes in the event's days too, since no feed tells of them. Where the rule stood alike on both days nothing need be said of the rule; whether the act's day itself should then have a sentence, as a duty's end has (item 1286, reading 2), is to be decided with it.

Found by reading the code, not by a run.

##### n3qcaj80g slice/case-evidence flaw reachOf 2026-12-30T16:14:48.306Z sender=54g6gd sources=['report by vm:19487 2026-12-30T16:14:48.306Z']
A case can't be prepared on a duty that a paper limited to another project takes away for another reason than that its law had ended by now. Read in the code on 30 December 2026; nothing was run. It is so on `main`, and claude/br-hidden-duty, which mends `nh7pw2jv2`, leaves it.

What goes wrong: `occurrenceAt` of `substrate/obligations` refuses such a duty as unknown to whoever sees the paper, and to the whole record, and gives it to everybody else. `reachOf` then has it out of an owner's sight, who is told that another owner can prepare the case. One who sees the paper is told to cite the duty again, which can't be done. So the owners can only leave the finding out, and whoever can't see the paper learns that something is there.

It is so where, by the hidden paper:

1. the law began only after the day that set the duty running;
2. the law's end is recorded and still to come, and the duty is set running after it;
3. the law had ended before that day, and was in force again later;
4. another rule displaced the law on that day (see `n6hv17szk`, on an override that doesn't bind whoever owes);
5. the event that set the duty running has another day, whether or not that takes the duty away.

Example: a duty is set running each 1 November. An open paper says that its law took effect in 2020; a confidential one shows that it took effect on 1 January. By that one nothing was due last year.

What it breaks: `w6sevv`, whose sentence isn't about ends alone, and Bob's item 1089 ("The case must say so"). Item 1286 speaks only of an end.

What to do: where the project's own papers have the duty and the whole record hasn't, state it as those have it, beside "in conflict with a record not shown", as for an end. In claude/br-hidden-duty that begins at `dutyBehind` of `slice/case-evidence`, which today asks for an end that is past (`endedFirst`). It can't be done there alone:

- `isStillApart` of `slice/case-checks` tells by the last day of the law alone whether the conflict stands. In 1 to 4 both sides would give the same, and each prepared case would be void at once. It needs a read of `substrate/obligations`, answered at once, of whether a sight has the duty.
- `EndUnshown` and `EndToldOtherwise` of `slice/case-check-forms`, and the owners' words `screen.case.duty-otherwise`, say "whether, or when, the law or the order behind this duty had ended". That would be untrue in 1, 4 and 5.
- In 5 the days themselves differ, and the case states them. Whether the project's own day may stand there beside the conflict is a reading that item 1286 doesn't give.

##### nw02tnpp6 slice/case-evidence flaw dutyBehind 2026-12-31T16:28:40.800Z sender=54g6gd sources=['report by vm:19592 2026-12-31T16:28:40.800Z']
A case can say that a record not shown is in conflict with a duty although nothing is hidden. It is so where the duty comes from a section of a standard that is sold or can be read only on the spot, and that standard has ended. The project's own sight is made as a call of nobody's (`class: "interface"` without a session: `dutyIn` in src/duties.ts here, `ownSight` in src/seen.ts of `slice/case-checks`). `substrate/norms` tells the sections of such a text only to a member's own call and to the scheduler's, so in that sight the section is unknown and whether it ended is undetermined, while the whole record has the end. The two differ, and `endOwn` (src/ended.ts of `slice/case-checks`) takes that for a paper hidden from the project.

What it breaks: the published case says something false, each owner has to acknowledge a conflict that isn't there, and that the law had ended, which the project's own papers show, is left out.

To mend: both make the project's sight from the scheduler's call, as `ownSightOfRules` of `slice/case-checks` (src/seen.ts) does for rules since item 1304, and as `slice/success-records` and `slice/determinations` do. One case: a duty from a section of a paywalled standard whose stated last day has passed.

Found by reading the code, not by a run.

##### nhsgmck2h slice/counsel-packets flaw assemblePacket 2026-12-31T16:43:36.942Z sender=1x7a5m sources=['report by vm:12730 2026-12-31T16:43:36.942Z']
A packet for the team's lawyer carries Civicsmith's own statement that an office followed a rule or didn't (`statesOf` in src/stated.ts, by `statementOutside` of `slice/filings`). The statement is worked out by what counts in the project of the determination alone. Where a paper limited to another project shows that the rule had been repealed, replaced or overridden, that the vote on it was reversed, or that it didn't bind the office, neither the packet nor whoever assembles it says or learns anything of it, though that member may see the paper themselves. The lawyer then weighs a claim on a rule of which the team's own record says otherwise.

A letter had the same gap (`npm9805bv`). There a member is now told before they approve, by their own sight alone, and nobody else learns that there is such a paper.

To mend: tell whoever assembles a packet, or takes its file out, in the same way. `isRuleToldOtherwise` of `slice/norm-answers` compares how the rule stood to the project and to the caller. The one place that asks it for a letter is `src/told-otherwise.ts` of `slice/filings`. It is asked only of a member who sees the determination's project in full (`gate`, not `opened`). Nothing of it is kept, in the packet, its file or `moved`, and whoever may not see the paper is told nothing.

Whether the packet itself should say it is not settled; for a letter the question is put to Bob.

Found by reading the code, not by a run.

##### n9szgy5tx slice/docket-signing requirement k8jkfx 2026-12-30T15:08:03.262Z sender=ct5t4ebc6 sources=['ct5t4ebc6']


##### ngzezq9mh slice/docket-signing requirement vkn739 2026-12-30T15:08:03.262Z sender=ct5t4ebc6 sources=['ct5t4ebc6']


##### ny11qpbjf slice/docket-signing requirement 6mfsp9 2026-12-30T15:08:03.262Z sender=ct5t4ebc6 sources=['ct5t4ebc6']


##### ngc74s9xm slice/docket requirement 6mfsp9 2026-12-30T15:08:03.262Z sender=ct5t4ebc6 sources=['ct5t4ebc6']


##### nt9va2cse slice/docket requirement vkn739 2026-12-30T15:08:03.262Z sender=ct5t4ebc6 sources=['ct5t4ebc6']


##### nvwxgcbgs slice/docket requirement k8jkfx 2026-12-30T15:08:03.262Z sender=ct5t4ebc6 sources=['ct5t4ebc6']


##### npm9805bv slice/filings flaw beforeApproving 2026-12-31T16:18:52.294Z sender=g137f4 sources=['report by vm:12289 2026-12-31T16:18:52.294Z']
A letter or a filing says in Civicsmith's own statement that an office didn't follow a rule, or that it did, while a paper that not everyone in the project may see says otherwise of the rule, and nobody is told. `statedTo` (src/statement.ts) puts the statement whole into the text ("Civicsmith states what the evidence shows: ..."). It is worked out by what counts in the project alone. So where only another project's paper shows that the rule was overridden, that another version had taken its place, that the vote on it was reversed, or that the office is outside it, the letter goes to an authority as though nothing did.

A case says in its place that a record not shown is in conflict, and its owners are warned before signing (item 1304, `rulesApartStated` of `slice/case-checks`). "Not followed" goes out only where a published case states it, and that case has the sentence; but the letter doesn't repeat it, and whoever approves the letter isn't told. "Followed" and "asked nothing" need no case.

To mend: `beforeApproving` tells a member, by their own sight alone, that something they may see says otherwise of the rule. A member who can't see it is told nothing, and the letter says nothing, since a sentence about a hidden record could point to a source. If the letter itself should say it, that is for Bob to decide. The comparison is `stoodTo`, `isOtherwise` and `turnsOf` in src/rule-apart.ts of `slice/case-checks`, which this package can't reach: it would move to `slice/norm-answers`, for both.

Found by reading the code, not by a run.

##### nzt3s5hmb slice/norm-answers flaw stoodFor 2026-12-31T16:08:12.622Z sender=twrmqr sources=['report by vm:4696 2026-12-31T16:08:12.622Z', 'report by vm:19581 2026-12-31T16:28:40.313Z', 'report by vm:6006 2026-12-31T16:37:43.571Z']
A case states an outcome of a rule by how the other laws of the rule's list stood on the day too (`laws` of `RuleStands`). Where only a paper limited to another project shows that one of these laws was repealed, replaced or overridden, or its vote reversed, the case says nothing of it, though for the rule itself it now states a conflict with a record not shown (item 1304). It can't: which norms a law of the list was found in (`holdingLaw`, src/list.ts) is given to nobody. Found by reading the code, not by a run.

To mend: `stoodFor` answers, for each law of the list, the norms and portions it was read from; `rulesApartStated` of `slice/case-checks` (src/rule-apart.ts) then asks the same two sights of each.

That a rule was in force on the day of an act is answered as certain where only a paper that doesn't count in the project shows it. A rule's text states no end, and nobody recorded that it was known to be in force. So the project's own papers leave open whether it was still in force on the day. Then a paper limited to another project says that the rule was repealed two years after the act. `aloneOn` (src/list.ts) takes the whole record's answer, "in force", since a later end shows that it hadn't ended before; `aloneCounts` asks only the papers of the rule's own period, which names no repeal; and `endHere`, asked without the repeal, finds no end and leaves the answer as it is.

What it breaks: the outcome turns from "not known" to "followed" or "not followed" by a paper that people in the project can't see, a published case may state it, and it tells them that something hidden bears on the rule. The contract says that it is told for certain only where the papers that count say it too. The same holds of a repeal whose paper may not be published. A leg of a case has it right since item 1304 (`stoodByLost`, src/bound.ts of `slice/case-checks`).

To mend: where the answer is "in force" by a bound that the rule's own period doesn't state, one of the relations that end it later has to count, or a record that it was known to be in force through the day or later.

Found by reading the code, not by a run.

A rule reads "not known" for want of a paper that isn't needed. `aloneCounts` (src/list.ts) wants the stated first day and the two captures of a rule both to count in the project where it has both, and a stated last day to count though a record that it was known to be in force on the day, or a later end by another law, counts and shows the same. Of several papers that show the same one is enough, as the function's own words say of records and later versions.

What it breaks: a case can say at a leg that a rule binds the office and, of an act judged by the same rule on the same day, that this isn't known, since `slice/case-checks` takes one of several as enough (`stoodByLost`, src/bound.ts, item 1304). The answer is weaker than the record bears, never firmer.

To mend, with the second report of `nzt3s5hmb`: what gives the first day counts where the stated start or the captures do; and that it hadn't ended is shown by any one of the stated end, a relation that ends it later, and a record that it was known to be in force through the day.

Found by reading the code, not by a run.

##### nd9hgtg1y slice/public-docket requirement k8jkfx 2026-12-30T15:08:03.262Z sender=ct5t4ebc6 sources=['ct5t4ebc6']


##### nvef8x1qg slice/renditions requirement k8jkfx 2026-12-30T15:08:03.262Z sender=ct5t4ebc6 sources=['ct5t4ebc6']


##### n8ycqs9v9 slice/standing-acts flaw expungeStandingWords 2026-12-30T14:48:53.362Z sender=1hmeec sources=['report by vm:15899 2026-12-30T14:48:53.362Z']
Whoever removes the words of an act by its id takes along what an AI had proposed it by, though they aren't told those words, and where nothing else is left they learn from the answer that these stood.

`expungeAct` (src/expunge.ts) asks `beneath`, which goes through every source of words by the act alone (`WordsSource.under`), with no sight. Of an act taken up from an AI's proposal in an edit, what the AI had written is still its own (harvest map item 1261), and is told only to whoever may see all that its run had read. A member who may not, and who names the act, has them removed for good; and where the act has no earlier version and no reason of its own, the answer is "expunged" while they stood and "nothing_to_expunge" once they went. By the proposal's own id both are refused since slice/sweeps judges it (branch claude/br-words-9). Found by reading, 30 December 2026.

What would do: `under` is given the call's context too and says of each whether the call is told any word of it; what isn't told goes along where the act has words of its own to remove, as the contract has it, and is never all that there is to take: "nothing_to_expunge" then. So slice/following does it for a follow (`isAnyTold`, src/expunging.ts).

##### npn2recxk substrate/norm-binding flaw BindingTurnsOn 2026-12-30T15:46:31.774Z sender=vq90gy sources=['report by vm:17637 2026-12-30T15:46:31.774Z', 'report by vm:14083 2026-12-31T16:44:46.354Z']
`BindingTurnsOn` names no later version, correction or override of a law that imposes the norm, of a norm that takes it in or of an act that adopted it, and `versionInForce` of `substrate/norms` can't leave one out: `endedAt` (src/inforce.ts) answers `ended: "not_known"` by any that the whole record holds (`revisionsOf`, `overridesOn`), without asking `uncounted`, and `saysBy` (src/provisions.ts) makes "not known" of that. So where only a paper that doesn't count in a project holds one, that project reads that it isn't known whether the norm binds, and learns that something it may not see bears on the law. It never makes a norm bind falsely. The same report stands as the second one under `nb0k0387x`, whose own mend, of a repeal, doesn't meet it; this notice keeps it once that one is closed. Found by reading the code, not by a run.

To mend: `versionInForce` passes over a revision and an override whose norm `uncounted` names; and this type names them, of the norm, of each of `laws` and of each of `provisions`, so that whoever asks can leave them out. A case that then reads firmer says beside it that a record not shown is in conflict with it (item 1286).

A case can still say that a rule binds an office by a section of a law, or of a norm that takes the rule in, where the papers that may go out don't show that this section still said so on the day. `BindingTurnsOn` names no later version and no override of such a section (`npn2recxk`), so `slice/case-checks` can't ask of their papers (`stoodByLost`, src/bound.ts), and `versionInForce` tells only that nothing had come of them yet.

1. An open order overrides section 5 of the Harbour Act until an event, or until a later version of the order. Only a paper that the project sees, but that may not be published, says that the event had come, or gives the day of the later version. The whole record and the project's own sight both have section 5 in force on the day of the act, and the leg says "binds"; by what may go the section stood overridden.
2. An open paper is a later version of the Act, and only such an unpublishable paper gives the day on which that began, after the act. By what may go it isn't known whether it had begun, so not whether section 5 still said so.

`npn2recxk` says that what it describes never makes a norm bind falsely. That holds for `binds` itself; for whoever leaves papers out, as a case does, the same gap does. `slice/norm-answers` asks of both for itself (`standingOver` and `laterKnown` in src/list.ts), so there a rule reads "not known" where the leg says "binds".

To mend, with `npn2recxk`: this type names, of the norm, each of `laws` and each of `provisions`, the overrides with what ends each, and the later versions and corrections; `versionInForce` passes over those that `uncounted` names, and takes the day of an event or a later version that it names as unknown rather than as not come. `slice/case-checks` then asks of each of their papers in `restingElse`.

Found by reading the code, not by a run.

##### ncxnaaaq0 substrate/norms flaw takenBack 2026-12-30T16:03:45.594Z sender=xcrk91 sources=['report by vm:9435 2026-12-30T16:03:45.594Z']
A norm's next version isn't known as such once the vote that enacted it was merged into another record of the same vote. `enactmentTakenBack` and `endTakenBack` (src/taken-back.ts) hold the later event of a relation, which `neighbours` gives by its standing id, against the ids that norms were declared with (`enactedAt`: `byNext.includes(one.event)`, `made.includes(undoing.event)`), and one of these may name an event absorbed since by `mergeEvents`. Then `next` is `null` though the vote enacted the next version, and the rule reads "not known" from that vote's day on where the next version tells what came of it. The answer is weaker than the record bears, never firmer. Two norms enacted by two records of one vote, merged since, miss each other in the same way (`made.some((at) => events.includes(at))`). Found by reading the code, not by a run.

To mend: `enactedAt` answers each event by its standing id (`eventOf(...).value.id`), as `ofEvents` does already of the events it is asked of; with one case of a merge.

##### nrjqw7mwz substrate/obligations flaw standsOn 2026-12-30T13:30:54.662Z sender=k7jj2s sources=['report by vm:31393 2026-12-30T13:30:54.662Z']
What must be seen to be told that a duty's source was in force leaves two things out. Read in the code on 30 December 2026; nothing was run.

What goes wrong: `forceBehind` (`src/force.ts`), by which `standsOn` and each recorded change name what their word on the source turned on, names for the answer "in force" the norm alone, with its own bounds and what overrides it. It doesn't name:

1. another version of the norm's instrument that the answer passed over because a bound of it excludes the day, where that bound is dated by a limited paper. Whoever sees that version and not the paper reads "undetermined";
2. an amendment, repeal or move of a part of the norm that takes effect after the day, where a limited paper gives that day. Whoever sees the relation and not the paper reads "undetermined" too.

So a recorded change, or a table of a duty's acts, tells such a person firmly that the source was in force, though by what they see it can't be told, and they learn that some paper settles it.

What it breaks: `p80hn5`, `8vc2p7`.

What to do: with `withEnd` the same function names both already, and `ruleStands` asks it so. Name both without `withEnd` as well, only where another version or such a relation is seen, so that nothing else is kept from anybody; changes recorded before keep what they have.

##### nqbktftv5 substrate/time flaw mergeEvents 2026-12-30T15:45:16.320Z sender=y74wrq sources=['report by vm:17057 2026-12-30T15:45:16.320Z']
Merging two events that give the same day can bring a relation by which a vote was taken back to another event, and nothing tells it. The merge moves the ends of every relation of the absorbed event to the one kept (src/event-acts.ts, the two UPDATEs of RELATION's `from_event` and `to_event`), and sets off a cascade only where the kept event's date moved. So if a rule's adoption cites one record of a vote, and the letter that says the vote was reversed cites another record of it, then once the two are merged whoever asks anew reads that it isn't known whether the rule binds, while an outcome of `slice/norm-answers` kept before stays "not followed" until its next round over everything, up to a day, and no determination is marked as changed since a member looked. Found by reading the code, not by a run.

To mend: the feed of relations between events that `nagh8xrps` asks for tells, in the merge's transaction, each standing relation whose end the merge moved, as one that bears on the kept event from then on.

##### ndp5cf90a ui/ai requirement 7gsw18 2026-12-30T15:17:19.637Z sender=c3me3pa5m sources=['c3me3pa5m']


##### nzxtcmm6s ui/ai requirement x25wvn 2026-12-30T15:17:19.637Z sender=c3me3pa5m sources=['c3me3pa5m']


##### ndv3ngsqk ui/ai flaw assistant 2026-12-31T16:20:47.004Z sender=fwe55q sources=['report by vm:28973 2026-12-31T16:20:47.004Z']
In the conversation with the assistant, the words over what it proposed aren't true of several kinds. Read in the code on 31 December 2026 (3905f7837d); nothing was run.

The words: "Each waits where it is kept, until a member takes it up there or not." (`screen.assistant.proposed-says` in packages/edge/words/src/words/screens.ts, drawn by `madeShown` in packages/ui/ai/src/conversation.ts over everything that a run proposed). The contract says the same: "what was proposed, with the way to where it is held". No screen calls the act that takes these up, and none shows them while they are open; once set aside, the project's list shows them and leads nowhere:

- a figure read from a document (`fact` of `proposeToMoney`): `acceptMoneyProposal` is pressed on Money trail alone, for a figure's inclusion in a trail;
- what a document says of one time that a duty fell due (`proposeToOfficeActs` with an `obligation` and an `occurrence`): the page Power asks for the acts of a power alone, and the page of a duty asks for none;
- dates, events, who took part and how two events are linked (`proposeToTime`): `acceptTimeProposal`;
- duties and powers read in a source (`proposeToObligations`): `acceptObligationsProposal`;
- people, lines between offices, and that two records are one (`proposeToOrganisations`): `acceptOrganisationsProposal`;
- following something (`proposeFollow`): `acceptFollow`;
- a standing request, a sweep, or a document to watch (`proposeStanding`): `acceptStanding`;
- what is proposed for a followed register (`proposeForRegisters`): `acceptForRegisters`;
- a guide (`proposeGuide`): `acceptGuideProposal`.

What it does: a member is sent to look for something that no page shows, and what the assistant found for them stays undone without anybody being told. `b386fv`, under "Not built yet", speaks only of what was set aside, so it doesn't cover these.

To mend: either a page for each kind that shows the open ones with their acts, or words that say of these kinds that no page takes them up yet. What the assistant says or is told waits for the design of the exchange (items 1306 to 1312).

##### n7d8neja5 ui/case requirement vkn739 2026-12-30T15:08:03.262Z sender=ct5t4ebc6 sources=['ct5t4ebc6']


##### nbbw27b74 ui/case requirement k8jkfx 2026-12-30T15:08:03.262Z sender=ct5t4ebc6 sources=['ct5t4ebc6']


##### np5ktb3p1 ui/case requirement 6mfsp9 2026-12-30T15:08:03.262Z sender=ct5t4ebc6 sources=['ct5t4ebc6']


##### nvbjty6hx ui/matter flaw actionPlan 2026-12-30T15:36:26.701Z sender=pp80yv sources=['report by Port B #18 2026-12-30T15:36:26.701Z']
Low. On a plan's page, "Suggested options", among those set aside: removing is offered for one that was taken up since whenever its words are told (`asideHere` of `src/plan-suggested.ts`: `may && (states !== null || aside?.reason != null)`), though of such a one only why it had been set aside is left for `expungeOptionProposal` (`slice/plan-replies`) to remove. Where no reason was given, or the member isn't told it, removing is offered and refused as `nothing_there`. It tells nothing that the member isn't told. It was so before; since item 1261 it comes up more often, as why another member set an AI's proposal aside reads `null` to whoever may not see all that the AI had read.

To mend: offer it for one taken up since (`became` isn't `set_aside`) only where `aside?.reason` is a text; for one not taken up as now.

##### nm5w1896p ui/subjects flaw power 2026-12-30T16:10:35.927Z sender=xqy2n0 sources=['report by vm:2007 2026-12-30T16:10:35.927Z']
The page Power says of a proposal on an office's act that is set aside that it can be taken up later, and no page takes one up. The words: `screen.power.aside-help` ("It is kept with the proposal, which can still be taken up later."), beside the field for why, and those of the act `set_aside_office_acts_proposal` ("It can still be taken up later."), both drawn by settingAside in packages/ui/subjects/src/power-proposed.ts. Its askProposed asks for the open ones alone (no `aside`), and the kind "offices" in the project's list gives no address, so the list itself says that these can't be taken up on any page yet.

So the page promises what no page lets a member do (canon b386fv: "A member may still take it up later, like any other"). Found by reading the code on claude/sm-b18-aside, not by a run.

To mend: as the page Calculation does it (asideHere in packages/ui/subjects/src/calculation-proposed.ts): ask for those set aside, show them with setAside of ui/shell and the act that takes up an open one; and have the row of the kind in packages/ui/projects/src/aside-kinds.ts lead there (its `to`).

##### nekfe2qxh ui/subjects flaw moneyTrail 2026-12-30T16:10:36.502Z sender=xqy2n0 sources=['report by vm:2036 2026-12-30T16:10:36.502Z', 'report by vm:28916 2026-12-31T16:20:34.993Z']
The page Money trail lets a member set aside a figure proposed for a trail, by an act whose words say "It can still be taken up later." (`set_aside_money_proposal` in packages/edge/words/src/words/acts.ts, drawn by inTheTrail in packages/ui/subjects/src/money-figures.ts), and no page takes one up. The trail's own read answers only proposed inclusions not yet decided, no page of ui/subjects asks openMoneyProposals, and the kind "figures" in the project's list gives no address, so the list itself says that these can't be taken up on any page yet.

So the page promises what no page lets a member do (canon b386fv: "A member may still take it up later, like any other"). Found by reading the code on claude/sm-b18-aside, not by a run.

To mend: as the page Calculation does it (asideHere in packages/ui/subjects/src/calculation-proposed.ts): ask for those set aside, show them with setAside of ui/shell and the act that takes up an open one; and have the row of the kind in packages/ui/projects/src/aside-kinds.ts lead there (its `to`).

The page Money trail doesn't let a member set a proposed figure aside without a reason. Read in the code on 31 December 2026; nothing was run.

What goes wrong: `inTheTrail` in packages/ui/subjects/src/money-figures.ts (at 3905f7837d) leaves the reason of `set_aside_money_proposal` to the shell, which refuses an empty one ("screen.shell.reason-needed", packages/ui/shell/src/acts.ts). `b386fv` promises "with a reason if they wish", and `setAsideMoneyProposal` of substrate/money takes `null` for no reason given.

To mend: a field for why that may be left empty, as on the page Power.

##### n88p1v700 ui/subjects flaw standard 2026-12-30T16:14:49.149Z sender=xqy2n0 sources=['report by vm:19509 2026-12-30T16:14:49.149Z', 'report by vm:28904 2026-12-31T16:20:34.647Z']
The page Standard lets a member set aside what is proposed of a rule, by an act whose words say "It can still be taken up later." (`set_aside_norms_proposal` in packages/edge/words/src/words/acts.ts, drawn in packages/ui/subjects/src/standard.ts), and no page takes one up. The page asks for proposals with state "open" alone, and the kind "rules" in the project's list gives no address, so the list itself says that these can't be taken up on any page yet.

So the page promises what no page lets a member do (canon b386fv: "A member may still take it up later, like any other"). Found by reading the code on claude/sm-b18-aside, not by a run.

To mend: as the page Calculation does it (asideHere in packages/ui/subjects/src/calculation-proposed.ts): ask for those set aside, show them with setAside of ui/shell and the act that takes up an open one; and have the row of the kind in packages/ui/projects/src/aside-kinds.ts lead there (its `to`).

The page Standard never lets a member say why they set a proposal aside. Read in the code on 31 December 2026; nothing was run.

What goes wrong: the act on a proposed rule, force, relation, adoption or imposition is drawn with `reason: "none"` and always sends `reason: null` (`proposedOn` in packages/ui/subjects/src/standard.ts at 3905f7837d). `b386fv` promises "A member may instead set a proposal aside, with a reason if they wish", and `setAsideNormsProposal` of substrate/norm-binding takes and keeps one. So whoever looks back at what was set aside there reads "No explanation is shown." of every one, though nobody was asked.

To mend: a field for why that may be left empty, as on the page Power.
