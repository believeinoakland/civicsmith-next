# Item 1261: the blind reading of paper.md

Read at 6270d90b4 with Arch's answers (a) to (d), by reading alone: no test ran, no code changed. Paths under packages/. Line counts are guesses.

**Verdict.** The core stands: one judge in `kernel/work`, asked by every owner, filled by `slice/assistant` from the reads it keeps already. No smaller alternative is right (2).
Eleven things change (3). With them it is ready to build, first step in 5. Arch's answer (b) costs more than a line for each kind: it is set apart as step 6 and goes back to Arch.
## 1. What stands, checked in the code
- **The flaw,** by A (limited after), B (expunged after) and C (limited from the start). At the hand-over all who are joined in the run's project see all it read
  (`aiMayHave`, slice/assistant/src/read.ts), so C touches only those outside it.
- **The sample rows.** `office-acts`: right (proposals.ts:78; the statement made keeps no `why`). `withholding`: right (below). `plan-replies`: right that `gate` lets others in.
  `question-keeping`: right, and wide enough: the search over questions goes through `heldQuestion` too (question-reading/src/find.ts:76). `time`: right, it has no words.
  `interpretation` and `organisations` as "none": wrong (3.6).
- **Find (1), follow-up runs:** true. `rest` is called only for a use, a name and a find; turns given back (asking.ts:115) leave no row. Worse than told: 3.2.
- **Find (2), redaction flags:** true, and on main by itself: `CANDIDATE` has no project, and `redactionsRun` (redacting.ts:151) tells the reason to all who see the document,
  from a hidden project's run too (against `5cnh6y`). *It shouldn't land alone:* its own mend needs a column, a migration, and that places kept back don't
  answer `flagged: 0`, some 25 lines that the judge makes useless. No real AI works yet. So: a flaw notice of its own on `redactionsOf`, and this package is the first of step 3.
- **Find (3), after taking up:** true for obligations (held.ts:368) and adopted options, but only for words the member did *not* keep (3.7).
- **Find (4), a team's copy:** true, `RESTS` is `never` exported.
- **Its two unchecked things.** (i) `RESTS` may travel as `RUN` does: ids alone, for administrators alone, and `SAYS_NOTHING` is right for it. It needs a `key`, which it lacks (a
  row's whole primary key). (ii) A document expunged after the copy was taken is itself back with the copy (`slice/restore/contract.ts:354` warns of it), so nothing need tell of it
  again; when it is expunged anew the reads that travelled find the words. The feed's place never travels, so all removals are read again from the start.
## 2. The alternatives, weighed
| | Places a later package can forget | Closes | Code | Costs members |
|---|---|---|---|---|
| **The paper: judge, words apart** | 24 owners, each held by its tool's entry (3.5) | A, B, C | ~800 | a reason, or a proposal that is words |
| Hide the whole proposal | the same 24 | A, B, C | ~700 | every find of such a run; an expunging destroys them |
| Reads kept with each proposal at the hand-over | the same 24 for asking, and the same for keeping | A, B, C | ~1,000 and 20 migrations | as the paper |
| One shared table of them by proposal | the same 24 | A, B, C | as the paper, and a second copy of `RESTS` | as the paper |
| Limit at the START what a run may read | 1 | **C alone** | ~60 | the project's own limited material is out of reach for steps, accounts, questions, options |
| The AI's words in one store, owners keep a pointer | fewest: an owner that has no words can't tell them | A, B, C | ~1,000 and 20 migrations | as the paper |

Limiting at the start leaves A and B, so all 24 are still owed, and it takes away what a run over a project is for. The one store is the cleanest by construction, but the owners' lists,
holds, purges and exports go by their own rows. **The paper's is the smallest that is right.**
**How often words vanish.** For those joined in the run's project: never at the hand-over; only after a later limit to a project they aren't in, or an expunging. For kinds marked "ctx": nothing
is told outside the project today, so nothing is lost. For the rest of the team, over a project of which a share *f* of documents is limited, and a run that met *k* documents (a title in a
list counts): 1−(1−f)^k. With f = 1%: k = 10, 30, 100 gives 10%, 26%, 63%. With 5%: 40%, 79%, 99%. A run may look 30 times (extracting), 100 (checking, planning) or 200 (investigating).
So outside a project with some limited material an investigating run's reasons mostly vanish, and its steps and accounts whole. That is 1239 (7)'s tradeoff; Arch has said yes to it.
## 3. What must change
1. **No `unshown`** (answer (a)). A flag in the answer tells what the sentence must not. The judge gives the words back as "" and nothing else; a screen says "No explanation is shown." for any empty
   reason. *This is true only if an AI may give none:* today several kinds refuse an empty reason (office-acts/src/shapes.ts:38, steps/src/proposals.ts:71), so an empty one would still betray itself.
   Each package with words *beside* therefore takes "" from a machine (one or two lines), and its tool says that it may.
2. **What an AI is told of another AI's words carries through** (answer (d)); the paper has only the turns. `versionsOf` and `readVersion` are looks of investigating and case_account
   (tools.ts, `LOOKS_OF`) and answer open suggestions; `readCandidate` a machine's reason; `readQuestion` a surfaced question. The second run's rows name only the ids in the answer, never what the
   first had read. *Mend, in one place:* the judge knows who asks. Where a run is told another run's words, the assistant notes it, and `kept` (using.ts) writes the first run's reads
   up to then under this use, each with its own old instant. No owner has to think of it. 20 lines.
3. **The judge asks the call's own sight of projects too:** `isWorkOpen` as `proposalsRead` does (finds.ts:253). `seeing` alone goes by the caller, and a context may have a
   project's sight and not its caller's, as where a case is judged. Without it `citing`, once moved to the judge, would be laxer than main.
4. **The reason for setting aside goes by the same judge.** A member who saw the words may quote them in it. The paper takes it at an expunging alone; by A it would be told on. It becomes `null`,
   as where none was given. So the judge takes the proposal with its `aside`.
5. **`FreeWords` stands with the tool, not with `declareWorkKind`.** Several ops that propose are no kind of work, or are told otherwise than as `OpenProposal` (`surfaceQuestion`, `surfaceNoticed`,
   `flagForRedaction`, `suggestHeldCapture`, `proposeJudgment`, `proposeOption`, a version as its question lists it), and the brand `Told<P>` misses just those, C's worst among them. And the paper has the
   fact twice, since `counted` needs it by tool. So: each owner exports one constant beside its op; its judge call and its entry in `PROPOSALS` use that one. The lock is that `free` becomes
   required on a proposing `ToolGiven` and the assistant won't start with a tool that has free words and no forgetter. No brand. ~30 lines fewer, and it holds for all.
6. **A name or repeated sentence isn't safe because it was read.** `named`, `repeats` and `cells` are held to anything the *run* read, not to the document cited (run-kinds/contract.ts:113). *Free* is
   thus every text but what the owner itself holds to the cited document. So `organisations` declares `person.label` and a line's `role` *whole*, `interpretation` `cleaned.text`, a table's
   cells and a name's `label` and `key` likewise unless its builder shows them held to the place cited; docket-inbox `from.name` and norm-binding `issuer.name` are settled so too. `time`: none.
   `bias`: none, its text comes with the request, but its builder checks that each sentence is held to it. ~25 lines, two more owners.
7. **After taking up, only words the member changed are judged.** What was taken as proposed, or kept in an edit, is theirs (answer (b)). Obligations has that test (`whyHeldFor`);
   `adoptedProposal` must ask the uptake first, or an option adopted as proposed would lose its history.
8. **`withheld` of a plan's options must not turn true for one the judge hides** (plan-replies/src/proposals.ts:115): it says that there is one more, which 1234 and (a) rule out. The paper kept it.
9. **A wrong ground:** a run on a standing question proposes nothing (standing.ts:2), so "reads for weeks" is no reason for the instant. Keep the instant all the same: a run looks again
   after it proposed (up to 5 passes in checking, 8 in investigating).
10. **"Not known" has to be told from "read nothing".** In a copy put back no run has answers, so neither row tells which. Rule: a run with no row of `ANSWER` and none of `RESTS` is not known, its words
    unshown. It costs the rare proposal of a run that read nothing.
11. **`contradiction`:** the reason is one place (`whyRaised`, candidate.ts:345) with three readers, but `5sn82d` says that the assistant "never hides why it thought there was one". Arch's
    fold must say which yields. Not urgent: judging is switched off (`IS_JUDGING_MEASURED`).
**Looked for and found closed:** the order and the next page (the row to read after goes through the judge too, else `position_malformed` differs); the feed's item of a surfaced question; the run's page
(`made` and `proposals` follow `counted`; that a bound isn't named is as today); a purge (reads gone, words hidden); taking up unshown words (the told form is what is taken); the instant before the consumer
came (a document gone is seen by nobody). **Accepted:** a run at work when a document goes begins again without it, but its older rows make its later proposals hidden or removed too. And words that a
*member typed* into an asking aren't an AI's reading: what they tell is their own act.
## 4. Answer (b): what it costs, back to Arch before it is built
The expunging shows only what still holds the file and what was cut from it (`DocumentExpunged.stillHeld`, `cutFrom`; ui/document/src/keeping.ts, `removedForGood`). Nothing lists what cites it, and
`registerProposalsCited`, which looks like the reader needed, was never filled by any package. So each kind must say what was made of a proposal and who may see that:
- *Beneath, once:* the forgetter answers the ids of what stands; the assistant keeps them for the one who expunged, and tells of them in an item, each judged by their sight. ~110 lines with its words.
- *A line or two each:* money, obligations, analysis-proposals (`made`), steps (`became`), understanding (`hypothesis`), plan-replies (`option`), following (`followed`), sweeps (`act`), guides (`guide`),
  counsel-packets (`packet`), docket-inbox (`filing`), and Port's four, whose rows name an action, a text, a draft or an act judged.
- *Three to five each,* no id of the thing kept, or it has no sight of its own: office-acts, norm-binding, ties, review, contradiction, citing, question-keeping, register-imports, organisations, interpretation.
  Withholding: none, the flag was on the document itself.
- **In all ~110 + 60, and ~60 of tests.** *My advice:* tell the place more coarsely, once and for all kinds: "Words that members took up came from work of the assistant that had read this document", with
  the questions and projects which those runs were over, as the person may see them. The assistant has that without any owner but one yes or no from each forgetter ("something was taken up"): ~80 lines and
  one for each kind. *Tradeoff:* they are led to the question or project, not to the sentence. Either way it holds up nothing else and comes last.
## 5. The order for the builders
**Step 1, one pull request: `kernel/work`, `slice/run-kinds`, `slice/assistant`, `app/plane`.** ~255 lines of code, ~150 of tests. Nobody is told anything other than before until a package asks.
- `kernel/work` (110, with contract text; gains `kernel/store` for the types of an expunging; `declareWorkKind` stays as it is):
  ```ts
  export type FreeWords = { readonly whole: readonly string[]; readonly beside: readonly string[] }; // places: "why", "sentences.*.why"
  export type RunReads = { readonly seen: (ctx: CallContext, made: readonly { readonly by: string; readonly at: Instant }[]) => readonly boolean[] };
  export const registerRunReads: (work: WorkKernel, reads: RunReads) => Outcome<true, "run_reads_registered">;
  export type MadeBy = { readonly by: string; readonly machine: boolean; readonly at: Instant };
  /** One judge for one answer; asks of each `by` and `at` once. A member's: as it is. A machine's: as it is where `seen`; else `null` where a text stands at a place of
   *  `whole`; else with "" at each place of `beside` and `aside.reason` `null`. While no reads are registered, as where they aren't seen. */
  export const proposalsTold: <P extends JsonValue>(hold: WorkHold, ctx: CallContext, free: FreeWords) =>
    <T extends { readonly proposal: P; readonly aside?: SetAside }>(made: MadeBy, held: T) => T | null;
  export type WordsForgetter = (of: { readonly by: string; readonly from: Instant },
    on: { readonly ground: ExpungeGround; readonly by: Actor }) => Promise<Outcome<boolean, "ground_incomplete" | "hold_in_place" | "hold_unknown">>;
  export const registerWordsForgetter: (hold: WorkHold, forget: WordsForgetter) => Outcome<true, "words_forgetter_registered">;
  export const wordsForgetters: (work: WorkKernel) => readonly { readonly owner: Owner; readonly forget: WordsForgetter }[];
  ```
  A `*` stands for each item of a list or variant; a place that isn't there is passed over; a place under `whole` that holds `null` hides nothing. A forgetter takes proposals held at `from` or later.
  "What becomes of a proposal" gains: the choice rests on what is named, the free words and the reason for setting aside on all the run had read by then.
- `slice/run-kinds` (5): `free?: FreeWords` on a proposing `ToolGiven`, optional until step 5.
- `slice/assistant` (130):
  - *`seen`* (35): the run by `credential` (new index) or by its id. False for an unknown run, or one with neither `ANSWER` nor `RESTS`. True needs: what it is over seen as `seen`; every row of role `read`, of
    any answer, with `at` ≤ the proposal's, seen by `seeing` **and** `isWorkOpen`; none `isOld`. A run asked of itself: only that nothing of it is gone or old. `proposalsRead` uses the same function.
  - *Carrying* (20): `seen` under another run's context that answers true notes (that run, the source, its instant) in memory; `kept` in using.ts takes the notes and writes the source's `read` rows up
    to then under this use's id with their own `at`. A program that stops between loses both, and the use is asked again. Uses side by side may note too much, never too little.
  - *Turns* (10): in `begin`, for each run whose turns are given, its `read` rows, as role `read`, id `turn/<run>`; removed with the turn in `removesTurns`. Read `counted.old`, `begunSince` and `webIsOld` for ids that are no use.
  - *`RESTS` travels* (5), with its key. *`counted`* (15): one whose tool has `whole` words is left out where `seen` says no, one with `beside` counts.
  - *The consumer* (45), forgetting.ts: a holder `{ proposed: run }` for each run that had read what went, also one whose words are long gone (`holders` keeps only those with words: don't put it after that filter);
    `from` is when it first read it. A hold's refusal is kept and tried again as the others are; a run with a row `sending` is set apart and done again.
- `app/plane` (12): fills `registerRunReads` late, as `proposalsRead`; hands the forgetters to the assistant.
- Tests, two new files: `kernel/work/test/told.test.ts` (whole, beside, a member's, no reads registered, in a list, reason of setting aside, one asking for each run); one of the assistant's (limited since and opened again,
  expunged, old file, a turn, another run's words through a look, read after `at`, a copy put back with and without reads, the count, a forgetter refused by a hold).
**Step 2, screens** (~30 ours, 15 Port's): "No explanation is shown." wherever a reason is empty, whoever made it. Beside step 1; needs nothing of it.
**Step 3, beneath** (~200, ~130 of tests): `intake/withholding` first (it closes its own notice), `intake/review` (both take a `WorkHold` and gain `kernel/work`), then office-acts, money, obligations, norm-binding, ties,
analysis-proposals, organisations, interpretation. Each at once: its `FREE`; the list, every second read and the taking up through the judge; "" taken from a machine; its forgetter; `free` in its tool.
**Step 4, slice** (~230, ~150 of tests): citing, steps, docket-inbox, question-keeping first (C is open there), then understanding, plan-replies with plans, counsel-packets, following, sweeps, guides,
register-imports, contradiction with contradiction-acts, and wizard-scripts. **Port's** (65): determinations, action-dates, filings, case-drafts, any time after 1, by a notice on each; time, bias declare none.
**Step 5, the lock** (10): `free` required; no start without a forgetter. Then the notice on `kernel/work` closes.
**Step 6, answer (b),** once Arch has chosen (4).
*Each is right by itself:* a package shows no machine's words before step 1 fills the reads, so 1 lands whole and first. *Before a real AI works for a team:* 1 to 5, Port's included, since any one owner left out
leaks and, by 3.2, passes unmarked words to other runs. *Can follow:* 6. The walk (1255) has a stand-in and waits for none of it. **In all:** ~805 of code (725 ours, 80 Port's with its screens), ~430 of tests, and 6.
**For Arch, in the canon:** the paper's four entries as amended; `5sn82d` against this rule (3.11); that a machine may give no reason (3.1); (b) in the coarse form or by each thing (4). **For Bob:** nothing to decide.
