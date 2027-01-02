What an outcome that Civicsmith states was worked out from goes into a case as evidence, whether or not a finding cites it (`vby91z`, harvest map §6 item 1017); and a document that a member limited to named projects never does, unless a finding cites it (item 1023). This is unit 6b-1, in `slice/case-evidence`. Nothing changes for a member until unit 6b-2 registers the reader.

**What it does**
- `registerRuleEvidence` takes one reader, which says which documents a case's determinations bring in. `reachOf` counts them as reached by `determination`, so they are looked through, credited and left out like any other.
- `ReachAsked.rules` lets whoever composes a case give only what the stated outcomes name, or leave out what is held back. A document held back is then in no part of the answer: no day is kept for it, and nothing says that something is out of sight.
- `cannotCarry` says why no outcome could be stated by a document: limited to projects, out of use, no copy that may leave, a withheld source that nothing shows genuine, or gone or out of sight. What a member can still do, or what passes, is no reason.
- `askForCredits` asks nobody about a document that only a determination brings while `cannotCarry` says why not. Otherwise a member outside the project would be told that a case may carry their word where none will.

**The decision: a document limited to named projects (`72kdx3`) never crosses uncited**
- Where an outcome needs such a document, or would read otherwise without it, the case states no outcome. An outcome that reads the same without it is stated.
- Why there is none has a code of its own, `limited_to_projects`, and only a call that may see the document ever gets it. Any other gets `not_told`, which is shown to nobody: that member is told that no outcome is stated, and no more.
- No act of this package tells anybody of such a document, asks for anything about it, or says that something is withheld because of it.
- A finding that cites it lets it cross as before, which is an owner's own act.
- If a member limits a document once it is in a held case and no finding cites it, that case stands no longer.
- *Tradeoff:* a team that works from papers given in confidence gets fewer outcomes in its cases, until the member who holds a paper opens it to the team or a finding cites it.
- *Turned down:* letting it cross as any other evidence, since the member who took it in confidence would never have been asked; and stating the outcome without it, since the case would then say something that the team's own record contradicts.

What of this only 6b-2 can build is in `docs/engineering/slices/port/owed/br-6b1.md`: working the outcome out again without the document, and telling the owner who may see it.

**Where it departs from the contract page (`case-held-answers.md` §4), and why**
- The reader is asked twice, with the call's sight and with the record's. By the call's alone, a member who can't see a document from an unnamed source would have timestamps asked for on the day it came in, which could tell the hour (`tk2hrm`).
- The reader doesn't say that something is unseen. That would have stayed in the answer after a document was held back, and told of it.
- An unconfirmed withheld source is said even where something else is only wanted or passing. Otherwise its giver would be asked for a credit of a document that can't go.
- More is waited for and not held back: an archive in which a file is still to be looked through, scanned or cut; a file whose bytes weren't given just now; and a file whose scan is asked for again by itself. Otherwise a case prepared a minute early would be silent where a later one speaks.
- What shows a breach or a cure that an outcome names comes in too, as item 1017 has it; the page said that it brings none.
- Determinations are asked only of findings that still have a version.

**Tests:** `test/rule-evidence.test.ts` and its workers' cases, in which a reader stands in for the one 6b-2 registers.

**Notices:** none closed. One raised on `slice/renditions` (`Carried`): it doesn't say whether what keeps an archive from travelling passes. This package works that out for a scan and a cutting under way.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
