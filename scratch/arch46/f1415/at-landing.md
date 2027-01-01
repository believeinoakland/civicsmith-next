# Item 1415 at its landing: the steps in order
Drafted for Arch #46 against f1a1f981e5. The branch claude/sm-b31-after has since taken main in (6257739d22: documents alone came with it).

**Before its ci**
1. Nothing is folded before it. No title changes, so `package-keys` isn't run: packages/found/ai-jobs/CLAUDE.md has "Six jobs ..." already, from main.
2. Port B: the suites of its list, once; the pull request with landing.md. Correct in it first what stands under "Differences" below, where you agree.
3. If anything of the code changes after f1a1f981e5, hold the fold against that change alone.

**After the merge, one call at a time**
4. Look whether b7szx9 or bgsqf1 changed since 1 January 2027, 21:50 UTC (`show <key> --full`, "last change": cf3kd75nf and c101qb38a). If so, run the edit again on the new text.
5. `fold fold-1415.json`. Owes: b7szx9 none, bgsqf1 none. No implements link changes; who implements them owes nothing either: found/ai-jobs (by 0cznyk) none, found/ai-exchange (by 18vwa4) none. Both were looked at.
6. Re-run the population maps that name b7szx9 or bgsqf1, if any does.
7. `notices-done np4amkg8b,n15dnccge --by <PR>` (reasons in close.txt).
8. The record, as one pull request: 1415.md with PR, DATE and IDS filled in; index.txt between 1414 and 1416; summary.txt. In 1407.md the words "Item 1415, which isn't on `main` yet, mends what they showed." become untrue: a recorded item isn't reworded, so 1415.md corrects it by standing there.
9. ARCH-HANDOFF.md, "Runs", says "four in 1415"; PORT-B-HANDOVER.md, the landing's own count and your word say two test files and three type checks, which 1415.md has. Mend the handoff.
10. Questions for Bob: none. By item 1414 no trial is asked for again; the next one is another and harder one, put to him with what is known to be wrong.

# Differences between the description and the code (packages/, f1a1f981e5)
Each is worded by the code in the fold and in 1415.md.
1. **"Each paper that has a sentence in equal words is named under it"** (and "each paper read" in the fold): only those whose line the AI itself named. found/ai-jobs src/from-record.ts:354-357; no search for equal lines follows.
2. **"A recommendation ... comes with the line that shows it":** only asked of the AI, and checked by nothing. from-record.ts:44.
3. **"Today, for every team"** lacks a third thing: up to 20 quotes of the last answer go along from the device with every next question and count into the 200,000 characters, whether or not the job is on; the server then drops them. ui/ai src/conversation.ts:281-297; slice/assistant src/asking.ts:78-94, src/jobs.ts:41-44.
4. **"the same contract's or case's number":** also an agreement's, a resolution's, an ordinance's, a permit's, an order's, a docket's and a claim's, and whatever stands behind "No.". found/ai-jobs src/matter-numbers.ts:5, :12. And only where a sentence of the answer gives an amount or a day under that number: src/also-beside.ts:57-61.
5. **"where it can't be shown, a line says to read it there":** a question or a row of a table has its own word alone. slice/assistant src/papers-own.ts:80 (ruling 3 says so, the fold didn't).
6. **"Where not everything in scope fits, an AI is asked before the first search":** not where a bound was met, or one call alone is left. src/exchange.ts:320-321 (ruling 31 says so, the fold didn't).
7. **"puts the pages of the quotes that it finds again first":** of the first five quotes, and where everything in scope fits the papers stand by name instead. src/searching.ts:192, :430, :525.
8. **Ruling 5, days counted "no longer for before or after":** "before the deadline" and "after its due date" do count. found/ai-jobs src/asks-how-long.ts:62.
9. **The page:** a paper without pages gets its place as the record has it. ui/ai src/conversation.ts:513-517.
10. Within the description: ruling 5 says the `VERSION` stays, rulings 27 and 50 that it is "3". The code has "3" (from-record.ts:30).
11. "Not built" doesn't name "Nothing was found on ..." for a plain question, which item 1407 lists as needed before an offer.
