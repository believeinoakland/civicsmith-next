# The counting of a policy's use: how often it was followed, and numbers of people that single nobody out

Unit 9a of "what a government is held to" (item 1211): the new pure package `slice/use-counts`. It counts how often an office followed a policy and what the acts left out have in common, and holds the one place where such a count is worded. A team's page, a case and a stranger's checker will run the same code. Nobody uses it yet.

**NOT READY, take this line out when mended:** read-2.md, findings 1 (a refusal that is public tells of a person later) and 2 (a number of fewer than ten people of a value told by itself can be worked out).

**What was built**
- `countsAs`, `countUse`: each act counts by what the evidence shows of it, on the part of the policy that the list asks about. An act whose outcome speaks of another part can't be told.
- `groupsOutside`: how numbers by race, ethnicity, sex, age or the like are told outside the team. `src/groups.ts` has the proof, by reasoning, that no one person's value can be worked out from the numbers told, nor from which values were joined, nor any number of one of the values joined.
- `besideEarlier`: whether they may be told beside what is public already. It asks the same one judgement (`nobodySingledOut`) of all those tellings together.
- `useSays`, `columnCalled`: the words.
- `edge/words` names the package's types of codes. None of them needs words there.

**Rulings on numbers of people (sessions' readings, for Bob to overturn)**

They rest on "Other numbers only where nobody can be singled out" (item 1109, option 2) and on `rh116q`.

1. *The ten is of different people, and the numbers told are of acts.* Somebody with several acts, such as a vendor with three contracts, doesn't stop the column, where they could be of two groups at least with the very same numbers told and everybody else in a place too. Somebody with so many that they fit into one group alone does stop it: its number would tell of them. *Tradeoff:* where a few vendors hold most of the acts, no such column is given. It is judged by the numbers told and by who has which acts, never by where anybody stands, since a reader who knows the steps could reason back from that; and the places are looked for by a fixed way, so now and then a column isn't given that could be.
2. *An act of which it isn't known who the person is has no group.* How many there are, and what came of them, is told apart from the groups, whatever a document says of the group. *Tradeoff:* a group that a document states of somebody unnamed isn't counted outside the team. The other way, to count it, would let one unknown person be ten.
3. *A number isn't given where the way of joining would tell it.* More values are joined, or the column isn't given. *Tradeoff:* a few columns fall out whose numbers look harmless, also one where all who came out in one way are among those joined.
4. *Those of whom no document states a group are no cover for one.* Where all who were refused are of one group or "not stated", the column isn't given. *Tradeoff:* fewer columns.
5. *A corrected outcome can be told anew.* `8g2s0y` asks for ten "in every group that changed". When 20 acts go from followed to not followed, 10 in each of two groups, no group has more or fewer people, and only its numbers changed. That is read as allowed, since it is what Bob was asked and answered. A number that didn't change is no hindrance.
6. *Beside what is public, the ten holds of every number told, and of each part by itself:* of the acts that came, of those that dropped out, of those corrected in one way, each by group. So ten that came and ten that left don't hide one another, and the sum of two quarters can't leave one act over. More is refused than Bob's ten alone would: a change that lies whole in one stated group; another column of people; other values joined over the same acts. *Tradeoff:* a rightful correction is told in words more often than in numbers. The other way is to go by the ten alone: then a year published after three months could tell the race of every person added, whom the case names.
7. *Editions with a person in common are compared too, not only those with an act in common.* Of 50 vendors who all came out alike in two years but one, the two years' numbers side by side would tell that one's group. *Tradeoff:* where the same vendors come back each year, a later year's column is given less often. Editions that hang together only through another are compared as well, and what the same edition tells before.
8. *Whom a case names beside such a fact, with a reason (item 1185), is counted as everybody is.* *Tradeoff:* a reader can take that person off the group's number. The case tells that one itself.
9. *Beside what is public one reason is told where numbers aren't given:* by themselves or side by side with those, they could tell of a person. Which of the two it was could itself tell of somebody. *Tradeoff:* the reader learns less of why.

**Other rulings**
- `countUse` is given what is public for each column of people and judges it itself, so the first column that can really be told is told, and "another is told" is never untrue.
- The words name the policy and the office first, each in quotation marks, and always say what the policy's own limits are. They say of a part "On that", and of the whole that this speaks of all that the policy asks.
- The handling of quotation marks is the same as in `slice/case-facts`, copied, since that package doesn't give it out. *Tradeoff:* two places to change together, which this package's `CLAUDE.md` says.

**Contract:** new; no contract that somebody uses changed, so nobody must act. What units 4, 6, 9b, 10a and 10b must give it is on `docs/engineering/slices/port/owed/b13-use-counts.md`.

**Texts the canon needs** (for Arch)
- `8g2s0y`: that the number of a group's people may stay the same while what came of them changed; that editions with a person in common are compared too; and the grounds of ruling 6 beside the ten.
- `rh116q`: that the ten is of different people, and that a column isn't given where somebody's acts fit into one group alone.
- `7xt021`: outside the team, those not stated don't hide a group, and acts of which it isn't known who the person is are told apart.

**Checks:** `pnpm check packages/slice/use-counts` passed on the last code; `packages/edge/words` passed before it, and no type it lists changed since. No notice is open on the package, and none is closed.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_012hdw2V5FsWT1qzwwK4G9Qq
