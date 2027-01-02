# Published cases for a member's plain question (answer 9; for Arch #46)
**Not small: some 95 lines of code and 60 of cases, in six packages, with one new op. I advise B2, and 4 lines of it (A) in B3.**
Merely adding the two ops to `ask` is one line, but it would be untrue in four ways, read in the code of claude/sm-b33-ai (nothing run):
1. **A case can't be quoted.** A sentence that says `quote` must rest on a document's own words at a place (`judge.ts`, `quote_not_read`). `read_case` gives none, so every quote of a case would be left out.
2. **It isn't read by pages.** Its answer counts as 0 pages and comes whole, up to 32 MiB: the signed text holds the page AND all its facts again as JSON, with every signature beside it. All that goes out again at each later call.
3. **A withdrawn edition passes as standing.** The check knows "withdrawn" as a text or as the thing's own field; here it stands one level down (`standing: {withdrawn: true}`). **So today already in `case_account` and `extract`.**
4. **The member reads "Rests on: something your team holds"**, with no edition and no link (`t5sg25`).

**The bound is met before anything is added.** `ask` stood at 73 hundredths on 29 December (bound 75: 30,000 of 40,000 characters a call). Since then four of its looks have told more: `read_norm` +602, `norm_binds_at` +353, `read_money_fact` +499, `money_of` +317. By that count it stands at some 77 (30,970); `check` at some 76. Counted from the texts, not measured; the 73 is rounded, so each figure is right to half a hundredth.
| added to every message of a look | characters | `ask` then |
|---|---|---|
| `list_cases` and `read_case` as they stand | 634 + 466 = 1,100 | 80 |
| `list_cases` and the new `read_case_words` | 634 + 732 = 1,366 | 81 |
**What gives way, as I advise: the usual calls of a question, 30 to 27** (`PART_BOUNDS.ask`, one figure): then the same text is 73 of 100. No look is lost; a member may still ask for up to 100 calls. Instead: take out some 2,300 characters of looks. `registers` (715) alone isn't enough, and `work_out_deadline` (some 1,200) came by item 1178.

**Words told to the AI** (the 24 rules and the instructions stay as they are):
- `list_cases`, as it stands: "List the cases the team has published, the most recent first." `project`: "The id of the project whose cases to list, or null for every one." `after`: "The position a page of this same list gave as its next, or null for the start." `limit`: "The most items to answer." (1 to 100)
- `read_case`, as it stands: "Read a published case: its text, how each finding opens, its signatures, its editions and its case file." `case`: "The id of a published case." `edition`: "The number of the edition." (or null)
- `read_case_words`, NEW, in its place for all three parts: "Read the words of a published case, a few parts at a time, each under its heading. `id` names the case with the edition read; `standing` says whether that edition is withdrawn, and which is the newest where there is a newer." `case`, `edition` as above; `from`: "What the answer before gave as its next, or null for the start."

**What a member reads:** the case's sentence in quotation marks, and beneath it "Rests on: Published case, edition 2, The acts set beside rules", which leads to that edition's public page. NEW are the words "Published case, edition {edition}" alone.
**Of an office** an answer can give only the case's own sentence, quoted whole: the check withholds the assistant's own (`verdict_given`), as today.

**A, for B3 now (4 lines and a case):** what stands one level down in a thing's `standing` counts too, so that nothing of a withdrawn edition, or of a list's entry for it, passes as a fact.
**To decide:** B2 for the rest, or all in B3; 27 calls; whether the new op's words may be told. pr-1.md should say meanwhile that a plain question doesn't reach a published case.
**Later, for `answer_from_record`:** the program lists the cases and reads each newest standing edition by `read_case_words`, and its parts go among the papers as pages do, under the case's id with its edition, with its day of publishing; `DRIVEN` gets the two ops. Papers are found by `search`, which has no lane for cases, so many cases need one.

---
# How it stands, and the smallest that is true

## Who meets it
Every plain question goes the way of `ask` today: `JOBS_OFFERED` is empty, so `answer_from_record` starts nowhere but in tests. Once it starts, most first questions go that way and never see these two looks; requests ("write …") and some later turns still do.

## The new op (`slice/public-read`; one more read of the public record, every class, like those beside it)
- Takes `{case, edition | null, from | null}`. Answers `{id, case, edition, title, address, publishedAt, standing, removed, laterMissing, parts: [{heading, words}], next}`. Codes: `arguments_malformed`, `case_unknown`, `edition_unknown`, `position_unknown`, all there already.
- `id` is `CASE-…/editions/2`, as the public address has it. So two editions read in one run never mix, and every source names its edition by construction. It is a name for the check and the panel, not an id of the record's grammar: the AI's form takes any text there.
- `parts`: the lines above the facts line, by their `## ` headings (the head of the page under the title), whole lines only, at most 3,000 characters each and 12,000 an answer. A longer section goes on in a further part under the same heading. Not given: the facts as JSON, signatures, files, keys. They are the same facts, or nothing to read.
- `next` is the number of the next part, as text; one past the end is `position_unknown`.
- `read_case` stays as it is for its page and for strangers, and is no longer a tool.

## By file
| file | what | lines |
|---|---|---|
| slice/public-read contract.ts, ops.ts, start.ts | the type, the op, its parser, its words | 34 |
| slice/public-read pages.ts | the edition, its parts, the cut | 28 |
| app/plane tools.ts | `ask` gets `[listCases, readCaseWords]`; the other two parts the new for the old; `own: {document: id, parts}` through `placed`, `null` for a withdrawn edition; still `OF_ANYBODY` | 12 |
| slice/answer-check readings.ts (**A**) | `isUndone` looks into an object under `standing` | 4 |
| ui/ai conversation.ts, beside.ts | a source whose id begins `CASE-`: its words and a link to `/public/cases/<case>/editions/<n>` | 15 |
| edge/words | "Published case, edition {edition}"; "A published case" | 2 |
| fleet/agent bounds.ts | 30 to 27 | 1 |

Needs no change: `using.ts` (a use is one look, and `pagesOf(own)` counts a case by its length, 4 or 5 pages an answer), the check's quotes, the place beneath a sentence (`addressSaid` shows any address that isn't a page as it is, so the heading stands there), and the parser of earlier turns (a quote's `document` is any text).

## The cases that matter
- **Withdrawn:** the AI gets it as a stranger reads it, `standing` first. An answer can say that it was withdrawn, and nothing of what it said. With no words of its own its pages aren't counted; each answer is a look and at most 12,000 characters.
- **Several editions:** `null` gives the newest. An older one is given when asked for, with the newest's number in `standing`. The link leads to the edition used, whose page says that a newer one exists.
- **None published:** an empty list. The AI may not say "nothing is published": that is no look of the kind by which something is said not to be found (`ej0xnp`). The member reads that nothing was established.
- **Many:** 100 to a page, the newest first, by title and first claim alone; each page is one look. A sentence on the list alone rests on the case with no edition: "Published case", leading to the case as it stands now.
- **Hidden or only prepared:** a hidden project's id gives the same empty page as one that names nothing, a prepared case `case_unknown`, a limited paper stays closed (answer 7). Nothing tells the AI that anything is kept from it.
- **Other people's words in a case** (reviewers' comments, a publisher's opinion, what was left out): they pass as quotes of the case, with their heading beside them ("Reviewers' comments: their own views, and not what this case shows").
- **A web address that stands only in a case** is taken for one in a confidential paper, since a case is no paper of the record: the AI leaves it to the member. Mending it takes a change in `slice/run-web`; not advised.

## Old cases made untrue
- app/plane test/tools.test.ts, "what the team has published is of nothing that is judged …": `read_case` there becomes `read_case_words`, and its answer has `own`.
- No case lists all the tools of a part or measures what they tell. The comment at `LOOKS_OF` (73, 72, 67) is untrue already and is to be counted anew.
- A standing question and an exploring run take their bounds from the constants. `asking.cases.ts` and `states.cases.ts` do too, so 27 breaks neither.
- For A: no case of answer-check has an object under `standing` (`standing: {` is found nowhere in its tests).

## New cases (some 60 lines)
1. public-read: a case of two editions: the newest for `null`, the older by its number with `newest: 2`; every part under its heading; the parts put together are the page above its facts line; no part holds the facts line.
2. public-read: a long section is cut at line ends and read on by `next`; one past the end is refused.
3. app/plane: `own` by the headings; `null` for a withdrawn edition; the three lists empty.
4. answer-check (A): a claim of a thing with `standing: {withdrawn: true}` is left out, and with `withdrawn: false` it stands.
5. ui/ai: a quote of `CASE-…/editions/2` shows the edition, its heading and the link.

## Rulings with their tradeoffs
1. **A case is told to an AI by its words, a few parts at a time, and never whole** (`g4r999`, for a case as for a document). *Tradeoff:* a long case takes several looks, and one op more stands at the public door.
2. **What an answer takes from a case is quoted, and names its edition.** *Tradeoff:* an id that is no id of the record, in the one place where a source is named.
3. **Nothing of a withdrawn edition is told as so.** *Tradeoff:* a member who asks what it said has to open it.
4. **A question's usual calls go from 30 to 27.** *Tradeoff:* a question of very many short looks ends a little sooner. As each call carries the whole conversation, its tokens usually run out first; that is my reading, not measured.

## Left aside, widened by nothing here
`check` stands at some 76 by the same count (`norms_in` and `clocks` grew too). It gets no published case here, but its bound is met as well.
