# Changes of the base after 743355340 (`claude/sm-b21-jobs`, pushed): for the writers of rule with another account, editions, table
Take `origin/claude/sm-b21-jobs` in (`git merge`). It carries `found/ai-exchange`'s mends and origin/main. No type you use went or was renamed.
1. **`laidOut` also gives `length`** (what is shown, numbers included), and `laid.ts` exports `lengthOf`. **Every line your job adds** (counts of days, sums, numbers of papers, cells, sentences that stand in both) is limited too: `beyond("text", laid.length + lengthOf(added))`, returned before the job is made. Pattern: `isTooLarge` in `for-and-against.ts`. A paper can otherwise be written so that the added lines are many times its own length.
2. **`faultsOf`: `ways` that are the program's own marks** (`F4`, `D3`, `E`, `P1.2`) are `null` now, and the sentences among them stand in `quotes`, if your `quoteOf` knows them. Nothing to do in editions if `F4` is known to `quoteOf`. For a count or a column, `quotes` stays empty.
3. `inLine` leaves out signs that nobody sees: "per\u200bmit" is "permit". `standsIn`: "30" isn't in "30.5", nor "300" in "1,300".
4. **How a reply is read** (`found/ai-exchange`), where a test of yours uses an odd form:
   - `[{"id":"R1","x":"aligns"}]` is read only where `x` is a name for an answer (`answer`, `label`, `value`, `verdict`...).
   - A choice with one word alone after it ("accounts: no", "open (unclear)") is `not_offered`; a remark of more words is left aside as before.
   - An answer within a field named as one of its parts or choices (`{"label":{"R1":...}}`, `{"nothing":{"P2":...}}`) is `left_out`.
   - A part left out (sentences, or a choice with `orNone`) beside a field that nobody asked for, which could be it, is `left_out` and not empty. The same for a second answer within an answer, or under "R1 corrected".
   - One text in place of the parts is the first part's only where no other part (texts aside) could be it.
No pin moves by any of this.
