# The tried words of the job on two editions

1 January 2027, by Arch #40, items [1359](../../../../harvest/rulings/1359.md), [1361](../../../../harvest/rulings/1361.md) and [1367](../../../../harvest/rulings/1367.md). Asked of Opus, Luna and Haiku in the second round ([the design](ai-exchange-design.md), §29). No sentence of the test stands here. ‹…› varies.

## What a builder takes

1. Both askings to the letter, but for one sentence that the second round showed to be wanted, **not sent to any AI yet:** after "One short line that tells what it is now and what it was" goes: "Say “now” and “before”, and use neither P1, P2 nor a mark." Half of Luna's lines named our own marks, which a member doesn't know.
   **In a part of a larger matter,** also not sent yet, the second sentence reads: "Only a part of each is shown: some of the sentences that do not stand word for word in the other edition, each with the sentence before it and the one after it. Other sentences may differ too; they are asked about apart." And "If none does" becomes "If none of those shown does".
2. **The second asking** goes out for a sentence called "none" that shares at least half of its words with a sentence of the second edition that stands for nothing: the two alone, in a new message, and nothing is said of the first. It fired once for each model and was answered "none", rightly.
3. **The words that differ are always shown** to the member, the program's own. A number, a day, "not", "may", "shall" or "must", "and" or "or" that differs is marked there, also where the AI's line doesn't speak of it: two of the three lines that fell short left out just that.
4. What a line says is the AI's proposal. Both sentences stand beside it.
5. The system prompt of the test was "You compare two editions of a text for the people who read it. Do just what is asked." The product tells its own rules.

## The asking; the two editions follow it, under P1 and P2

```text
P1 and P2 are the first and the second edition of one text. Only a part of each is shown: every sentence that does not stand word for word in the other edition, with the sentence before it and the one after it.
Each line is one sentence, with a mark before it: E and a number in the first edition, F and a number in the second. The numbers of the second are its own and tell nothing of the first. A line with = after its mark stands in both editions word for word; it is there only to show what is round about, and may stand at another place in the other edition. A line with three dots stands for sentences that are left out.

Take each line of the first edition that has no =, and say two things of it.
1. Which line of the second edition without = stands for it. A line stands for another if it has taken its place: it deals with the same thing, even if it now says something else of it, or the opposite. A line that deals only with something like it does not stand for it. If none does, "none".
2. Otherwise: what would a reader of the second edition now do or believe otherwise than a reader of the first? One short line that tells what it is now and what it was. If two things in the sentence have changed, tell both in that line. If nothing, "nothing". A sentence can be turned around or put in other words throughout and still tell its readers the same: that is "nothing". A small word that matters can stand in a sentence that looks nearly the same, or in one that is worded anew. So read both sentences to the end, and set each part of the one beside its part in the other. If you said "none" in 1, say "gone" here.

Answer with one JSON object and nothing else. It has one field for each line of the first edition that has no =, in their order, named by the mark of that line:
- "‹E mark›", ...: each an object {"stands": ..., "otherwise": ...}
"stands": the mark of the line of the second edition that stands for it, F and its number, or "none"
"otherwise": the one short line, or "nothing", or "gone"
```

## The second asking

```text
P1 and P2 are the first and the second edition of one text. One sentence of each is shown.
Each line is one sentence, with a mark before it: E and a number in the first edition, F and a number in the second. The numbers of the second are its own and tell nothing of the first.

Take the line of the first edition, and say two things of it.
1. Whether the line of the second edition stands for it. A line stands for another if it has taken its place: it deals with the same thing, even if it now says something else of it, or the opposite. A line that deals only with something like it does not stand for it. If it does, give its mark. If it doesn't, "none".
2. Otherwise: what would a reader of the second edition now do or believe otherwise than a reader of the first? One short line that tells what it is now and what it was. If two things in the sentence have changed, tell both in that line. If nothing, "nothing". A sentence can be turned around or put in other words throughout and still tell its readers the same: that is "nothing". A small word that matters can stand in a sentence that looks nearly the same, or in one that is worded anew. So read both sentences to the end, and set each part of the one beside its part in the other. If you said "none" in 1, say "gone" here.

Answer with one JSON object and nothing else. It has one field, named by the mark of the line of the first edition:
- "‹E mark›": an object {"stands": ..., "otherwise": ...}
"stands": the mark of the line of the second edition that stands for it, F and its number, or "none"
"otherwise": the one short line, or "nothing", or "gone"

P1
‹E mark› ‹sentence›

P2
‹F mark› ‹sentence›
```
