# Civicsmith re-architecture: handoff

As of 27 December 2026, 14:58 UTC, by Port #29 (`session_018BhcedKXm9omxjhxY9Nthj`, depth 23), for **Port #30, which Bob starts**. **This is one page, replaced whole each time;** never add a second "Now" section. It carries where the work stands and the queue, and no rule of process (488).

**No new work is begun.** Bob, 27 December 2026, as Arch #19 passed it on: "we should stop taking on new work. The focus should be on finishing up what's been started." So Port #29 begins no unit, lands what is ready, and stops; it starts no successor.

**Everything needed is on GitHub:** every branch named here, and the notes. Newer than this page, and governing over it, is `scratch/p29/runs/todo-p29.md` on the branch `claude/p29-scratch` (hours UTC). Read each head again with `git ls-remote origin 'refs/heads/claude/*'`, and what merged since on `main`: a row below whose pull request is merged is done. A path under `/home/user` or `/tmp` in the notes is of a container you can't see. `units/` below is `scratch/p29/units/` on that branch.

## Where the work stands

**On `main` since the last page:** 1088 (7a-2, item [1063](rulings/1063.md)) and 1099 (7b, [1067](rulings/1067.md)); of Port B 1085, 1089, 1094, 1096, 1097, 1100 and 1103 (items [1062](rulings/1062.md) to [1068](rulings/1068.md), as far as numbered). Before it, of the rebuild: 1 to 3b-2, 3b-1, 3c, 4, 6a, 6b-1, 7a-0, 7a-1, 7c, 9a, 10c and 11.

## The order of work

**The rebuild by which the evidence decides whether a rule was broken** (item [995](rulings/995.md)) goes first. The design is [`civicsmith-states-breach.md`](../engineering/slices/port/owed/civicsmith-states-breach.md); each group has its paper in `docs/engineering/slices/contracts/`: [`determinations-answers.md`](../engineering/slices/contracts/determinations-answers.md) (3b, 12), [`case-form-answers.md`](../engineering/slices/contracts/case-form-answers.md) (4), [`case-held-answers.md`](../engineering/slices/contracts/case-held-answers.md) (6), [`claims-answers.md`](../engineering/slices/contracts/claims-answers.md) (7), [`action-answers.md`](../engineering/slices/contracts/action-answers.md) (8, 9) and [`screens-answers.md`](../engineering/slices/contracts/screens-answers.md) (10). A unit's branch has the newest of its own paper, with "as built".

### Landing now, in this order

Arch orders the merges, and holds every other one with code until the first two are in. Each takes in `main` once the one before it is there. **Tell Arch in a line** as each of 3b-3, 3b-4, 8a and 8b lands, and later 9b: Port B waits for them.

| Unit | Branch, head | Done and read | Left | Closes | Conflicts to expect |
|---|---|---|---|---|---|
| **3b-3** a determination reads what the evidence shows; the gravest | `claude/br-3b3`, `0469cb85b`; **1104**, open | all written and read | Port #28 merges it once `ci` is green | the 38 of the line "1104's notices" in `scratch/p28/runs/todo-p28.md` on `claude/p28-scratch` | none |
| **8a** the statement in an action | `claude/br-8a`, `7bfa5e899`, with 3b-3 in it | written; all read but `7bfa5e899` | Port #28's: check, pull request, merge (`units/br-8a/left.md`) | `n58w9e95y`, `njsr872s2` | none |
| **3b-4** harm and cures; an act undone | `claude/br-3b4`, `010cfaa02`, on 8a | written; all read | `units/br-3b4/left.md`, 1: check, pull request | with 1104 already: `nxwtyatjb`, `nytj0r2hv`, `nn1knshbb` | with 3b-3: `src/above.ts` and `harm.cases.ts` of `slice/breach-effects`, `src/exit.ts` and `pursuit.cases.ts` of `slice/escalation`, `expunging.cases.ts` of `slice/filings`; with `main`: `edge/words` `test/read.ts` |
| **8c** dates and the record of actions | `claude/br-8c`, `d473ba6cd`, on 8a, with 1100 | written; all read | `units/br-8c/left.md`, 2 | `nv6r4x9fw` and the 24 beneath it in that `left.md`; `n06b9qf4c` goes with 1104 | with 3b-3: `src/counts.ts` of `slice/norm-answers`, where both mend `n06b9qf4c` |
| **10a** Matter says what the evidence shows: `ui/matter`, new (`pp80yv`) | `claude/br-10a`, `fc96047e4` | written; all read. **The two mends of its second reading are `2fbf13593`, on `claude/br-10b` alone:** take that commit in if 10b doesn't follow at once | `units/br-10a/left.md`, 2 | none | none |
| **10b** laying, leaving out, asking | `claude/br-10b`, `023fda871`, on 10a and 8c | written; read but for `b7a282bf9` and `fa4b34523`, whose reader is at work. **It lands only if that reading leaves no grave fault** | that reading; `units/br-10b/left.md` | `nch7epqhw` | with 3b-3: as 8c's |

### Stopped part way

The writers of 8b, C2 and 10e's reader are coming to a halt as this is written. A `left.md` newer than this page governs over its row.

| Unit | Branch, head | Where it stopped | Waits for | Closes |
|---|---|---|---|---|
| **10e** the ways to Matter: `ui/question`, `ui/document`, `ui/subjects`, `ui/home` | `claude/br-10e`, `28f58e9a4`, on 10a | Written. Its reader found two small faults (`units/br-10e/findings.md`), whose mends aren't pushed yet. Then `left.md`, 1. Conflict with 8c: `edge/words` `src/words/items.ts`, keep both. It may land past `n9f3syks1`, `nd2a8kndz` and `nsd1gjnzk` (533; [`held-to.md`](../engineering/slices/port/owed/held-to.md), unit 7) | 10a | `np8e9q07x`, `n3fjp4xc1` |
| **8b** `slice/escalation` | `claude/br-8b`, `f0877fb61`, on 3b-4 | The code and its page are written, with `pursues` on `EscalationListed`; unread, its tests not all run, no `left.md` yet. Conflicts with 3b-3 in five files of `slice/escalation/src`, `pursuit.cases.ts` and `expunging.cases.ts` of `slice/filings`: both wrote how a norm once broken is pursued. Texts for Arch: `units/br-8b/for-arch.md` | 3b-4 | `n4x7sbrj8`, `njmkvfe2p` |
| **6b-2** what a case is held to; the paper is §14 of `case-held-answers.md` on its branch, with the parts in §14, 5 | `claude/br-6b2`, `545d0f623`, on 3b-3 | Parts A, B and C1 are written and read. **C2** (how a case is judged) is begun and nothing of it pushed. `545d0f623`, the mends of C1's reader, is read by nobody else. Several packages don't compile before C2 and D | nothing | with E: §14, 4 names them all, `njh17h8dw` too |
| **6b-2, part D** what is stated of an act | `claude/br-6b2-d`, `86eb7c121`, with 3b-4 and 8c in it | **Stopped cleanly.** The code of `slice/norm-answers` (`stoodFor`) and `slice/success-records` is written; 3 of the 7 cases of `for-cases` pass, its own tests aren't written, other suites and `app/plane` aren't run. What is left, in order: `units/br-6b2/d/left.md`. From `c77c6bb54` on only its writer has read it. Conflicts with 3b-3 as 3b-4 and 8c, and `src/for-above.ts` of `slice/norm-answers` | 3b-4 | twelve, listed in that `left.md`, `n25qmzy15` among them |
| **6b-2, part E** all together, and the one pull request | none | Not begun. The notes: `units/br-6b2/` with `a`, `b`, `c1`, `c2`, `d`. For Arch to fold, not sent when they were written: `units/br-6b2/for-arch.md` (`7jqj2r`, `c02xkd`) | C2, D | |

### Not begun

None is begun until what stands above is in, and Bob's word lets new work start. The order among them is what the dependencies force.

| Unit | What to know | Waits for | Closes |
|---|---|---|---|
| **A member's reason takes no draft's mark** (small) | `slice/action-dates`, `slice/action` with `slice/action-keeping`, `slice/determinations`, `slice/breach-effects`. The pattern is that of `slice/bias` in 1103: [`b9-two.md`](../engineering/slices/port/owed/b9-two.md); Port B does the same in five others on `claude/sm-b9-marks`. With it `readNormAnswers` of `slice/norm-answers` tells the day it went by, and its zone | 3b-4, 8c | `n79cffr60`, `nam4kt4v4`, `nnqmt961s`, `ng69xdpjq`; `n3e2qxnzh` |
| **9b** the statement in a text: `slice/filings` | `action-answers.md` §3.5 and §8. With it: how legible each page is ([`b7-legible.md`](../engineering/slices/port/owed/b7-legible.md)); `actCalled` in place of its own words; what the pages `br-8a.md` and `br-8c.md` say of it; `n7amcpcek`, a reason with a draft's mark (`ResolutionAsked`); and **two functions for `slice/counsel-packets`** in its contract: the statement for a determination, norm and portion without an action (judged by `mayStandOutside`, or why there is none), and the accusing words of a text, given what it may quote | 3b-4, 8a | `nk7s859mt`, `n7amcpcek` |
| **6c** the act undone, in the form of a case | Not built if Bob answers `qxq2d4wdk` otherwise. It takes "a later act that complied" of a cure out of `src/specification.ts` of `tool/case-checker` too | 6b-2 | `ntsmyr4nb`, `nf2fqb2tv`, `n0m2dvfqg` |
| **10d** the case inside the team: `ui/case` | `units/br-10b/left.md`, "For 10d and 10e" | 6b-2, 10a; for the act undone 6c | `nn7cedef0` |
| **10f** what came of it, and the escalation: `ui/matter` | "For 10f" in the `left.md` of 10a and of 10b. What `claude/ui-matter-begun` holds is read before it is taken | 10b, 3b-4, 8b; its links to letters: `ui/action` | |
| **12a** the bridge comes out | `determinations-answers.md` §8, `action-answers.md` §8 | 6b-2, 8, 9b, 10 | |
| **12b** the answer's names come out | `determinations-answers.md` §8 | 10 | |
| **11** Oakland's four lists | California's eight are on `main` as drafts that nothing reads. What the form can't say yet: `units/br-11/left.md`, 4 | Bob (`qgd915vf8`; the published code) | |

`nb76wtw12`, `nnkpxzfxq`, `n8razm03h` and `n3en6n9g3` stay open for unit 10 of [`held-to.md`](../engineering/slices/port/owed/held-to.md), and the rest of `n72a0thfv` for its units 7 and 8. `ng2cn4z21` (`readBeforeLaying` of `slice/norm-answers` doesn't say which paper of a search couldn't be read whole), found in the reading of 10b, has no unit yet. What to do about jobs 3 to 6 of [`repeated-reads.md`](../engineering/slices/port/owed/repeated-reads.md), made in the same units: `scratch/port-b7/units/b6-once/for-port-27.md` on `claude/port-b7-scratch`.

### Then the chain

Ours, each once the one before is on `main`; **each must take the rebuild in**: where it reads an outcome that a member gave, or lets a member word a breach, it takes Civicsmith's statement.

| | Read first, and settle | Closes |
|---|---|---|
| **The action screens,** `claude/ui-action`, `617d1410d` | After 8a to 9b. `c415b81c4` is unread. From `slice/counsel-packets` as it is on `main` (1081): `nextOf` passes on a theory's `proposal`, and the screens take `removed` and the refusal `words_accuse`. Its themes in `ui/projects` take `wentFrom` of `src/parts.ts` as 1019 has it | `n5w88mr6x`, `nv120jh7x`, `nkwt7qdap`, `nnz21vspy`, `n17t11jda`, `n66sn2186` |
| **The matter screens** | Units 10a, 10b and 10f. The plan screen and the team's own rules (part 4 of `claude/ui-matter`, `d797d74c0`) wait for Port B's plans | |
| **The wizards,** `ui/wizards` | Every screen its scripts name comes first; the script on judging waits for 10b. Arch folds `1zf3sf` with it | |
| **The installer** | Not begun | |

**Port B's, not ours:** `slice/counsel-packets`, `slice/plans`, `slice/plan-replies`, the assistant (with `slice/run-kinds`, `slice/web-search`, `substrate/analysis`) and `ui/ai`: [`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md). Objections go to Arch.

**Beside the chain:** after the assistant, which changes `slice/ai-use`: AI matters in the queue, `nw7g5vgd9`, by `runs/notes/design-nw7g5vgd9.md`. "Help me write this", and asking in plain words from other screens, have no unit.

**After the main chain, before the trial installation** (item [954](rulings/954.md)): [like cases](../engineering/slices/port/owed/like-cases.md), and [what a government is held to](../engineering/slices/port/owed/held-to.md); their contracts are written (items [1057](rulings/1057.md), [1058](rulings/1058.md)). **Then:** the installer; the trial installation and its walks (454, 457); the full development release (457); real AIs (459), of which item 952 brings the first tests forward.

**A records worker's:** the pages in `port/owed/` since 1059 aren't taken into [`OWED.md`](../engineering/slices/port/OWED.md) yet.

## What was learned

- **Fresh readers go on finding false outcomes.** What decides an outcome is read again, by somebody new each time, until a reading finds none. A second reader who disagrees settles it from the kernel's code, not from the first one's words.
- **Two branches can mend one flaw.** Before a flaw outside a unit's own files is mended in it, look whether the branch beneath mends it: 3b-3 and 8c both did `n06b9qf4c`, 3b-3 and 8b the pursuit.
- **A storage timeout in `ci` is a test's own unbroken write until shown otherwise:** let the writes land between its steps (`state.storage.sync`), as 1091 does, and weaken nothing.
- **Two suites at once at most:** with three the machine ran out of memory, and tests timed out.
- Whatever only its writer has read, a lander's own mends too, is read by another before it merges. `ci` stops at formatting and at stale key lists (`worker.md` has both commands). A conflict that GitHub reports may be stale. Each unit's `left.md` says where its worker stopped: read it first.

## The first tests with a real AI

Item [952](rulings/952.md): Bob wants limits and budgets tried first. The harness is `tools/ai-first-tests` on `claude/ai-first-tests`, never merged unread; with a stand-in all is done. The assistant, Port B's now, goes into it first, as it stands then. **No real call is made before Bob says so.** What he does before it, and what the first call is, stand in its README, "Step 2"; the findings, in `runs/notes/openai-first-tests.md`. What he hasn't answered:

1. Whether an OpenAI API key serves for the first tests in place of the subscription (advised: only a price per call lets a budget in money be tried).
2. Whether whole runs of several steps are tried with the assistant's real tools, by a stand-in at no cost (advised; not started, since he asked for no test without his word).

## Decisions that stand

**Of Port #29,** technical, each in its unit's `body.md` and numbered as it lands:

- An act is shown undone only by the office's own document: it states that the office wrote, sent or signed it, and is dated after the act (3b-4). A day shared with the act tells no order.
- Harm settled as zero reads undetermined once the evidence shows the breach again, until a member revises it (3b-4).
- A paper laid or left out in a project can't be limited to other projects any more (8c).
- "Undetermined" keeps the kit's one mark, with its reason (10a). The outcome isn't shown before something is laid; what the assistant found is laid as its finding (10b).
- A case says of an act, and of how a rule stood, only what papers that count in the project and may go show (6b-2, §14).
- A member's reason for an act takes no mark of a machine's draft (`4kb8pd`, `dfk3b4`).

**Of Port #28,** technical:

- Who sees one of the projects that a paper is limited to sees that paper; but not the assistant, where another of them says no AI.
- The outcome that would follow isn't shown, nor answered by an op, before a passage is laid (`screens-answers.md` §1, 3).
- A statement goes on an action only where everything it rests on may stand outside the team: a paper that a member uploaded, of which nobody has said who gave it, keeps it back until somebody does.

**Of Port #27,** technical:

- Every other sum of money in a document from which an amount is laid is answered for, else the outcome is undetermined. That is printed in the case and checked there (`units/br-3b-1/decided.md`, 8).
- A document limited to named projects never goes into a case uncited. An outcome that needs it isn't stated; one that reads the same without it is. Only a member who may see that document is told why (item [1028](rulings/1028.md)).
- An outcome that reads the same without what can't be published is stated: item [1023](rulings/1023.md), which governs `normStatement` of `slice/norm-answers`.
- A member's own words that a rule *was* followed are refused, as those that it was broken are (item [1018](rulings/1018.md); asked of Bob, `qfa275cgc`).
- A new edition itself says that a rule's outcome changed since the last one that stated one (asked of Bob, `qk0wcfwf2`).

**Of Port #26,** technical, each numbered as its package lands:

- A sentence of a document is read only where it is made of words that the program knows; anything else reads as undetermined.
- What a list looks for in a record may be the list's own phrases, where no document of the act names the thing. A record counts as the body's own only where the place's profile says so from a source: unmarked, its silence proves nothing.
- A document that was found and then removed for good leaves the question open. A new scan of the same text doesn't reopen it for an outcome.
- A standard that a member declared a benchmark reads as undetermined, and its difference stands beside it.
- The published form stays version 1 until a first case is signed; its two files, the list and the calendar, are carried in the case (6a).

**Of Port #24:**

- What is left of a limit and is too little for any call counts as the limit reached, and the member's next account serves. A call that the provider refused counts as a call alone; one whose work can't be known counts the most.
- Of AI matters only what somebody can act on reaches a queue (`13278s`); the rest stands on its screen.
- A team's own wizard scripts are kept by a small slice, so that `shz139` needs no second exception.
- A stopped signing, and a void prepared case, keep no digest of their text.

**Of Port #23 and before:**

- A name counts as the registry writes it. A full name of the registry in small letters gives the owner a notice; one word of it never does.
- The sent letter's document keeps its id when its passage goes.
- Where a federal office isn't known, what binds every such body is still offered, and it is said that the level isn't known.
- Of a document that is expunged its words go everywhere, an identifier read from it too; a norm's citation, a proceeding's number and a member's typed description stay.

## Holds

- **Who says that a rule was broken** (items [990](rulings/990.md), [991](rulings/991.md), [995](rulings/995.md)): the evidence decides, and Civicsmith states what it shows; never a member, and it is never written that Civicsmith or a list decides. Until the rebuild is on `main` no new screen or package is begun in which a member picks an outcome for a norm or words a breach.
- **No case is published from a copy that has 3b-3 and not 6b-2:** the bridge's outcome asks nobody which documents may go, so a case could print one that rests on a paper it can't publish.
- **No list is shipped as it stands:** the twelve are drafts that no person has checked, the eight in code too ([1049](rulings/1049.md)).
- **1014** isn't merged before Bob says so (below).
- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)), nor a whole import from a register (item [799](rulings/799.md)).
- **Packages near the limit of 100,000 bytes:** [`splits/README.md`](../engineering/slices/splits/README.md), "What is near the limit". The nearest that a unit here may open, by `contract.ts` on `main`: `slice/contradiction` 100,054, `slice/project-stances` 98,471, `slice/find` 98,117, `slice/docket` 97,002. Whoever opens one shortens its comments first.
- **Never start** the old runs of workflows (`waveNN-pieces.js`, `six-pieces.js`, `small-p2*`, `wizard-scripts`): they are done.

## With Bob

He is away since 05:19 UTC. What is open in the viewer, in a checkout with `tools/canon` installed: `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs questions`. At 14:50 UTC twenty were; the text of each says what was decided meanwhile, and how to undo it. No work of ours waits for one, but what a list says beyond the drafts (`qgd915vf8`). If he says no to `qxq2d4wdk`, what comes out stands in `units/br-3b4/left.md`.

| Question | On | Whose |
|---|---|---|
| `qkm4h3vs8` | `m8t6ry`: a hidden document shows otherwise about a rule; is another project told? | ours |
| `qfyvrj1mv` | `m8t6ry`: does a published case say why it states no outcome? | ours |
| `q37s8m4vz` | `dd0nv6`: an outcome in public on an unnamed source's document that nothing shows genuine | ours |
| `qr4zaw5t4` | `c02xkd`: what a letter says where the law sets a day and no outcome can be stated yet | ours |
| `qaybmzecf` | `v2vz12`: a letter told a breach, and the evidence later shows none; is the team asked to write again? | ours |
| `qk0wcfwf2` | `kjhgd2`: does a new edition itself say that a rule's outcome changed? | ours |
| `qfa275cgc` | `c02xkd`: may a member say that a rule *was* followed? | ours |
| `qkq4hb6d3` | `jehzrp`: must a case exist before a letter may say that a rule was broken? 8a to 8c and 9b are built as if not | Arch's |
| `qxq2d4wdk` | `vs0tsj`: does an act undone count as a cure? It touches 3b-4, 6c and 8 | Arch's |
| `qhkday6kv` | `c6wr2r`: can the founder be voted out as an administrator? | Arch's |
| `q3gmgt43r` | `yf9zdg`: may somebody remove the reasons for a vote against them? | Port B's |
| `qggegaq87` | `x2qz0s`: a reset link by one administrator for another | Port B's |
| `qvd0sm1xw` | `xr88q9`: does a passage go from a sent letter only where Civicsmith filled it in, or everywhere? | Port B's |
| `qanphsb1e` | `rctqk2`: may the sessions read two more websites, for the days on which offices are closed? | Port B's |
| `qea7gb1zf` | `3j86ah`: where does a report of a fault in one of Civicsmith's lists go? Meanwhile no screen offers one (10a) | ours |
| `qgd915vf8` | `7kx8wp`: may a list state "not followed" that can never come to "followed"? Meanwhile the eight stay drafts | ours |
| `qcg4d7rms` | `8g2s0y`: may a later edition put published numbers by race or the like right? | Arch's |
| `qg10p41t7` | `84v8v9`: a defense packet quotes the team's own challenged words | Port B's |
| `qs9wxebng` | `ssvp3f`: does a duty read overdue where nobody recorded that its law was in force that day? | Port B's |
| `qfahwq7eq` | `mhtmea`: may the rule told to every AI on broken rules be reworded to his rulings since? | Port B's |

- **Pull request 1014** (`claude/sm-25-g`, `2cbf35132`, a file cut from an archive): the permission check refused its merge to Port #25. **No session merges it before Bob says so,** nor goes round the refusal. `main` was taken in at 14:39 UTC on 27 December; whether that merge is read, see on the pull request. Then `merge26.sh 1014 nbaa98nsp,nzj77bag1`; `n7jbxzpjs` stays open. No unit waits for it.
- **Who keeps the rule lists,** that is, who writes, checks and defends them, isn't decided (item [994](rulings/994.md)).
- **Oakland's four lists** rest on signed ordinances and a compiled copy of 2020, not on the published code: `library.municode.com` is outside the environment's network, and the City's site refused the reader. They need a person's look at the code, or that host allowed.
- **In chat he owes** the two answers under "The first tests with a real AI".
- **Only he can do:** [`OWED.md`](../engineering/slices/port/OWED.md), "Only Bob can do".
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.
- **Held by him:** no secret scanning (422); no search engine's results page is fetched (382); publishing at a set time waits until after the beta (82); the browser tool goes to no store until he confirms it (377); StepFun's, Xiaomi's and Warp's programs, and a key for Cursor, Devin and Tabnine, aren't offered before they are tried.

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. The discussion session alone numbers them, from the pull requests' descriptions; the next free number was 1070 at 14:03 UTC |
| What is owed; the job of each open flaw | [`OWED.md`](../engineering/slices/port/OWED.md) and the pages in `port/owed/`; [`faults-now.md`](../engineering/slices/port/faults-now.md), section 8 |
| How a contract, a package and a unit are made | [`RULES.md`](../engineering/slices/contracts/RULES.md); [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **To take the runs over** | From `claude/p29-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p29/` into `S/p18`, but its `units/` straight into `S/p19`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/565109534599/scratchpad` by `S`, and `session_018BhcedKXm9omxjhxY9Nthj` by your session's id. (3) In `runs/save.sh` change p29 and "Port #29" to your number, and in `runs/worker.md` "Port #29"; begin your own list, `todo-p30.md`. (4) Bring the first paragraph of `runs/later.md` up to `main`: every worker is sent to it |
| How a worker is started | With the Agent tool. Its prompt names `runs/worker.md` first, the standing text that binds every worker, then the unit, the worktree, the branch, what to read, what it closes, and what to return. What the older runs gave their workers on the chain's packages stands in `runs/six-pieces-*.json` and `runs/screens-*.json`, to be read and not run |
| The units' notes | `units/br-*/` for the rebuild: `left.md`, `findings.md`, and `body.md` for the pull request. The chain's are in `six-pieces/<unit>/`, the screens' under `units/screens-*/` |
| `runs/save.sh`, `runs/saveloop.sh`, `runs/push.sh` | `save.sh` pushes the scratch to your branch. `saveloop.sh` runs it every 20 minutes, and `push.sh` with it: start it with `setsid`, again after each restart of the container. `push.sh` pushes your branches' commits that GitHub lacks, but none with an open pull request. It goes by the worktrees that stand, so keep one only of a branch that is yours |
| `runs/merge26.sh <pr> [<ids>]` | Merges by the rule of item 1005, and closes the notices named. Run it in the background; it ends with `MERGED`, `CONFLICT`, `CLOSED` or `CI FAILED`. If the permission check refuses a merge, tell Arch its words and go on with the rest |
| `runs/cifail.sh <pr>`; `runs/tree.sh <branch without claude/>` | What failed in `ci`; makes a worktree at `/home/user/<name>`, with its packages |
| The limit on whole checks | `runs/pnpm-limit-p24.sh`: copy it to `/root/.local/bin/pnpm`, executable, with the real pnpm in its line `R=` |
| The discussion session | Arch #19, `session_018BhceeGP2Sd29aP4oaY5Tx`, or whom [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) names after it. It numbers decisions, makes folds, orders the merges by Bob's word ("You make the decisions about what to merge first"), and says when to stop. Its brief is [`DISCUSSION.md`](DISCUSSION.md) |
| The Port B sessions | [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md), "The sessions". You and they never write to each other; what one needs of the other goes through Arch |
