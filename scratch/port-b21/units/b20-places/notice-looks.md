<!-- For slice/looks, on PassageSubject (contract.ts:275); kind flaw. Not raised. slice/steps has the same door. -->
A look takes any JSON as a passage's place, so words can be kept in it that no rule of a look's words reaches.

`passageOf` (src/shapes.ts:88) asks only that `extent` is JSON, nests no deeper than `LOOK_DEPTH_MAX`, and is within `LOOK_PART_MAX`, 300,000 bytes. `found/passages`' `readExtent`, the one grammar of places (canon azfgsa), is never asked, and nothing asks whether the document holds the place. `slice/steps` (`passageOf`, src/finds.ts:78) does the same before it hands a look to the log. The tests of both send places that are none (`{ page: 1 }`, `null`).

Who can write there: a signed-in member, by `record_lead_look` (its result) and `record_step_look` (its subject and result), with a request made by hand. No op lets an AI's run write one. A page sends none today.

What follows: a place of `{ "note": "..." }` is kept and answered whole by `read_lead`, to every member who may read the lead and see the document, and to the assistant. It isn't held to the length of a look's words (`LOOK_WORDS_MAX`, 2,000), and `expungeWords` doesn't take it: the contract says that a passage stays named by its place. Two looks at one place, written with another `ref`, count as looks at two subjects, since a subject's key is its whole JSON (`keyOf`).

Found by reading the code, not by a run.

One mend: both packages read the place by `readExtent`, keep what it read, and refuse the rest as they refuse a malformed look (`look_malformed`, `result_unknown`, and steps' own code); a passage's key as a subject is made of `canonicalExtent`, for new looks. Rows kept already stay as they are. About 15 lines, and the made-up places in the tests of both. It goes after `n8qqnrppr`, whose mend of `readExtent` it then has for nothing.
