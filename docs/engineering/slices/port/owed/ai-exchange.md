# The exchange between Civicsmith and an AI: ideas under talk

Begun 30 December 2026 by Arch #35, for the talk with Bob of items [1306](../../../../harvest/rulings/1306.md) and [1307](../../../../harvest/rulings/1307.md). Decided is only how it is tested (item [1310](../../../../harvest/rulings/1310.md)): the exchange is one module, used by the Assistant and the tests alike. **Nothing else here is decided.** An idea stays until he drops it. The first draft of a design: [`ai-exchange-design.md`](ai-exchange-design.md).

## The skeleton under talk

*Since 31 December the design page governs, by item [1311](../../../../harvest/rulings/1311.md): four stages, and codes in place of a score. What follows is how it began.*

1. **Ask for less.** The program supplies what it can: a quote's words from the number of a line, a page's reference, sums. It takes in most of `qnn2jttnj`.
2. **Read generously** (Bob, 30 December: "the extent to which the assistant code can be improved to properly handle a reasonable diversity of different though legit and understandable ways of responding"). What has one meaning is put right by code and noted; what has two is asked; content is never guessed. Today `slice/answer-check` (`src/answer.ts`, `fits`) refuses a whole answer for one field more or less than its form names.
3. **Check each value, and send back only what failed,** with the reason in plain words and the source's line. Today it is a bare code, once, and the whole answer is written again.
4. **A narrow second look:** does this source say this? One sentence and its source, best by another maker's model.
5. **Score each version, and keep the best** (Bob, the same day: "having the code "score" each successive answer. So if later responses get a lower score, the best answer can be used").
   By field, too (Bob, the same day: "scoring individual fields in a response, not just the overall response"). Values that hold only together, such as a sentence with its quote and its source, are scored and chosen as one. What was left out counts against a version. A field that no check can judge has no score, and its first version stays. What was chosen is checked once more as a whole.
6. **Stop where it no longer gets better;** then the stubborn value alone goes to a stronger model, if the team has one. The member comes last.
7. **A budget for each exchange,** of time, tokens and calls: later. Bob, 30 December, typed in chat to Arch #35: "It's too early for use to set a time metric. The focus at this initial point of this development is to test whether the low cost models can meet requirements, and if so how much it will cost in time and tokens, then what the tradoffs of time and tokens is." So the first runs have a generous limit, against running away alone, and keep each round's messages, scores, tokens and time. What any tighter budget would have given is then reckoned from the same record, and nothing is asked again for it. Code still comes first, since it costs no call.

Beside it: a dialect for each model, as data ([`protocols.md`](protocols.md)); tests that run through the Assistant's own modules; the providers' programs driven by their own reply forms and tools; two readers of a poor page, compared by code.

## What is known

- Luna's 239 faulted answers, sorted by a worker's judgment: 82 that code could notice without a key, 75 for a narrow second look, 63 on pictures of pages, 19 others. Of the misleading ones 13, 34, 58 and 1. What could be noticed, not what would come back right.
- Sent back with nothing but "not in the form asked for", Luna put 5 of 11 right, Haiku 3 of 10.
- No dialect and no higher effort was ever tried on Luna's work with text.
- By OpenAI's list prices (30 December 2026) Luna costs a twentieth of `gpt-6.2-sol` for each token. In the tests it was no faster: on the same questions it took somewhat longer. So for a waiting member time binds before money does.
