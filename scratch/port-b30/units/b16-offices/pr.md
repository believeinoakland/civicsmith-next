# Which offices came to be read as one since a given act can be asked (`nzaxfgg19`)

`substrate/organisations` gains one read, `officesReadAlikeSince(organisations, office, act)`: every other office that an act after the one given made be read as the same as this office, though a later act parted them again. Until now a package that keeps what an office is part of couldn't tell that another office was corrected to it and that this was taken back between two looks. Nothing on a page changes, and no code uses the read yet: `isTurned` of `slice/case-checks` does once it is on `main` too, and the notice closes then.

## Rulings (technical, a session's under Bob's delegation; none of it Bob's words)

1. **It answers the offices that came to be read as one, and not those that were parted.** *Why:* a parting that stands can be told by what the caller kept and `officesReadAlike`, and one that was undone is answered as a joining. *Cost:* a caller to whom a standing parting matters compares the two itself.
2. **An office that was read as the same already, was parted and was joined again is answered.** *Why:* for a while it was another office, and a held check stays void though a change is undone (`4v8k5m`). *Cost:* a caller mustn't leave out what it had at the first look, or it misses this.
3. **It gives the offices alone, without the acts.** *Why:* its one user asks only whether there is any. *Cost:* whoever needs the act of each reads `officeReadings` for the offices answered.
4. **It applies no sight.** *Why:* an office and an administrator's act on one are the whole team's, and `officesAsHeld` answers both to any member; no line, project or case is read. *Cost:* none known; a caller that joins it with lines or a case keeps their sight itself.
5. **It is neither cut nor paged.** Each office stands once, so there are never more than corrections name, each made by an administrator's hand. *Why:* a cut answer would say of a joined office that it wasn't. *Cost:* where offices were corrected since, all those corrected are gone through twice for each such correction.

**Run.** The two new cases, in a small file of their own, and `pnpm check packages/substrate/organisations`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
