# Notices beneath the AI flow and T that would still change a contract item (item 1442)
Port B #36's worker, 2 January 2027, 15:25 UTC, by reading alone: no test, no type check, no notice touched. Code: claude/sm-b36-flow (a64feab00d: S, 1426, piece 2) and claude/br-b2-joint (0e01f1102d). The notices were asked anew from /home/user/sm-b35-s with `canon notices --below <our 17 packages>` (134 stand there; raw/below.txt) and read whole where they would change an item our packages use. Kernel, found, fleet, substrate: Arch's low-notices.md (a8275e6040), not done again. An asterisk marks a guess. Lines are code + cases.

**In short.** FIRST: three notices, all before T; none before pieces 1 or 4a. WITH a piece: three open, and one that piece 2 has built. The rest waits, each with its reason. Apart from notices, three contract changes of T itself belong before pieces 4a to 4c, since `slice/assistant` uses the items.

## 1. FIRST and WITH
| Notice | Package | Item it changes | Which of ours use it | Whose | Size | Advice |
|---|---|---|---|---|---|---|
| `nm7nm01eq` | slice/assistant | `runSeen`: what it promises ("whether a call may see a run" becomes "may see all that it had read"). `ActReader` stays (Arch) | app/plane alone (`assisting.ts:499, 500`) | ours | 30 + 40* | **FIRST, before T's kernel/authority:** once an AI sees its member's hidden projects, the log of looks and a receipt would show a name found there. Put it into the flow's work on slice/assistant, so that the package isn't opened again for it |
| `nv5rba03s` | slice/understanding | `UnderstandingStart`: one slot more | app/plane; the made-up worlds of slice/projects and slice/project-journal (and aspirations) | package: Port's; notice: "ours, after S" | 300 for both* | **FIRST, before T's slice/projects and slice/project-journal:** later, it would open both again for their worlds. By its own text it is due only before a screen joins events: if it is put off, write that down as the reason |
| `nd9mchpzk` | slice/understanding | what the reads of a `Hypothesis` promise of a question it names ("withheld", "untold"); no type* | slice/projects, slice/project-journal use the package, not this item; edge/words and slice/answer-check name the type in tests | the same | in the above | **FIRST, with `nv5rba03s`, in one opening.** T makes the leak larger: more questions will stand in the words of an AI that had read hidden work |
| `nb4kv94qp` | found/ai-jobs | `RecordPaper` (a Word table's row as one line), or its code alone: not settled | slice/assistant (`exchange.ts`, `papers-own.ts`, `pages-beside.ts`, `paper-days.ts`) | ours | 60 + 50* | **WITH piece 4b:** settle the shape on half a page before the flow's types commit (flow4 §10, row 0), and put a field, if any, into it. Arch has it "later: one user", but that one user is the package 4b builds in. If it turns out to be code alone: LATER, before the job is offered |
| `nbdjf6v51`, second half | kernel/authority | what the sight producer and `projectStanding` promise (an open project's work, a limited paper) | all, through `Sight`; `projectStanding`: slice/ai-use, slice/projects, app/plane | ours | in T | **WITH T,** its kernel/authority commit: it is T's own work. First half met by S |
| `nhwz20pm2` | slice/citing | `undecidedAgainst`: by the project's sight and not one owner's. Its text says today "One that no owner may see holds nothing up" | none; slice/case-preparation alone. app/plane holds only its wiring | Port's, both | 60 + 50* | **WITH T** (Arch), as a commit of its own that holds nothing up; at the latest before a first case is published. Ask Port: slice/citing has 1 byte left on B2's head |
| `nxkz54ejr` | slice/assistant (`readRun`), slice/answer-check | `resultWithout`, `SearchedLeft` | slice/assistant, ui/ai | ours | built | **WITH piece 2, built** (c1cd88fae7, slice/answer-check `src/left.ts`). Close it there, once its reader has held it against the notice's second point (lines only "named at first"). Pieces 4b and 1 add to the same form |

## 2. Not notices, but the same rule: T's own items that the flow uses
| Change | Used by | Advice |
|---|---|---|
| kernel/credentials, `RunBearers.issue`: takes whose AI works on the segment | slice/assistant: its contract, `tending.ts:111`, `owed.ts:118` and `:236`, `sending.ts:141` | **FIRST, before 4a.** Three of the four calls are made where no account is being chosen: a run is closed (`owed.ts:118`), an old proposal looked for (`sending.ts:141`), a waiting run judged anew (`tending.ts:111`, before its step is chosen for). So the type needs a word for "nobody's AI". And `takesUp` (`owed.ts:236`) issues one bearer for a stretch, while each step chooses its account anew: where the payer changes, a new bearer is due. Half a page before it is built |
| slice/ai-use, `Chosen`: whose AI it is (by whose list the account serves) | slice/assistant | **WITH 4a's `UseAsked.only`,** one commit. `payer` doesn't tell it: a teammate's lent account counts as the project's AI, and its payer is the teammate. T would else open slice/ai-use again |
| kernel/ops, `CallerRun.of`: the field is there since S. Its comment ends "as none does yet" | nearly everything | **Into S now, if its head may still move:** strike those four words. Untrue once `issue` fills it, and a changed text makes every suite above kernel/ops due again |

## 3. LATER: items that our packages use
| Notice | Package | Item | Ours that use it | Why it can wait |
|---|---|---|---|---|
| `nz1w5k4rj` | found/ai-jobs | `PaperSentence` | slice/assistant | nobody knows the form: the columns' places come from the PDF readers (`nnpt4s11r`). A field that may be missing can be added then |
| `nwjk5fnrp` | found/ai-jobs | `TableRecipe` | edge/words | of the table job, which the flow doesn't touch; before that job is offered |
| `n7hc53vkf`, `nnmmqe64a` | fleet/agent, slice/ai-catalog | `instructionsFor`; `AskedBy`, `ListedForm` | slice/assistant; edge/words, slice/ai-use in tests | protocols.md: needs trials with AIs, and none is asked before Bob says so (1135). An argument more that may be left out |
| `nascd1dx1`, `n1yfy6w9a` | kernel/store | the first `LockedRemoval` by Port's newest design (`HoldAsking` stays), the second `HoldAsking` | `HoldAsking`: slice/assistant, docket-inbox, project-journal, project-stances, projects | Arch's: joint or not. By that design the first touches nothing that ours use, and holds nothing up |
| `nc9pcamq5` | substrate/time | a new item beside `knownBy` | `knownBy`: slice/projects | only before a screen joins events; slice/projects isn't among the packages it names |
| `nwswq7q4f` | substrate/entities | `Entity`, or a new item | `Entity`: slice/find, slice/question-keeping | no design. Arch: as an item of its own, `Entity` unchanged |
| `ngjvy04w3` | slice/looks | `LookAuthority`, or none | slice/assistant reads `Look` | to be mended in ui/case, where the screen asks whoever keeps the act. Say so to Port: a field on `Look` would reach slice/assistant |
| `nn913fa1k` | app/plane, kernel/work | `askForWork`: a sentence loosened | slice/docket-inbox | Arch #46: waits for a page with the button or a job; loosening breaks no caller |
| `nnwp0ts7b`, `nbnk2xxtf` | ui/shell | a part beside `fold`; `AskedRead` to `openAssistant` move out | `fold`: ui/ai, 35 files. The others: none | `fold` itself stays; comes with the same menu on tables (Arch #48), after ui/shell is split |
| `nr48trbre`, `nhgvqx727` | slice/citing, slice/determinations | an act more; `proposeComparison` wider | app/plane's list of tools | for two jobs that the flow doesn't build. ui/ai uses slice/determinations, but not this item |
| `nyb9fd0xk`, `nzj0zw0pn` | substrate/analysis-proposals | `proposeToAnalysis` | app/plane's list of tools | the same, of a table's recipe |
| `n8aa83yzx` | slice/run-kinds | one form or kind of run more | slice/assistant | landing Y: may need a rule told to an AI, which is Bob's (`mhtmea`) |
| Group D: `n2mq640tc`, `nyyzfcek9`, `nv50mgqc0`, `nyecdm7sc`, `nj8veatz0`, `n42rvvxgr`, `nnmkmg5db`, `nbb07ee9z`, `nqn23z0zv`, `n74vj60fc`, `nhe1768wy`, `nem2b8k5v`, `ng7pgkhhk`, `nrevdhwvp` | slice/answer-check, run-kinds, ai-use, assistant, ai-accounts, ai-catalog; ui/ai; kernel/credentials | an AI's proposal that a rule was broken; scanned tables; a second AI's doubts | slice/assistant, run-kinds, ai-use, ui/ai, credentials | changed requirements with no form drawn; each waits for a trial with a real AI. `nrevdhwvp` stands beside `RunBearers`, not on it |
| Port's: `nb37g643z`, `nayna2wx2`, `nh4ty6q9h`, `nv8hqpgxx`, `nehbr2h85`; `nvmz6sak3`, `n375y2e31`, `nv5agv80e` | slice/case-checks, case-check-forms, norm-answers, breach-effects, import; filings | `LateDisclosureCode`, `CannotGo`, `NormStatement`, `outcomeStands`, `acceptedWork`; `Approval`, `OutgoingShown`, `calledOutside` | edge/words and app/plane alone | those two are on top of everything and are opened with each landing anyway; no piece of ours uses these items |

**No item of a contract changes:** `ne6fdbry8` (intake/review: a digest in its own table), `nzqa8jz3w` (slice/contradiction), `ndv3ngsqk` (ui/ai, words; partly met by 1426), `ne7rw81b2` (the tests' world), `nm81ccwwt` (the canon), `ngr1h6fd5`, `ng5jvdxw7`, `n4768pa2p` (slice/assistant: what stands in the canon; see what pieces 4a to 4c leave of each as they close). `nczggf51m` and `nqwevzw4t` are piece 4 itself.

## 4. Closed by the joint anyway
Not checked again; by plan.md, the branches' commits and Arch's list.
- **1426:** `n0h9wmna3`, `nwqfmwbyp`, `n30maq06q`, `n69k9gkve`, `nq3ftmqwz`, `ngmd09t0a`.
- **S:** `nbazc03t2`, `nms45spe3`, `n9b9ksb6t`, `nfwn6cmp2`.
- **P1,** of what our packages import: `nvxzztmsy` (`Pair`), `n8ac9xgrx`, `napz5fc8f`, `n2r9zd00w`, `n7pnp0178`, `nw8en5kxb`.
- **P2,** the same: `njb2cmjg2`, `n5bm7znf6`, `nsnxvxy2k`, `nr9vxjrzq` (slice/litigation-holds), `nmhpetam8`, `nj4qdzjjp`, `n5gevjac4`, `nn8pydjcq`, `n1wxrjd96`, `nepm8s8b6`, `nmt8535jd`, `nwyt7kcwj`, `nvjcmppzf`, `ndjfacggf`, `nbyssmsw0`, `nrw0313j3`, `n8r27qm4s`, `ngpwsg44a`.
- **B2:** `nke4mfxxc` and `ng6mjddhk` (slice/filings), both built on br-b2-joint though plan.md had the one not at all and the other as left open.

So the flow's packages with Port's items beneath them, as slice/assistant (`Pair`, litigation-holds), are true on main only with P1 and P2, as Arch has it.

## 5. The commits, from the bottom up
1. **kernel/ops,** in S or the joint: the four words of `CallerRun.of`. Only if S's head may still move.
2. **kernel/credentials:** `RunBearers.issue` takes whose AI; slice/assistant's four calls with it.
3. **The flow's types, one commit** (flow4 §10 row 0, with read-on §3): found/ai-jobs (4b, 4c, and `RecordPaper` if `nb4kv94qp` needs a field), slice/ai-use (`UseAsked.only`, `Chosen`'s whose AI), slice/answer-check (`notWhole`, `stronger`), slice/run-kinds (`ReadOn`, with `settled` for 4c), slice/assistant (`AssistantStart.stronger`, `RunQuoted.most`).
4. **Code of the flow:** found/ai-jobs; slice/ai-use; slice/answer-check; slice/assistant, piece 1, then 4a and 4b, and in the same opening `runSeen` (`nm7nm01eq`); ui/ai and edge/words; last 4c. app/plane with `AssistantStart.stronger`.
5. **slice/understanding,** once P1, P2, S and B2 are on main: `nv5rba03s` and `nd9mchpzk`, with the four worlds and app/plane's line. May go beside 2 to 4, since no piece of the flow uses its changed items. Needs Port's word.
6. **T,** in this order: the owners' notice, then kernel/authority (`nbdjf6v51`); slice/project-stances, find, question-keeping, docket-inbox; slice/projects and project-journal; slice/network; slice/assistant (`withOthers`; the new payer's sight); edge/words, app/plane last.
7. **Beside T,** by Port or with Port's word: slice/citing and slice/case-preparation (`nhwz20pm2`).

**Not settled by reading:** whether `nd9mchpzk` needs a type; whether a step's account can change under one bearer, as it looks (step 2); whether S's head may still move.
