# Two places where an AI is refused more than item 1421 says (drawn on claude/sm-b33-ownday, 102300460)
By reading alone; nothing run or changed. Arch's answers 7 and 8 govern. `1422.md` is not on origin/main (e8ab92ecd) nor in any local branch: not read.

**Outcome: the first is small (about 12 lines of code, no contract) and goes into B3. The second needs two contracts and some 90 lines: B2.**

# 1. A published case that names a limited paper

## Every path by which an edition reaches a run
| path | today | after |
|---|---|---|
| `read_case` (offered to the parts `case_account` and `extract` alone) | answer given `documents` by `namedInPublic`; `mayStillHave` (slice/assistant read.ts) refuses the whole answer if one is limited, or went within the hour | given |
| `list_cases` (the same two parts) | the same: one such id or table's digest in a page takes the whole page away | given |
| later steps, follow-ups, a turn given back | the rows kept of it (`RESTS`) are judged anew (`lostSome`, `tellable`): a paper limited LATER takes the edition away | no row is kept, so nothing is lost |
| "explain" a case, `RESPONSE_WORK` (names the case alone) | the case's own id isn't limited: passes (read, `runMayRead`, `hasThing`) | the same |
| `search` | has no lane of published cases | the same |
| `read_published_finding`, `read_docket` | offered to no AI | the same |
| `imported_findings` | `namedInPublic` too, but its answer also holds this team's own acceptance and flags | **left as it is** |

**To tell Arch, widened by nothing here:** a plain question (`ask`), a check and "explain" have neither op, whatever the case names. So "the assistant can use a published case" (1421, pr-1.md) holds today where it drafts a case's account or reads out a document, and not where a member asks it something. pr-1.md should say so.

What the AI is told today: `{"refused":"subject_absent"}`. The member is told nothing of it; the answer simply lacks the case. After it: no refusal, so no words, neither for a member nor for an AI.

## Smallest that is true
What an edition says is of nothing that the record has to judge: `documents`, `things` and `work` all empty.
- `app/plane/src/named.ts` (about 8 lines with the comment):
```ts
/** What a published case's words are of, as an AI is given them: of nothing that is judged, since any stranger reads
 *  them. A paper that it names stays as closed as it is: to open one is another look, judged by itself. */
// canon:c93069 … // canon:7jqj2r …
export const OF_ANYBODY: WordsOf = { documents: [], things: [], work: [] };
```
  The comment of `namedInPublic` then speaks of what came published from elsewhere alone.
- `app/plane/src/tools.ts` (4 lines): `PUBLISHED = [listCases, readCase]`, mapped by `plainly(() => OF_ANYBODY)`; `importedFindings` by a line of its own with `ofPublic`; `apart` gets `importedFindings` too (else it is offered twice).

Not enough instead: leaving out only the limited papers. An open paper that is limited later would still take the edition away from a run at work.

## What follows from no row being kept (each read in the code)
- **The paper stays closed.** `read_text`, `read_content`, `held_document` are judged by themselves, as before.
- **An exploring run can't "find" a paper that it only saw named** (`findsIn` takes ids from the rows). Right: it never opened it. Were the rows kept and the edition given, a closed paper could come as a find.
- **The check of an answer loses nothing:** both places that ask which ids were read (answer-check readings.ts:380, assistant composed.ts:182) also look in the answer's own words.
- **Who sees the use in the run:** empty means "whoever sees what the run is over" (`seeing`). Before, a teammate who can't see the paper saw neither the use nor what rests on it, though the edition is public.
- **An expunging of the paper** no longer removes what a run took from the edition. `7jqj2r`: published editions stand. What the run read in the paper ITSELF has its own row and still goes.
- **Runs begun before the change** keep the rows they have, and are judged by those as today. Nothing is migrated.

## Old cases made untrue
- `app/plane/test/tools.test.ts:97`: `list_cases` expects `documents: [HELD]`; now `[]`.
- `app/plane/test/named.test.ts`, last case (builder 1's, "a question that a published case names …"): passes still, but its name speaks of a published case, which no longer goes that way. Say "an imported one". The case before it ("what is published …"): "what was published elsewhere".

## New cases (in tools.test.ts, beside line 97; no new file)
1. `reads("read_case", …, { edition: { documents: [HELD, LATE], questions: [ENTITY] }, table: TABLE })` gives three empty lists, `own: null`, `look: null` (`OF_ANYBODY` through `plainly`).
2. `reads("imported_findings", {}, { on: HELD })` still gives `documents: [HELD]`.

That empty lists pass `mayStillHave` needs no case: three `every` over nothing.

## Ruling, for pr-1.md
In place of ruling 7: **"A published case is given to an AI whole, also where it names a paper limited to a project kept from AI (Arch #46, answer 7). The paper itself stays closed unless it may be read anyhow."** *Tradeoff:* the AI learns that such a paper exists and what the edition says or quotes of it, as any stranger does; and what it took from an edition stays when the paper is expunged, as the edition does.

Also in pr-1.md: under "What changes for a member" nothing more need be said than "whatever papers it names"; the fold of `c93069` loses "What the code does NOT do: see ruling 7" (the rest of that line stays); left-1.md "To tell" 2 is met.

# 2. A shared, unlimited paper read FOR a question of a project kept from AI

## Who can meet it today
- **No page asks for a reading.** `ask_for_reading` is named by no `ui/*` package; the assistant's answer can name it as a next step, but only as a label with a link. So it takes a direct call of the op. Nothing that members use waits for this.
- Whoever has the request is its asker, or a member who took it; the feed shows it only to one who sees the question (`asked.ts`, `names`).

## What goes along of the question
| what | today |
|---|---|
| its words | not in the request. The AI would have to open the question, which is closed to it |
| its id | **yes**: `ask.for.question`, and `subject` (by `concernedBy` the request concerns the question when the paper is unlimited) |
| that it is being asked | yes, by that id |
| the log of searches | nothing |
| the run's title and place | the run stands over the question's project (`overFor`), not over the record |
| what comes back | `names`, `data`, `table`, `cleaned` carry no purpose. **`parts` must name it** (`isPurposed`, `judgeParts`) |

## Where it is refused: three guards, not one
1. `handOverJudge` (app/plane): the question under `keptAway` -> `request_absent`.
2. `mayBeTold` (slice/assistant carried.ts): the question is among what the request names -> `request_absent`.
3. Where the question's own project is the run's: `materialForAi` -> `project_kept_away`.
Mending `handOverJudge` alone would change nothing.

## What the member reads today
- **No button and no reason:** `assistsReader` answers a plain false, so the row lacks "start".
- Pressed by a direct call: `not_for_assistant`, "The assistant can't take this: it doesn't do this kind of work, or no AI account serves you for it." **Untrue here.** `request_absent` is never reached, since the feed asks `assists` first.

## Drawn
**A. Handed over without the question** for `names`, `data`, `table`, `cleaned`, where the paper is unlimited and one of the question's projects is kept from AI. In app/plane, around both `assistantRoute` and `requestJudge` (both, or button and press disagree): `for` becomes the project it names with `question: null`, or `null` where it names none; `subject` becomes that project, or the paper. The request's id stays, by which the answer finds its way back (`READING_ASK` goes by id, paper and sort alone). About 25 lines, no contract. If `for.project` itself is kept from AI, nothing changes: refused.
**B. Refused** for `parts`: to look for what bears on a question, without the question, has lost its sense.
**C. Told.** `AssistsReader` is a boolean, so the reason needs the contract of `ui/feed` (the reader, a field of `AskedShown`, a code of `startAssistantOn`) and that of `slice/assistant` (`mayHandOver` is a boolean, `RequestJudged` has no such code), two packages' sources, `edge/words` and the row in `ui/shell`. About 45 lines.
Cases: about 20 lines. **Together some 90, and two contracts: B2.**

## Words for a member (to the letter)
Only for one who has JOINED a kept project among the question's. A question can be limited to two projects, and a member of the other may not be allowed to know of the kept one; `kept_from_ai` too tells a project's setting to its joined members alone (`m8v6tg`).
- B, joined: "The assistant can't take this: it is for a question of a project that keeps its material away from AI." / "Do it yourself, or ask for the document to be read without naming a question."
- B, anybody else (stands already, for `request_absent`): "The assistant can't take this: it may not read all that this is about." / "Do it yourself, or ask for less at once."
- A, joined, before the run starts: "The assistant isn't told which question this is for, since that question's project keeps its material away from AI."
- A, anybody else: "The assistant isn't told which question this is for."

## Words told to an AI (for Arch)
None, in either. In A the AI gets the request with no question in it, and isn't told that one was left out: that would tell it that something is kept.

## Old cases, new cases
- Untrue: none found. No case of `handOverJudge` hands it `READING_WORK`; app/plane's program.cases.ts:571 asks with `for: null`.
- New: A, each of the four sorts, no question in `ask` nor `subject`; A with a project named; B refused; a member of the other project alone reads the general sentence; a question with no kept project goes as it does now.

## Ruling, for B2
**"A shared paper is read by an AI also where it is for a question of a project kept from AI, without the question; what can't be looked for without the question stays with members."** *Tradeoff:* the run then stands over the record, or the project named, so teammates outside the question's project may see that the paper is being read, though not what for; and the account that pays is chosen for there, not for the question's project.

## Left aside, widened by nothing here
A question limited to ANOTHER project that does allow AI is refused by the same two guards when the request names a project of its own. Not kept from AI, so outside answer 8; A's rule could cover it if Arch wants.
**If A went into B3 without C**, the button would come back for the four sorts, and nobody would be told that the question was left out. I advise against it.
