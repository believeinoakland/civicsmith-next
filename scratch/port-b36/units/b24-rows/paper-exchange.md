# What a reply drops, and a job never learns (n03h4g9vq), by Arch's measure
**Now** (`found/ai-exchange`): a field that no element has is only counted (`reading.ts`, `takeAll`, `field_dropped`). `fillLeftOut` (`rounds.ts`) then fills a part that is missing because it stood under another name. `choiceOf` cuts a remark off a choice and counts it as `spelling`. So a recipe with "exclude" beside it, with "top": 5 for "most", or with "count (each name once)" is carried out as if nothing had been said.

**Contract before:** `Job` has nothing on it. **After,** one optional function of `Job`, behind `leftOut`:
```ts
  /** Which elements go back for something in a reply that nobody asked for, by their ids, or none where it changes nothing.
   *  `name` and `value`: a field that no element has the name of, or an element's own id with the words that stood behind its
   *  choice, as "each name once" in "count (each name once)". `given` is as for `leftOut`. Those that go back are told of it in the
   *  words of `not_offered`, with its name, and `leftOut` isn't asked of them. An id that the message didn't ask for is passed
   *  over. Without this function it is dropped, as `field_dropped` or `spelling` counts. */
  readonly unasked?: (name: string, value: JsonValue, given: Values) => readonly string[];
```
In `not_offered` of `CodeName`, added: "or something stands beside it that may change it".

**What the exchange hands over**
- Each dropped field once, the outermost: not what is within it, not a field that held answers ("recipe": {…}), not "left_open" or "kept", and not the id of another element of the job, which an AI repeats when asked about one.
- A remark only of an element that is itself a `choice`, on one line, where it has a letter or a digit. A choice within `parts` stays as it is.
- Hostile replies: a value nested too deep is handed over as "…"; after ten that go back no more are asked about. The words told are cut at 300 signs.
- It isn't asked of the reply to a `Later`.

**What goes back, in words that exist.** A finding `{ code: "not_offered", words }` on the version just read, in place of its `left_out`. The value stays and is shown. `words` is `"exclude": {"column":"A",…}`, or the whole of `count (each name once)`:
> You gave '"top": 5', and this can only have one of the answers named below. Give only that, and leave the rest as it is.

Given again without it, the answer stands; with it, it stays a flaw, and no recipe comes out. Nothing new is told to an AI.

**The recipe** (`table-recipe.ts`), by the first line that fits:
1. A line stands under "can't": nothing. Nothing is worked out.
2. The name is an element's (a remark). On `order`: nothing, since it has two choices and the words only explain. On `group`, `of` and `sort`: nothing where it is the heading of the column chosen, also with "headed" before it. Else, and on `take` always: that element.
3. The value is `null`, `""`, `[]` or `{}`: nothing.
4. The name is a remark's, as beside a condition (`REMARK`), or "summary", "description", "thinking", "confidence", "title", "question", "table" or "id", and the value is words, a number, true or false, or a list of words: nothing. A remark beside a whole recipe stays tolerated.
5. A name that tells its part: "limit" with a number, "top", "first", "max": `most`. "limit" otherwise, "having", "threshold": `result`. "filter", "where", "conditions", "not", "exclude", "except", "unless": `always`. "or": `any`. "group by", "by", "per": `group`. "column", "field": `of`. "distinct", "unique", "operation", "aggregate": `take`. "sort by", "order by": `sort`. "direction": `order`. Case, spaces, "_" and "-" don't count.
6. Any other name: the parts that `given` hasn't; with none missing, `always`.

**The reading of names** (`names-to-read.ts`): no `unasked`. Each name has two choices, none is filled in, and a remark that takes its choice back is caught already. Nothing dropped there changes a row unseen. The four other jobs have neither `leftOut` nor the function, and stay.

**Versions.** `EXCHANGE_VERSION` stays "1": a job without the function is read, told and judged as before. `table_recipe` stays 4 if this lands with n7mc6ajsm, else 5. No pin moves.

**Cases, exchange** (new file, an invented job with "take", "of", "most" and a `leftOut`)
- {"take":"count","cap":3}, and the job names "most" for "cap": "most" isn't filled in, and the message has `You gave '"cap": 3'`. {"most":"none"} then ends it as `met`.
- {"take":"count (blue ones)",…}: handed over as "take" and "blue ones"; "count" given again ends it; the remark given again leaves `lacking: ["take"]`. "count." hands over nothing.
- {"recipe":{all, "hue":"blue"}}: "hue" once, "recipe" not. Asked again about "of" alone, a reply that repeats "take": nothing.
- 20,000 stray fields, one nested 40 deep, and "__proto__": nothing throws. The same job without the function: filled in, as today.

**Cases, recipe** (Who, Kind, Paid: Fir fee 12, Oak fee 27, Fir rent 35, Elm rent 58)
- A whole list with "exclude": {"column":"A","test":"is","value":"Elm"}: `always` goes back; with "is not" given then, three rows.
- "sum" of C, group "none", no "result", "limit": {"test":"more than","value":40}: today the total, 132. Now `result` goes back; given under its name it clashes with `group`, and with group A then Fir 47 and Elm 58 come out.
- A list without "most" and "order", "sort" "none", "top": 2: `most` goes back, and not "none".
- "count (each name once)": `take` goes back. "A (Who)", "down (largest first)", "why": "as asked", "confidence": 0.9: nothing goes back, one message.
- "can't" with a line and "missing": "street": one message.

**Old cases that become untrue:** none found by reading: no case of a recipe has a stray field but "left_open", nor a remark on a choice. The cases of `field_dropped` in ai-exchange use jobs without the function.

**Tradeoffs**
1. A harmless field under a name that isn't listed costs an asking. Arch's count over the stored answers tells how often; a name found there is added to line 4.
2. After one telling the AI may leave the field out, and the rest then stands: it was told its name.
3. Asked again about some parts, a stray field that belongs to another is passed over: that part wasn't asked and can't be changed then.
4. What a listed remark says isn't read.

**Left out:** the remark on a choice within `parts`, in other jobs. **Canon:** none; `bgsqf1` and `24z7dk` say it. **CLAUDE.md of ai-exchange:** "Four things a job may settle itself" become five. Size: about 50 lines in the exchange, 45 in the recipe, two files of cases.
