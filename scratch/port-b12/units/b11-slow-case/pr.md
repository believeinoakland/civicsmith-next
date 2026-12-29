# A statement's text is judged once by the store, not at every run
Before the store runs a statement it reads its literal text sign by sign, to see that it names no table by text and is one statement of a kind that is allowed. It did so at every run. A call that reads much runs the same few hundred statements thousands of times over (one `begin_determination` some 10,000), and a profile of a slow case gave this judging about 6 of 40 s.

The store now keeps what each text was judged to be, by its use and the text, and judges it once.

**Before and after**, the first case of `slice/success-records` for-cases, which breaks off on busy ci machines, on a machine with other work, two runs each: 43.4 and 35.9 s before, 34.0 and 28.9 s after. Every call of every package that reads the database gains alike.

**What changes otherwise:** nothing. The same texts are refused with the same codes: the verdict turns on the text and the use alone, and the judging itself is as it was. No contract changes, and no text for the canon.

## Decisions

1. **What is kept lives with the store, and not in the module.** `kr2j97` allows no changeable state of a module that outlives a request. It is no answer worked out for a call (`jc5qp7`) either: it holds nothing of the record or of who asks, and no write can make it wrong. A refusal is kept too, since it is as fixed.
2. **At most 10,000 texts are kept, and then all are let go.** The program's own statements are some thousands. The tradeoff is the memory of their texts, for each team's store.
3. **The key is the text joined as the judge reads it,** and not the statement's own object, since `kernel/record` puts its statements together anew at each run.
4. **No new test:** the store's own hold every refusal, and there is no other answer to prove.

## What else was found in that case

It lies in packages of another session, each with its notice: a list of questions is judged whole at each reading (`slice/norm-answers`, on `lay`), and the test asks without the call that the program gives, and so works everything out anew (`slice/success-records`, on `determinationsForCases`).

`pnpm check packages/kernel/store` passed, and the file of that case, run once after the mend.
