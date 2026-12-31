# An owner says whether an AI's other answer speaks against the claim of a case

Item 1244 in `slice/citing`, with its words in `edge/words`. Before a case is signed, an owner says of each other answer that an AI suggested to the same question whether it speaks against the case's claim. If not, one click ends it, and the case doesn't name it. If so, it is connected, or set aside and named.

## What changed

- `sayWhetherAgainst`, new: an owner's act, reversible. The word is one project's, about one claim, kept with who said it and when.
- `suggestedAgainst`, `suggestionsAgainst` and `undecidedAgainst` keep their names and take the case's project and its findings (a question and the version whose claim the case makes). Only `slice/case-checks`, `slice/case-preparation` and `ui/case` are to call them, and none does yet.
- `suggestionsAgainst` says of each whether it is `against`, and tells in `takenUp` those said to speak against the claim and taken up since.
- `VersionListed.suggested.said`: what owners said, for whoever may read their project's work.
- One new table, `said_against`. Its rows go with the version whose claim they speak of, and with the suggestion. No row that is there is converted.
- One function, `judged` in `src/against.ts`, says how a suggested version stands to a finding's claim; the act and the three reads take from it.
- The contract was near its limit of 100,000 bytes, so some comments are shorter and refusals that several acts share are named once, with the same codes.

## Readings of Bob's item, by sessions and confirmed by Arch, not his words, for him to overturn

1. **An answer that claims word for word the same isn't another answer,** and nobody is asked about it. *Tradeoff:* if its description or notes speak against the claim all the same, with no leg that cuts against, nobody is told.
2. **One without a claim is asked about.** *Tradeoff:* a click for harmless ones.
3. **An answer of which nobody has said anything ends no agreement** as it comes in; a first "no" ends none either, and a "yes" does. *Tradeoff:* the mark alone doesn't tell that one waits; whoever holds a check looks at the entries too.
4. **Of a member's own contrary answer nobody is asked.** One that claims nothing is told by its legs, as item 1235 has it: counted, and named, where it was set aside with a leg that cuts against. *Tradeoff:* the case is silent on one that a member suggested and another turned down.
5. **An answer said to speak against the claim and then taken up isn't asked about any more, but its evidence counts against the claim:** in the case, or named as left out. It is told as it was suggested. *Tradeoff:* its row is kept beside the version until that is expunged.
6. **What an AI marked as cutting against another answer says nothing against the case's claim.** Such an answer is asked about like any other. Item 1239 as built goes on for what exploring found against the question, and for an answer that claims word for word the same. *Tradeoff:* one that does speak against the claim is named only after an owner's yes. A member's own answer of another claim isn't named for such a leg either, since it wasn't suggested against the case's claim; item 1235 stays as it reads.

## Decided (technical, by sessions)

7. **The word is said of a claim, for one project, and holds as long as the claim is the same word for word,** whichever version states it. *Tradeoff:* a comma changed in the claim, and each answer is asked about anew; two projects with the same claim are each asked.
8. **Only an owner's word counts,** though any member may set a suggestion aside. One set aside with nothing said is still asked about.
9. **An owner may say the opposite, and has to mean it** (`instead`). *Why:* else the second of two owners at once would undo the first's word unseen. *Tradeoff:* one refusal more, and a word can't be made unsaid.
10. **A word replaced is kept** and told to the project's members who may see all that the answer rests on, what its AI had read included.
11. **Another answer is connected once all that supports it is held as cutting against this very claim.** What cuts against that answer needn't be, since it says nothing of the claim (6). *Tradeoff:* an owner who thinks one part alone matters cites that and sets the answer aside, and the case names it as set aside beside the evidence.
12. **Where the call may not read a project, its word counts as unsaid** and nothing is refused, since a refusal would tell of a hidden project.
13. **The question's history has no line of it:** the question is every project's, the word is one project's.
14. **Another answer taken up without something that cuts against it is taken up,** and is asked about no more, though it still stands on its question's page as it stood.
15. **What the question holds against another claim decides nothing on this one.** A find, or an answer of the same claim, ends only once its thing is held as cutting against this claim: in the live basis, withdrawn from it, or in a version that states the claim; and a version taken up without such a leg stands until then. *Why:* item 1239 would else let an owner sign without having decided on it. *Tradeoff:* the same thing is decided on once for each claim that a case makes, and an account taken up without the leg can stand longer on its question's page.

`docs/engineering/slices/port/owed/set-aside.md` says how it was built and who must act: `ui/case`, `slice/case-checks`, `slice/case-preparation`, `ui/question`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
