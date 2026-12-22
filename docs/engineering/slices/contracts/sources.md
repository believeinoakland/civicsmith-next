# Contract of `intake/sources`

Written 22 December 2026 (harvest map §6 items 32, 53, 69, 289, 309-311, 313; survey A §1.2, §2.5, §4, §7). Contract only, type-checked; no test run. "Old" is the read-only repository's `sources` and `doorbell`.

## Refusals and limits a member or a source would meet that the canon does not state

For the coordinator to bring to Bob. Those marked * are the likeliest to surprise.

**Someone with no account**
1. * A file handed in at the doorbell is 8 MB at most, one file to a knock (the old figure). With 5 knocks in 10 minutes, a large scan can't come this way; the sender leaves a contact, or splits it.
2. A note longer than 2,000 characters, or a contact longer than 300, is refused and never cut short (the old code cut them in silence).
3. Nobody can take a knock back, or read it again.
4. A source can answer about consent only with the secret they knocked with. One who gave none answers through a member. A lost secret can't be recovered.
5. A source's answers are held to the same figures as knocks (5 and 10 in 10 minutes), counted apart, so a flood of knocks never stops a withdrawal.
6. * A source may withdraw everything by the secret alone. To consent they need a question's id, which a member gives them; Civicsmith sends it to nobody. The page never shows what the question was about.
7. People whose address Civicsmith can't see share one count.
8. A signed-in member can't knock. They upload.

**The inbox**
9. Pulling, discarding, returning and recording ask for the contribute permission. Any member can read the inbox.
10. * An item is cleared seven days after it was *discarded*. Bob's figure was "a week after receipt?" (1 October). Counted from receipt, a knock discarded on its tenth day would vanish at once, with no way back.
11. A source's withdrawal can't be discarded, only recorded (`jp8djv` implies it).
12. * A knock pulled for named projects disappears from everyone else's inbox, with its sender's other traces. They may remember that it was there.
13. Discarding several answers each by itself. A pulled knock can't be returned to new.
14. A knock pulled for a hidden project sorts as having no project, for anyone who may not see that project.
15. Only an administrator turns the gatekeeper on or off (question 1). It is off at first. It discards two things only: the same file again, and words that are nothing but web addresses; never from a sender who gave a secret or a contact. The sender isn't told.
16. Totals of knocks turned away are kept for 30 days, by the UTC day.
17. A waiting file is looked at only in file safety's safe view, never opened.

**A source**
18. * There is no list of the team's sources. One is reached from what they gave.
19. * Every entry about a source names at least one member who may read it, even where the detail isn't stored, since the evidence can tell as much. Everyone else sees that something is known, of what kind, how, and who recorded it. For a hostile claim they are told neither who made it nor when, which would lead to the name.
20. * An administrator can't read a detail unless named. If every reader leaves the team, nobody can read it, and someone who knows it records it again.
21. An administrator reads the log of readings only for a source they may see at all.
22. A name one member alone knows stands on the ladder as "partly known", not "known to the team".
23. * A replaced entry's consent doesn't carry over to the new one. It is asked again.
24. Only the member who brought a document in says who gave it, until they leave; then any contributing member who sees it may. Until someone does, a publication treats its source as withheld.
25. The assistant can reach nothing here, not even at the member's direction (question 2).
26. A detail is 400 characters at most.

**Consent and publication**
27. * A person's name that only a hostile party published is never offered as "already public". It takes the source's consent. Repeating it, even as a claim, would tell readers that this is the team's source.
28. A hostile claim can't be consented to directly. It is confirmed by an entry of its own, which needs evidence of consent, and that entry is then consented to.
29. A withdrawal for the team also ends consent for the public.
30. A detail known but not stored can't be published until someone records it.
31. "Already public" needs a cited document or address, not only a member's word.

**Paid results**
32. One arrival at a time, by the member who captured it, with the service named. A mark made in error can be taken back by them. When they have left the team nobody can.

**Removing**
33. Any contributing member who sees an item, or a source, can remove what it holds for good, on the four grounds, reader or not. While any litigation hold stands in the team, the confidential ground is refused: a hold can't be matched to an inbox item.
34. A source's answers can't be removed.

**Decided not to limit:** the inbox has no cap. A flood at the bound is about 1,440 knocks and 11 GB a day. Turning a whistleblower away costs more, and the gatekeeper, discarding many at once and the week's clearing answer it.

## Choices, with tradeoffs

1. **One inbox with kinds.** Comments on a review copy and docket submissions wait here too (`tdqc2j`, `9e8382`); their owners bind a kind, say who sees one, and mark it recorded after their own commit. *Against:* two commits, so an item may wait a moment after its act is done; the second call is harmless.
2. **A source exists from the knock,** as part of its row, so what is known can be recorded before anything is pulled (`zs2kg2`). `kdt899` holds: one row and its file.
3. **`readDetail` is an authored op with no rung (an observation),** since a look may write nothing and `zy2aav` asks for a log. No other read answers a detail, so nothing is logged by accident or missed.
4. **Superseding is explicit.** The old code let any later entry of the same kind replace the earlier, so a wrong name could push out a right one, and two true employers couldn't stand together. *Against:* the member must say which entry is replaced.
5. **"Mistaken" is a kind of entry.** A wrongly recorded name had no remedy but another name.
6. **Consent for the public covers the team; withdrawal goes the other way.** The old code left a consent for the team standing that nobody gave. Order is by when it was given, so an old consent recorded late never overrides a newer withdrawal.
7. **Two audiences, not three.** The old third, "a member", is the entry's readers.
8. **A source's rung follows the call's sight only for "same knocker"**, where a count of knocks would tell of a hidden one.
9. **Re-evaluation is flagged by the consumer, as the scheduler,** because the member who records an entry may not see every document of the source's. A second knock flags nothing: a stranger's act changes no record.
10. **`attributionOf` answers `rests`** so `slice/basis` can fill `sourceWithheld` without knowing anything of sources.
11. **The pseudonym is a detail** that can be consented to (`yt47r5`).
12. **The secret's key is a binding,** required at start. The old code made one where none was bound, and kept it in the store beside what it protects. *Against:* a lost key means no returning source is recognized.
13. **Dropped:** the reads "as at an instant" and "changes since", since publication judges consent in the turn it publishes; listeners, for feeds; the link by a secret a member types in, since whoever holds the secret can answer as the source (a source who wants to prove a link knocks again); sentences; fingerprint tables (`CallerSource` does it); the grade cap, which capture computes.

## What other packages must offer or change

**Blocks the implementation**
- **`intake/capture`**: (a) a feed or a call for every expunging, so that an item whose document was expunged loses its sender's words, contact and file name too; today only expungings under a hold are fed. (b) An arrival fetched signed in, or in a browser signed in, is lowered without asking: `PaidReader` is not told that an arrival was signed in, so once the slot is filled an unmarked one would rise to B, against `pv4be6` ("paid or account-gated"). The reader then answers for uploads alone.
- **`kernel/authority`** (on `claude/below3`): `activeMemberReader`.
- **The installer and the composition root**: a binding for the knockers' key, apart from `registerSourceKey`'s.

**Blocks a part**
- **`intake/file-safety`**: a safe view of a waiting file, admitted by `waitingFile`. It should check one only with scanners in the team's own copy: a file sent to an outside service before anyone pulled it could expose its sender.
- **`kernel/record`** (on `claude/below3`): `cascadesSetOff`, for findings in a project's scope.
- **`substrate/organisations`**: the comment on `registerSourceReader` names `intake/capture`; it is `intake/sources`.
- **The edge**: a body too large to be read is refused before the op, so the day's total misses it unless the edge refuses by size after counting. It says "nothing was received" where the instance itself is silent.
- **`found/runtime-limits`**: rows for the knock's size and the bounds, if it is to hold every figure.

**What the packages above give or take**
- `slice/case-signing`: `attributionOf` and `withdrawalsWaiting` for `source_not_consented` and `withdrawal_waiting`, last, in the turn that publishes; asks for consent at that moment (`f5684r`). `slice/case-preparation`, `slice/case-drafts`: `attributionsChanged`. `slice/inquiry`: `attributionOf` for `sourceWithheld`.
- `slice/case-drafts`, `slice/docket`, `slice/action`: bind their kinds here, not in capture as survey E says.
- `slice/publication`: a document's own words, name, note and custody may tell who gave it. That check is the publisher's reading; nothing here can do it.
- `kernel/notice`: nothing. Knocks raise no item (`ta4bwf`), and the hold on publication says why by itself.

## Provisional

- **`qbvmsv`** (a withheld source's grade): here only the fact that the source is withheld. **`57ccjg`**, **`2rav70`**, who takes over a sweep: not touched. `m99y27` and `eamk94` are provisional in the canon and followed. `f55t0n` (what a sender is told next) is open; the contract gives the receipt and no promise.

## Questions

**For Bob**
- **Q1. Who may turn on the gatekeeper?** The canon says a team may have one and not who decides. An administrator can't, by the closed list of their powers (`y830vm`). *Recommend:* an administrator, added to that list, as for file safety tools. It decides for the whole team which strangers are heard. The contract does so meanwhile.
- **Q2. May the assistant help write about a source?** The source's screen offers "Help me write this" (`6yvt2d`). The words would go to the AI's provider. *Recommend:* no; take that act off this screen. What a team knows of a source is the most dangerous thing it holds, and the entries are a line long. The contract gives the assistant nothing.

**Technical**
- **T1. `k08zk3`: the doorbell is "the one route" with no account.** A stranger's docket submission needs none either (`cdnz03`). *Recommend:* say in `k08zk3` that the inbox takes other kinds, each with its own published bound.
- **T2. `2r1e0v` states the old bounds (12 and 300).** `by3gze` has Bob's later ones (5 and 10). *Recommend:* fold.
- **T3. `zefg95` (only a member discards) against `xs06z7` (a gatekeeper dismisses).** *Recommend:* say in `zefg95` "or the gatekeeper, where the team has turned it on". What it discards stays a week.
- **T4. `84qp3v` (handled knocks stay visible) against `72kdx3`.** *Recommend:* by recency, except those limited to projects; say so in `84qp3v`.
- **T5. `yt47r5` allows a detail "already public elsewhere"; `gdav1q` says the team never adopts a hostile exposure.** *Recommend:* limit 27, and a clause in `yt47r5`.
- **T6. Limit 10's week.** *Recommend:* put "seven days after it was discarded" in `84qp3v`.
- **T7. A captured address can hold the words a member searched for on a paid service,** which `pv4be6` says is not recorded. Capture keeps addresses whole. *Recommend:* on a result marked paid, capture keeps the host and path and drops the query; decide with capture.
