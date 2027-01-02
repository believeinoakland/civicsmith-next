# May `why` tell a member of a document they may not see? (1254, second reader, 30 December 2026)

Read on claude/sm-b15-assist-acts at 6270d90b4. By reading alone: no test ran, no code changed, no notice raised.
Paths are under packages/. "Not proved by a run" holds for every path below.

## Answer

**Yes, it leaks.** For office acts not at the hand-over, but as soon as another document that the run read is
**limited** or **expunged** afterwards. Four other kinds leak **at the hand-over** too, where the run's project is
discoverable. Nothing of it began with this unit, but the unit makes office acts askable, so it opens the path there.

No decision covers it for proposals in general. The rule exists (`gkb9v6`; `b386fv`: "every member who may see what it
rests on"), a session's reading applied it to suggested versions at a signing (item 1239, reading 7), and exploring's
finds keep it whole. No open notice tells of it (all packages with open notices looked through; office-acts and
analysis-proposals have none).

## How it goes, step by step

1. **Whose sight the run reads by.** Neither the member's nor all members': at most the one project the run is over,
   while its member has joined it, and nothing limited for a run over none (`kernel/authority/src/sight.ts:53`).
2. **What it may read.** The document asked about, and by id any other in that sight: `readText`, `besideText`,
   `unreadOf`, `heldDocument`, `readEntity`, `readEvent`, `readObligation`, `readOfficeActs`
   (`app/plane/src/assisting.ts:190`). `readEvent` answers the event's attestations, so ids of other documents come by
   themselves. `ofActsAsked` holds the act and `cites` to what was asked, and doesn't look at `why`.
3. **What is judged of `why` at the hand-over.** `checkProposed` against ALL that the run read, not the document cited
   (`slice/assistant/src/composed.ts:95,146,165`): it may name or quote another document. Before each sending the run is
   asked whether its AI may still have all it read (`slice/assistant/src/entering.ts:119`), so what was limited or
   expunged BEFORE is out.
4. **What is judged at each showing.** The run's project, the document cited, its words, the act
   (`substrate/office-acts/src/proposals.ts:78-86` and `:141`). Nothing of what else was read.
5. **Is what was read kept?** Yes, but not with the proposal: `RESTS` of `slice/assistant` keeps the ids of every use
   (`src/read.ts:35`), and they outlive the words. `proposalsRead` (`src/finds.ts:295`) judges just this for a reader.
   Only `slice/citing` is given it (`app/plane/src/compose.ts:1922`), for what is said against a claim.

## The paths

**A. Limited after the hand-over. Office acts and every kind with free words.** The run reads D1 (cited) and D2, both
open. The proposal's `why` draws on D2. The member who brought D2 in then limits it to project Q
(`intake/withholding/contract.ts:697`; `72kdx3` allows it later, and again after opening).
- Nothing refuses the limit: no reader of what rests on a document knows of what a run read, and `officeActsResting`
  looks at statements alone (`substrate/office-acts/src/resting.ts`, `SAID`).
- From then on D2 answers as absent to all outside Q, but they still read `why` (all of the team for a run over none;
  the members of P for a run over P). It stays so for a proposal set aside, and for one taken up after that.
- How bad: middling. The member who limits is told that others may have read it before; but here it is told anew, to
  somebody who never had, without a word to anybody. At most 4,000 characters of an AI's words, a quote among them (`substrate/office-acts/src/shapes.ts:23`).

**B. Expunged after the hand-over. Office acts, and the other kinds that follow only what the proposal cites.**
- `readFrom` finds proposals by `$.cites.document` alone (`substrate/office-acts/src/expunged.ts:30-42`). With D2 gone,
  `why` stays told to everybody who sees D1, stays in the table, and leaves with the team's export
  (`src/tables.ts:16`, `exported`).
- It breaks `2fvj3r`/`2tmbhk`: material that may not be held is still held and shown. The same with a letter's file
  that gave way (`xr88q9`). How bad: the worst of the three, since an expunging may be a lawful demand.
- `slice/assistant` removes its own copies of the same words, a find's too (`src/forgetting.ts`), so the owner's copy
  is the only one left.

**C. Limited from the start, project discoverable. Four other kinds, not office acts.** The run over P reads D2, limited
to P. These four hold a proposal to P only where P is hidden (or, of a question, a member's own matter), so if P is
discoverable the whole team reads words that may quote D2:
- a suggested version, its claim and notes: `slice/citing/src/suggestions.ts:170`, `src/suggested.ts:91`;
- a step, its work and why: `slice/steps/src/proposals.ts:96`;
- a response to a case, its why and summary: `slice/docket-inbox/src/suggestions.ts:180`;
- a question surfaced, its words and why: `slice/question-keeping/src/open.ts:26`.
How bad: as A, but with no later act needed. `3b8zze` lets a discoverable project's THINKING be seen; it doesn't let
limited material be (`wtjztg`, `72kdx3`).

**What holds.** Office acts at the hand-over: a run over P gives its proposal to P's viewers alone, who see all that
is limited to P; a run over none reads only what is open. A hidden project, a document held outside the project, and one
limited before the hand-over: covered by 1, 3 and 4. Text kept inside the team is never given to the run. A statement
taken up doesn't carry `why` (`proposals.ts:174`).

**The other kinds.** A and B in the same shape: figures (the inclusion's reason), rules, duties, themes, calculations,
follows, sweeps, guides, registers, theories, hypotheses, options, comparisons, for actions and filings, and the
reason of a held document suggested. I read the sight or the hand-over of most, and not each one's following of an
expunging. Little or nothing is free in dates, events and readings of a document, which are codes, names and quotes.

## The smallest mend that holds for every kind

The judge exists; it has to be asked. `kernel/work` has the very form for it already (`registerRunQuestions` with
`isMadeAbout`: by the name a proposal is kept under, which is one run's), and every receiving package holds a `WorkHold`.

| Package | What | Lines, guessed |
|---|---|---|
| `kernel/work` | a slot `registerRunReads(work, (ctx, by) => boolean)` and `readSeen(hold, ctx, { by, machine })`: `true` for a member's own proposal and for the run itself; for a machine's what the slot answers, and `false` while it is empty | 35, tests 20 |
| `slice/assistant` | `runReadsSeen(assistant)`: the run by its credential, then `seeing` over every `read` row of `RESTS`, none of them `old`. And `counted` (`src/read.ts:169`) judges a proposal by the same, else "3 proposed" beside a list of 2 tells of the hidden one | 30, tests 25 |
| `app/plane` | fills the slot, late, as `proposalsRead` is | 5 |
| `substrate/office-acts` | one condition in `proposedIn`, which the list, the uptake and the setting aside all go through | 3, tests 20 |

**About 140 lines close A for office acts, and hide B from everybody at once** (an expunged document is seen by nobody).
Each other kind then takes one condition where it judges who sees a proposal, and a case: about 10 lines in each of some
20 packages, 200 in all; C goes with it, in its four. A surfaced question is a question and no proposal, so
`question-keeping` has to be looked at by itself.

**B needs a second step, the removing:** `readFrom` of each package also takes the proposals of runs that had read what
went. That wants one more answer of the same slot (the runs that read a document, up to an instant), about 15 lines in
the two packages above and 8 in each receiver.

What to mind:
- **Whole run, not up to the sending.** By `by` alone it is judged over all the run read. It hides a little more than
  `proposalsRead` would, and needs no proposal's id. It also avoids the moment in which an owner holds a proposal that
  the assistant's row doesn't yet call `held`.
- **The run must see its own.** `looksFor` (`slice/assistant/src/sending.ts`) asks the owner's list after a stop; if
  its own were hidden, it would send a second. Hence the exception for the run itself.
- **Not through `isMadeAbout` itself,** though 17 lists ask it: two of them read its "no" as "look elsewhere"
  (`slice/contradiction/src/recommendations.ts:174`, `slice/counsel-packets/src/theories.ts:265`), and versions, steps,
  hypotheses, responses, options and others don't ask it.
- **Not by `isWorkOpen`** of `finds.ts`: it would hide a discoverable project's thinking, which the canon lets be seen.
- *Tradeoff, as 1239 (7) has it:* one limited document that has nothing to do with a proposal hides it.
- *Tradeoff:* a team's copy put back has no `RESTS`, so its undecided AI proposals are told to nobody, or told
  unjudged. A find there is told without its words; I would hide them.
- `kernel/work` is under all receiving packages, so ci runs every suite of theirs.

**What doesn't do.** Holding `why` to the document cited at the hand-over (about 10 lines in `slice/assistant`) helps
office acts, but the check is of wording: a paraphrase may pass, and versions, steps and hypotheses rest on many
documents by design. Naming the reads in `officeActsResting` would refuse the limit instead, and tell why to nobody.

**When.** By item 1255 the walk has a stand-in for the AI and no real AI is asked, so nothing need leak meanwhile. I
would not hold 5e for the 20 others; the first four rows belong before a real AI works for a team, with a flaw notice on
`kernel/work` for the rest. That is the coordinator's to weigh.

## The rest of the diff, for sight alone

Nothing else found by which somebody learns what they may not.
- **Asking:** absent and hidden have one code; `out_of_reach` and `kept_from_assistant` are told only of a document and
  acts that the member sees; none names which act. The run's sight in `asRun` is never more than the caller's.
- **The queue:** a request is told to who sees every act, the document and the project (`asked.ts`, with the subject
  added by `namedBy`); the power's title is read by the reader's own call.
- **`of`:** a filter over what the caller sees anyway; an id they may not see finds nothing, and `next` is given only
  where one more visible proposal follows.
- **`readOfficeActs` as a tool:** a statement's project is not named to who doesn't see it, and words kept inside the
  team are withheld from a run.
- **The page:** it gives no number, shows an act out of sight as one that can't be shown, and offers for asking only
  acts that could be read. What was decided on stays in that page's memory alone.
- **"N proposed"** in the feed and the run (`counted`) goes by what a proposal names. It is right today, and must change
  with the mend, as said above.

read-code.md, finding 5, told of this and left it "as in every other kind". It is so in every other kind; that is the
fault. Its line "Restricted, withheld, expunged since: the hand-over refuses it" is true up to the hand-over only.
