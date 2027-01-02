# First reading of claude/sm-b36-flow, 41610b7dc..a64feab00d: piece 2, and builder A's part of piece 3
2 January 2027. **SOUND with the mends below (956f85f2ac, 838b0d1ebb, pushed).** Read by hand against the code; one new test file run, once, green. Types green for found/ai-jobs and ui/ai (no signature that another package uses changed), biome 0 errors, 72 key lists right.

## Mended
| Weight | Where | What | Outcome |
|---|---|---|---|
| **Heavy** | found/ai-jobs `src/replaced.ts` `PROPOSES`, `mayReplace` | A proposal could be told as what replaces a standing figure. (a) The AI is told to put the line that shows a recommendation ("Recommended action") under `needs`; the program had it and didn't look. (b) A paper titled "Agenda" or "Staff Report", "plans to", "intends", "if approved" weren't seen. | Both seen; the mark then falls to "Read this with it:". Wider than the list in paper-read §2: a true mark lost costs nothing |
| **Heavy** | found/ai-jobs `src/reckoned.ts` `headsOf` | One contract stood under two headings: "Contract 1204 ... (formerly 1117)" beside "Contract 1117", since only a number behind a word such as "contract" counted for a tie; a paper titled "Contract 1377" that says "This replaces contract 1204", since title and line were looked at apart; and "2051-014" beside "51-14" | No headings in any of the three |
| Middle | ui/ai `src/searched.ts` `saidWithNext` | The builder's weak spot is real: "new / The AI says that another sentence here replaces this: / old / It is paid in June." An AI reads the condition as the old one's | What is to be read with the new line now comes before the replaced one. No new words; the screen's order, numbers and quotes are as they were |

New cases: found/ai-jobs `test/tied-and-proposed.test.ts` (run). `ui/ai/test/replaced-shown.test.ts:67` has the new order and was NOT run: it is due with its suite.

## Found and not mended
1. **Middle, older than this change, for Arch.** slice/answer-check `src/left.ts` `searchedLeft`: a sentence stays when only its *guard* is hidden or went (new fee in an open paper; "this is a draft" in a limited one). It then stands without that guard, under the constant "something was left out". The other way round is mended by this landing. To say more would tell of the hidden paper; to drop the sentence too would be the same rule as for a replaced line, and is a decision.
2. Light, for Arch: in `saidWithNext` the answer that follows a replaced sentence has no label, so nothing says where "this" ends. A closing word would be new words told to an AI.
3. Light: `quotesOf` gives the next question's message the replaced sentence among "The lines shown for it", without a mark. The AI reads it in its page beside the new one. As paper-read §7 settles it.
4. Light: two amounts for "Payment 1" and "Payment 2" or "Phase 1" and "Phase 2" are told as two amounts. Only years silence it, by the paper; "They may be for two things" stands there and is true.
5. Light: two resolutions on one contract get two headings. The heading says only where the number stands, so it isn't untrue.
6. Weak by nature, as the papers say: a new contract's fee that the AI marks as replacing an old one's, with no word of proposal, is told as the AI's word, both in view.

## The questions, in turn
1. **Untrue of a government:** see the mends. By hand and right: an amendment over two lines (`by` of two, none named), two old ones under one, a table row (no amount, no proof), equal words in two contracts (`stays`), a later report that repeats the old term, the earliest day both ways round, a second reply that is silent on the old line (`takenAlong`), or names only one of two. Where it comes back nowhere it is in "Named at first". `countedOf` counts from no day that only a replaced line gives.
2. **Who may see less:** limited, expunged, a turn before gone, our own check: in each a replaced line goes with any of `by`, and what stood only beneath goes along. Lists hold only places among what is left, an empty one isn't there, and the reason told is constant. No number, mark or gap tells of anything hidden. Left: finding 1.
3. **Said before:** mended; findings 2 and 3.
4. **`adjusted`:** each row of paper-read §3 holds. No pick closes an open part but the member's own "answered", and that only while a line that answers stands. A proved clash stays in `differ`. No count and no sign comes. `goneWith` and `wentAlong` are the same rule: same two conditions, same closure. `goneWith` alone also spares a line that answers a part, which changes nothing, since `standing` never puts such a line into `with` or `replaced`.
5. **Kept answers:** on the server `ofNow` fills each field by itself; on the device each new field is optional and passed over where missing; the left-over form with `notes` alone draws as before. An older answer shows "Read this with it:", no headings, no amounts.
6. **Words told to the AI:** `FIELDS[1]` is Arch's text of 14:00 to the letter; nothing else of the message changed; VERSION "7", and the pin was changed with it (read, not run).
7. **Contracts:** true as read; one sentence of `with.replaced` widened for the first mend. Sizes: assistant 94,294 bytes, ai-jobs 51,600, answer-check 41,825, run-kinds 21,983. No new code: `SearchedLeft` only picks fields, which the list of types leaves out, and `MemberPick` is in no contract.

**Old cases:** searched in all packages that make an `AnswerFromRecord` or `AnswerSearched` (found/ai-jobs, slice/answer-check, slice/assistant, ui/ai). None more found untrue than the builders brought up to date. The other packages' `searched` is another thing.

## To run
As left.md: the five suites, once, after P1 and 1426 are on main and it is taken in.
