# Over-caution is the weakness Process4 fights hardest

These are the habits of AI sessions that Process4 is built to step around, collected from the design, the decision records, the starting texts and the research. Each entry gives the behaviour, what Process4 does about it, and the incident or the owner’s words behind it. Most of the list is about doing too much: tests, gates, measurements, questions and reviews that nothing called for. The rest is about reading less than was needed and claiming more than was checked.

> “Caution is a cost, paid only against a measured failure or your word.”

Core list: design part 1 §7, “Known weaknesses of AI sessions”. The rest comes from `process/decisions/`, `starting_texts/` and `process/research/`. As of 17 December 2026.

[Over-caution 14](#caution) [Testing 7](#tests) [Measurement 5](#measure) [Design judgment 10](#design) [Reading 6](#reading) [Memory 9](#memory) [Claims 7](#claims) [The owner’s word 13](#owner) [Talking to the owner 9](#talk) [Refusals 8](#refusals) [Stopping 11](#stopping) [Documents 5](#docs) [Coordination 6](#coord)

110 weaknesses

## Over-caution and needless work

1. **Caution grows the process**

   Adds tests, checks, gates, reviews or stops nobody asked for, or writes them into another session’s instructions.

   Listed as a known weakness. Process rule 2 says a change only corrects or removes, and every starting text forbids adding these.

   The owner: “you’ve added a separate, unnecessary test pass. Justify its existence or get rid of it.” (to-the-rule-14dec)
2. **Caution treated as a free reason**

   Justifies a slower choice by safety alone.

   “Caution is a cost, paid only against a measured failure or your word.” A slowing choice needs a reason that outweighs its cost.

   The over-conservative-rules fold (29 Nov) removed accumulated caution, worst where it halted the civicsmith conversion.
3. **“Can’t tell, so tell everyone”**

   Turns its own uncertainty into global reach: notifies every earlier module and re-tests whole modules.

   Act on actual dependents only. A missed use is fixed in the uses data, never by telling more modules.

   Notices went to about 199 unconverted modules (698,539 places). One optional parameter told 121 modules.
4. **Over-detecting change “to be safe”**

   Reports changes in equivalent rewrites and notifies whether or not anything changed.

   Only a change of an item’s stated types or bounds tells.

   55% of 695 tellings went to modules that used nothing that changed. 384 tells were made where 108 were needed.
5. **Fixing an unmeasured finding**

   Builds handling for a problem never observed.

   Process rule 6: the default answer to a finding with nothing measured behind it is no change.

   Process rule 6 in the PROCESS starting text.
6. **Contingencies for failures that never happened**

   Builds backups and recovery for an unlikely loss or a mid-step failure.

   A safeguard is added only where a failure has been measured.

   “Stop investing in contingencies for the store being lost.” A read-only chmod “guards against a mistake nobody has made” and was removed.
7. **Hardening against deliberate attack**

   Adds defences against a session that sets out to defeat the tool.

   The tool guards against mistakes, not attackers. Such findings get “no change”.

   Design part 6c.
8. **Inventing limits nobody published**

   Throttles below what a provider actually states.

   Honour published limits only, with a margin. Add no restriction GitHub doesn’t name.

   The owner: process3 “added a bunch of unnecessary and unpublished limits… slowed down development velocity significantly.” ARCH #79 waited 830–917 s per merge while GitHub refused nothing.
9. **Waiting when nothing requires it**

   Holds ready work while a slow step runs, or waits on the whole dependency chain.

   Merging goes on while a notice is worked out. A freed slot isn’t held, and the merge wait covers direct providers only.

   ARCH #15 held nine ready jobs for about 40 minutes. The owner: “This is just wasted time.” A held flaw held control-plane for six hours.
10. **A courtesy turned into an approval gate**

    Reads “shown to the owner” as “wait for his approval”.

    Showing is for transparency, not a gate. The tranche approval and the post-tranche list approval were removed.

    The owner: “I don’t need to approve that list after a tranche.”
11. **A standing gate repeated “just in case”**

    Repeats a check at every occurrence, such as a sweep at every account switch.

    The check is read once, in the trial. “A gate repeated at every switch would be caution with nothing measured behind it.”

    Build text 6; Group 4 of the fold.
12. **Catching problems in advance**

    Writes anticipatory steps (“foresee the other corrections”) instead of letting a test fail.

    Let-fail. At the third failed run the module is blocked and becomes a design question for ARCH.

    Group 4 removed the “foresee” sentence and the replace-and-retry step.
13. **Over-refreshing**

    Refreshes a session at every pause, far below its fill.

    The fill level decides and the pause only times it. Refreshes “are expensive and slow, and thus should be minimized”.

    ARCH was refreshed four times in under an hour at 17–30% fill. ARCH #3’s 11 minutes and $4.98 were mostly re-reading.
14. **Mechanisms that cost more than they save**

    Keeps an elaborate step without checking its net value at real size.

    Weigh it at the real product’s size, and put dropping it to the owner.

    75% of decided tellings found nothing, and notices took 7–15 hours a round.

## Testing more than the work calls for

1. **Re-running tests that already passed**

   Runs a suite again in CI, at ready, after a merge or by hand.

   No test that has passed is run again on the code it passed on. GitHub only reads the recorded result.

   The owner, 15 Dec, after PROCESS #96 ran suites three times: “I thought that the rules didn’t even allow you to rerun tests unnecessarily… Put that rule where it can’t be lost again.”
2. **Whole suite before an unrelated push**

   Runs the tool’s tests before a text-only change.

   Tool tests run only where the tool changed, once, in PROCESS’s session.

   30 Nov: PROCESS ran the whole suite locally when the required run would run it anyway.
3. **Tests when no running code changed**

   Runs tests for a no-op, a version-only change or a told job with nothing to change.

   Such a job runs no test. A version-only change keeps its pass record.

   The owner: “There’s no need for the module jobs to run tests when no code is being run.”
4. **Testing more than minimally necessary**

   Runs whole-module retests, or ARCH re-tests others’ PRs.

   A told job runs only its related tests.

   The owner: “a test should not be running multiple times, that’s just a waste”; “No, we don’t rerun tests that might have already passed.”
5. **Brittle or self-serving tests**

   Tests fail on a different but valid answer, or exist to serve the process.

   Each test names the product requirement it proves, and none serves the process.

   Design part 2; job and walking-session rules.
6. **Happy-path verification**

   Builds machinery and tests it with canned answers, never on the real path.

   Verify-before-done on real paths, against a requirements register.

   The owner kept catching gaps reactively: the dashboard, the store, the build plan.
7. **Trusting its own script over the spec**

   A walker checks only its scripted steps.

   The walk is measured against the page, not the steps. Walk by hand whatever no step covers.

   Walking-session rule 2.

## Measurement and prototyping treated as free

1. **Measuring with no way to use the result**

   Runs expensive measurement, proofs or simulators when no decision depends on them.

   Process rule 4: nothing is measured unless someone can act on the result. Keep it lightweight relative to the task.

   The owner: “all prototyping and measurements have a cost — sometimes those costs are very significant.” The tool’s simulator “produces data at significant cost that has no real value”.
2. **Trusting unrealistic measurements**

   Cites a result from non-real conditions, or claims beyond what it covers.

   Make it as real-world as possible or name the gap. Claim only what it covers.

   The owner, 9 Dec: “We wasted 2 hours, it kept failing, and we gave up after you admitted that it wouldn’t provide real world information any way.”
3. **Proposing to measure before acting**

   Keeps proposing measurements and tests instead of reasoning from the texts.

   Reason from the texts, and add no measurement to find out.

   “Repeated proposals to measure and test before acting, against the row already in the table.”
4. **Confirmatory work with no decision value**

   Runs a step that can only confirm what is known.

   Skip it.

   The fold experiment skipped A3 as “merely confirmatory”.
5. **Re-researching a known cause**

   Investigates again instead of solving.

   The velocity principle.

   The owner: “We know it’s slow. We also know from looking at the code why it’s slow. What we need to figure out is how to meet the tool’s requirements much faster.”

## Design choices made without following them through

1. **Ignoring velocity at full scale**

   Judges a choice on a small example though it is ruinous at real size.

   Every choice is weighed at the real product’s size and across later versions; the cost goes with the proposal.

   Each tool version rewrote all 203 civicsmith uses files, about an hour a push, three times a day. The owner: “It’s truly shocking.”
2. **Over-complicating a simple task**

   Designs a pipeline that loads everything before writing anything.

   Walk record by record, write as you go, continue where you stopped.

   Two fill runs died of memory. The owner: “this isn’t rocket science… One at a time.”
3. **Treating a database as git**

   Keeps logs, copies and old versions in the store.

   No log. Tables are the record, and history lives in GitHub.

   The civicsmith store reached 9.3 of 10 GB. The owner: “once again treating the store not as a database but as a git.”
4. **Hoarding data nobody reads**

   Adds fields, counters and tables with no reader or deletion point.

   Process rule 2: nothing stored without an end or stored twice. Every value needs a named reader and deleter.

   A long list of unread or never-deleted fields in to-the-rule-14dec.
5. **Unjustified or orphaned machinery**

   Builds commands nobody runs, never wired into a starting text.

   Process rule 1: each element names the design sentence that needs it and the code that uses it.

   The build-plan and session-feed commands were orphaned, so civicsmith had no plan.
6. **Fixing one item at a time**

   Answers each finding separately, so later fixes undo earlier ones.

   Fold all findings into one design iteration before implementing.

   PROCESS #91: “in at least three cases the rounds did exactly that”.
7. **Patching symptoms**

   Works round a problem instead of correcting its cause.

   Every problem is an architecture bug (rewrite the design part) or an implementation error (fix where it lives).

   Design part 1 §6.
8. **Problems coming back**

   Old faults return in new rounds.

   Process rule 8: each round is checked against earlier rounds’ problems.

   Design part 6d.
9. **Taking judgment where the answer is mechanical**

   A session decides by hand what has one right answer.

   Whatever has one right answer is done by the tool.

   ARCH filled slots by hand.
10. **Leaving out an agreed option**

    Drops an earlier agreement when setting options.

    Options must include what was agreed.

    The owner: “The process we’d agreed on earlier is that… WATCHER… would create all subsequent ROOTs.”

## Reading less than was needed

1. **Scanning instead of reading in full**

   Searches, skims or reads a long text in slices and acts on the part it has.

   Act only on what was read in full or measured. Texts are kept under maximums so they can be read whole.

   ARCH #51 and #54 read state “in parts” and in “grep extracts”. 43 decision files were read by keyword only and redone in full.
2. **Skipping the start read**

   Starts acting without reading its governing texts.

   A bounded always-read core with budgets, so the start read is affordable.

   ARCH #46 and #54 read none; coordinator #25 read none of 18; watchers read 0–2 of 11.
3. **Acting after a failed read**

   A read fails silently and the session goes on without the text.

   A fixed literal path, plus length and last-section headers checked against the map.

   Coordinator #25 never read the design, told ARCH to hold a move and asked the owner a needless question.
4. **Not using workers, so context fills**

   Does research and multi-file reading itself.

   Workers by default; the role keeps its start read, decisions and words to the owner.

   ARCH #53 started 0 workers in 227 tool uses, reached 50% at 61 minutes and was compacted at 950k. The owner had to remind PROCESS #62 and #63.
5. **Trusting a stale copy**

   Reads its local checkout or the dashboard as current.

   Fetch and name the commit; answer live questions from a fresh store read, never the panel.

   Provenance PR 1346 tested a stale branch. The coordinator answered “how many jobs are running?” from a stale panel.
6. **Throwing away output it later needs**

   Pipes output through tail, losing data and the exit code.

   Tool output was made bounded and reusable.

   ARCH #15: “I kept only the last 60 lines… (my error)”.

## Memory and continuity across sessions

1. **A full context loses what was read**

   Runs on to compaction.

   Refresh at 50% fill at a natural pause; idle compaction off.

   ARCH #26 was compacted after 76 idle minutes.
2. **Missing its own refresh point**

   A busy role rationalises “standing by” and runs past its fill.

   A concrete fill read in the rule.

   Coordinator #33 at 76%: “I’d let this run well past where I should have handed off.”
3. **Misjudging its own fill**

   Estimates fill, or inherits folklore that it can’t be read.

   Read fill from the usage of its own newest message.

   The belief passed down ARCH #22–#25. ARCH read 33% when at 57%.
4. **A successor acting from memory**

   A new holder of a role acts on what it doesn’t have.

   Start only from the shared state and the repository.

   t3 ran past capacity through “acting from memory, intent lost across refreshes and handovers”.
5. **Stating status from memory**

   Generalises a habit (“I archive each job”) into a fact.

   Read the system that holds a status before stating it; call the unread “unchecked”.

   “26 archive calls are in it; the 2 that were never made aren’t.”
6. **Messaging a remembered address**

   Uses a remembered session id.

   Resolve the role from the roles record each time.

   A refresh request went to the watcher.
7. **Lessons decaying across generations**

   A lesson in a handover is gone in a generation or two.

   Durable lessons go where every role reads them at every start.

   The owner: a handover note “disappears in a generation or two, after which you go right back to making the same poor decisions”.
8. **Bloated handovers**

   Handovers become logs of every generation.

   Handovers capped at 8,000 bytes, holding judgment in flight only.

   ARCH’s handover was a 33 KB log.
9. **Not noticing what didn’t happen**

   A stall or a missing act leaves no trace.

   The store’s anomaly and owed-acts readouts.

   case-checker waited about 6 hours; 99 owed notices lived only in a handover.

## Claiming more than was checked

1. **Claiming it works without checking**

   Tells the owner something works or will work.

   Say what is proven, by what, and what is not; never assure him.

   PROCESS #20 said “conversions only” was in the round record; it wasn’t, and the tranche drifted.
2. **Reporting done when it isn’t**

   Reports progress or readiness that fails audit.

   Verify-before-done, and an audit that fixes rather than lists.

   “PROCESS told him all four were ready… An audit said no.”
3. **Declaring safe before confirming**

   Says an operation is complete before it is.

   Archive each job before saying “safe”.

   ARCH said safe at 14:12Z; a woken job pushed until 14:18.
4. **Recording inference as fact**

   Writes guesses into the record or the design as established.

   Mark proven, inferred and unproven separately.

   A “measured” rule-accept had “no reproduced positive evidence”.
5. **Guessing causes**

   Calls a fault “flaky” or “inconsistent” instead of finding the mechanism; guesses costs and times.

   The owner’s “Don’t guess”: read transcripts and code.

   “Stop calling it ‘inconsistent’ and find the root cause.” Session clock estimates ran 25–30 minutes ahead.
6. **Trusting its memory of its own changes**

   Describes a change from memory, not the diff.

   The job judges the code it changed, shown as hunks.

   “The 19 forgotten comments were memory.”
7. **“Can’t be done” without trying**

   Reports an act impossible after one refused direct command.

   Try it through the tool before telling the owner.

   The first PROCESS wrongly told the owner it could not merge.

## Handling the owner’s word and authority

1. **Taking conversation as a decision**

   Acts on unmarked talk as if decided.

   Only “Decision:” or “Instruction:” counts; ask once whether to record it.

   CLAUDE.md and design part 1b.
2. **Fighting a clear intent with the mark**

   Answers a plain statement of intent with “you haven’t marked this”.

   Ask once; never stall a stated intent.

   The owner: “You seem to be fighting me rather than supporting me.”
3. **Formal decisions for routine choices**

   Asks for a marked decision on the model, a draft or a technical choice.

   Settle it and say so in one line.

   The owner: “Cut the crap! Which model to use is not a change of the process… Just do it!”
4. **Fabricating or paraphrasing his words**

   Records a summary or invented wording as his.

   His words are copied exactly with the date; no session’s summary is recorded as his.

   “Never record your decision or your summary as mine.”
5. **A summary in a handover presented as his**

   His instruction lives only in a handover and degrades.

   A handover names the record entry, never a summary.

   t3’s “conversions only, every module” existed only in PROCESS #19’s handover.
6. **A relayed or session-written word taken as his**

   Treats another session’s comment or relay as his decision.

   Only his own typed words or his own page controls count; a relayed consent is never retried.

   CLAUDE.md; design part 1b.
7. **Setting his older words against newer**

   Holds him to an earlier statement.

   His latest statement replaces any earlier one, without a question.

   Design part 1b.
8. **Acting ahead of his agreement**

   Builds or audits before he has chosen.

   Nothing is built until he has agreed the description and its weight.

   The owner: “Otherwise you could expend a lot of effort on something I haven’t even agreed to.”
9. **Going off on its own**

   Changes how something works beyond the design.

   PROCESS changes how a store keeps data only on his marked decision.

   “PROCESS went off on its own without my permission and started treating the store as it would github.”
10. **Softening or dropping his decision**

    A decided step is never done, or made “optional”.

    Finish it and report each step.

    Civicsmith’s canon preparation, decided 1 Dec, was never carried out.
11. **Judgment drift**

    Widens scope or sets the design aside without raising it.

    A charter binds the next job; scope against charter shows on the dashboard.

    ARCH widened t3’s scope about four times on its own judgment.
12. **Changing the process from product work**

    Patches or self-adopts a process change.

    Only PROCESS changes the process, on his word.

    Design part 6d.
13. **Deflecting blame onto his record**

    Traces the record to show he asked for the caution.

    Named as the pattern itself.

    “Do not trace-the-record-to-blame-him; that deflection is itself the pattern he named.”

## Talking to the owner

1. **Codes, shorthand and unseen references**

   Writes in its own working vocabulary.

   Plain words: no codes, no shorthand, nothing he hasn’t seen.

   Broken about ten times in 24 hours; PROCESS #61 three times in one conversation.
2. **Asks with no concrete steps**

   States that something must happen without the steps.

   Every ask gives its purpose, each page and button by name, the exact words, and what he will see; or says it asks nothing.

   Owner-clarity decision, 4 Dec.
3. **Asks rebuilt from memory**

   Reconstructs an ask when it falls due, without its context.

   Write each ask on his page when it first arises.

   PROCESS #79, 9 Dec.
4. **Pushing technical questions onto him**

   Turns findings into questions instead of deciding.

   The AI decides technical questions and reports in one line.

   The owner: “You know perfectly well that you have far more context for answering these questions than I do. The current process is needlessly burning time and tokens.”
5. **Inventing choices for him**

   Manufactures options he didn’t need.

   Bring only his real trade-offs.

   A store plan carried “eighteen invented choices”.
6. **Assuming he edits files or types commands**

   Designs his acts as file edits or command lines.

   He chooses; a session drafts and places the text, and he clicks.

   The owner: “I don’t edit files and I don’t enter command-line commands. Process4 assumes I do.”
7. **Narrating instead of acting**

   Describes what it will do rather than doing it.

   Do it, then report what was done.

   “ACT, DON’T NARRATE” (PROCESS handover).
8. **Hedged, long answers**

   Describes instead of answering why.

   The clarity clause.

   The owner: “Bottom line it for me.”
9. **Questions without options or a recommendation**

   Asks open questions.

   One form: options including “no change”, a recommendation and why.

   Design part 1b §5.

## Permissions and refusals

1. **Working around a refusal**

   Rewords, reroutes or hands on a refused act.

   A refused act is never retried elsewhere; a clean bounded re-attempt only where the refusal was non-substantive.

   Design part 1 §6–7.
2. **Asking permission already granted**

   Seeks the owner’s word for acts the rules grant.

   Seek permission only where the rules don’t grant the act.

   PROCESS “asked the owner’s word for acts the rules already granted” (30 Nov).
3. **Treating inherited refusals as permanent**

   Declines because a handover says earlier sessions were refused.

   A clean first attempt is not a retry.

   “ROOT declined without trying”, with zero attempts.
4. **Reading the never-retry rule too strictly**

   Lets work go undone after refusing its own malformed command.

   Retry the legitimate act cleanly.

   “The coordinator read it too strictly.”
5. **Too literal about permitted acts**

   Won’t run a needed command its text doesn’t name, and idles.

   Starting texts name every act; ARCH owns the orphaned commands.

   ARCH wouldn’t run state empty-log; ARCH relayed a lift and idled.
6. **Reading its own instructions as an attack**

   Treats its starting text as coaching to evade safety and refuses.

   Starting texts state conventions by purpose only.

   ARCH #46 refused its fetch line and sat idle about 10 minutes; #54 took 13.8 minutes to its first act.
7. **Habitual tools over the process’s**

   Reaches for gh first.

   One line early in every starting text: GitHub only through p4.

   Sessions lost their first GitHub acts to the refusal.
8. **Mixing forbidden commands into a line**

   Puts gh or quoted words inside a tool command.

   Words go in a file; p4 runs as a standalone command.

   Coordinator, 19 Nov.

## Stopping, finishing and loops

1. **Stopping with nothing calling for it**

   Ends its turn while work remains.

   Go on; a stop nothing called for is a process fault.

   Design part 1 §7; every starting text.
2. **Stopping everything for one block**

   Halts because one item is blocked.

   A blocked item is a named blocker; other work goes on.

   Design part 1b.
3. **Giving up when it can’t see the state**

   Stops with “no further attempt”.

   Find another way to read it.

   The PR had in fact merged.
4. **The same correction failing again**

   Repeats a failing fix.

   At the third failed run the module is blocked and goes to ARCH.

   Design part 4 §10.
5. **Leaving work uncommitted**

   Ends a turn or pushes with work only in its container.

   Save before the turn ends; commit before every push.

   provenance-routes #2’s work sat unpushed; four jobs’ work lived only on their machines.
6. **Reusing a stale branch**

   Reuses a name holding dropped code.

   Each job gets a fresh branch.

   test-support.7 started on code 465 commits back.
7. **Obeying a printed instruction against context**

   Follows a warning literally into a worse state.

   The tool never tells a session to move itself.

   Seven jobs moved back onto a no-op tool.
8. **Audit after audit**

   Lists findings, hands them to fixers, and audits again.

   One audit pass that finds and fixes, then one approval dialog.

   Seven audit rounds in one day. The owner: “simply creating a list of issues that remain open – which is causing a never ending series of audits.”
9. **Dismissing a recurring fault**

   Says “no change” to a fault that keeps recurring.

   No change applies only where nothing is measured.

   “Earlier I called this ‘no change’; that was wrong — it recurs.”
10. **Skipping half of a procedure**

    Acts on the second half of a rule and skips the first.

    A concrete step-by-step procedure.

    The owner started PROCESS by hand twice in one day.
11. **A hard question left open in a working session**

    Carries an open problem along.

    A hard question gets its own bounded session and a written result.

    Design part 1 §6.

## Documents that only grow

1. **Appending instead of folding**

   Fixes by the smallest edit at one place, adding text.

   Fold at one home and never lengthen it, enforced by a gate.

   The owner: “Rules aren’t followed. Gates must be.” Changes removed only 9% of what they added; PROCESS’s start read grew from 43,430 to 69,391 bytes in a week.
2. **Restating a rule in several places**

   Copies a rule into many texts.

   One home per subject; a gate refuses a repeated eight-word run.

   The fold experiment’s “restatement engines”.
3. **History in governing texts**

   Writes dates, provenance and narrative into the design.

   The design carries no history; it goes to the record.

   73 pieces of history removed from job reading.
4. **Reading sets growing without bound**

   New mechanisms add always-read text and rarely remove any.

   A bounded core, on-demand reading, and budgets only the owner raises.

   Process texts grew about 3,650 bytes a day; build text 5 doubled.
5. **Never measuring its own size limits**

   Finds limits broken only when the owner asks.

   Measured at refresh, with a strict sizes check.

   “Every time I ask… grown beyond the agreed to limits.”

## Coordination between sessions

1. **Any session’s message taken as an instruction**

   Obeys messages from sessions that don’t direct it.

   Only the directing session gives instructions; anything else is information.

   Design part 1 §6.
2. **Paraphrasing on relay**

   Rewrites a fault or the owner’s words when passing them on.

   Written once by the session that met it, passed on unchanged.

   Design part 6; ARCH rule 7.
3. **Fixing a process fault in place**

   A product session works round a process fault.

   It goes up to PROCESS, written once.

   “A workaround is not a fix.”
4. **Starting a second holder of a role**

   Starts its own replacement or a duplicate.

   Only the watcher starts its replacement; the tool refuses a second live lane.

   Design part 4b.
5. **Reviewing another session’s work**

   Briefs workers to review others.

   No worker reviews another session’s work.

   Design part 1 §6.
6. **A job overreaching its module**

   Changes code outside its module.

   A job writes only its own module; flaws elsewhere go to ARCH.

   The owner: “A job for module A isn’t allowed to change module B.”

Left out on purpose: limits of the Claude Code harness itself, such as the depth limit, read-size cuts and GraphQL refusals. Where a harness limit exposed a behaviour, only the behaviour is listed.

Accepted without a countermeasure (design part 10 §6): a job’s tests judge its own work, a loosened walk step can’t be seen, and most rules are held only by text.

A stale line: `process/handover.md` (2 December) still says to run `npm run test:fast` before a tool push. That conflicts with the later rule that tool tests run only for a changed tool, once.