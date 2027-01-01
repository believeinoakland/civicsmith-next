fl22-q: slice/answer-check, net9gvh81 (a part told alone, the default turned round). Built and committed on claude/sm-22-q (/home/user/sm-22-q), not pushed, no pull request. `pnpm check packages/slice/answer-check`: 87 ran, 0 failed. Biome clean. Main has moved since the branch was made, but not in this package.

FOR WHOEVER LANDS IT, FIRST: the flaw I found and did not mend (below, "Left open") was raised with `canon notice`, and the canon JOINED it to net9gvh81 as a second report, since that was open on the same item. Closing net9gvh81 closes it too. So once net9gvh81 is closed, raise it again:
  `canon notice slice/answer-check checkAnswer /tmp/claude-0/s/033419828868/scratchpad/p19/small-q/fl22-q/notice.txt --kind flaw`
It is due before slice/assistant lands. It breaks a promise, was so before this change, and by rule 6 / item 440 whoever lands must decide whether it holds this pull request.

DONE
- New src/lists/english-whole.ts: the closed form of what may be left out (standsWithout, actStandsWithout, isDoer, isNamed). An act of an office, body or named person, by a listed verb, on a listed paper or place or on one of those, with date, event or place; or a listed measure with its figure.
- Gone from english-less.ts: GOES_ON, POINTS_BACK, TAKES_BACK, FRAMES, IN, ON, STANDS_*, NO_ADVERB, TELLS_OF, bounds(), unopened(). tellsOne() stays, shorter: "few believe A and B" still needs it.
- The notice's three sentences are withheld as rests_on_nothing.
- The like, which all passed before and are withheld now: "paid the vendor and kept the money"; "although / before the check bounced"; "the vendor who was invented"; "signed by an impostor" or "Impostors signed" told as "was signed"; "paid the vendor $0"; "valid until 2015"; a statement after a semicolon; a quote given by itself (also "... in part", "... in counterfeit bills", "the forged audit found that ...").
- Already withheld before, no change: "The report wrongly says that ...", asides between commas or brackets, "Allegations:" on the line above, a table row "Paving | $5,000 | voided".
- SIZE: the task wanted the package smaller, and it isn't. english-less.ts went from 33 to 26 KB, english-whole.ts is 10.5 KB: about 3 KB more in all.

PRESENT TESTS THAT CHANGED (all in test/borne.test.ts), each meant by the rule
- "The clerk opened the bids, read them aloud, and rejected one." -> "The clerk opened the bids.": stood, now withheld ("approved the leases and rejected one" has the same form). A row with harmless acts stands in its place.
- Quote "The Council approved the lease" from "... on May 3, and the mayor did not attend.": stood, now withheld (what is denied may be what it needed). The row now ends "and the mayor left".
- Three rows taken out as the same rule says it now: "the money was sent back", "the signature was forged", "After the mayor signed the lease, the court voided it".
- New rows: the notice's three, each like, and what still passes.

CONTRACT: checkAnswer, its comment alone, and a new head rule "a part told alone" with the tradeoff. No other user; `canon merged --dry-run`: no notice. Must act: none (docs/engineering/slices/port/owed/fl22-q.md).

TECHNICAL DECISIONS, each with its tradeoff
1. Closed vocabulary, not only closed verbs: any open word can empty a statement. True sentences beside anything else ("the crowd cheered") cost one more try, with the whole sentence.
2. Beside another act only what was done stands; beside what is so, only a figure ("the seat is vacant, and the council appointed Smith").
3. Nothing is left out of a denial, or where the rest names again a thing the part names. "The Council approved the lease, and the mayor signed the lease" is asked for whole.
4. "Paid Acme and the mayor and the clerk signed" can't be parted, so nothing of it is told alone.
5. A semicolon joins as "and" does (form.ts, parsed.ts, borne.ts), but before a list's next mark "(b)". An answer that joins a cause to another statement by a semicolon is now judged whole; a full stop mends it.
6. A quote that says something is judged as a sentence of its words, so rules and denials are quoted whole. One that ends on its verb with more to follow ("The Council approved") still stands: it shows that it breaks off.
7. In passives the doer is left out only where known; a one-word plural at a sentence's start ("Jones signed the lease") is not, since it can't be told from "Impostors".

LEFT OPEN (the flaw to raise again): what stands outside the sentence. "The city paid the vendor. This was a lie."; a heading "Made-up stories" above; a held thing's `status: "bounced"` or its note. All pass. The turned default can't cover it: neighbours are seldom of the known form, and no longer quote brings them in. notice.txt gives a way for each.

NOT CHECKED BY ANYBODY ELSE: a blind reading should try the vocabulary (can two innocent listed acts still empty each other?), names in capitals, and semicolons in rules.

Questions for Bob: none.
