# The assistant's panel, a test's cost, and words on one's own AI (`ui/ai`, `edge/words`)

Branch claude/sm-b33-panel, commits 369ed9218 (`ndv3ngsqk`), 82bd6eab5 (`nq3ftmqwz`), 874ec8ff9 and 00a45f68a (`ngmd09t0a`), on claude/sm-b33-rows at 2fbdf018d. Of `ui/ai`'s contract the comment on `assistant` alone changes (docs/engineering/slices/port/owed/b33-panel.md: nobody must act); no op, dependency or lock file does.

## What is new for a member

- **Before work begins the panel says truly what is kept of its searches:** "Where it looks for one person, body or place by name is kept in your team's log of searches. What it looks for by words isn't put there."
- **"Show where it looked" stands only where it looked somewhere.** Where the log shows nothing, in place of "Nothing here" stands: "The log of searches shows you nothing of it. What it looks for by words is never put there. It worked over:" and the question, project or record.
- **Passages that it marked lead to the document it was asked about,** in place of "something your team holds". Where the work was asked about no document, and for a teammate's work, their number stands alone.
- **As a page opens, nothing says any more that "What you asked isn't kept here any more" before this device was read.** Where the device can't be read, only that is said. The list of work elsewhere does the same.
- **What is left of an account is read again every 45 seconds,** so a refusal goes away by itself once the work that took the room has ended.
- **An estimate is told to the cent,** or to two digits that count below one unit: "$1.18–$21.77", "$0.0034", "$0.50". Two ends that read alike stand once. The same holds for the typical costs of listed and tested AIs. What was spent, limits and prices keep every digit.
- **Testing an AI that was added as one that takes no key no longer asks about a key,** nor tells what a key could do.
- "A limit was reached." is now **"A limit leaves no room for more of what it covers."**, and of a loan "A limit on a loan leaves no room for more of what it covers."
- **The same wherever a limit stops work:** "A limit leaves the account no room for this.", with "and no other serves it" where that is so; "because a limit on the account before left no room"; and of work that waits, "A limit leaves the account it works on no room, or its free amount is used up." An alert says "Use, with anything set aside for it, came to an amount you asked to be told of."
- **The button "Show where it looked" explains itself as** "Shows what you may see of this work in your team's log of searches."
- "Its member stopped it" is now **"It was stopped"**, for everybody.
- **"Whose use counts" isn't asked of a member's own account that is lent to nobody.** The limit then counts all use, and a new amount takes the place of an earlier one of that kind, also where that counted each member by themselves.

## Rulings (technical, by sessions, under Bob's delegation)

1. **The log of searches keeps none of the words looked for, and the panel says so.** *Tradeoff:* a member can't read there what was looked for by words.
2. **Of passages that it marked the panel leads to the document, and doesn't repeat them.** *Tradeoff:* their words are one press away; and work asked in a member's own words, over a question or a project, leads nowhere, since its document isn't told.
3. **Nothing says that words are gone from a device that wasn't read.** *Tradeoff:* until then such work stands with its end and its figures alone. Where what was asked is known, the line that the device hasn't been read yet still stands.
4. **What is left of an account is asked again every 45 seconds.** *Tradeoff:* it can lag by that much after the work ends.
5. **An estimate has two places, or two digits that count below one unit.** The paper's setting of `Intl` wrote half a dollar as "$0.5", so the number of places is worked out instead. *Tradeoff:* none known.
6. **Whether an AI takes a key is settled as it is added.** *Tradeoff:* whoever answered "No" wrongly adds it anew, which the form says there.
7. **Who stopped a run isn't said,** since a removal or a closed question stops one too. *Tradeoff:* a teammate isn't told that it was the member.
8. **Whose use counts is asked only where more than one may use the account.** *Tradeoff:* once it is lent, a limit set before counts the projects' use too, until it is changed.

## For the folds (item 1408)

- `59mdhw` ("for everyone together or for each member"): may say that a member's own account which is lent to nobody has the one kind, for all its use. *What the code doesn't do of it:* `slice/ai-accounts` still takes either kind.
- `jg6v82`: may say that a key is told of only for an AI that takes one. *Not done:* nothing.
- `qg3bg3`: may say that an estimate is told to the cent, or to two digits that count below one unit. *Not done:* nothing.
- `d7c9f2`, `jyarfw`: unchanged and still true.
- Packages that still owe something by these: none.

## Notices

- `nq3ftmqwz`, `ngmd09t0a`: met whole.
- `ndv3ngsqk`: its first report, 6-4, 6-10, 6-15 and the search that found no page are met. **It stays open for:** 6-7 (the link opens the document at its head; waits for an address with a place, `ui/shell` and `ui/document`), the half of 6-8 that a marked passage can't be set aside (no act anywhere), and 6-18 (a phone shows an answer's foot; `ui/shell`).

## Old cases changed

- `keeper.test.ts`: a device that can't be read says that alone; one not read yet says nothing.
- `quotes-along.test.ts`: the new field of what is held. `ai.test.ts`: its AI of the team's own stands in `given.ts` now, for a second file. `drawn.ts`: draws any screen.

## Runs

Types: `edge/words`, `ui/ai`, `ui/interface`; the first two again after the reader's mends. Files, each green: `panel-says.test.ts` once; `own-ai-says.test.ts` once by the builder, and once by the reader, whose mend changed `limits.ts` and added a case. Needless runs: none. Still to run, once, at the joint: the suites of `ui/ai` and `edge/words`.
