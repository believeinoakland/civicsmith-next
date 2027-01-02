# Second reading of unit 9a: the judging of columns of people, 29 December 2026

NOT SOUND yet: findings 1 and 2 stand against merging. Finding 3 is mended. The cases are in cases.ts (run once, results as told here).

## Stands against it

**1. An edition that says "not given" is public too, and nothing compares it. It names a person's group.** (`EarlierNumbers.told` takes only told numbers.)
- First edition, 39 people, one number: "by race no numbers are given". The second has one person more, Q, and tells B 10, W 30.
- If Q were W, the first would have had B 10, W 29 and told them (run: it does). It didn't, so Q is B. No wrong step, just a case that grows past ten.
- With numbers before it the same: E1 B 20, W 30; E2 adds 20 people, split 9 and 11, refused; E3 adds Q and is told as B 30, W 41. Q is B, since 10 and 10 would have been told in E2. `besideEarlier` sees only E1 and says true.
- Mend, in two parts:
  a. A column that isn't given where nothing is public before it is not mentioned in the edition at all (the team sees why, the reader nothing). Else a case refused once at nine could never tell later. A column that nobody chose looks the same then.
  b. Where the refusal must be said (Bob's 1109: earlier numbers exist), the edition that says it goes into `earlier`, and is judged as a telling with every value by itself and none joined. Then each value's part of its acts is none or ten people, in every placing that the proof uses, so the same refusal comes out. `farApart` doesn't ask of it. This needs a kind in `EarlierNumbers.told`, words, a line for units 6, 9b, 10a and 10b, and `editionsTellingOfPeople` must find such editions.
  *Tradeoff:* after a refusal that was said, later numbers over those acts come seldom.

**2. A number of one to nine people of a value told by itself can be worked out.** Everybody being "of two values" is asked of each person, not of how many of them there are.
- 25 people, two acts each: 20 followed once and not once, 5 followed twice. Told: B 14 and 10, W 16 and 10. Followed less not followed is twice those followed twice: 2 of the 5 are B, 3 are W. The reader knows which five. Told by one count alone (run).
- Two years, the same people, 5 of whom went from followed to not followed: B 22/20 then 20/22, W 33/30 then 30/33: 2 of the 5 are B. `besideEarlier` says true (run). Over the same acts Bob's ten forbids just this (B differs by 2); `farApart` isn't asked, as no act is in common.
- rh116q: "no figure beside it lets the number be worked out". To ask it of each kind of person alone wouldn't do: sums of two kinds can be fixed too (people of 2 and 0 acts, and of 3 and 1).
- Mend: the simpler rule below.

## Mended by me
**3. The reason told of a refusal told of people.** Two years, the same people, 11 of W followed in the first; five people changed. "They could tell of a person" came out where two or more of the five were W (W falls under ten), "side by side with ..." only where none was: then all five are B (run through `countUse`, all six splits). Now one reason wherever something is public before: "by themselves or side by side with those in ...". Contract, code, words, one assertion.

## The proof
- For what it claims it is complete: one person's value, from the numbers, from the joining, and over several tellings. Checked by hand: `hidden`'s three ways with their sets, the replay of the greedy joining in each set (way 2: at most nine acts are never told, then the smallest, no tie), several acts, joined groups, two such persons, a value changed between editions, persons unknown, "not stated". Another order or a failed greedy search only refuses, and by what is public.
- What it claims is less than what is needed: refusals (1, 3) and numbers of few people (2).
- Of a refusal beside public numbers there is still no proof, after 1 and 3 too. I tried to break it, with changes both ways and three values, and found no more.
- A correction of ten and ten passes. Persons unknown are sound.

## Time
Not bounded well. `allPlaced` runs for every kind of person times every value, over all with several acts times every value, and again for each value joined. 3,000 acts, 500 vendors with several, 300 kinds, 10 values: about 15 million steps a judging. Several linked years, 1,500 vendors nearly all of their own kind: about 225 million, each with several lookups: by estimate a minute or more, beyond a Worker's time. Not measured.

## A clearly simpler rule that gives nearly as much
No search. The unit is a person with all that is theirs: which acts, counted in what, in every telling (their *kind*). Kept: tens per class, `hidden`, `joinedAgree`, `farApart`. Instead of `Places` and `allPlaced`:
1. Kinds of several acts with 20 people or more (public): each value told by itself has none of them, or ten or more, and two values that a document states have some. None of them is joined.
2. All others with several acts are *the rest*. Take out the acts of 1. What then remains of each class in each value is none, or ten acts or more; and there are two stated values, told by themselves, in each of which every class has room for all the acts of all the rest, and ten more.
3. Each class of single acts remains so in two stated values (those joined count as one).
If any fails: join one more, or don't give.

Why it holds: people of a kind in 1 change places within their kind, which changes no number at all. The rest can lie all in the one value or all in the other, people of one act making way. What 1 to 3 ask is the same in each such placing, as it goes by the acts of 1 and by what is public, so the same answers come out. Any number of few people is thereby two things, or none. It is linear in the acts times the values.
Against the cases: 25 people refused (five of a kind don't fit beside ten); two years with 5 changed refused; two years all alike told; a vendor with three of thirty told; ten and ten told. By hand every answer in groups.test.ts stays.
*Tradeoff:* a panel where nearly everybody has several acts and a few differ isn't told; today it is, and leaks (2).

## pr.md
Its claim of proof was too wide: corrected, with a ruling for 3, and a line that 1 and 2 are open. That line goes when they are mended. The rest agrees with the code.

# Built since, by the coordinator's decision, 29 December 2026
Findings 1 and 2 are mended and the simpler rule is in place of the search. Found while proving, and mended by refusing or saying less:
- With people or acts in common with another edition there is no "rest": everybody needs people alike. Else moving the rest would change how earlier editions came out, and the proof fails.
- "Another column is told" is said of every further column, never whether it could have been.
- That earlier numbers were wrong was said only where the totals changed: with two people corrected opposite ways, silence told that both are of one group. Now it is said wherever an act of them counts otherwise today ("were counted wrongly, by what was corrected since").
- An earlier refusal by another column is not compared: it says nothing of this one.
- A refusal beside public numbers is now proved (part 3 in groups.ts).
