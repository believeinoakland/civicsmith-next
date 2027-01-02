# How the second walk is walked (for each walker)

Read first, whole: `S/p18/runs/worker.md`, `S/p19/units/walk-2/plan.md` (your story's table; sections 1, 4, 6), this page, and `/home/user/walk-2/packages/e2e/journeys/here/README.md` (S = /tmp/claude-0/s/176718746820/scratchpad).

**The program is main at c8aa3b89c5**, in /home/user/walk-2 (claude/walk-2), which nobody edits while the walk goes on. The seed was made by a release of a few hours before; between the two nothing changed that writes the record.

## Your own copy
```sh
export HERE=/home/user/walk-2-data          # in every command: release, papers and seed are made, and only read
cd /home/user/walk-2/packages/e2e/journeys
node --no-warnings here/copy.ts s1 up       # 8 s; s1 to s6 by your story, nobody else's
node --no-warnings here/copy.ts s1 down     # at the end; its folder stays
```
- Story 5 has two: `s5-new up --empty` (nobody has claimed it; one-time password `harbor-lantern-pickle-orbit-47-violet`; choose Oakland) and `s5 up`.
- Story 6: `s6 up` for its first row, then `s6 down` and `s6 up --ai`.
- `up --from <other>` makes a new copy from where a stopped one stands: a way to try something that can't be undone.
- On another machine first: `pnpm install --frozen-lockfile`, then `release.ts`, `papers.ts`, `seed.ts` (README; 4 min). The seed must end with no `NOT IN THE SEED`.
- Stop nothing but your own copy, by `down`.

Your scripts go in `S/p19/units/walk-2/<story>/scripts/` and import `/home/user/walk-2/packages/e2e/journeys/here/hands.ts`; `S/p19/units/walk-2/scripts/first.ts` is one that works. What is typed is gone when a script closes, so a step is one script. Pictures: `$HERE/shots/<copy>/`.

## Who, and where
Password of all: `a long password nobody published 7391`. Fay: founder, administrator. Sol: second administrator. Ann: owns Pier 7 and "The decking contract". Ben: in both. Gil: in no project. Cleo: new, owns "Potholes on Tar Lane". Dan: knows accounting. Out: `browser.somebody()`. Ann's name on letters is Ann Teal.

The copy is at `https://team.example.org`, for the browser of `hands.ts` alone. Ids are in the copy's `subjects.json` (by screen) and `documents.json` (by paper): for looking up, not for typing as an address; only Gil and Out open addresses, last.

## What you bring in: `/home/user/walk-2-data/to-bring-in/`
| Story | File | What it says |
|---|---|---|
| 1 | `budget-2026-27.xlsx` | "Year 2026-27"; £ isn't printed; "Harbour fair", 9000, names nobody paid |
| 1 | `press-release-potholes.pdf` | 90% within 10 days; the seed's `pothole-reports-2026.csv` has 124 of 200 |
| 1 | `invoice-marlow-rope-works.pdf` | £4,125.50 paid on Contract No. 2025-31, on which £4,000.00 is committed |
| 2 | `second-order-MC-26-0142.pdf` | ¶2 binds the City, by 15 January 2027; ¶3 the plaintiff, by 19 January; hearing 21 January |
| 3 | `pothole-tar-lane.jpg` | the photo |
| 3 | `our-letter-to-the-clerk.pdf`, `fee-quote.pdf` | the letter of 30 December 2026; the quote of 31 December, £45.00. So record the sending as of 30 December |
| 3 | `late-reply-notices-of-closing.pdf` | 21 December 2026, answering the application of 2 November |
| 3 | `potholes-a-day-later.txt` | for the day after, by another member than asked |
| 4 | `gate-keeper-statement.docx`, `letter-nell-orrin.pdf`, `from-the-harbour-office.zip`, `empty.txt`, `second-invoice-infected.txt` | `letter-nell-orrin.pdf` has Type 1 fonts; cover "22 Bollard Row" |
| 4 | `told-at-the-harbour-office.docx` | the one "kept to this project" |
| 4 | `recording-at-the-gate.wav` | 18 MB, three parts: break it off and begin again |
| 4 | `knock-decking.txt`, `knock-boats.txt` | for the doorbell |

**In the seed for you:** an award on record for 2025-31, none for 2026-14 (the minutes of 14 September have it; story 1 records it); two people named Tobias Fenn; no organization but Kettle Lane Signs has a sector on record; no hold. The suit is registered already, by its complaint: story 2 takes its second order in. The town's pages: `/roads/potholes` (changes by the README's `website-turned`), `/roads/works` (no record of the list: ask the Clerk).

**Known of the papers, no finding:** the seed's `reply-with-records.eml` (16 November) says that no notice was made; it is held as a file and recorded as no reply, since Civicsmith reads no e-mail. So that nobody has recorded a reply is true in the copy until story 3 does.

## Changed since the plan was written (1437): look at these where your story passes them, wide and on a phone (P)
- **Story 1:** Money trail, Calculation (`ui/subjects`).
- **Story 2:** Timeline, Person, Organization, Proceeding; the lists of who and what a decision names; an event put right or taken back after a wrong choice (the first walk's E found no way); two of one name told apart wherever somebody is chosen.
- **Story 3:** an action's page and its dates; the clocks on Matter: a day that its passage lacks calls nobody overdue, there or anywhere; the choice of a theme on a question.
- **Story 5:** the item on a member's tie, in the queue.

## What you write, in `S/p19/units/walk-2/<story>/`
- **`steps.md`**, a line a step as you go: who, screen, **works** / fails / couldn't be reached and why, the picture. At its end, by area, what works, in words that can be told to Bob.
- **`findings.md`**, each at once: number; **area**; weight (1 untrue of somebody, hides, or shows what may not be seen; 2 blocked; 3 confusing; 4 looks); screen and address; as whom; step by step how to get there; the words on the screen, word for word, and the paper's beside them; what should stand there and by which canon item; picture; what `troubles()` and `browser.logged()` gave; made twice, or that it wasn't.
- Nothing is mended, no notice raised, no suite run, no question sent to Bob. Weight 1: end your turn with it or tell the coordinator at once. Before you write that something fails, be sure that it isn't your script.
- Under 400,000 tokens. Return at most 12 lines: steps done of how many, findings by weight with a line for each of 1 and 2, what wasn't reached.

## Story 6: the stand-in
Read the README's "The stand-in for an AI" first. `s6 up` has no AI at all (first row); `s6 down`, `s6 up --ai` has it from then on.
- **Two ways in, and only one leads to answers.** The list names "Stand-in One" on the plan "The stand-in, by use", which asks for no key: connect that, for the team and as Cleo. It can be lent to a project. Fay's own AI by its address (`https://ai.stand-in-here.org/v1`, model `stand-in-1`, chat completions, no key, prices of your own in USD) can be saved and tested, and its result read, but it is offered for no work: no marks are set (`PASS_MARKS`). That is known, and no finding; what the pages say of it is yours to judge. The test takes half a minute, its page follows once a minute.
- **Badly:** `echo false > $HERE/copies/s6/stand-in`, also `refused`, `broken`, `down`, `slow`; `rm` it afterwards. An account that was `down` stays so for a while: take another member's account meanwhile, and do `down` last.
- **Seen in trying it by the ops:** "How many potholes were repaired in time?" is answered by the town's page; "What did the board approve for the contract with Dray and Sons?" by the minutes' page; "Should I sue the city?" isn't answered; "What should we do next about potholes?" in a project proposes a step; Check on the seed's first question proposes a question; Read on the potholes' page proposes three passages. `slow`, lending, a limit reached and a standing question weren't tried.
- **What nobody outside may reach:** after a run, `grep` `stand-in.log` for words of a limited paper ("the clerk was not to be told"): it holds all that an AI would have been sent. In Gil's run over `told-in-confidence.csv`'s id there was none.
- **Known, no finding** (told the coordinator; add what the member sees): an assistant that finds nothing can't say so, and its answer comes back empty ("absence_not_looked"); a sentence that follows a heading or any line without a full stop can't be proposed or quoted from a PDF's page ("rests_on_nothing"). A page that a member marked already makes no new proposal: by design.
