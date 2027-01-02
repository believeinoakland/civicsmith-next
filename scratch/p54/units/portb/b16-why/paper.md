# Item 1261: on what an AI's free words rest. The mend, on paper

**The rule, for Arch, before any code:**
1. The free words of an AI's proposal rest on all that its run had read by then, not only on what the proposal cites.
2. Whoever may not see all of that is shown the proposal without them. What it cites, names and chooses goes by its own sight, as today.
3. Where the free words are the proposal itself (a question, a step, a suggested answer, a draft), nothing is left: it is as one not held.
4. In their place stands one sentence, always the same, whatever the cause: "The AI's own words aren't shown here."
5. A member takes such a proposal up in words of their own. Words they weren't shown are never taken up in their name.
6. Expunging a document, or a file of it giving way, takes the free words of every run that had read it, with a reason for setting aside.
7. What a member took up is the member's and stays.

Read at 6270d90b4 (claude/sm-b15-assist-acts), by reading alone: no test ran, no code changed. Paths are under packages/. Line counts are guesses.
**Main differs** in one thing: there no member can ask for office acts yet, so no run is given that work and that one path is closed. `kernel/work` and `slice/assistant`
are the same on both.

## 1. Is the flaw real, and what was missed

Yes: A (limited afterwards), B (expunged afterwards) and C (limited from the start, project discoverable), as told in read-why.md. Checked in the code: a run's reads are
kept as ids in `RESTS` (`slice/assistant/src/read.ts:35`) and outlive the words; owners judge what is cited or named; `readFrom` finds a row by the document cited
(`substrate/office-acts/src/expunged.ts:30`).

Corrections and additions to read-why.md:
- **Reads aren't passed on.** A follow-up run is given what the assistant said in earlier runs (`tellable`, `slice/assistant/src/asking.ts:115`). Those runs' reads are
  asked about, but never written down as the new run's: `rest` is called only for uses, names and finds. So the new run's proposal may draw on a document that its own rows
  don't name. Without a mend here the whole slot leaks.
- **The AI's words are told after taking up too:** why an obligation was proposed (`substrate/obligations/src/held.ts:368`), an adopted option as proposed
  (`slice/plans/src/proposals.ts`, `adoptedProposal`).
- **Redaction flags are worse than C:** `intake/withholding/src/redacting.ts:71` keeps no project at all, so the reason is told to everyone who sees the document, even from
  a run over a hidden project.
- **"By `by` alone" hides and removes too much.** A run on a standing question reads for weeks. The proposal's own instant is in every owner's row and is asked with it:
  only what was read by then counts.

## 2. What is decided already, and how this rule fits

- **1239, reading (7)** (a session's, confirmed by Arch #32): a suggestion rests on all its AI had read, and an owner who may not see all of it isn't told of it. It is
  about suggested answers, where the words are the proposal: point 3 says the same. It stands.
- **`kernel/work`, "what becomes of a proposal":** once what it rests on is out of sight or expunged, it is as one not held, its row emptied, the reason with it. Read
  strictly, that would hide every such proposal whole. The rule narrows it: the *choice* rests on what is cited, the *free words* on all that was read. That sentence of the
  contract changes.
- **1234 and 1235 (4):** nobody is told that there is one more they may not see. Point 3 keeps that. Point 4 comes near it.
- **`ehs7m7`:** a member is told that part of an answer was left out. The precedent for point 4.

**Does the sentence tell of a hidden document?** Partly, and that can't be brought to nothing. The same sentence stands when a document was limited, was expunged, had a
file give way, or when a copy put back can't say what was read. It never says which, nor how many, and names no document or project. Somebody who knows the rule can still
tell that the run read *something* they can't open now. Leaving out the sentence tells them no less, since these kinds always carry a reason, and leaves everybody else with
an unexplained gap. A run over a hidden project is hidden whole as before, so `yw3b6b` isn't touched.
**What it costs a member:** a good reason vanishes because of one limited document that had nothing to do with it, though the page it cites is open. The cited words, the
place and the choice stay, so they can judge for themselves. For the kinds of point 3 the whole proposal vanishes. A run over no project reads only what is open, so there
nothing vanishes until something is limited or expunged; a run over a project costs only those outside it.
**Can a run record more narrowly what it read?** Only by time (reads up to the proposal), which is taken. By answer: no, a run's later answers may draw on earlier ones. By
"only listed, not opened": no, a title or a snippet is content too. By the AI's own word for what it used: no, that is the AI's claim and no fact. The real narrowing is the
kind's list of tools (`only` in `app/plane/src/assisting.ts`), short already for office acts, analysis, judgments and plans.

## 3. The one place: kernel/work

```ts
/** Which words of a proposal are its proposer's own, by the places where they stand (`why`, `sentences.*.why`): `whole`, without
 *  which nothing is proposed; `beside`, which can be left out. What it quotes, names or chooses is none. Both empty: it has none. */
export type FreeWords = { readonly whole: readonly string[]; readonly beside: readonly string[] };
// declareWorkKind(name, receiver, vouches, free)

/** How work learns what a machine's proposals rest on. `seen`: whether a call may see all that the run had read by then, and what it
 *  was over; `false` where that isn't known. */
export type RunReads = {
  readonly seen: (ctx: CallContext, made: readonly { readonly by: string; readonly at: Instant }[]) => readonly boolean[];
};
export const registerRunReads: (work: WorkKernel, reads: RunReads) => Outcome<true, RunReadsRegistered>;

/** Makes a judge for one answer, which asks of each run once; it is made anew for the next answer. A member's proposal is told as it
 *  is. A machine's is told whole where its words may be seen; else with "" for each of its free words and `unshown`; and `null`,
 *  as one not held, where those are the proposal. Until the slot is filled no free word of a machine's is told. */
export const proposalsTold: <P extends JsonValue>(hold: WorkHold, ctx: CallContext, free: FreeWords) =>
  (made: { readonly by: string; readonly machine: boolean; readonly at: Instant }, proposal: P) =>
    { readonly proposal: Told<P>; readonly unshown?: true } | null;

/** What a package gives to remove the free words of what one run proposed from an instant on. It asks the hold of its own rows, as
 *  its other expunging does, and finds nothing where it ran before. */
export type WordsForgetter = (of: { readonly by: string; readonly from: Instant }, on: { readonly ground: ExpungeGround;
  readonly by: Actor }) => Promise<Outcome<boolean, "ground_incomplete" | "hold_in_place" | "hold_unknown">>;
export const registerWordsForgetter: (hold: WorkHold, forget: WordsForgetter) => Outcome<true, WordsForgetterRegistered>;
/** Takes the kernel and answers every forgetter, for the package that keeps what runs read. */
export const wordsForgetters: (work: WorkKernel) => readonly WordsForgetter[];
```
`OpenProposal` gets `unshown?: true`, and in the last step its `proposal` becomes `Told<P>`, a brand that only `proposalsTold` gives. That is the "by construction": a list
that skips the judge doesn't compile, a kind that doesn't say where its free words are can't be declared, and the kernel won't start with a kind that has some and no
forgetter. **What it can't force:** a second read beside the list (marked in the table), and taking up by an unjudged row. Those are done by hand and read for.

- **Filled by `slice/assistant`:** the run by its credential (a new index), or by its id, since a surfaced question keeps that. One statement for the distinct reads up to
  `at`, then `seeing` as it is, and `isOld`. What the run is over counts as read. `app/plane` fills it late, as it does `proposalsRead`; 5 lines.
- **Turns given back:** as a run begins, the reads of the runs whose turns it is given are written as its own.
- **The run itself:** always sees its own, or `looksFor` (`sending.ts`) would miss what it sent and send it twice. Except where something it read is gone: then no words go
  back to the AI. That run is stopped or begins its step again already.
- **Before the slot:** the credential stands in every owner's row and the reads were kept already, so old proposals are judged.
- **A copy put back:** today `RESTS` never travels, so nobody could be told any machine's free words there, *and nothing could be removed later*. So `RESTS` travels as
  `RUN` does, for administrators alone. In a copy taken before that, runs have neither answers nor reads: "not known", words not shown.
- **Cost:** for each *different* run on a page three small statements and one batch of ids. A list of 200 from one run costs one such round, from 200 runs 200. An expunging
  asks each owner once for each run that had read the document.
- **Taking up:** the judge is asked where the proposal is read, before any waiting, and the act goes on with the *told* form: "as proposed" with a word missing then meets
  the package's own refusal of an empty reason, except where the reason isn't kept (office acts), where it goes through. In the transaction only what is checked today: the
  row is still open. If the document is limited or goes in that moment, it is as if the member had acted a moment earlier. **Setting aside** works without the words.

**Turned down as the one place:** a filter at the door over every answer. No package would change, but the types would lie, and it would miss every read between packages,
the second reads and the taking up.

## 4. Expunging, and a file that gave way

One helper does it for all: the assistant's consumer (`forgetting.ts`), which already finds the runs that had read what went, including those given back a turn; follows
documents and files; tries again what a hold keeps; and may be stopped at any instant. It gets one more kind of holder, "what this run proposed", and calls each forgetter.
No package needs a new consumer or table; those that follow no document today (following, sweeps, guides, register-imports and others) stay so.
- Undecided, words beside: the words are emptied, the rest stays. Words are the proposal: the row goes as it does today when the cited document goes. Tombstones by the
  owner's own `expunge`, whose places exist in most (`slice/plan-replies/src/expunge.ts`).
- Set aside: the words and the member's reason go, since it may quote them (`kernel/work` says so); who and when stay.
- Taken up: what the member made stays, and how it was taken up. The AI's version beside it is emptied (`proposed_why`, `PROPOSED`).
- One on its way while the document goes: while a run has a row `sending`, its removal is set apart and done again. That closes the only gap in time; until then point 2
  hides the words anyway.
- The removal by cited document (`readFrom`) stays as it is in every package.

## 5. Every package that receives a machine's proposal or free words

From `PROPOSALS` (`app/plane/src/tools.ts:526`) and `WORK_TAKEN`. *Whole* / *beside* as in `FreeWords`. All leak by A and B today unless said. "ctx" = asks the call's own
sight for the project, so no C; "hidden" = keeps only hidden projects; "gate" = a discoverable project's readers are let in. Lines: code, without tests.

| Package | Who sees one | Free words | C? | What changes | Lines |
|---|---|---|---|---|---|
| substrate/office-acts | src/proposals.ts:78 | beside: why | ctx | list, uptake, forgetter | 15 |
| substrate/money | proposals.ts:137 | beside: inclusion.reason | ctx | also sets.ts:205 | 18 |
| substrate/obligations | proposals.ts:152 | beside: why | ctx | also held.ts:368, after uptake | 20 |
| substrate/norm-binding | proposal-sight.ts:60 | beside: why, relation.write.reason | ctx | also `readProposal` | 18 |
| substrate/ties | placed.ts:15 | beside: note | ctx | also `readTheme` (themes.ts:600) | 20 |
| substrate/analysis-proposals | proposals.ts:287 | whole: recipe terms; beside: lint words | ctx | list, uptake | 18 |
| intake/review | suggesting.ts:28 | beside: reason, connects | ctx | takes a `WorkHold`; two lists | 20 |
| intake/withholding | redacting.ts:151 | beside: reason of a flag | **all** | takes a `WorkHold` | 20 |
| slice/question-keeping (with inquiry, understanding's `surfaceNoticed`) | reads.ts:15 | whole: words; beside: why | **hidden** | below | 50 |
| slice/citing | suggested.ts:91 | whole: name, description, claim; beside: notes | **hidden** | in `allSeen`; `proposalsRead` then only for its ids | 15 |
| slice/steps | proposals.ts:162 | whole: work; beside: why | **hidden** | in `proposalSeen` and the list | 18 |
| slice/docket-inbox | suggestions.ts:35 | beside: why, summary | **hidden** | `summary` may be null already | 15 |
| slice/understanding | proposals.ts:96 | whole: statement, how | **gate** | in `proposalIn` | 15 |
| slice/plan-replies (and slice/plans) | sight.ts:169 | whole: the option's words; beside: why | **gate** | in `shown`; `adoptedProposal` | 20 |
| slice/counsel-packets | theories.ts:83 | whole: says, remedy; beside: why | **gate** | in `seen` | 15 |
| slice/contradiction (and contradiction-acts) | candidate.ts:173, :297 | beside: a judgment's reason, a respect's reason | **hidden** | takes a `WorkHold` for the first | 25 |
| slice/following | proposals.ts:82 | beside: why | ctx | in `proposalSeen` and the list | 15 |
| slice/sweeps | proposing.ts:123 | whole: a sweep's fields; beside: why | ctx | in `untaken` and the list | 15 |
| slice/guides | proposals.ts:45 | whole: body | ctx | in `proposalRow` and the list | 12 |
| slice/register-imports | assisted.ts:219 | beside: why | ctx | in `proposalSeen` and the list | 15 |
| **Port:** slice/determinations | comparisons.ts:94 | beside: a row's note | **gate** | in `comparisonSeen` | 15 |
| **Port:** slice/action-dates | eyes.ts:22 | beside: why; whole: a clock's `says` | ctx | in `heldNow` and the list | 15 |
| **Port:** slice/filings | sight.ts:127 | beside: why of a sentence | ctx | also where a sentence shows what was pointed out | 20 |
| **Port:** slice/case-drafts | proposals.ts:112 | whole: sentences; beside: why of a flag | joined only | in `sees` | 15 |

**Declare that they have none, one line each:** substrate/time, substrate/organisations, intake/interpretation, slice/bias. Their fields are codes, names, quotes and
figures, held letter for letter to what was read. `slice/wizard-scripts` declares its whole body: no run is given that kind today, but its forgetter is then owed too (12
lines).
**Nothing to do:** `slice/content` (a passage proposed has no word of the AI's); the assistant's own answers, drafts and finds, judged by the same reads already; a
transcript or a translation, made of one document; a run's web searches, shown to its own member alone (`slice/run-web`); words a member saved from a draft.
**A surfaced question** is a document of the record, so it isn't a list's row. `heldQuestion` answers `question_unknown` for one that nobody has asked yet and whose run's
reads the call may not all see. Nothing is limited in the record: a lookup by id, without words, still finds that such an id exists, as `app/plane/src/above.ts` does. Once
a member has asked it, it is theirs and seen as any; its `why` goes on being judged. The package's own upkeep and expunging go round this (`viewOf`), or words that must go
couldn't. Forgetting uses `expungeHeld`. If the same question comes from another run for whom the first is hidden, a second is made, as with a limited one now
(`open.ts:60`).

**Count: 20 rows are ours (four of them with a second package) and 4 are Port's.** Wizard-scripts and the four that declare none are ours too.

## 6. Numbers, notices, exports

- `counted` (`slice/assistant/src/read.ts:155`) is behind "N proposed" in the feed, the run's page, its progress and the ratio of `c3k9hv` (`cited.ts`). It must leave out a
  proposal of point 3 that the call may not be told, and go on counting one shown without its words. For that each tool in `app/plane` says whether its op's words are the
  whole. 10 lines.
- `slice/understanding`'s items come from `proposalIn` and follow by themselves. `ui/feed` has no other number of proposals, nor have the To-dos of the packages I searched
  (steps, sweeps, citing, filings, plan-replies, counsel, determinations, contradiction).
- `withheld` of a plan's options turns true when one is hidden so. Its contract says just that, and gives no number.
- The bound of 100 open drafts counts all, and says so without a number (`slice/case-drafts/src/proposals.ts:86`). Only joined members meet it; left as it is.
- Exports carry whole tables, limited documents among them, so by A and C nobody new is told anything there. By B an export carries what may not be held: the removal cures
  that.

## 7. Alternatives

- **Refuse words that draw on more than what is cited:** the check compares wording, so a paraphrase passes; and answers, steps and drafts rest on many documents by design.
  No.
- **No free words from a run whose sight is wider than the readers':** closes C at the hand-over, but does nothing for A and B, which come later. It would silence every
  reason in a project with one limited document, for its own members too. No.
- **Hide the whole proposal for every kind** (as read-why.md has it). Simpler: no blanks, no sentence, no UI, nothing for 1234 to weigh; about 100 lines fewer. But a find
  on an open page would vanish for a document that has nothing to do with it, and an expunging would destroy it for good. I follow Arch's rule. Should Arch hold that the
  sentence tells too much, this is the way back: every kind declares its words as `whole`, one line each, and nothing else changes.

## 8. Order of landing, each right by itself

1. **Ours, the joint pull request of the lower layers:** `kernel/work` (140 lines; it gains `kernel/store` for the types of an expunging), with `free` *optional* and no
  brand yet; and `slice/assistant` (100: the slot, turns, `RESTS` travelling, `counted`, the consumer) and `app/plane` (10) in the same or the next one. Nothing changes for
  anybody until a package asks. If the assistant comes later than a package, that package shows no free words meanwhile: so never in that order.
2. **The screens:** the one sentence, in `edge/words` and where a proposal is shown: ui/subjects, ui/question, ui/document, ui/settings, ui/intake (ours); ui/case,
  ui/matter (Port's). About 5 lines each. `unshown` is optional, so they can go first.
3. **substrate:** the six, office-acts first; then **intake:** the two.
4. **slice:** citing, steps, docket-inbox, question-keeping first (C is open there today), then the other eight.
5. **Port, in its four and two screens,** any time after 1. A notice on each exact item; not our change.
6. **The lock, once 3 to 5 are in:** `free` required, `Told<P>` on `OpenProposal`, no start without a forgetter. 30 lines, and only then does the flaw notice on
  `kernel/work` close.

All of it: about 250 lines beneath, 400 in our packages, 65 in Port's, 45 in screens, and about 400 of tests. No real AI works for a team before the walk (1255), so this
holds up no other work; 1 to 5 belong before one does.

**For Arch, in the canon:** `b386fv` ("who may see what it rests on": the choice by what it cites, the free words by all that was read, and points 3 to 5); `3c03sk` (what
is a proposal's free word); `2tmbhk` (point 6); `3b8zze` (a surfaced question from a run that read something limited). `gkb9v6` needs no word. A sentence with 1239 (7) that
it holds where the words are the proposal.

**Tests,** new small files only: `kernel/work/test/told.test.ts` (whole, beside, own, empty slot, a place in a list, one asking for each run); `slice/assistant` one file
(limited since, expunged, old file, turns given back, read after `at`, put back, the count); in each package one file with two cases, limited since and expunged; and one
more where C is open today.

## 9. Open points

1. Arch: does the sentence of point 4 stand beside 1234 and 1235 (4)? If not, section 7 has the way back.
2. Words taken up *as proposed* that an expunged document fed stay, as a member's own words do (`forgetting.ts` keeps "what a member said themselves"). They can be removed
  by a member's own expunging, but nobody is told to look. I read that as settled; Arch may not.
3. A purge of a project clears the runs' reads. The words of its runs in owners that keep them are then hidden from all, and not found when a document goes later. It is so
  today as well; whether a purge should take them is a question for itself.
4. Not checked by me: whether an export's reduced copy may carry `RESTS` as it carries `RUN`; and that a copy put back tells again of documents expunged between the copy
  and the putting back, on which the removal there relies.
5. The free words of the larger proposals (recipes, sweeps, clocks, options) are named from the types and from what the check is told in `tools.ts`. Each builder settles
  the exact places against the contract.
