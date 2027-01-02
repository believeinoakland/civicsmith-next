# fl22-s: who may be given the words of a text kept inside the team

Entries: `5cajqx` (kept inside the team, answered to no caller that is no member), `thhz5q` (team-wide sight stays).
Who reads: a member's own session, or a member who is away. The scheduler's own call answers nobody: it passes the
internal functions (index, readers, consumers), as `substrate/norms` has it for what stands beside a kept text; no op
that gives a document's words admits it but `compareCaptures` and `linksOf` (below).

## 1. Every way out (every op that admits the assistant was listed from its own declaration: ops.txt, 460 lines)

| Read | Who may call | A kept text's words today | Done |
|---|---|---|---|
| content `readContent` | member, assistant | yes (run, n41ymbjzx) | words `null`, `held` + `membersOnly` |
| content `contentNamed` (contradiction `readCandidate`, `candidates`, `pairsToJudge`; citing `narrowerParts`) | any ctx | yes, by code | the same, in the one place that gives a piece's words (`wordsOf`) |
| content `contentWhere` (find's lane of pieces: words of a typing) | any ctx | yes: an excerpt of what a member typed off the page | a kept typing matches no words |
| content `proposeCitable` | assistant | no words, but says whether guessed words stand there | refuses `not_a_session` |
| content `contentOfDocument`, `typingsOf`, `earnedBy`, `survivesIn` | | no words: places, standing, grades | nothing |
| text `readText` | member, assistant | yes | units left out, `membersOnly`; refuses `not_a_session` where that leaves none |
| text `linesOf` | same | yes | refuses |
| text `besideText` | same | yes: names, comments, tracked changes, links' targets | as `readText`, for those three kinds |
| text `unitsNamed` | ctx (find) | yes | `null` |
| text `passageText` | ctx | yes | refuses |
| text `passageParts`, `besideOf` | ctx, for packages that keep or compare words | yes | stay: refusing would have a comparison find two empty texts alike, and lose the AI's proposals a member asked for. Whoever answers a call from them asks `keptFrom` first |
| text `unreadOf`, `picturesOf`, `pictureTriesOf`, `pagesOf`, `readingsOf`, `textsHeld` | | places, codes, digests, the title | nothing: a title names the document, as the norm's citation does, which the assistant is told |
| find `search`, `countMatches`, `countValues`: passages | member, assistant | yes: excerpts, and counts by words | left out of hits and counts; the tally says of how many documents (`membersOnly`) |
| find `findInThis` | same | yes: words, tables, what readers placed | left out; `notRead` says `part` + `membersOnly` |
| find documents, subjects, records lanes; `browse` | same | no: the record's own facts | nothing; the document is told of as it is seen |
| find selections, standing | member only | - | nothing |
| interpretation `cellsIn` | member, assistant | yes: the cells, from the file itself | flaw notice |
| interpretation `contentOf` | same | yes: labels and facts in the document's words | flaw notice |
| interpretation `statedReadings`, `openReadingProposals` | same | yes: a cleaned text of a place is its words whole | flaw notice |
| interpretation `compareCaptures` | + scheduler | yes: `detail` of a change | flaw notice |
| citing `narrowerParts` | member, assistant | yes: words at a mention, by `passageParts` | flaw notice |
| datasets `readTable` | same | yes: a declared table's rows are the file's cells | flaw notice |
| review `linksOf` | + scheduler | addresses only | nothing |
| a figure, a date, a name or an obligation that a record states of a passage; a quote in a member's draft or question | | | nothing: the record's own statement, cited, by a member's act, not the text. `z2ae71` lets even a publication quote what a finding relies on |
| an AI reading, a translation that a member asks of a provider | | | nothing: the member's act; what comes back is read by the ops above |
| `openReviewCopy`, the published record | stranger | only what a case quotes | nothing: `z2ae71` and the case's checks |

Six packages would change for all of it, so those not in the five are notices (task, points 3 and 5).

## 2. The holder: `substrate/norms` `keptTexts(norms)`

Returns, at once and with no context, a reader: of a document, `null` where no kept text is in it (the answer for the
document whole), else a test of a place in it. All kept texts are read once for the reader, since a tally asks of up to
1,000 documents. A place counts as in the text unless both are known to stand apart: another page, paragraph, slide,
sheet or table, two rectangles or ranges that don't overlap. What can't be set against it (a picture by its member, a
part outside the body, a paragraph against a table) counts as in it. A passage whose place was undetermined at declaring
keeps the document whole.
- Superseded: kept. The entry is of the text, and an older edition is no freer for being replaced. But a correction is a
  new norm that supersedes the wrong one (`d369t4`): where the last of the line that holds the same passage says it is
  not kept, it isn't; else a wrong mark could never be undone.
- Withdrawn: a norm can't be, only a fact beside it, which moves nothing.
- Expunged: nothing here expunges a standard; the row stands, so the text stays kept. A document expunged gives nothing.

## 3. The slot, and who asks

`intake/text` `registerKeptTexts` takes the maker of that reader; `app/plane` fills it. Unfilled, everything counts as
kept, so a call that is no member's is refused. `keptFrom(text, ctx)` answers for a call: nothing is kept from a member,
nor from the scheduler's own call.
**Departure from point 3:** `slice/content` asks by `keptFrom` and not `substrate/norms` directly. It is started before
the norms (`compose.ts`), so it would need a second slot, and unfilled that would refuse the assistant in the worlds of
about 20 other packages' tests. One slot, one rule on callers; the holder is the same.
`slice/find` asks the same item.

## 4. Codes

None new. `not_a_session` (`kernel/authority`; "done only by a member who has signed in") for a refusal. Where an answer
stands without words, `held` (its words: "is being held back") with the flag `membersOnly: true`, which says it is this
call it is held from. The flag is a boolean, so it needs no words in `edge/words`.
