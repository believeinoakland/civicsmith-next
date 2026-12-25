import json,os
S='/tmp/claude-0/s/818204523521/scratchpad'
REF="docs/engineering/slices/"
NOTICE='''Open notices (Bob, ruling 533, and the coordinator): 87 flaw notices are up; docs/engineering/slices/port/faults-now.md gives each row's state. A flaw this unit can mend at once, it mends. Past a notice on a flaw it doesn't touch it lands, and its pull request names each such notice by id and says in a few words why it isn't touched. This holds in place of the words "no unit's code merges past one" and of waiting for such a notice.'''
COMMON='''Port #14 coordinates. Two other units of this run work beside yours, in substrate/money, substrate/obligations and slice/steps: change nothing in the package of another. Never touch packages/found/ or intake/acquisition: another branch, claude/w1-405, is landing there. What you need of either, leave out and name. At most five packages are changed.
The contract is changed first, by the design's text as the task gives it, and read against the whole of the package's contract and the canon entries it cites before any code (BUILDERS.md, rule 11). Where the design's text and the contract disagree on more than the task settles, keep what the canon says and name the difference. contract.ts may not pass 100,000 bytes: if it would, stop and return "WAITS: " with that.
No fault is written down and left (BUILDERS.md, rules 6 and 7): mend it, or show that it is none. No test, check or report is added that Bob hasn't asked for, beyond a test of a new promise that nothing else proves. A step that the permission check refuses is left alone and told of: never done in smaller steps, with another tool or by a script.
'''+NOTICE
LAND='''Never touch packages/found/ or intake/acquisition. A step that the permission check refuses is left alone and told of. '''+NOTICE+''' Of step e, then: run it, and wait only for a notice on something this unit changed and left unmended. '''
def unit(short,name,dir,npm,title,read,task,probes,notes,land,owed):
    f=f'{S}/lower/{short}/task.md'
    task=f"The items in full are in {f}: read it whole. "+task
    os.makedirs(os.path.dirname(f),exist_ok=True); open(f,'w').write(task+'\n')
    return dict(name=name,short=short,wt=f'/home/user/wt/p14-{short}',branch=f'claude/p14-{short}',dir=dir,npm=npm,title=title,read=read,task=task,probes=probes,
      notes=COMMON+'\n'+notes,land=LAND+land,owed=owed,old='/home/user/civicsmith-copy (not needed: these items are new, so step 2 of your task falls away)',mode='changes to a built package, by the designs',workers=True,check='blind')

money=unit('money','substrate/money (what the designs and OWED.md ask of it)','packages/substrate/money','@civicsmith/substrate-money',
 'Money: a noticed result says its version and when it was found, what a member writes has types, and facts have a short name and a feed',
 REF+'contracts/understanding-build.md section 5, C11, and the row "Noticed, CheckNoticed and PatternResult say when each was found" of '+REF+'contracts/understanding.md; nothing else of either page',
'''Change substrate/money: the contract first, then the code. Six items:
1. `Noticed` states the version of the detector that raised it.
2. `Noticed` states when it was found.
3. `acceptMoneyProposal` no longer lists `ContactInText`.
4. Types for what its acts take as `unknown`.
5. A short name for facts, by their ids.
6. A feed of facts recorded and withdrawn.

In full:

1. The version (understanding-build.md, section 5, C11, "A money detector's result has no version"). "`Noticed`, though the key is 'one check, at one version'. A decision on an old version would answer for a new one. `substrate/money` should state it, as `CheckNoticed` does" (`substrate/organisations`). So `Noticed` gains `version: number | null`: the detector's version whose run raised it, and `null` for an amount check, which has no versions (it is the program's own, over the parameters stated). It is read from the row that holds the result, so that results already held, whose stored JSON has none, state it too.
2. When it was found (understanding.md, "What other packages must change", the first row of "Smaller"; C11 calls it still owed). `Noticed` gains `found: Instant | null`: when a run first raised it over the facts it names, which the row keeps already (`made_at`), and `null` for an amount check, which is worked out at each read. Say in the comment that a result over other facts is another result, with its own instant.
3. OWED.md, the row on `acceptMoneyProposal`: `ContactInText` goes from its refusals, since a proposed fact states no party. It stays on `recordFact`. Make sure that no refusal of `recordFact` is lost on the way: what can't occur is dropped by the types, never passed over.
4. OWED.md, the row "Types for what their acts take as `unknown`" (money's part alone): give each argument that an op of this contract takes as `unknown`, or as a list of it, a type that says the shape it is read in: the period, a party, what it buys, the source, a passage, the inquiry, a detector's population, condition and parameters, what a parameter cites. Name and word them as `ProductAsked` of slice/steps is ("as an op is given it, unchecked"): each is judged as before, and what is refused stays the same. The one shape the reader takes is what the type says, no more and no less. `ui/find` writes such shapes (`recordFact`): if it no longer type-checks, mend it there. Internal functions that take an id as `unknown` stay.
5. OWED.md, the row "A short name for a fact, a rule and an obligation, by their ids" (money's part alone). One new op, a look: it takes up to 500 ids of any kind and answers for each, in the order given, what a short name is made of, or `null` for one that names no fact the call may see, the two told alike, as `labelsOf` of substrate/entities does for entities. Past 500 it is refused as `arguments_malformed`, with no new code. It answers data and never a sentence, for the words are the interface's: the figure as printed, its currency, kind, phase and stage, each side as stated (its entity, or its words as written), the period or that it is undetermined, and whether it was withdrawn. substrate/obligations gets its like in this same run, so keep to this form. Its use in the screens is `ui/find`'s: a line under "Owed by others", not done here.
6. OWED.md, the row "A feed of what was recorded, withdrawn or stopped being held" (money's part alone), for `slice/contradiction`. One internal function in the form of the feeds that stand (`stepsChangedAfter` of slice/steps): it takes the handle, a position to read after (`null` for the start) and a limit, and returns in order each fact recorded and each withdrawal, with its position, the fact, which of the two and when, and `next`, the position to read after: the one given where nothing followed. It applies no sight, and says so. Every way by which a fact enters writes it, those from a table and from a proposal among them, in the act's own transaction; facts held before this change are in it. A fact's row is never removed but by a purge of the whole store, so nothing "stops being held" here: say that a document expunged or limited is told by the record and by capture, not by this feed. Positions only increase, in a copy put back too (they follow the clock, as the feed of slice/guides has it), since a feed that starts below what its readers have read is the known fault of `drawingsMovedAfter`.

Not in this unit: reading rows into money by `rowsNamed` of slice/registers (written anew in wave 9), and what one check found by pages, for `readNoticed` (with slice/understanding, wave 11).''',
 'a result held before the change that states no version or a wrong one; a result of an old version shown between two runs; a refusal of recordFact lost by item 3; a type of item 4 that forbids what the reader takes, or allows what it refuses; a short name that tells a hidden fact from an absent one, or tells a party that the fact\'s own read withholds; a fact or a withdrawal that enters by some way and is not in the feed; two in one instant; the feed after a copy is put back; a position given at the end that starts the feed again',
 'There is no open notice on this package or on what it uses (24 December).','',
 'substrate/money')

obl=unit('obligations','substrate/obligations (what the designs and OWED.md ask of it)','packages/substrate/obligations','@civicsmith/substrate-obligations',
 'Obligations: the occurrences that one item of a trigger source started, and a short name by id',
 REF+'contracts/action-build.md section 5, C8 (its third point), and section 1, A12, for what asks it; nothing else of that page',
'''Change substrate/obligations: the contract first, then the code. Two items:
1. `startedBy`: the occurrences that one item of a trigger source started.
2. A short name for obligations, by their ids.

In full:

1. action-build.md, section 5, C8: "`substrate/obligations` *adds* `startedBy(obligations, ctx, source, item, asOf)`, a promise of the occurrences one trigger item started: nothing leads from an entry to its occurrence today." `source` is the name a trigger source is registered under (`registerTriggerSource`), `item` the source's own item id (`TriggerItem.ref`), `asOf` the instant, as every read of occurrences names it (4ahvgz). It is internal, for slice/action, which asks which adopted duty tells of a date (its A12). It answers, for each obligation the call may see that this source sets running, the occurrence that item started, with the obligation and its version, derived as `occurrenceAt` derives it, so that both say the same of one occurrence; and `unread`, what could not be read while they were derived. Settle and say in the comment:
   - the item is asked of the source as `TriggerAsk.ref` has it, whatever its date is now; one the source doesn't answer to this call starts nothing, and is told no otherwise than one that is none;
   - a source not registered, or one that refuses, is in `unread` and never read as "none" (8ghvb1);
   - an obligation withdrawn is left out as `occurrenceAt` leaves out what came after the withdrawal; one whose current version has another trigger too;
   - it applies the call's sight, and an obligation the call may not see is neither answered, counted nor told of.
   An instant that is none is refused as `occurrenceAt` refuses it. src/occurrences.ts has an inner function of the same name, which makes a trigger of an event: rename that one.
2. OWED.md, the row "A short name for a fact, a rule and an obligation, by their ids" (this package's part alone). One new op, a look: it takes up to 500 ids of any kind and answers for each, in the order given, what a short name is made of, or `null` for one that names no obligation the call may see, the two told alike, as `labelsOf` of substrate/entities does for entities. Past 500 it is refused as `arguments_malformed`, with no new code. It answers data and never a sentence, for the words are the interface's: its modality, its obligor, what is owed as its current version says it, its source's kind, and whether it was withdrawn. substrate/money gets its like in this same run, so keep to this form. Its use in the screens is `ui/find`'s: a line under "Owed by others", not done here.''',
 'an occurrence that startedBy and occurrenceAt tell differently; an item whose date moved, has none, or lies outside the default window; an item the call may not see told apart from one that is none; a source unregistered or refusing that reads as nothing owed; a hidden obligation shown by unread, by a count or by an order; two obligations over one source; an obligation revised to another trigger, or withdrawn before and after the item; a short name that tells a hidden obligation from an absent one',
 'One notice stands on an item this package uses, `nq7rqpe67` (`BindingBasis` of substrate/norms). It is not this unit\'s: substrate/norms is moved in wave 4, whose job mends it (532). Change nothing there.',
 'The notice `nq7rqpe67` (`BindingBasis` of substrate/norms) is mended in wave 4 by the job that moves norms, and nothing here touches it: name it so in the description.',
 'substrate/obligations')

steps=unit('steps','slice/steps (what the designs ask of it)','packages/slice/steps','@civicsmith/slice-steps',
 'Steps: a product recorded by mistake is withdrawn, a step says when it ended, and the feed of holds says what the hold was over',
 REF+'contracts/action-build.md section 5, C3, C4 and C11, and '+REF+'contracts/projects-build.md section 5, C7, with "Decided by the coordinator" of both; nothing else of either page',
'''Change slice/steps: the contract first, then the code. Four items:
1. `productWithdrawn`: the package whose act tied a product takes the tie back.
2. `StepListed` says when the step ended.
3. `stepsExpungedUnderHold` says what the hold was asked of (`over`).
4. Both feeds say what `next` is at the end.

In full:

1. action-build.md, section 5, C11: "A reply recorded by mistake stays the step's product. `takeBackEntry`: 'counts for nothing from then on'; slice/steps' `recordProduct` ties for good, and `untieProduct` answers `tie_recorded`. *Add* in steps `productWithdrawn(steps, step, product)`, for the package whose act tied it." It takes the call's context too, as `recordProduct` does and for the same reasons: the history says who did it (5sa174), and it throws in a call made for a member who is away. Settle and say in the comment:
   - what a member had tied by hand first, before an act was counted for it, goes back to being tied by hand, by whom and when it was; today `recordProduct` turns the mark over and keeps nothing by which to know;
   - withdrawing one act's tie takes nothing from another's: where two acts brought the same thing to the same step (two entries, or an entry and a run), it stays tied until the last is withdrawn. If that needs `recordProduct` to be told which act it ties for, change it: no package calls it yet (`canon uses`), and slice/action and slice/assistant, for which it is, have no code;
   - repeated after an interruption it changes nothing and is answered as done;
   - the product itself stays in the record (n52q25), and the history keeps that it was tied and untied; a step that has ended is no hindrance.
   `untieProduct` stays as it is for members. A new column or table comes with its migration (h6t7f0), and what is held already is read rightly.
2. projects-build.md, section 5, C7: "`quietSince` needs when a step and a wait ended. `StepListed` and `WaitShown` have no such instant (a step's history has, read step by step) ... *Add* `ended: Instant | null` to both". `WaitShown` is slice/inquiry's and not this unit's. `StepListed` gains `ended`: when the step ended or was set aside, since quiet is counted from when no step was open any more, and `null` for one planned or under way, one started again among them. It is the instant `StepShown.closed` gives. `stepOf` answers it too.
3. action-build.md, section 5, C3 and "Decided by the coordinator" ("the feeds gain `over`"): "`readonly over: Id<string> | null`: what the hold was asked of, by which its placers are found as `holdCheck` finds them; `null` for the whole store." Each entry of `stepsExpungedUnderHold` gains it, beside `step`. It is what the act asked the hold of: the project the step was placed in, or the whole store; the row keeps it already (`bundle`).
4. action-build.md, section 5, C4: "`next` is the position to read after, the one given where nothing followed", so that an end is never read as a start. Say so of `stepsChangedAfter` and `stepsExpungedUnderHold`, and make sure that the code of both does it.

Not in this unit: starting a step inside another package's commit (OWED.md; slice/action has no code, and the screen's two acts serve until wave 14).''',
 'a product tied by hand and then recorded, withdrawn; one recorded twice by one act after an interruption, and by two acts, one withdrawn; one tied before the change; a withdrawal repeated; a withdrawal of what was never recorded, or was tied by hand alone; a hidden project or product told by the history or the feed; a step that ended, was started again and set aside; `over` for a step of no project and for a proposal; each feed read past its end and from the start; a step deleted, purged or expunged meanwhile',
 'Six notices stand on items this package uses: `nee07ts06` (`NotCaptured`, intake/capture, wave 4), `njkw330j4` (`SubjectSeen`, slice/looks, wave 4 with pull request 403), and `nwn652cc4` (`makeTeamQuestion`), `nsebscrpg` (`QuestionOrigin`), `nh6bnf90p` (`LegUncitable`) and `nc31fb0qs` (`RequirementHeld`), all of slice/inquiry, wave 8. Each is mended by the job that writes or moves its package: change nothing there.',
 'The notices `nee07ts06`, `njkw330j4`, `nwn652cc4`, `nsebscrpg`, `nh6bnf90p` and `nc31fb0qs` are on items of intake/capture, slice/looks and slice/inquiry, mended in waves 4 and 8 by the jobs that write or move those packages, and nothing here touches them: name each so in the description.',
 'slice/steps')

args=dict(plan="the porting session of the Civicsmith re-architecture builds what the approved designs ask of the lower packages, before the packages that ask it are written (harvest map §6 items 208, 243, 528, 531 and 533; docs/engineering/slices/splits/ORDER.md, \"Not counted\").",
 scratch=S+'/lower',
 trailer='Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01RAN5emDHMLoJeBT5yxNYfq',
 session='https://claude.ai/code/session_01RAN5emDHMLoJeBT5yxNYfq',
 chains=[[money],[obl],[steps]])
json.dump(args,open(S+'/runs/lower-args.json','w'),indent=1,ensure_ascii=False)
