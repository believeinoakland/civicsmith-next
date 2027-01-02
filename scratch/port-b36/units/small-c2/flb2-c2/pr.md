Whoever replaces the entry of a standard whose text is kept inside the team (reading room or paywalled) now says whether theirs corrects it, or is a later edition or a newer copy. Only a correction opens to the assistant the place that the earlier entry named by mistake. This builds harvest map §6 item 882 (`aj7pvs`, with `5cajqx`, `d369t4`, `mfmh17` and `qczjb6`). What it met and who must act: [`flb2-c2.md`](https://github.com/believeinoakland/civicsmith-next/blob/claude/sm-b2-c2/docs/engineering/slices/port/owed/flb2-c2.md).

## What it does

- `substrate/norms`: `declareNorm` takes `corrects`, and a norm, its `norm.json` and its table hold it (migration step 4; the column is empty for every norm declared before). Where the norm replaced holds a kept text and no answer is given, or an answer is given anywhere else, it is refused: `correction_refused`.
- `keptTexts`: a place is opened only by the entry that directly replaces the one naming it, says that it corrects it, and names the place no more or names it as free. Any other entry that keeps the place still keeps it.
- `substrate/standards`: its test of whether a text is kept answers `null` where the access isn't recorded. A correction that still names the place, with its access not known, doesn't open it.
- `substrate/norm-binding`: a proposal accepted passes on the member's answer.
- `ui/subjects`: the form asks "What is this entry?" of such an entry alone, with nothing chosen beforehand. A standard's page reads "Corrects" / "Follows" / "Replaces", and "Corrected by" / "Followed by" / "Replaced by".
- `ui/find` gives no answer, since it replaces nothing. `edge/words` has the words.

## How it was checked

- `pnpm check` of `substrate/norms`, `substrate/standards` and `slice/content` passed on the finished code. `main` has been merged in since, and brought only `found/jurisdictions`.
- `substrate/norm-binding`, `ui/subjects`, `ui/find` and `edge/words` passed before the last fix, and were not run again; `ci` runs them.
- A separate session read the code. The three faults it found are mended, and the page's wording with them.
- No test covers `norm-binding` passing the answer on, the menu where a proposal is taken up, or the new words of a standard's page.
- `slice/export` and `slice/restore` were read, not tried: they need no change.

## Contract changes

Nobody has anything left to do on any of them.

- `substrate/norms` `declareNorm`, `CorrectionRefused`: must act: none. `slice/content`'s test that corrects a paid standard says so here.
- `substrate/norms` `KindRegistration`: `textKeptInTeam` may answer `null`. Must act: none; `substrate/standards`, the one layer that gives such a test, does so here.
- `substrate/norms` `DeclarationGiven`, `Norm`, `takeUpInNorms`: a field and a refusal more. Must act: none.
- `substrate/norms` `keptTexts`: the same form. Must act: none.
- `substrate/norm-binding` `acceptNormsProposal`: a refusal more. Must act: none.

## Technical decisions, as the text of a harvest map §6 item

**How a correction of a kept standard opens what was named by mistake** (26 December 2026, decided by the sessions that built it, under Bob's delegation; readings marked, and none of it Bob's words). It builds item 882. (1) *Reading* of `aj7pvs`: a place is opened only by the entry that directly replaces the one naming it and says that it corrects it. The design page freed a place wherever the last entry holding it was corrected; but one that corrects a later edition says nothing of the edition before it. *Tradeoff:* more stays closed. (2) *Reading* of `n8h7sd`: a correction that still names the place, its access not known, doesn't open it. (3) *Reading:* a correction part of whose text was expunged, or that was purged, opens nothing from then on, since it no longer tells all that it named. *Tradeoff:* a place once opened closes again. (4) A correction that is itself replaced keeps open what it opened, unless a later entry keeps the place. (5) `corrects` may be left out of `declareNorm`, and is then unsaid, since the tests of some twenty packages declare norms; where it is asked, leaving it out is refused. (6) The form knows a kept text by the standard's access. *Tradeoff:* were another access ever kept, the form wouldn't ask, and the declaration would be refused.

## What is left open

- **For Bob, `qxpa8yp9k` on `aj7pvs`:** whether a member should be able to open such a place later. An answer can't be changed, so a place stays closed to the assistant for good where a member answered "a later edition" by mistake, where the entry was replaced before the question existed, and where the correction named the place again with its access not known. `aj7pvs` asks for this in all three, and members read the text throughout. Built as recommended: it is left so.

## Known faults

None known in what this branch does.

## Notices

**Met here, each read; to be closed by this pull request** (item 882):

- `edge/words` `nh596912c`
- `substrate/norm-binding` `n631n4n6g`, `nrah7pgd8`
- `substrate/norms` `n1jefq0qm`, `n3qty8m6p`, `nv4a1nm3n`, `nyy9xds6b`
- `substrate/standards` `n0t3wpkep`, `n9znwb0vy`, `ngxcg5aav`
- `ui/subjects` `nh1gf1m87`

`StandardRead` of `substrate/standards` answers the whole norm, `corrects` with it, so `n9znwb0vy` is met there too.

**Open on packages changed here, not touched by this branch, and landed past (item 533):**

- `substrate/norms` `nhekq2s1j`, `nxh1d8dm8`, and `substrate/norm-binding` `nehfdky7q`: what their feeds tell `slice/determinations` of a change. That is work on determinations, with contract changes of its own.
- `substrate/norm-binding` `nm0cjpkhb`: what it keeps of an expunged document. It needs a consumer of its own, as `substrate/time` has.
- `ui/find` `n6y57x91t`, `ui/subjects` `n5y9wvbbf`: item 881, on telephone numbers that look like figures, which goes to many packages at once.

Notices on packages only used here stay with their own jobs. `nb2wezbkq` of `slice/determinations` is the one of item 882 among them.

Pull request 912 changes some of the same files. Whichever merges second merges the other in.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
