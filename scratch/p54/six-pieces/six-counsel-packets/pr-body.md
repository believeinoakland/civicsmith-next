## What it does

`slice/counsel-packets` is written whole from its contract: packets that brief a lawyer, for a claim or a defense, about determinations, questions, challenged statements and pressure; each version pinned to what it draws on and read anew under the reader's own sight, with the chronology, exhibits, norms, deadlines, disclosures and legal organizations; what moved or is gone since; its file with the stamp; theories proposed by members or the machine, taken up or set aside; and the expunging of a member's words. It never says that there is a claim. `app/plane` starts it after `slice/filings` and fills its slots; `edge/words` has its words in a vocabulary of their own.

## How it was checked

- A blind check found 12 things; all are fixed. The fixes (e7b81c788) were read once more by the lander, their tests excepted.
- The package's tests pass: 19, and the 11 of packets again after the last change. `edge/words`' three test files passed before `claude/six-filings` was last merged in. FILL: what was run after `main` was merged in. `ci` runs the rest.
- No case of its own: that a norm, an action or a determination moved by something hidden isn't told; that a packet moves once its template is retired.

## Contract changes, and who must act

- `CounselPacketsStart` takes `publication`. `PacketSeen` is new: `PacketAsked.seen` is that opaque reading and no longer the version's number, and `PacketShown.seen` gives it; the list and the file leave it out. `holds.withheld` is new. A deadline has a day only where its time runs from the act. Comments alone: who sees a packet, `moved`, `gone`, `PacketMoved`, `exportPacket`.
- Must act: nobody. Only `app/plane` and `edge/words` use the package, and both are brought into step here.

## Decided (for harvest map §6, under the next number)

**`slice/counsel-packets` has its code; what was decided as it was written** (26 December 2026, decided by the session under Bob's delegation, items 208 and 243). (1) A deadline is counted from the act only where its time runs from the act; any other is said with no day, since a day counted wrongly would be read as the law's. *Tradeoff:* most of a profile's deadlines for a claim show no day. (2) A next version gives back how the packet read, not its number, so that words expunged meanwhile aren't written back. *Tradeoff:* an expunging in any version makes a colleague who is writing the next one read it again. (3) That something moved is told part by part, to whoever may see what told of it. *Tradeoff:* where a member couldn't see that when the version was made, a later change of the part isn't told to them. (4) Whoever sees all a version pins reads it whole; where its file must disclose something they may not see, the page says so and only the file is refused. (5) The chronology is read at each look and not pinned. *Tradeoff:* a later look at one version may show an event recorded since. (6) A defense may be about challenged statements or pressure alone. (7) A packet has moved, too, once its template is retired or that version is taken out of use. (8) How a pinned thing stood is kept as a digest under a secret of the team's copy, which goes along for administrators (items 925 and 936). *Tradeoff:* a copy without it reads every packet as moved. *Items 1, 3 and 7 are the session's readings of the contract.* The rest, each with its tradeoff: `docs/engineering/slices/port/owed/six-counsel-packets.md`, "Decided".

## Left open

- `slice/assistant`, with `app/plane`, gives the tool `proposeTheory` the use `propose_for_filing`.
- Refusals about a member's place in a project name nothing in `items`.
- No question for Bob.

## Known faults

None known in what this pull request adds.

## Notices

- Met here, and closed by this pull request: ny5y1n583 and nycr84pmv, the part of `slice/counsel-packets` in each. FILL: whether `claude/six-filings` closed them already.
- Still open beneath, on what this branch doesn't touch: FILL anew from `canon notices --below packages/slice/counsel-packets,packages/app/plane,packages/edge/words`, each by its id with a few words.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
