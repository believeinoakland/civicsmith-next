# The counting of a policy's use: how often it was followed, and numbers of people that single nobody out

Unit 9a of "what a government is held to" (item 1211): the new pure package `slice/use-counts`. It counts how often an office followed a policy and what the acts left out have in common, and holds the one place where such a count is worded. A team's page, a case and a stranger's checker will run the same code. Nobody uses it yet.

**What was built**
- `countsAs`, `countUse`: each act counts by what the evidence shows of it, on the part of the policy that the list asks about. An act whose outcome speaks of another part can't be told.
- `groupsOutside`: how numbers by race, ethnicity, sex, age or the like are told outside the team. `src/groups.ts` has the proof, by reasoning, that no number from one to nine can be worked out from what is told, nor from which values were joined.
- `besideEarlier`: whether they may be told beside what is public already.
- `useSays`, `columnCalled`: the words.
- `edge/words` names the package's types of codes. None of them needs words there.

**Rulings on numbers of people (sessions' readings, for Bob to overturn)**

They rest on "Other numbers only where nobody can be singled out" (item 1109, option 2) and on `rh116q`.

1. *The ten is of different people, not of acts.* A column is given outside the team only where every act counted is known to be of another person; otherwise it isn't given. *Why so strict:* told by acts, a group's number shows where somebody with very many acts stands, however many others are in it. *Tradeoff:* where one person has two of the acts, or it isn't known of whom one is, no such column is given at all. Counting people in the place of acts would give more, by a longer rule.
2. *A number isn't given where the way of joining would tell it.* More values are joined, or the column isn't given. *Tradeoff:* a few columns fall out whose numbers look harmless.
3. *Those of whom no document states a group are no cover for one.* Where all who were refused are of one group or "not stated", the column isn't given. *Tradeoff:* fewer columns.
4. *A corrected outcome can be told anew.* `8g2s0y` asks for ten "in every group that changed". When 20 acts go from followed to not followed, 10 in each of two groups, no group has more or fewer people, and only its numbers changed. That is read as allowed, since it is what Bob was asked and answered. A number that didn't change is no hindrance.
5. *Beside what is public, more is refused than the ten alone would refuse:* a change that lies whole in one stated value; another column of people; other values joined, or other numbers of those joined; acts that came while others dropped out; and editions that couldn't all be set beside one another in that way, so that their sum leaves one act over. *Tradeoff:* a rightful correction is told in words more often than in numbers. The other way is to go by the ten alone: then a year published after three months could tell the race of every person added, whom the case names.
6. *Editions that hang together only through another are compared too,* and what the same edition tells before.

**Other rulings**
- `countUse` is given what is public for each column of people and judges it itself, so the first column that can really be told is told, and "another is told" is never untrue.
- The words name the policy and the office first, each in quotation marks, and always say what the policy's own limits are. They say of a part "On that", and of the whole that this speaks of all that the policy asks.
- The handling of quotation marks is the same as in `slice/case-facts`, copied, since that package doesn't give it out. *Tradeoff:* two places to change together, which this package's `CLAUDE.md` says.

**Contract:** new; no contract that somebody uses changed, so nobody must act. What units 4, 6, 9b, 10a and 10b must give it is on `docs/engineering/slices/port/owed/b13-use-counts.md`.

**Texts the canon needs** (for Arch)
- `8g2s0y`: that the number of a group's people may stay the same while what came of them changed; and the grounds of ruling 5 beside the ten.
- `rh116q`: that the ten is of different people, and that a column isn't given where one person has several of the acts.
- `7xt021`: outside the team, those not stated don't hide a group.

**Checks:** `pnpm check packages/slice/use-counts packages/edge/words` passed; after it one comment was broken into two lines. No notice is open on the package, and none is closed.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_012hdw2V5FsWT1qzwwK4G9Qq
