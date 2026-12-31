# The low layers: every open notice of `kernel`, `found` and `substrate`

30 December 2026, about 04:20 UTC, origin/main at a632f5adb. By a worker of Port B #16, by reading alone. Paths are under `packages/`, in the notice's own package where none is named. Sizes are guesses of lines, tests among them.

The canon has 48 open on these packages. Two are paperwork (`nvfdfeq74`, `nb81xk64x`: paperwork.md). Four are on found/jurisdictions, which isn't ours (at the end). The other **42** are here: 12 flaws, 1 contract, 29 requirements. found/reading, found/images, kernel/members and the rest that aren't named here have no other.

**IN A BRANCH** is a verdict I had to add: 23 of the 42 are answered by code that is written and not on main. Nobody should build them again; they close when that branch lands.

| Verdict | Notices |
|---|---|
| MET ALREADY | 2 |
| IN A BRANCH | 23 (20 in 1240, 2 in 1252, 1 in `sm-b15-noticed`) |
| FLAW TO MEND | 5 |
| SMALL CHANGE | 1 |
| WAITS | 10 (one of them entered as a flaw: Arch must say) |
| WHOSE? | 1 |

## Flaws

| Id | Package | Key | Asked, beside what the code does | Verdict | Size; paper; others with it |
|---|---|---|---|---|---|
| `nzrmj2ar5` | found/ai-gate | 34rhd4 | A day counts as shown only where its number and month stand together as a day is written. Today white space is one blank to every pattern (src/text.ts:134, :137, :160, with `areCounted` :234-237), so "Page 3" at a line's end and "March 17" on the next hold "3 March" | **WHOSE?** Arch's: the AI tests. The notice says to make it with the answer to `q2p7brf62`, and `found/ai-gate` is to be left alone unless Arch says otherwise | 40. No contract. slice/answer-check has the like: src/figures.ts:187-193 takes "3 March" from "page 3 March 17" on one line; it is ours, and no notice says so yet |
| `najfz6f92` | found/redaction | redactFile | The sentence on "the cells it kept of other workbooks" is true of XLSX alone; contract.ts:78-79 says it of every workbook | **FLAW TO MEND** | 2 lines of comment, with the next one |
| `n29t204p9` | found/redaction | vdyj3p | A covered address is told by its width where a line is set right, centered or justified, or in a column or box as wide as its longest line, and so is a phone number. contract.ts:158-162 calls these "Not proved"; `followed` (:177) lists only what stands close behind, or on a sloping line | **FLAW TO MEND**, first of all: it holds up publishing. Its paper is being drawn (b16-redaction) | 200 to 400 by the way chosen. **Paper first: hides something, and `followed` may change its meaning.** ui/case shows `followed` (`nv8y23w3r`, Port's). Ask Port whether it has anything open there; on br-joint-35 nothing of the package differs from main |
| `n72a0thfv` | substrate/norm-binding | binds | A city's policy binds its departments, and an office corrected to another is one body with it. On main `groundsOf` compares the issuer's id alone | **IN A BRANCH**, 1240: src/from-above.ts, src/binding.ts; `readAs` is on main | slice/case-checks, determinations and success-records are in the same branch |
| `nz5rje4tv` | substrate/norm-binding | Outside | An office's being outside is recorded from and to a day, a month or a year, and what lies between is undetermined | **IN A BRANCH**, 1240: `heldOn`, src/from-above.ts:59-69 there | ui/subjects src/standard-outside.ts there |
| `nccjezva9` | substrate/like-cases | ToldBy | A calculation over a sample drawn from a table of acts counts as one of acts. On main `tablesOf` (src/what-it-tells.ts:113-117) looks at tables and ties, not at draws | **IN A BRANCH**, 1252 (claude/sm-b15-comparison, c50efa0ba) | Found late: the gate of 1240 goes by it, so until 1252 lands such a figure passes the gate. No page makes one today |
| `ng0zj11r1` | substrate/like-cases | g8fs3a | So does one over events that a member picked | **IN A BRANCH**, 1252 (b868a6e76) | as above |
| `nsqbx2hye` | substrate/obligations | overdueNoticed | Whoever can't see the event that a duty was matched to is told that it came overdue. On main one state is recorded, with the sight of all (src/transitions.ts `recordPart`) | **IN A BRANCH**, claude/sm-b15-noticed (c5b88e466); a second reader has it | |
| `nggepjmh5` | substrate/obligations | transitionsOf | The same, where they know the day of the event that sets the duty off by another paper. `triggerSeen` (src/rests.ts:176-203) keeps every change from them and nothing else is recorded | **FLAW TO MEND**, on top of `noticed` | 250 to 350. **Paper first: who is told of what.** No new type, but the contract's words on who is told; the contract has 98,119 bytes of 100,000 (more on that branch): shorten first |
| `nnk499dd7` | substrate/obligations | registerOccurrenceEvidence | The same, where a calculation that they can't see meets the duty. `MeasuredEvidence` (substrate/obligation-forms contract.ts:80-85) doesn't say whom it is limited to, so nothing can be told apart; substrate/analysis fills the slot (src/calculations.ts:857-877) | **FLAW TO MEND**, after `nggepjmh5` or with it | 200 to 300 over three packages: obligation-forms, analysis, obligations. **Paper first: a changed contract, and who is told of what.** Whom a calculation rests on analysis works out already for limiting a document (`calculationsOutside`, contract.ts:1629-1640) |
| `nzaxfgg19` | substrate/organisations | officesReadAlike | An answer of every office that was read as this one by an act after a given place. Today `officesReadAlike` gives those of now, `officeReadings` goes from an office whose id one has, `lastOfficeAct` says only that something moved (contract.ts:689-715, src/office-acts.ts:42-90) | **FLAW TO MEND** | 80 here. **A new contract item: paper, short.** Shows and hides nothing. Its user is slice/case-checks `isTurned` (Port's, on 1240 alone; another 20 lines), and slice/determinations may: agree it with Port, and land this half first |
| `nk11dd1v5` | substrate/analysis | CalculationKind | A screen that freezes a duty's acts, says what makes two alike and shows those that ended otherwise, with the words of the columns. The recipes it misses are built (substrate/like-cases contract.ts:246-274, 1271); the uses of a power have their screens on 1252 | **WAITS.** What is left is unit 5d, step 4 of the duties, which the handover puts after the first walk (part C). Yet it is entered as a flaw, and item 1255's rule is that a flaw never waits: **Arch should say so, or turn it into a requirement** | It breaks nothing that a page promises. ui/subjects, edge/words, not substrate/analysis |

## kernel

| Id | Package | Kind, key | Asked, beside what the code does | Verdict | Size; paper; others with it |
|---|---|---|---|---|---|
| `nc7049k92` | kernel/credentials | contract, AwayCredentials | The comment names slice/case-preparation among those who look for a member away. contract.ts:252-277 names three, and not it | **SMALL CHANGE** | 5 lines of comment; no paper, no test |
| `nrevdhwvp` | kernel/credentials | requirement, fxg4qc | Two more exceptions to a run's starting at a member's act: copying out a scanned page with a table, and looking through limited material. Only exploring is here (contract.ts:1033-1059). The look (item 1161) goes by no run of this package (slice/ai-use src/look.ts:31, slice/assistant `limitedLooker`) | **WAITS** for the copying out: AIs that read poor pages, a design first, after the walk | The old title at nine places could go with `nc7049k92`, and the head may say that a look isn't a run. Also slice/assistant, slice/standing, fleet/agent |
| `nvda4j8r5` | kernel/members | requirement, y830vm | An administrator says whether pages with a table are read by AIs too. It holds no such setting, as it holds none of the others: each stands in its own package | **WAITS**, the same design | Perhaps nothing here in the end. Also slice/ai-use, ai-accounts, ai-catalog, ui/settings |
| `nd8q50g4p` | kernel/work | requirement, hq0m7w | A poor page is read by AIs of two makers, and a member settles where they differ. Nothing of it exists | **WAITS**, the same design | Only this package has a notice of the entry |
| `n2qxdsb3z` | kernel/work | requirement, b386fv | What was set aside can be taken up later, both acts kept, read apart | **MET ALREADY**: contract.ts:9-29 (the rule), :141-172 (`aside`, `about`, `taken`), :209-224, :407-424, :441-447. **PR 1275** | It was kept open "until 1229 is whole"; what is left of that is in slice/determinations, slice/action-dates and slice/case-drafts, which have notices of their own. Also ui/question, document, subjects, settings, ai, case, slice/action |

## found

| Id | Package | Kind, key | Asked, beside what the code does | Verdict | Size; paper; others with it |
|---|---|---|---|---|---|
| `n45rm6ksy` | found/images | requirement, a6fgd0 | A scanned page that seems to hold a table is read by AIs too. Nothing here tells that a page holds a table, and the entry says that how to tell is still to be tried | **WAITS**: items 1120 and 1122, a design first, after the walk; Arch says who draws it | Also found/reading, fleet/ocr-worker, intake/text, intake/acquisition |
| `n1xepga2c` | found/reading | requirement, a6fgd0 | The rules of when it is read so | **WAITS**, the same | |

## substrate

| Id | Package | Key | Asked, beside what the code does | Verdict | Others with it |
|---|---|---|---|---|---|
| `ns4atxrpp` | analysis | kss8r6 | A workbook in a case is told with the sources its numbers rest on | **MET ALREADY**: contract.ts:1080-1088 (each binding with its input, range, passage cited, and how many cells agree), src/workbooks.ts:1064-1106. **PR 155** (contract), **648** | Port's three stay: slice/case-document, slice/case-facts, tool/case-checker. An earlier list called it Port's notices unit 11; look whether Port wants more of this package before closing |
| `njqbhzm8w` | analysis | m2h4y2 | A binding by the body above, or by reliance, is told with its papers | **IN A BRANCH**, 1240: src/stated.ts `namedIn` | standards, obligations, norm-binding, ui/subjects |
| `nnbgwg4fx` | analysis | 75fk2q | A figure over how a duty's acts stand stays inside | **IN A BRANCH**, 1240: the gate, in slice/case-checks src/calculations.ts:67-69, slice/determinations src/figures.ts:173, slice/filings src/worked-out.ts:64. Nothing is asked of analysis itself, which publishes nothing. **Not in 1240's ids.txt: add it** | Whole only with 1252 (`nccjezva9`) |
| `n82xza9xd` | analysis | ksxyjt | The same sentence in another entry | **IN A BRANCH**, as the one before. Not in ids.txt either | |
| `n825wgym1` | norm-binding | m2h4y2 | The body above, and reliance, bind | **IN A BRANCH**, 1240 | |
| `n0qebwezn` | norm-binding | g6tgnw | "Binds" says so | **IN A BRANCH**, 1240: contract.ts:665 there | |
| `neb1839tv` | norm-binding | 1ghqrf | "Benchmark" says so | **IN A BRANCH**, 1240: contract.ts:592 there | |
| `nhkn2658n` | norm-binding | 5zrp9d | The same in the head of the group | **IN A BRANCH**, 1240 | |
| `nm7gpxe3x` | norm-binding | kbbgga | Laws passed and standards adopted hold for the parts too | **IN A BRANCH**, 1240: `isCarried`, src/from-above.ts there | |
| `ne9149c9h` | norm-binding | 3va9ag | An office outside is outside with its parts, unless another way leads up | **IN A BRANCH**, 1240: `outsideOn`, `waysOf`, src/from-above.ts there | ui/subjects `n07cg2425`, policies |
| `nmts5e5jf` | norm-binding | 3j42t4 | That a body should take on a standard is said only as an action | **WAITS**: held to, units 11 and 12 (part C). Nothing sets a standard not taken on beside a body yet | |
| `nvv9ygtc6` | norm-binding | dvv8xn | Such a standard is shown with who issued it and who took it on | **WAITS**, the same | |
| `n1j6g2fpr` | norm-binding | qnyhyj | That it wasn't taken on may be the issue | **WAITS**, the same | |
| `nkvjshza1` | norm-binding | t76grp | It may be what a case is about | **WAITS**, the same | |
| `n9s40my49` | obligations | m2h4y2 | The new title at src/fields.ts:283; its answer comes from norm-binding | **IN A BRANCH**, 1240 | |
| `nxsaqpwv1` | policies | 3va9ag | An office outside a policy is recorded once | **IN A BRANCH**, 1240, in norm-binding; policies itself doesn't change | |
| `nrkfh862f` | policies | eznhp2 | An office that relied on a policy is held to it | **IN A BRANCH**, 1240, as above | |
| `nbgp3tyvg` | policies | nyrt0k | A policy holds for the departments | **IN A BRANCH**, 1240, but policies still cites the old title and says "each binds its issuer" there: contract.ts:91-97, src/start.ts:39-41, test/workers/start.cases.ts:39. Ten lines, none of the branch's | Best put into 1240, or it lands with the group below |
| `n9jd60bfe` | policies | ynygee | Where a policy says whom it covers, that governs | **IN A BRANCH**, 1240: such a passage is recorded by `recordOutside` (norm-binding contract.ts:530 there) | |
| `nkh3tw23z` | standards | m2h4y2 | The new title, and the body above | **IN A BRANCH**, 1240: src/reads.ts there | |
| `nx22y7j76` | standards | q5s1qv | In force for the body's parts too | **IN A BRANCH**, 1240 | |
| `nww5yax62` | standards | qseccr | Which edition was in force also by the body above's adoption | **IN A BRANCH**, 1240: `through`, `part_undetermined` | |
| `nab37t4a6` | standards | xvh2mk | The same in the group's head | **IN A BRANCH**, 1240 | |

## Not ours: found/jurisdictions (Port's)

`nnnrew9xp` (flaw: the closed days of the county, the state and the districts aren't held), `n7qmxmsfq` (flaw: no space for a contract's number; `isSameAct` of found/rule-questions src/acts.ts:9 goes by a form "contract", so without it no two awards are ever told as one), `nef7ra074` and `ny8ssgn1b` (fault reports, just before the first general release). The two flaws are in the way of nobody else's branch; whether they are in hand is for Port to say.

## How to go about it

What is to be built is five flaws and some lines of comment. Four branches with no package in common, all in one joint pull request:

1. **`low-redaction`**: found/redaction. `n29t204p9`, `najfz6f92`. The paper first, read blind.
2. **`low-told`**: substrate/obligations, obligation-forms, analysis. claude/sm-b15-noticed as it stands (`nsqbx2hye`), then `nggepjmh5`, then `nnk499dd7`, by one worker, on one paper. If the third grows, the first two land without it. 1240 changes analysis and one line of obligations as well: whoever lands second takes the other in.
3. **`low-offices`**: substrate/organisations. `nzaxfgg19`. Agreed with Port first, whose `isTurned` uses it after 1240.
4. **`low-words`**: kernel/credentials, substrate/policies. `nc7049k92`, the old titles of fxg4qc, and the ten lines of `nbgp3tyvg` unless 1240 takes them. Comments alone, and yet kernel/credentials runs nearly every suite: only in the joint one.

`nccjezva9` and `ng0zj11r1` stay in 1252, which waits for 1240. If Port's joint one is long in coming, their two commits touch substrate/like-cases beside ui/subjects and edge/words, and could be drawn into the joint pull request by themselves.

At once, with no code: close `n2qxdsb3z` by 1275 and `ns4atxrpp` by 648; add `nnbgwg4fx` and `n82xza9xd` to 1240's ids; ask Arch about `nk11dd1v5` and `nzrmj2ar5`.
