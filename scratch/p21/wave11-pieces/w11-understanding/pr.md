The code of `slice/understanding`, written from its contract (wave 11 of the splits, harvest map §6 items 525, 528, 529 and 660), with what joins it to the program. What it met, changed and is owed: [its page](https://github.com/believeinoakland/civicsmith-next/blob/claude/w11-understanding/docs/engineering/slices/port/owed/w11-understanding.md).

## What it does

- **Hypotheses.** A member holds one in a question, revises it or withdraws it, and says what bears for or against it. Several can be read side by side. One is seen only by whoever sees all that it names.
- **The system's own proposals.** They stand apart, in tables that never leave the team, until a member takes one up or sets it aside.
- **Private notes**, which their author alone reads.
- **What was noticed.** Findings of money detectors, interest checks and patterns, and what is overdue, are proposals that a member adopts, makes a question, defers or sets aside. A check is shown only where its measured false-alarm rate allows it.
- **Expunging** by a member's act, and the consumer `understanding-orphans`, which removes what a document expunged or a project purged left here.
- `app/plane` starts it, and gives its `isHypothesis` to seven packages in place of the root's own. `edge/words` has its words. `slice/network` counts what is done in it.

## How it was checked

- `pnpm check` of `slice/understanding`, `app/plane`, `edge/words` and `slice/review-copies` passed, with the type checks of what depends on them. Main was then merged in twice more without a conflict, and `edge/words`, which both sides had changed, was checked again each time and passed. `ci` runs the rest.
- A blind check in two halves found some twenty points. All were mended but one, rejected in part: an instance's key still leaves out its date, since an interest check tells that by who asks. The session that lands this read every mend, and mended one thing more: instants from other packages were compared as text, though they come in two precisions, so that a decision could be told as overtaken by what was found at its own moment. That has a test.
- **Not tested:** the refusal `outside_a_run`; an interest check and a pattern as real sources (a money detector, an obligation and a registered source are); `understandingRebuild`; the item's names for the rarer kinds of record; an event as what a finding rests on when its document is expunged.

## Contract changes, and who must act

Nobody must act: `canon merged --dry-run` raises no notice.

- `slice/understanding`: `UnderstandingStart` takes five things more; `HypothesisProposal` is bounded; `ProposalDecided.hypothesis` and `reviseHypothesis`'s `was` may be `null`; `NoticedCode` has three codes more; comments. Only `app/plane` starts it, and what `ui/settings` uses stands as it was.
- `slice/network`: `NetworkStart.worked` has one reader more, and `RowWorked.row` takes a name as well as an id. `app/plane` and the test worlds of `slice/restore` and `slice/review-copies` give it here.

## Technical decisions (text of a harvest map §6 item)

**How hypotheses and what was noticed are kept** (26 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (1) A judgment of what bears is kept with the thing its leg is on, so that it follows a leg withdrawn, moved or cited anew. *Tradeoff:* one on something that is no one record or passage has no row while no leg is on it; its words are still found and expunged. (2) A proposal and what was taken up from it as proposed share their words: expunged in one place, they are withheld in the other at once, and removed there as that project's own hold lets. (3) A finding is keyed by its source, check, version and project, and an instance by what it is about and rests on, without its date. *Tradeoff:* in a copy put back, one decided on may be told once more, where its source finds it anew there. (4) *Reading* of `6ema10`: an item says a check's rate and out of what it counts, and for an interest check leads to the check, whose condition is its method. (5) A source that can't be read is told as such, never as empty. *Tradeoff:* the first act on a finding reads every source, since a key can't be read back. (6) An expunging reaches what rests on something drawn from the document, as its owner tells. (7) A search looks through 2,000 hypotheses at a time. (8) Neither kind of item is set aside by the feed's general act, since a project's say has its own, with a reason.

## Left open

- `slice/assistant` fills `registerFalseAlarms`; until then no hypothesis of the assistant's is held, as the contract says. Members' own proposals are.
- `decisionsBy` and `noteToShare` have no user until `slice/aspirations` and `slice/project-journal` are written.
- What a registered source rests a finding on is followed to a document only where the owner of that kind of row tells how it stands. No source of today rests on another kind, and none is registered yet.
- `reviseAspiration` and `reviseGoal` of `slice/aspirations`, which has no code, can't tell that the words read were expunged since. A notice on that package says so.

**Known faults:** none. **Questions for Bob:** none.

## Notices

**Met here:** `nx6xfn98f`, `ntz2fwgdq`, `nzqzsrf99`, `nsht4gy8k`, `n1y343d5k`. **Read, and asking nothing of this code:** `n11w73vxx`, `nfrevje2c`, `n9afjn1h6`, `nkdnqpy8e`. All nine can be closed by this pull request.

Landed past, by item 533, since this branch doesn't touch what they speak of:

- of `slice/reevaluation`, or on entries that this package no longer implements: `ndbpzm81t`, `nczwdz661`, `naez1mmka`, `n8q6z4kw6`, `njr0p8ns4`; of `slice/aspirations`: `nbcrska5v`, `nept3kvbn`, `ngk368b6t`;
- `slice/network`, on how a naming under a court order is closed, where only the count of work done changes here: `nhznt452y`;
- flaws in packages this one only reads or stands beside: `n344h1a9j` (an observation's file), `nt8wx8g3m` (who concludes a question), `nhz76abt1` (what a limited leg flags), `ntrh36ef9` (columns of a declared table), `njjmwtr9r`, `nwkk2zgnv` (contradictions);
- what a published case and its checker carry: `nh4r66rgp`, `nn0bvdwv0`, `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`, `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`, `nkj0kn8ec`, `nht6agymd`, `np71q4whx`, `n6h98r47s`, `n1psj4xka`;
- the docket, the registers and filings, of which nothing is taken here: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nwmx1y059`, `nftkqxdkn`; `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`, `nae866m3v`; `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs
