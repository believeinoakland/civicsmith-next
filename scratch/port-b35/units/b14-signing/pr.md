# What is suggested against a claim, for whoever signs a case and for the case itself

Part 2a of item 1229 ([set-aside](docs/engineering/slices/port/owed/set-aside.md)), by Bob's items 1228, 1232 to 1236 and 1239. Stacked on part 1 (`claude/sm-b14-aside`), which lands first. An AI's suggestion against a claim that nobody took up is decided on before a case is signed; one that was set aside is told to the owners and named in the case. This gives the reads for that. `slice/case-checks`, `slice/case-preparation` and `ui/case` take them up; until they do, nothing about signing changes.

- `slice/citing`: `suggestedAgainst` (a look for `ui/case`, one owner's sight, 1 to 20 questions); `suggestionsAgainst` (for `slice/case-checks`, by the project's sight: those open and those set aside, whole, with one `mark`); `undecidedAgainst` (for `slice/case-preparation`: is one left undecided that this owner may see). One function judges for all three, so that what is shown, what holds an agreement back and what the case names can't differ. A suggested answer that was set aside may be taken up; its row then stays, with both acts.
- `slice/assistant`: `finds` asks by 1 to 200 questions, for those set aside or the others, and tells the reason; `findsAgainst` and `proposalsRead` (what an AI had read as it proposed) are what the composition root hands to citing.
- `ui/question`, `ui/ai`, `edge/words`: whoever sets aside something against a claim is told, where they write the reason, that a published case may name it with that reason. The assistant's panel lists the finds set aside below the others.

## Decided

1. **Three reads and no fourth, of one judging.** `setAsideAgainst` of the drawing now also gives the open ones (1239), so it is called `suggestionsAgainst`, each entry with `aside` or `null`.
2. **In the case's read a suggestion is one entry with every leg and its side,** since it is told whole as soon as one leg is against. Each leg says whether a member has connected its thing on that side. *Why:* else the case would name as set aside what it has as evidence. *Cost:* one field more than was agreed.
3. **Of the open ones only an AI's are told.** A member's own suggestion that nobody took up holds nothing up (1239, reading 6). One set aside is told whoever made it (1232).
4. **What rests on anything the call may not see is in none of the reads and in no number.** For a find, and for a version an AI suggested, that is all that its AI had read when it made it, and not the thing found or the legs alone (`gkb9v6`): a version's claim and notes may tell of a limited paper that no leg names, and a case would publish them. What the run was over counts as read, the question or project it was put to work on, though no use of a tool read it. *Tradeoff:* where an AI's look had also read one limited document that has nothing to do with the suggestion, owners who may not see that document aren't told of it before they sign, and if no owner may see it, nobody is. *(A session's reading, for Bob to overturn.)*
5. **Where no owner may see one, the signing goes on, and nothing tells of it:** `undecidedAgainst` answers `false` for each owner, and the project's read never has it. This is 1239, readings 3 and 5. Where one owner may see it, that owner's agreement waits, and the others are told no more than that it is awaited.
6. **`undecidedAgainst` answers yes or no for one owner,** by that owner's own context, away or not. It names nothing, so its caller has nothing to let slip.
7. **An entry says when it is incomplete (`cut`):** the words of how a find was judged went, or what its AI had read isn't kept, as in a team's copy put back, or for a version that came by no run of `slice/assistant`. That is told to the owners alone, before they sign, and never in the case, which says nothing of such a suggestion: whether all it rests on is open to the project can't be known (1235, reading 4). *Tradeoff:* an owner may be asked about a find whose words nobody can read any more, and the reader of the case isn't told that it was set aside. Leaving it out of the reads would let a restored copy sign past every find. *(A session's reading, for Bob to overturn.)*
8. **The mark is made of ids, instants and what is missing, and of no words** (`qx9bnd`). What a suggestion says is never written anew, so this changes with everything that changes it.
9. **A suggestion that names a document expunged since is in none of the reads,** and one set aside can't be taken up then.
10. **What is kept of one taken up after it was set aside goes with its version, or with a note it repeats, once that is expunged,** the reason too.
11. **Setting aside is reversible now, not final,** in the acts' rung and words.
12. **What a hunch that was cleared as "holds without it" rested on counts as not connected,** so an AI's suggestion on it is still decided on. *Tradeoff:* an owner may be asked about something the team had already looked at. The other reading would pass over it in silence. *(A session's reading, for Bob to overturn.)*
13. **Only what is held as cutting against ends a suggestion against** (first reader). A thing cited in support alone, before or since, doesn't: nobody has decided on what the AI said. *Cost:* an owner may be asked about a document that the question already cites, and the case may name as set aside a suggestion on a document it cites in support.
14. **A suggestion taken up without its leg that cuts against stays as it stood,** undecided or set aside, until that is connected as cutting against, or the suggestion set aside. The version is made all the same, and the history says so. Else a suggestion ends in silence by being edited (1239). Once the question holds that leg so too, the suggestion is taken up, by whoever made the version, and is neither open, nor among the `others`, nor to be taken up again. What is still kept of it goes with that version once it is expunged. *Tradeoff:* the leg must be there on the very same passage. An owner who narrows it as they edit is asked once more, and it goes on standing among the suggested versions meanwhile.
15. **The other versions that an AI suggested are handed out apart, and count toward nothing** (`others` of `suggestedAgainst`): the open ones that aren't among those against the claim, as one that makes a contrary claim, all its evidence in support of that. By the same rules of sight, the first 200, with whether there are more. They are in no number, not in `undecidedAgainst`, nor in `suggestionsAgainst` or its mark. What follows from them is still Bob's to decide (`qrpw1x5ws`): that an owner decides on each, is only shown them, or neither.

4, 7 and 12 are readings of the sessions, confirmed as such by Arch #32, and not Bob's words.

## Contracts

`FindAgainst` gains what the AI had read and `cut`; `SuggestionAgainst` loses `machine`, since every open one is an AI's, and has `cut`. `CitingStart.finds` and `CitingStart.proposalsRead` are new, filled by the composition root from `findsAgainst` and `proposalsRead` of `slice/assistant`. `SuggestedAgainst` has `others`. `finds` of `slice/assistant` takes `questions` and `aside`, and no longer refuses a question that can't be seen: it finds nothing there. Who must act is on the page.

## Tested

`pnpm check` of `slice/citing`, `slice/assistant`, `ui/ai`, `ui/question`, `edge/words` and `app/plane` passed, with the types of these and of `slice/question-keeping`, `slice/question-reading`, `slice/inquiry` and `tools/world-questions`. No case shows that a proposal is withheld for what its run was over alone. The cases there are: in `slice/citing`, one set aside stands apart, is taken up, tells both acts and goes with its version; and one walk of the three reads, with an AI's and a member's, a find, one on a limited document, one of a hidden project, one whose AI had read what no leg names, one taken up without its leg against and ended once that is connected, the others, and the mark at each step. In `slice/assistant`, a find read apart once set aside, given to citing with all it rests on, and not to a member who may not see what its AI had read; and the same of a proposal.

## Notices

Closes `nzcxkgx4m`, `nebb9xdpc`, `nmgfe9dva` (`b386fv`). `n1cejxc5r` (`ui/question`) waits for part 3.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
