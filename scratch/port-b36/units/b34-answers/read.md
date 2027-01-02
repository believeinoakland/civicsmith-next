# Reading of claude/sm-b34-answers (first reader)

SOUND after six mends.

## Mended
1. (weight: high) `isSameInFigures` took lines that truly clash for the same: "$900 a month" and "$900 a year", "Bly pays $900" and "Osk pays $900", "$900" and "-$900" , and two amounts that changed places. The mark "differs" vanished. Now all else of the lines must be the same too.
2. (high) After a cut reply, a request with a lower effort or 32,000 tokens that the provider refuses (`form_refused`, `too_long`) ended the whole run; before the change the AI was asked again. Now it counts as an empty reply and is asked in the usual way.
3. (middle) `placeOfLines` let a figure stand at any line end. Not covered by the page, and closed again: a next line with a small letter ("Repairs $500", empty line, "million for the roof" or "hours of work") and one that begins with a scale, share or currency and is no row ("Million for the roof").
   What passes now and didn't, all shown with the next line or a word on why: a row before a heading that reads as a unit ("Repairs $500" / "Hours of the clerk"); a row before a row ("Bridge $4,100.00" / "Million Air $3,950.00"), either of the two; a line that ends in a number before a heading ("Item 12" / "Hours of the town clerk").
   Left: prose that the cutter itself takes for cut before a capital ("The crew worked 45" / "Days beyond the term") passes too. The program can't tell it from a heading; it always has its next line or a word with it.
4. (middle) A clash vanished where a whole second reply named two of a group of three, and where one group of several had a fault.
5. (small) An item that began on the page before the named one ended the following of a meeting at once, as "Item 7 (continued)" looked new.
6. The third sentence of `wrongIn` in Arch's words.

## Found in order
- The words told to the AI are §2's letter by letter (by a script: the task, the sentence after "read it so", the three fields).
- How far an answer goes: all, some, none as the page says. A line added from "differ" can make "none" into "some", never more. A reply that lacks a field goes back.
- The search, walked by hand over a contract (sum on page 2, its credit on page 3, its day on pages 4 and 5) and minutes (item 7 on pages 3 to 5, vote on page 6): all come in. Cost: the bound of 96,000 characters (some 24,000 tokens) is kept, and the pages beside take at most 64,000 characters (some 16,000 tokens) before the words' pages. At 3,000 characters a page, a named line costs some 1,500 tokens, one of a meeting up to some 4,500.
- `standing`, and ui/ai: each field is shown; an answer kept from before shows its lines in order, without the old "set apart" (no team has one).
- Old cases of the seven packages: none found untrue by reading.

## Small, left
- Where a line that answers is held back altogether, its heading stands among the answers with no mark. How far the answer goes is then told as not settled.

## For Arch
- Point 3, "An earlier pair that differs goes with its lines": where the second reply names one of two, the other folds under "Named at first", and nothing says that they clash. Is that meant?
- How the product knows of a cut reply. By no field on thinking: the adapter turns the provider's word into `stopped: "length"` (Messages: `stop_reason` "max_tokens", "model_context_window_exceeded", "server_timeout"; Chat: `finish_reason` "length", "model_length", "model_context_window_exceeded"; Responses: `status` "incomplete"). `fleet/agent` hands that on as `cut: true`, and `slice/assistant` counts it in `Exchange.cuts`, which any reply that isn't cut sets to 0. A reply cut in its visible text counts just the same.
- How it asks again (`askedOtherwise`, desk.ts): for each cut in a row the effort in the settings (`output_config.effort`, `reasoning.effort` or `reasoning_effort`) goes down: max, xhigh and high to medium, medium to low, with at most 16,000 tokens written as before. Where the settings state no effort, or it is low: the same settings, and at most 32,000 tokens. Both are less where the account or the run leaves less. Settings without an effort are never given one.
- If the provider refuses that request, the next goes in the usual way.

## Runs
`pnpm once`, once, five files, all passed: named-parts, from-record (found/ai-jobs), cut-by-lines (slice/answer-check), pages-beside, cut-reply (slice/assistant). Needless: none. Types of the three packages and biome: green.
To run at the joint: the suites that left.md lists.
