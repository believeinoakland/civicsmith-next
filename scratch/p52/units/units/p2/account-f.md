# P2, F: account (claude/br-p2-f, from 2aae70d2d1; 1857cf0c50, 09f785d438, bc2afedccc, a721853821)
**No test was run, my new cases neither.** Type checks pass: filing-facts, filings, counsel-packets, edge/words, plans, plan-replies (with their tests), assistant, ui/document, ui/projects, app/plane with its test workers. **`ui/action` doesn't compile until unit A** (left-f.md). Biome is clean; parse.mjs reads the three packages and edge/words; the key lists hold. All four commits have been read by two readers since (read-f.md, read-f-2.md). **Newest: ab84f848e0 and d95e85f681, by the second reader, read by nobody else.**

## What leaves the team, and what it says of an office or a person (drawn first)
| What | Whose sight is asked | Refused | The writer/approver is told | The owners | The reader of the letter |
|---|---|---|---|---|---|
| A detail (street, phone, e-mail) in the letter's words, a passage and Civicsmith's statement in it included | the approver's; words kept from them: nothing | `detail_unsaid` until each is said to stay; an approval changes no words | each once, in the words, at every approval | nothing | reads it if left in |
| The same in a stake printed (action's, project's, team's) | as the stake is printed today | the same | each once | nothing | the same |
| The same in the name or address that the file calls a document by | the approver's (`attributionOf`) | `detail_unsaid` until said, either way | the whole name | nothing | the name, or "a document" (`unnamed`) |
| A document that the approver may not see | theirs | as before (`text_withheld`), by nothing new | nothing, nor that its name holds anything | nothing | |
| A reader who sees a document that the approver saw no name for, or that is called otherwise since | the reader's | | `unnamed` of the approval | the same | "a document" |
| An exhibit that lists people by race and the like | the caller's: headings of tables that **this** call sees; a member's mark on a photo | `exhibit_lists_people`, naming the documents | that, by what they see; else nothing. **Since ab84f848e0:** where a heading alone tells it and no value beneath names a race, a sex or the like, they may say "it lists nobody", with why, by the heading and the first five values | **new:** a To-do (`approved_lists_people`) to an owner who sees it themself, as for the small count | never gets it |
| An asking ("We ask ...", "Please ...") | | nothing | no "nothing bears it out"; a figure in it that nothing shows is asked about | nothing | the sentence |
| A packet's documents | the maker's | nothing | | | the lawyer gets them whole, names too |
| A packet's reason, theory, remedy, briefing (own, a team's template, a blank filled with a member's words) with a number 1 to 9 | whoever makes it; then whoever takes its file out | `sentence_small_count`, field and number, where **they** see such a count beneath | that | nothing | "fewer than ten" |
| The same over a count that they don't see | | **nothing, and nothing is said** | nothing | nothing: a packet has no items | the number (a tradeoff, drawn in the design; in the contract's "Not found") |

Of an office in the profile only its **e-mail address** isn't a detail (`detailFinder`); its street address and phone are asked about like anybody's. Nobody is newly kept out of an open project's work.

## Built
1. **One read.** `readOutgoing` answers `{ text, approving }`; `beforeApproving` the op is gone, its type `BeforeApproving` stays. One check of the sentences serves page and approval questions; `approveText` gives its own on to its answer while the basis is the same. Two checks in two requests in place of four. Not measured.
2. **`listsPeople`** in filing-facts, with the slot `tableColumns?` (was `tableHeadings`). `false` public, `null` nothing tells it, else what does: `{ marked, columns }`. `columnRead` reads beneath a column; `src/lists.ts` of filings has the rest.
3. **Details,** `src/details.ts`. `calledOutside` gives names whole and loses `leftOut`; `FilingsStart.renditions` is gone.
4. **A packet's own words,** `src/small.ts`, by a new `smallCounts` of filing-facts.
5. **An asking,** `asksOnly`, `statedAs`.

## Otherwise than drawn
- **`smallCounts`, not `checked`, for packets:** a question of a packet that is open has no finding to cite, so `checked` couldn't be asked of it. The same judge beneath (`Reading`, `tellsOfFew`).
- **A briefing is looked through as "words that accuse" are:** not a starter template's own words, nor what fills a blank from a document, a law's citation or a day: "within 5 days" of Civicsmith's own, or "section 3", would stop a packet for good. Likewise the stake isn't (a letter's isn't either).
- **`approval.named` keeps, beside each document's id, a print of its name under the package's secret:** by the id alone a document that got *another* name since, with another person's address in it, would have gone out by it unasked.
- **An asking that a page gives back as "what the team does" is still one:** ui/action returns with each sentence how it was told, so the rule by "nobody marked it" would have ended at the first change of a letter, and its figure gone unasked. So also where a member marks it so, or as a fact with nothing cited.
- **The owners' To-do** wasn't drawn. Without it a list declared after the approval, or in a project that the approver doesn't see, would go out with nobody told. Its words are one entry of `edge/words` `items.ts`, **which is A's file.**
- **Six (2a, 2b) is cut,** as the design allows: left-f.md.
- filings' contract is 98,896 bytes (drawn: 94,900): 1,100 left. filing-facts 63,830; counsel-packets some 49,500.

## The new cases' acts against their refusals
| Case | Act | Read at | Why it passes |
|---|---|---|---|
| filing-facts `lists-people` | bring; capture | as in people-counts.cases.ts | |
| | markPhoto, `lists: true` | renditions src/marks.ts:270-303 | ann sees it, it is clean after bring's settle, a PNG by its bytes, not public, `lists` said, no area |
| filings `read-once` | prepareText, reviseText, approveText, recordTextSent | prepare.ts asRead; approving.ts judge; recordTextSentRun | ann joined TIPS; reasons by `staying`; the version sent is the one approved |
| | readOutgoing by the assistant over TIPS | declare.ts `look` admits it; eyes.ts textSeen | the action is of TIPS |
| | stateClock | as in typed-blanks.cases.ts | |
| filings `exhibit-list` | findingOf, prepare, approve by ann and bo, revise | as in people-counts.cases.ts | both joined TIPS |
| filings `details-asked` | bring with an office's arrival, capture, the same bytes brought again | as in name-left-out.cases.ts, same form | |
| | approveText with each wrong `details` | details.ts detailsSaid | no other refusal stands before: reasons given by `staying` |
| counsel-packets `small-in-words` | assemblePacket (a question of TIPS, no action) | judge.ts judged | as packets.cases.ts:298; no counsel needed without an action |
| | citeLeg with `limited: true` of a count over a paper limited to DUES | slice/question-reading src/judge.ts:259 | `target_limited` is told of any kind of target alike, and not where `limited` is said; small-kept.cases.ts does so with a duty. No case that I found cites a limited calculation so |
| | exportPacket by bo | show.ts exportRun | joined; nothing pinned but the question, so nothing withheld |
Ids: all come from acts. `asks-only.test.ts` is pure.

**Older cases brought along:** every one that asked `beforeApproving` (ten files and `saying.ts`, now `approving`), every `approveText` (`details`), `name-left-out` (names whole), `told-otherwise` (whole answers, and a sent letter tells no `otherwise`, but `null`), contract-types, `kept.ts`; outside the three packages slice/plans `matters.cases.ts` and app/plane `program.cases.ts`, one argument each. Searched: whole answers of `refusedFor` (so `documents` stands there only where it has any), `faults` and `as` of sentences that begin with "We ask" or "Please": none expects "unsupported".
