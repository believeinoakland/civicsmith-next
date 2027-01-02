# The item about a member's ties says whether the project was told of them

Stands on 1430 ("money"), which lands first.

The item that tells a member, and administrators, that a declared tie meets what a project concerns read as a machine's tally: how many ties, and a count for each of eight kinds, nearly all 0. It now says one thing: whether the project has been told.

| Ties | Told | What it says |
|---|---|---|
| one | no | "The project hasn't been told of this tie." |
| one | yes | "The project has been told of this tie." |
| several | none | "{member} declared {ties} ties to it. The project hasn't been told of any." |
| several | some | "{member} declared {ties} ties to it. The project has been told of {told}." |
| several | all | "{member} declared {ties} ties to it. The project has been told of all of them." |

`OwnTieCode` (`substrate/organisation-forms`, passed on by `substrate/organisations`) loses `tie_and_project` and gains `tie_told`, `tie_untold`, `ties_told`, `ties_some_told` and `ties_untold`. Nothing is stored: an item is made at each reading, and its key, its kind's id and who sees it are as they were. No migration.

## Decided here (rulings by the session, none of them Bob's words)

1. The item names the member and never says "you", as the notice asked: administrators read the same item, and of them "You declared ..." would be untrue. Lost: the nearer form for the member themself.
2. The kinds of the ties aren't told in the sentence. A kind given as a value would reach the member as a bare code (19f91f), and a text for each kind is more than a notice of weight 4 asks. Each tie is named in what the item rests on. Lost: the kinds at a glance.
3. How the match was made, and what was compared, stays word for word (pkvndx).

## Canon texts

None to fold.

## Notices met

- n70eaewx1

## Screens that change

- A member's queue and an administrator's, at the item "A member's tie to something a project concerns": its second sentence alone.

## Tests

New: `packages/substrate/organisations/test/tie-item.test.ts` (one tie untold and told; several, none, some and all told; the same to the member and to an administrator), run once, green. Two old cases are brought up to date: `test/workers/ties.cases.ts` and `edge/words/test/say.test.ts`. They have not run since; the suites under "To run" in the hand-over cover them.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekyGjxgZcNDsUfBhyc
