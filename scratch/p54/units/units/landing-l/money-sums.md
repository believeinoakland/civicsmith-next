# substrate/money-sums in landing L: `nc9fkgwnq`, a detector's result that turned on kept words

For Arch #49 and Port #54, 2 January 2027. By reading and counting alone, on /home/user/br-b2-joint 9f6447f675: no test, no type check, no code; nothing was raised, folded or closed. Paths are under packages/substrate/money-sums unless they say otherwise. S (origin/claude/sm-b35-s) changes nothing of this package, so the design opens the same once B2 is joined with it.

**In short.** It can be settled now, and **no contract item changes, here or in `substrate/money`.** low-notices.md counted a new item of money, whose contract has 5 bytes left; it isn't needed, since `statesOf`, asked in the reader's own sight, tells it already. So nobody above is due or owes anything, and the package could be built at any time. Some 45 lines and 90 of cases.

## 1. Wrong today

Two payments may be told apart only by the words for a payer or payee, or an identifier given for one. Where these stand in a text kept inside the team (a paywalled standard, a paper of a reading room), money tells the assistant that the two may be one payment. A detector's run reads as the scheduler, which is given the words, so it tells them apart and goes on. Whether the result is shown goes by the facts and what they concern (`seenOf`, src/detector-results.ts:54), and not by the words.

So the assistant is told "a detector noticed this" of a subject whose sum, as it reads it, can't be made yet. It learns that the kept words name two payers; not which. Of the notice's own example this is so where the two are taken together: the office that was paid is the subject, or the detector measures against its population. Where each payment is a subject by itself and nothing is added, nothing turns on the words.

Who meets it: nobody yet. No page defines a detector or records how often it is wrong, and without that no result is shown.

**The count tells it too.** `detectorResults` says how many evaluations were undetermined. Were only noticed results withheld, the assistant could work it out: a subject that it reads as waiting for "one payment or two" would be missing from that count exactly where the words settle it. So both kinds are withheld alike.

## 2. The contract items

| Item | New or changed | Used by |
|---|---|---|
| `detectorResults`, `detectorNoticedBy`, `Noticed` | **untouched** | `edge/words`, `ui/subjects`; the last two `slice/understanding` too |
| rule "sight" in the head | a sentence more | nobody is due for a comment |
| `statesOf`, `factOf` of `substrate/money` | untouched, asked as they are | |

Due: the package's own suite. The sentence, after "nor that something they may not see tells two payments apart.":

> Nor is a result shown, or counted as undetermined, to a caller from whom words are kept (rule: what is kept inside the team, of `substrate/money`), where by what that caller is told a fact that it read may be one payment with another of its subject or its population, and the words of one of the two are kept: what the words said of it would else be told by it.

Bytes: 55,241 now, some 55,700 then; 44,000 left.

## 3. The code

1. **The run keeps** with each result (`HeldRests`, src/detector-run.ts) `beside`: the other facts of the subject that might be one payment with one that it read, by kind, phase, currency and period (`mightBeOne`, which is there already). Today it keeps those only that concern something. What the result read stands in `facts`, the population's among them.
2. **The read** (`seenOf`), after what it asks today, for each result left:
   - of its `facts` and `beside`, is any answered `membersOnly`? If none, it is shown. So for a member, signed in or away, and for the scheduler, nothing more is asked than `factOf`, which `seenOf` mostly asks already.
   - else `statesOf(money, ctx, facts and beside)` in the caller's own sight, for this result alone, since groups of several results would run together. Where a group of its `unsaid` has one of the `facts` and a `membersOnly` one, the result is withheld. (reader) Its `unseen` is not asked of a fact of `beside`: one that the caller doesn't see changes nothing for them, as with `concerned` today; else that a result is missing would tell of it.
3. A result held before `beside` was kept is withheld from a caller who is answered a `membersOnly` fact of it, until the next run, as the package does already for `concerned`.

The position, the page and the count all go through `seenOf`, so a position that names a withheld result is refused as one never made, with no line more.

**Tradeoff.** A result is withheld too where the kept words in truth left the two open, or where a third fact ties the group together. An AI then misses a hint that it might have had. That is on purpose: telling those cases apart is the leak.

## 4. What is said, and to whom

**Of a government:** nothing. A result is a hint of the machine's, and here one is kept back.

**Who learns what.** A member sees every result as before. The assistant, and any caller that isn't a member, is answered such a subject as one that raised nothing: not listed, not counted, and not told that something was withheld (`gkb9v6`). That holds alike whether the detector noticed something, came to nothing or couldn't tell.

**An AI is told** nothing new; no purpose changes.

## 5. Owed above, and the canon

- Nobody above owes anything. `slice/understanding` asks `detectorNoticedBy` with the caller's context, and so follows.
- Fold `gkb9v6`: strike "(Not built yet: where only words kept inside the team tell them apart, the assistant is shown the result.)" and say: "So it is where only words kept inside the team tell them apart: the assistant isn't shown the result, nor told of it in any count." Owes: nobody. `5cajqx` stays as it is.
- It closes `nc9fkgwnq`.

## 6. Cases (`kept-words.cases.ts`; the world has `keptTexts` already)

1. Two kept papers, each a payment of one amount to one office in one period, by two payers held only as written; a detector over who was paid. Ann is shown the result and it isn't in the undetermined count. The assistant is shown nothing and the count is 0, and the result's key as a position is refused.
2. The same with the two named alike in the papers: undetermined for both in truth. Ann's count is 1; the assistant's is 0, the same as in case 1.
3. The same papers, not kept: the assistant is answered as Ann is.
4. Each payment a subject by itself and no population read: shown to both. With a detector that measures against the population: withheld from the assistant.

## 7. Readings for Bob to overturn, and questions

1. An AI misses a hint rather than learn from it what a kept text says.

No question for Arch or Bob. Only whether it is built in landing L at all: since no contract item moves, item 1442 doesn't ask it. Recommended: yes, as the package is open there anyway; otherwise with the first page that defines a detector.
