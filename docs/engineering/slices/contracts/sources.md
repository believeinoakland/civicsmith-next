# Contract of `intake/sources`

Written 22 December 2026 (harvest map §6 items 32, 53, 69, 289, 309-311, 313; survey A §1.2, §2.5, §4, §7). Contract only, type-checked; no test run. Corrected the same day from the blind check (`sources-verify.md`; the fixes are in `sources-port.md`). "Old" is the read-only repository's `sources` and `doorbell`.

*Fitted on 22 December 2026 by `claude/s-b5-kernel` (`../below/b5-kernel-port.md`): `registerHoldCheck` and `expungedStillHeld` are gone: `sources-clear` clears inside the store's `askHold`, and `SOURCES_ITEMS` tells whoever may act on what still holds a removed file. `SourcesStart` gains `items`.*

*Brought to harvest map §6 items 322 to 329 by `claude/s-b6-intake` (`../below/b6-intake-port.md`): marking a paid result cuts its address back (T7); a case is given the day of a receipt, never the time (Q3); a waiting file's safe view is `intake/file-safety`'s, through `waitingFile` and `SourcesStart.forgetWaiting`; who is told of a file removed elsewhere depends on the ground. Q1 to Q3 and T1 to T9 are decided and folded.*

*Brought on 22 December 2026 to items 343 and 351 (e) by `claude/s-intake-next` (`intake-next.md`): a publishing package is told which timestamps would tell the hour; a receipt's id is never given it; what is seen of a source follows its material when that is limited afterward.*

## Refusals and limits a member or a source would meet that the canon does not state

For the coordinator to bring to Bob. Those marked * are the likeliest to surprise.

**Someone with no account**
1. * A file handed in at the doorbell is 8 MB at most, one file to a knock (the old figure). With 5 knocks in 10 minutes, a large scan can't come this way; the sender leaves a contact, or splits it.
2. A note longer than 2,000 characters, or a contact longer than 300, is refused and never cut short (the old code cut them in silence).
3. Nobody can take a knock back, or read it again.
4. A source can answer about consent only with the secret they knocked with. One who gave none answers through a member. A lost secret can't be recovered.
5. * A source's consents, and answers whose secret isn't known, are held to the same figures as knocks (5 and 10 in 10 minutes), counted apart. A withdrawal by a known secret is never refused, whatever flood is going on.
6. * A source may withdraw everything by the secret alone. To consent they need a question's id, which a member gives them; Civicsmith sends it to nobody. The page never shows what the question was about.
7. People whose address Civicsmith can't see share one count.
8. A signed-in member can't knock. They upload.

**The inbox**
9. Pulling, discarding, returning and recording ask for the contribute permission. Any member can read the inbox.
10. * An item is cleared seven days after it was *discarded*. Bob's figure was "a week after receipt?" (1 October). Counted from receipt, a knock discarded on its tenth day would vanish at once, with no way back.
11. A source's withdrawal can't be discarded, only recorded (`jp8djv` implies it).
12. * A knock pulled for named projects disappears from everyone else's inbox, with its sender's other traces. They may remember that it was there.
13. Discarding several answers each by itself. A pulled knock can't be returned to new, and nothing more can be done with an expunged one. Only a knock can be pulled; what waits for another part of Civicsmith is recorded there.
14. A knock pulled for a hidden project sorts as having no project, for anyone who may not see that project.
15. Only an administrator turns the gatekeeper on or off. It is off at first. It discards two things only: the same file again with nothing new said, and words that are nothing but ten or more web addresses; never from a sender who gave a secret or a contact. The sender isn't told.
16. Totals of knocks turned away are kept for 30 days, by the UTC day.
17. A waiting file is looked at only in file safety's safe view, never opened.

**A source**
18. * There is no list of the team's sources. One is reached from what they gave.
19. * Every entry about a source names at least one member who may read it, even where the detail isn't stored, since the evidence can tell as much. Everyone else who sees the entry sees that something is known, of what kind, how, and who recorded it. That a source is linked with another is seen so too; with which is told to the readers alone, and each look is logged. For a hostile claim they are told neither who made it nor when, which would lead to the name.
20. * An administrator can't read a detail unless named. If every reader leaves the team, nobody can read it, and someone who knows it records it again.
21. An administrator reads the log of readings only for a source, and an entry, they may see at all.
22. A name one member alone knows stands on the ladder as "partly known", not "known to the team".
23. * A replaced entry's consent doesn't carry over to the new one. It is asked again.
24. Only the member who brought a document in says who gave it, until they leave; then any contributing member who sees it may. Where the same file came more than once, each arrival has its own giver. Until someone says, a publication treats the source as withheld, unless the file also came from no person. Nobody can state a giver for a document that was fetched, made in person, cut from another or imported, or for a pulled knock.
25. The assistant can reach nothing here, not even at the member's direction (question 2).
26. A detail is 400 characters at most.

**Consent and publication**
27. * A person's name that only a hostile party published is never offered as "already public". It takes the source's consent. Repeating it, even as a claim, would tell readers that this is the team's source.
28. A hostile claim's detail can't be consented to directly. The source is first asked whether it may be confirmed, by their secret or through a member; it is then confirmed by an entry of its own, and that entry's detail is consented to. Taking that consent back leaves the claim unconfirmed again.
29. A withdrawal for the team also ends consent for the public.
30. A detail known but not stored can't be published until someone records it.
31. * "Already public" needs a web address, or a document Civicsmith itself fetched as the public can: never something the source sent. Stating it shows the detail to every member who sees the entry. Where a hostile claim of the same kind was ever recorded, it isn't enough: the source's consent is needed.

**Paid results**
32. One arrival at a time, by the member who captured it, with the service named. A mark made in error can be taken back by them. When they have left the team nobody can. * Marking cuts the captured address to the end of its path, for good; where the path tells what was searched for, the member cuts it shorter, and is shown what stays, and whether the longer address still stands by somebody else's public capture. * While any litigation hold stands in the team no result can be marked.

**Removing**
33. Any contributing member who sees an item, or a source, can remove what it holds for good, on the four grounds, reader or not. While any litigation hold stands in the team, the confidential ground is refused: a hold can't be matched to an inbox item.
34. A source's answers can't be removed.

**Added from the blind check**
35. * What was learned of a source through material limited to projects is seen only by those who may see that material, its readers and whoever recorded it, though the source knocks again for everyone to see. The others see the source, and nothing of what is known.
36. * A consent or a withdrawal that a member records needs the instant it was given, never one still to come. Where only the day is known, a consent counts from its start and a withdrawal from its end, so a withdrawal always wins its day.
37. A document open to the team whose original is limited says to others only that it came from something they may not see.
38. While a source's withdrawal waits, saying that someone else gave the document doesn't free it.
39. The service's name on a paid mark is 200 characters at most. Evidence is never blank, and 2,000 characters at most. Every reason asked for is required and held to the same 2,000.
40. What a member cites as evidence from the inbox may later be cleared or expunged. The entry then says it is gone, and stands on the member's words.
41. A case gives one reason for withholding a source, the same whether or not the team knows who they are.
42. The evidence of a consent about a pseudonym, or of a withdrawal of everything, is read by the member who recorded it and by nobody else.

**Decided not to limit:** the inbox has no cap. A flood at the bound is about 1,440 knocks and 11 GB a day. Turning a whistleblower away costs more, and the gatekeeper, discarding many at once and the week's clearing answer it.

## Choices, with tradeoffs

1. **One inbox with kinds.** Comments on a review copy and docket submissions wait here too (`tdqc2j`, `9e8382`); their owners bind a kind, say who sees one, and mark it recorded after their own commit. *Against:* two commits, so an item may wait a moment after its act is done; the second call is harmless.
2. **A source exists from the knock,** as part of its row, so what is known can be recorded before anything is pulled (`zs2kg2`). `kdt899` holds: one row and its file.
3. **`readDetail` is an authored op with no rung (an observation),** since a look may write nothing and `zy2aav` asks for a log. No other read answers a detail, so nothing is logged by accident or missed.
4. **Superseding is explicit** (T8). The old code let any later entry of the same kind replace the earlier, so a wrong name could push out a right one, and two true employers couldn't stand together. *Against:* the member must say which entry is replaced.
5. **"Mistaken" is a kind of entry.** A wrongly recorded name had no remedy but another name.
6. **Consent for the public covers the team; withdrawal goes the other way.** The old code left a consent for the team standing that nobody gave. Order is by when it was given, as the member who records it states, so an old consent recorded late never overrides a newer withdrawal, and a tie goes to the withdrawal. *Against:* a wrong date can still be stated; it stands under the member's name beside when it was recorded.
7. **Two audiences, not three.** The old third, "a member", is the entry's readers.
8. **An entry has a sight of its own, and a source's rung follows it.** It is fixed by what its recorder could see of the source then, never by what others hide, so a hidden project changes no outsider's answers. *Against:* two members may see one source at two rungs, and an outsider may record again what is known already.
9. **Re-evaluation is flagged by the consumer, as the scheduler,** because the member who records an entry may not see every document of the source's. A second knock flags nothing: a stranger's act changes no record.
10. **`attributionOf` answers `rests`** so `slice/basis` can fill `sourceWithheld` without knowing anything of sources; `restsOf` answers that alone, for a call of any class, since the assistant reads findings. It judges on everything held, so nobody is told "no source" because one is hidden from them.
11. **The pseudonym is a detail** that can be consented to (`yt47r5`).
12. **The secret's key is a binding,** required at start. The old code made one where none was bound, and kept it in the store beside what it protects. *Against:* a lost key means no returning source is recognized.
13. **Dropped:** the reads "as at an instant" and "changes since", since publication judges consent in the turn it publishes; listeners, for feeds; the link by a secret a member types in, since whoever holds the secret can answer as the source (a source who wants to prove a link knocks again); sentences; fingerprint tables (`CallerSource` does it); the grade cap, which capture computes.
14. **A document that also came from no person stands on `no_source`.** A public file that someone knocked in as well keeps its grade, and its sender's withdrawal holds no case. *Against:* the case then says nothing of who first handed it in; the publisher cites the public arrival.
15. **A recognized withdrawal is outside the published bound.** *Against:* wrong secrets are refused at the bound and a right one is not, so guessing isn't slowed by it. A secret has 20 characters or more, and a right guess already gets a different answer. Repeats make no second item, so nothing can be filled.
16. **`publicAt` is apart from evidence,** since evidence is for the readers and a public citation is for everyone.
17. **A replaced giver still counts for a waiting withdrawal,** in silence: a refusal would tell of a source the member may not see.
18. **The receipt's fingerprint is a digest of the receipt, not of the file,** so a published case doesn't let anyone test a copy of the original against it.
19. **What is removed takes the file's digest too.** The tombstone keeps the ground, who and when.

## What other packages must offer or change

**Blocks the implementation**
- **`intake/capture`** (done at integration: (a) `documentsGone`, (b) `arrivalsOf`, (c) `holdersOf`): (a) a feed or a call for every expunging, with its ground, who and when, and for every original given up for its redacted copy, so that an item whose document is gone loses its sender's words, contact and file name too; today only expungings under a hold are fed. (b) An internal read of every arrival of a document, second sightings among them: when, by whom, how it came (given, fetched, own browser, in person, unpacked, imported), and whether signed in. `observationsOf` names no member and provenance keeps no sign-in for a file brought from the member's own browser. Givers, marks and `restsOf` rest on it. Until it says so, `paidReader` answers `null` for what it can't tell, which keeps the arrival lowered (`pv4be6`), so no change to `PaidReader` is asked. (c) An internal read of the documents that hold a digest, and whom to tell of each, for `expungedStillHeld`; its own feed of that name tells of documents alone.
- **`kernel/authority`** (on `claude/below3`): `activeMemberReader`.
- **The installer and the composition root**: a binding for the knockers' key, apart from `registerSourceKey`'s.

**Blocks a part**
- **`intake/file-safety`**: a safe view of a waiting file, admitted by `waitingFile`. It should check one only with scanners in the team's own copy: a file sent to an outside service before anyone pulled it could expose its sender.
- **`kernel/record`** (on `claude/below3`): `cascadesSetOff`, for findings in a project's scope.
- **`substrate/organisations`** (done at integration): the comment on `registerSourceReader` names `intake/sources`.
- **The edge**: a body too large to be read is refused before the op, so the day's total misses it unless the edge refuses by size after counting. It says "nothing was received" where the instance itself is silent.
- **`found/runtime-limits`**: rows for the knock's size and the bounds, if it is to hold every figure.

**What the packages above give or take**
- `slice/docket`: `arrivalsGiven` and `fileItem` for the arrival a response came by, which it keeps by its name; `withdrawnOf` for whether that one's giver took it back, recorded or waiting; `withdrawalsWaiting` for a case's own documents; `restsOf` for what somebody gave. `arrivalsGiven` gives it the instants to judge by, never to publish; and by `fromCopy` which arrival is only of what a redacted copy was made from, so that no response is taken to have come by it, and of which that can't be told, so that a member is asked.
- `slice/case-signing`: `attributionOf` and `withdrawalsWaiting` for `source_not_consented` and `withdrawal_waiting`, last, in the turn that publishes; asks for consent at that moment (`f5684r`). `slice/case-preparation`, `slice/case-drafts`: `attributionsChanged`. `slice/inquiry`: `restsOf` for `sourceWithheld` (`withheld` and `undetermined`), and `sameGiver` where it judges independent legs; it tells no caller which documents were paired.
- `slice/case-drafts`, `slice/docket`, `slice/action`: bind their kinds here, not in capture as survey E says.
- `slice/publication`: a document's own words, name, note and custody may tell who gave it. That check is the publisher's reading; nothing here can do it.
- `kernel/notice` or whoever tells members: `expungedStillHeld` and `expungedUnderHold`. Else nothing. Knocks raise no item (`ta4bwf`), and the hold on publication says why by itself.

## Provisional

- **`qbvmsv`** (a withheld source's grade): here only the fact that the source is withheld. **`57ccjg`**, **`2rav70`**, who takes over a sweep: not touched. `m99y27` and `eamk94` are provisional in the canon and followed. `f55t0n` (what a sender is told next) is open; the contract gives the receipt and no promise.

## Questions

**For Bob**
- **Q1. Who may turn on the gatekeeper?** The canon says a team may have one and not who decides. An administrator can't, by the closed list of their powers (`y830vm`). *Recommend:* an administrator, added to that list, as for file safety tools. It decides for the whole team which strangers are heard. The contract does so meanwhile.
- **Q2. May the assistant help write about a source?** The source's screen offers "Help me write this" (`6yvt2d`). The words would go to the AI's provider. *Recommend:* no; take that act off this screen. What a team knows of a source is the most dangerous thing it holds, and the entries are a line long. The contract gives the assistant nothing.
- **Q3. May a published case give the exact time a source's material came in?** The published case must show "an unnamed source" with the receipt's fingerprint and time (`bas156`). A time to the second can point to a person: who was at work, whose network was used. *Recommend:* publish the day. **Decided: the day,** by UTC; the contract gives no package the time.

**Technical**
- **T1. `k08zk3`: the doorbell is "the one route" with no account.** A stranger's docket submission needs none either (`cdnz03`). *Recommend:* say in `k08zk3` that the inbox takes other kinds, each with its own published bound.
- **T2. `2r1e0v` states the old bounds (12 and 300).** `by3gze` has Bob's later ones (5 and 10). *Recommend:* fold.
- **T3. `zefg95` (only a member discards) against `xs06z7` (a gatekeeper dismisses).** *Recommend:* say in `zefg95` "or the gatekeeper, where the team has turned it on". What it discards stays a week.
- **T4. `84qp3v` (handled knocks stay visible) against `72kdx3`.** *Recommend:* by recency, except those limited to projects; say so in `84qp3v`.
- **T5. `yt47r5` allows a detail "already public elsewhere"; `gdav1q` says the team never adopts a hostile exposure.** *Recommend:* limit 27, and a clause in `yt47r5`.
- **T6. Limit 10's week.** *Recommend:* put "seven days after it was discarded" in `84qp3v`.
- **T7. A captured address can hold the words a member searched for on a paid service,** which `pv4be6` says is not recorded. Capture keeps addresses whole. *Recommend:* on a result marked paid, capture keeps the host and path and drops the query; decide with capture. **Decided so,** and the member cuts the path where it tells.
- **T8. `gd690k`: "a later entry supersedes an earlier one on reading".** Taken to the letter, a wrong name recorded late pushes out a right one, and two employers can't both stand. *Recommend:* say "an entry supersedes the one it names", choice 4.
- **T9. `e7sb3z` and `wphg6m` against `jp8djv`.** *Recommend:* say in `wphg6m`'s place for answers that the published bound is on consents and on answers not recognized, and that a withdrawal by a known secret is outside it (choice 15).
