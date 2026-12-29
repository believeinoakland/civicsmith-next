# Civicsmith re-architecture: handoff

> **No test is run unnecessarily.** Bob, 29 December 2026, typed to Arch #30: "WHY are tests STILL being run unnecessarily??? You've been told in every possible way to not run tests unnecessarily." and "What I care about is that it stop - to the point that when I ask in the future whether tests are being run unnecessarily that truthful answer must always be: NO."
>
> Tests run only through the record. Since pull request 1224 a hook refuses every way round it: one file goes by `pnpm -w once test/x.test.ts` in the package's folder, a package by `pnpm check <package>`, and never both on the same code, since `check` runs again what passed by `once`. No run "to be sure", none on `main` or beside it to compare, none after a merge of `main` for code that didn't change: `ci` does that. `main` is taken in before the first test run and before `ci` starts, not after. A failed test isn't run again on the same code before its cause is found. A reader reads. `BOB_ASKED_FOR` is set only for a run that Bob asked for in his own words. `runs/worker.md` says it to every worker, at its head.

As of 29 December 2026, 19:40 UTC, by Port #32 (`session_012hdw2U9quhnYXN5Hy7uDbu`, depth 26), for **Port #33**. **This is one page, replaced whole each time;** never add a second "Now" section. It carries where the work stands and the queue, and no rule of process (488).

**Bob's word for the work,** typed to Port #30 on 29 December 2026, 02:27 UTC: "Under the guidelines provided in your last prompt, continue Civicsmith development, including the porting process and addressing the many notices that have built up since the last Port session ran." What it covers: item [1160](rulings/1160.md). Questions go into the viewer, and the work that doesn't hang on one goes on (item [1138](rulings/1138.md)).

**Everything needed is on GitHub:** the branches named here, and the notes on `claude/p32-scratch`: `runs/` below is its folder `scratch/p32/runs/`, `units/` is `scratch/p32/units/units/`. What happened, newest last: `runs/todo-p32.md` (hours UTC); where it is newer than this page it governs. Read each head again with `git ls-remote origin 'refs/heads/claude/*'`. A path under `/home/user` or `/tmp` in the notes is of a container you can't see.

## First of all: what Bob answered today

He answered `q94ddrd3g` in the canon viewer at 18:59:54 UTC, in his own words: "If the original document included personalized information about people was public then there's no justification for hiding that information in a published case." It is item [1207](rulings/1207.md). Arch read out of it: a document that was **public** goes into a case uncovered, names and facts alike; a list of private persons by race or the like that was **not public** can't leave with a case or a review copy; the case's own words stay bound by items [1180](rulings/1180.md) and [1185](rulings/1185.md). The readings were put to him as `qwxnxsvcd` on `6mfsp9`, and he answered there at 19:24:36 UTC (item [1216](rulings/1216.md)): "A: agreed - there's no need for our arguments in the case to include that private information, even if that information is included in other documents that are included with the case. B: There's no justification for faces in a public photo to be obscured. C: agreed D: agreed, though a member's confirmation isn't necessary E: agreed". As Arch reads it:

- **A.** Settled apart, item [1218](rulings/1218.md): Bob in Arch's chat, about 19:29 UTC: "a home address that a public document itself prints may be left in sight in the case's copy of the document." So a document that was public goes out as it is, with addresses, and by Arch's reading telephone numbers, in sight; a member's own marks still cover. A document that wasn't public, and the case's own words, never show them.
- **B.** In a photo that was public nobody's face is covered; the Photos step asks for marks only on photos that weren't public, such as the team's own. A unit of its own, item 1217: its entries are folded (`jbyp51`, `k8jkfx`, `wzpvt6`; pull request 1246), so it is yours, after Y. The label "Faces, plates and camera details removed" isn't true of such a photo and changes with it; camera details are still taken out.
- **C.** A list that wasn't public isn't published: it may be named only as support, with nothing quoted, by a sealed fingerprint.
- **D.** What anybody can open online without signing in, or an archive holds, is public, whoever put it there; nobody is asked. Only for what isn't found so may the member say where anybody can get it; unanswered it counts as not public.
- **E.** The case's own words stay under 1180 and 1185.

So the covering of such lists, that is most of notices unit 10, falls away, and the copy written anew (item 1205) with it.

## What is open

Each pull request: `gh api repos/believeinoakland/civicsmith-next/pulls/<number> --jq '"\(.state) \(.merged_at) \(.head.sha)"'`.

| What you find | What to do |
|---|---|
| **1208,** `claude/br-people-1`, `6badbc74f`: is **X** now (item 1175): only what mends the covering of home addresses, telephone numbers, members' own marks and hidden layers, and the text of a copy | Built; `units/br-people-1/account-x.md`. **Before it merges, somebody new reads** `682291434` (the lists out, +219 -538) and `4e58b9305` (+101 -17, three leaks), first `mapsBy` and `isAnothers` in `font-cut.ts`, the migration of `look`, and `showsRows`; then what came after. `b36d0b1d5` was read by the writer of X. `ci` on `6badbc74f` must show `case-judging`, `case-check-forms`, `review-copies`, `case-signing`, `case-preparation`, `success-records`, `tool/case-checker`, `ui/case` and `app/plane`: they weren't run on it before. Then `runs/merge26.sh 1208 nymfre95t`, that one alone: the other 13 of `ids.txt` stay open for Y |
| **1242,** `claude/small-p32-3`: a date says that a provision ended, not the whole law | Read. Item 1215. `runs/merge26.sh 1242 ncsqp3t7h` |
| **1239,** `claude/br-route-4`: asked work, part 4, shared with the project (item 1203) | Read twice, all but `3c3b9ffea` (one comment). **Its `ci` is red** (19:21 UTC): `app/plane`, `test/workers/assistant.cases.ts:240`, "a member gives what they asked for to the assistant after a restart", expects no act on the asker's line, and gets `take_asked` and `forward_asked`. The branch also lacks 1238, by which a request can be given to the assistant again, so take `main` in first; then judge whether the test or the code is wrong, and have the mend read. Then `runs/merge26.sh 1239 nn2nkpx03,nzd8hetrz,nn28r0xcz,ng1e526n1,nnb0t148a,nm1krj50h,n9hve0d0t` (`n86caykb0` is no longer open). To fold: `72p2gr`, `8q441g`, `6mjkke`, in its description |
| **`claude/br-route-3`:** asked work, part 3, on the page where it was asked; and that the assistant can be asked again once its run ended (item [1206](rulings/1206.md): `asked_run_ended` of `ui/feed` goes) | Built, `e10dc74c2`, stacked on `claude/br-route-4`; read by nobody but its writer. First one `pnpm check` of the nine folders with no limit under half an hour: no result yet for `ui/question`, `ui/settings`, `ui/subjects`, `edge/words`, the rest of `ui/feed` and `ui/shell`, `app/plane`. Then a blind reading, then the pull request after 1239, with `units/br-route-3/body.md`. To judge: `ui/shell` rests on more packages now, and its contract is 98,690 bytes. Needs an item number. `ui/document` and `ui/case`: `left.md` |
| **`claude/br-act-named`:** unit `act-named` (item [1157](rulings/1157.md)), its half beneath the case | Half built, `5ddacaaad`; it compiles, and nobody but its writer has read it. Design, state and next steps: `docs/engineering/slices/port/owed/act-named.md` on the branch. An act is told now by its kind, day, other party, what it concerned, its number and the larger event, and what is missing is said. First: `slice/success-records` (three cases changed to the new words and not run since), `slice/filings`, `app/plane` and all above through the record; `substrate/time`'s contract is 4 bytes over 100,000. Left: `slice/import-keeping`, the `accepted` arm in `slice/action-keeping`, `eventNamed` in `ui/matter` and `ui/subjects`, tests of `actNamed` over a held record. No notice is closed yet. To judge: a person is told outside the team only as "a person" |
| **`claude/br-10d`:** the owners choose a case's rules | Only begun, `a73dd6556`, not compiled. `units/br-10d/left.md` has the design of the page, the contracts with their gaps, and all 20 open notices of `ui/case` sorted; `rules-seen-draft.md` beside it is a first file. To judge there: `screens-answers.md` §3 is overtaken by items 1095, 1114 and 1156, so owners do choose and take out rules; and the review copy shows no rule at all today. It meets `nwzz8bc5z` |

The order, Arch's: 1245 (the AI modules) is on `main` since 19:34 UTC, so the way is free for 1242, Port B's 1244, 1239 and X, each as it is ready. A merge that is clean on GitHub can still leave out a row of a list that must be complete (`packages/app/plane/src/asked.ts` and the like), or a renamed code: look before each.

**After X, small and each alone:** `njgrz556e` (`ofOccurrence` of `slice/case-evidence`, some 15 lines; the mend is begun on `claude/br-people-2b`), and `516a39275` of that branch (the black over words found in a PDF is as wide as they are, so it tells an address; notice `nam833n7m`).

**Y (item 1204), free to be built,** after X, by A, C and D above: public documents are let through whole, for addresses and telephone numbers as for lists, by one rule in one place; until then X covers everywhere, which is the safe state. What decides that a detail must be covered is `coversOf` in `packages/slice/case-evidence/src/look.ts`, the one place; its answer is kept with each look, so Y's rule must also void looks from before. A review copy's words (`coveredByForm`, `slice/case-checks`) and the docket go apart. See `units/br-people-1/split.md`, Y: `slice/case-evidence` works out `publicElsewhere` already, and that settles it; only what it doesn't find public may a member say of where anybody can get it, on the look they do anyway. A list that wasn't public stands only under a **supporting** finding, named with nothing quoted, by a sealed, keyed fingerprint, and a finding against an office doesn't rest on it alone. `split.md` was written before D: it asks the member more than he wants. The hold's code is the last commit of `claude/br-people-lists`, `5ec5b45c9`.

**Never merged, kept:** `claude/br-people-lists` (1208 with the lists), `claude/br-people-2b` (its last commit doesn't compile; `units/br-people-2b/left.md`; from it `fdfddce7d`, `person_facts`, serves `material-trait`), `claude/br-people-anew` (empty).

## What Port #32 brought

All on 29 December:

| Pull request | What | Item |
|---|---|---|
| 1217, 1234 | what came of an act, and the escalation; successes, and carrying one, a harm put right or a cure into a case (10f, both halves, but for what waits for `ui/action`) | [1188](rulings/1188.md), [1201](rulings/1201.md) |
| 1225 | a member decides on Calculation what is proposed in analysis | [1192](rulings/1192.md) |
| 1227, 1233 | asked work, parts 1 and 2: a request stands in the asker's queue, and the assistant is started on it | [1189](rulings/1189.md), [1200](rulings/1200.md) |
| 1237 | no quotation in a letter stands on the team's own words; exhibits list what still stands | [1202](rulings/1202.md) |
| 1228, 1229 | the test world of `slice/success-records` asks as the program does; a shipped list is judged once | [1193](rulings/1193.md), [1194](rulings/1194.md) |

34 notices were closed as already met (`units/notices/close-now-32.md`). `units/notices/plan-32.md` places every notice that was open at 17:35 UTC and replaces `plan-31.md`; units 19 to 22 there are done or fell away.

## Holds on publishing

No case is published from a copy of the program, and no review link to a case with a list of private persons by race or the like is given to an outsider, until all of these are on `main`:

| Hold | Why |
|---|---|
| **X** (1208, item 1175) | letters of a covered address, hidden text and widths stay in the file; the width of the black over it goes only with `516a39275` (`nam833n7m`) |
| **Y** (item 1204) | a list that wasn't public can leave with a case |
| **Unit `material-trait`** (items [1180](rulings/1180.md), [1185](rulings/1185.md)) | the case's own words can give a person's race or the like though it isn't material |
| **Unit `act-named`,** both halves (item [1157](rulings/1157.md)) | a case can't say which of two like acts it speaks of |
| `nn6p5zymg` (notices unit 12) | a case doesn't say that a cited duty's law had ended, where that points against a claim |
| `njgrz556e` (`slice/case-evidence`) | an end of a law that the owner can't see gives a wrong day |

`n0725y7e7` (a photo marked before members were asked about lists) is to be judged again with item 1217. The rest of part 3a, and the columns of item [1172](rulings/1172.md), fall away for public documents.

## What is left, in order

The numbers 6 to 12 with a letter name units of the rebuild, and "notices unit" those of the plan for the open notices, `units/notices/plan-32.md`, each with its page `unit-<n>.md`: two different lists.

### 1. The main line, one after another

Each opens the case's packages and changes the published form, which is free only until a first case is signed.

| Unit | What to know | Open |
|---|---|---|
| **X, Y,** then `njgrz556e` and `516a39275` | "What is open", above. The paper `case-people-answers.md` on `claude/br-people-2b` was written before item 1207: only what §5 says of the case's own words still serves | see `split.md` |
| **Photos that were public,** item 1217 | B above; the Photos step. Folded, so free after Y | |
| **`material-trait`** | The case's own words, by items 1180 and 1185: §2 and §5 of `case-people-answers.md` on `claude/br-people-2b`, and `fdfddce7d` there. Free: Bob agreed to E above. [`material-trait.md`](../engineering/slices/port/owed/material-trait.md) | 10; more of unit 10's that 1208 was to close, for they carry 1180's text: `units/br-people-1/ids.txt`, less `nymfre95t`. They ask for Y too: close each only when both are met |
| **`act-named`** | Its half beneath the case, above; then what the case takes and prints: `units/br-act-named/left.md`. The first half of `nks0t6wat` is its work, so that notice stands open | 16 |
| **10, part 4** | a name, a title or both (paper, §7). Part 3b, the calculation's table with names covered, fell away with 1207 for public lists | |
| **11,** what a case states is held to evidence | Two workers in turn. New: `n817c8gtv` (`ui/case`), and what `supportOf` of `slice/basis` now gives `ntzkmesay`. The second report in `nv0t7k1dz` is part 4's | 20 |
| **12,** what is left out, and the choice of what goes in | A page of design first, then two workers in turn. New: `nn6p5zymg`. 6b-2 names a *rule* left out; evidence left out is still to do | 64 |
| **13,** facts and opinion, marked and confirmed | After a page of design | 33 |
| **14,** every owner agrees before one signs | After a table of states | 25 |
| **15,** a timestamp held over an archive | `n7jbxzpjs`. A design first; anywhere among 10 to 14 | 1 |

### 2. Beside it, where the packages don't meet

- **Asked work,** `docs/engineering/slices/contracts/asked-work.md`, §11: parts 3 and 4 above. Of part 3, `ui/document` waits until Port B says that its piece 4 is in, and `ui/case` goes with or after 10d. Once part 3 is on `main`, tell Port B: it takes the screen part of its units 7 and 2 in `ui/subjects` then.
- **Notices:** Port B #13 sorted all 407 that were open at 19:25 UTC (the folds of 1246 have raised more since): `claude/port-b13-scratch`, `scratch/port-b13/units/b13-notices/` (`sorted.md`, `units.md`). It found 15 of ours met, listed at the end of `runs/todo-p32.md`: read each whole against the code, then close it by the pull request named there.
- **Found on the way:** nine acts that ask for work have no button (`asked-work.md` §3), and `wizard_script` stands in no row of `WORK_TAKEN`.

Closed or met: notices units 1 to 8 and 16 to 22; of 9 only `nmch2mazq` is left, which waits for the proposed determination. Why others stay open: `units/notices/plan-32.md`, and `units/notices/others.md`.

### 3. The rest of the rebuild

It follows the open notices with no further word from Bob (item [1160](rulings/1160.md), reading 2), and what stands by itself may begin sooner where a place is free and no package is shared.

| Unit | What to know | Waits for |
|---|---|---|
| **10d** the case inside the team: `ui/case` | Begun, see "What is open". The owners choose the rules of a case, each named with its part; until then a case made from the screens states no rule. [`br-6b2.md`](../engineering/slices/port/owed/br-6b2.md), and "For 10d and 10e" in `units/br-10b/left.md`. Closes `nwzz8bc5z`; it owes the work of `nn7cedef0` too, with 6c, though that notice was closed with 1181 | not beside a part of the main line that opens `ui/case` |
| **10f, what is left** | An act that the office undid goes into no case yet (with 6c) | attaching an action, judging a reply and "Start a letter": `ui/action`. `units/br-10f-2/left.md` |
| **6c** the act undone, in the form of a case | It counts as putting the breach right (item [1099](rulings/1099.md)). Closes `ntsmyr4nb`, `nf2fqb2tv`, `n0m2dvfqg` | nothing |
| **12a** the bridge comes out; **12b** the answer's names | `determinations-answers.md` §8, `action-answers.md` §8. 12a also takes out the member's claim and the override of `slice/action` and `slice/action-keeping` (`n8a0z9sch`, `n3a1at4cm`, `nyk1nzg2j`) | 10d, 10f |
| **11** Oakland's four lists, and California's drafts | `units/br-11/left.md`. The check on lists is mended (pull request 1210), and draft 3 goes on. Drafts 4 and 8 are refused still: [`br-6b2-part.md`](../engineering/slices/port/owed/br-6b2-part.md). What the case says of open words: part 2 of [`spirit.md`](../engineering/slices/port/owed/spirit.md) | Oakland's: the City's published code, which the environment can't reach |

Still owed by [`br-10e.md`](../engineering/slices/port/owed/br-10e.md): a question asked for what is missing doesn't lead back to its rule, a listing doesn't tell a withheld outcome from none stated, and no project leads to `/app/matter/new/<project>`. Jobs 3 to 6 of [`repeated-reads.md`](../engineering/slices/port/owed/repeated-reads.md) are made in the units that open their packages.

### 4. Then the chain

Each once the one before is on `main`; **each must take the rebuild in**: where it reads an outcome that a member gave, or lets a member word a breach, it takes Civicsmith's statement.

| | Read first, and settle | Closes |
|---|---|---|
| **The action screens,** `claude/ui-action`, `617d1410d` | `c415b81c4` is unread. From `slice/counsel-packets` as it is on `main`: `nextOf` passes on a theory's `proposal`, and the screens take `removed` and the refusal `words_accuse`. Its themes in `ui/projects` take `wentFrom` of `src/parts.ts` as 1019 has it | `n5w88mr6x`, `nv120jh7x`, `nkwt7qdap`, `nnz21vspy`, `n17t11jda`, `n66sn2186` |
| **The matter screens** | Of unit 10f only what waits for `ui/action` is missing. The plan screen and the team's own rules (part 4 of `claude/ui-matter`, `d797d74c0`) wait for Port B's plans | |
| **The wizards,** `ui/wizards` | Every screen its scripts name comes first. Arch folds `1zf3sf` with it | |
| **The installer** | Not begun | |

**After the installer,** the two features: first the **proposed determination** (items [1125](rulings/1125.md), [1127](rulings/1127.md), and [1158](rulings/1158.md) for that of a law's spirit), then **poor pages and tables read by AIs** (items [1120](rulings/1120.md), [1122](rulings/1122.md)). Each is planned first, and no AI is asked. If a unit before needs one of them, tell Arch.

**After the main chain, before the trial installation** (item [954](rulings/954.md)): [like cases](../engineering/slices/port/owed/like-cases.md), and [what a government is held to](../engineering/slices/port/owed/held-to.md), with `nb76wtw12`, `nnkpxzfxq`, `n8razm03h`, `n3en6n9g3` and the rest of `n72a0thfv`. **Then:** the trial installation and its walks (454, 457); the full development release (457); real AIs (459). **Port B does these four now,** by Arch's word: `slice/use-counts` (item 1211), `substrate/norm-binding` (1212), `slice/obligation-forms` with `substrate/obligations` (1213), `substrate/office-acts` (1214); the rest is still to be shared out.

**Not ours:** `slice/counsel-packets`, `slice/plans`, `slice/plan-replies`, `slice/assistant` and `ui/ai`, `slice/watches` and `ui/document` until its item 1199 is done (Port B's), and the four packages above; the tests of AI models (Arch's). The hold on `found/ai-gate`, `fleet/agent`, `fleet/ai-tester` and two files of `edge/words` is over, since 1245 is in.

**A records worker's:** the pages in `port/owed/` since 1059 aren't taken into [`OWED.md`](../engineering/slices/port/OWED.md) yet.

## For Arch: decisions and texts not numbered or folded yet

Technical, by Port #32, none of it Bob's words. The numbers named here were given by Arch.

| What | Where it stands |
|---|---|
| 1239 (1203): `72p2gr`, `8q441g`, `6mjkke` | its description |
| 1242 (1215): nothing to fold | its description |
| X (1175), Y (1204); 1205 is given up, with nothing built | `units/br-people-1/split.md`; the entries are folded by items 1216 and 1218 |

The decisions of Ports #23 to #29 stand in the rulings up to [1082](rulings/1082.md), and in this page as it was: `git show 2ce60bdff:docs/harvest/HANDOFF.md`, "Decisions that stand".

## What was learned

- **A leak found three times is a shape to change, not to mend again.** In 1208 every leak of the copy's text came of a second program guessing what the first had covered; and then seven readings found traces in the file, one, one, then nine, since a file format keeps more than anybody can list. Ask what the shape costs before the third reading, not after the seventh.
- **A question about how something looks can bring an answer about whether it is wanted at all.** Bob's answer to `q94ddrd3g` took away most of the unit that it was asked for. So a large unit's premise is put to him before it is built, where a ruling of his doesn't settle it plainly.
- **Look at the whole notice before closing it.** `nks0t6wat` held two reports, and the mend met one.
- **A clean merge can be wrong:** 1231 renamed a code that a line of 1233 went by, and git joined them without a word.
- **A reading that finds something is read again by somebody new,** the reader's own mends with it, until one finds nothing. What decides what is published most of all.
- **The permission check refused a merge that held a commit only its writer had read** (pull request 1210). It was right, and the reading then found that the commit mended nothing. A refused merge is left alone, Arch is told, and what nobody read is looked for first.
- **A storage timeout in `ci` was a real cost of the code** (pull request 1215): each firing had become three times as dear. So look for the cause before calling it the machine, and don't quiet it with rests in the test. A test that is only slow beside others on a crowded machine is no fault either: the suites of the case and of `slice/success-records` go one at a time.
- **`pnpm install` without `--frozen-lockfile` cuts `pnpm-lock.yaml`.** Look at that file before a commit. **`ci` runs biome over `CLAUDE.md` files too,** and stops where a new type with codes has no words in `edge/words`.
- **The second session merges as well,** so `main` moves between a green `ci` and the merge: `runs/merge26.sh` takes it in and lets `ci` run again. Start one such run at a time. `edge/words` and `app/plane` meet most often.

## Holds

- **Those on publishing,** above.
- **No AI is asked,** of any provider (item [1135](rulings/1135.md): "So stop testing until the AI tests have themselves been fully tested and debugged, and corrected."). The run that he has said yes to since, item [1208](rulings/1208.md), is Arch's alone.
- **Who says that a rule was broken** (items [990](rulings/990.md), [991](rulings/991.md), [995](rulings/995.md)): the evidence decides, and Civicsmith states what it shows; never a member, and it is never written that Civicsmith or a list decides.
- **The report of a fault** is built just before the first general release (item [1113](rulings/1113.md)).
- **No list is shipped as it stands:** the twelve are drafts that no person has checked ([1049](rulings/1049.md)).
- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)), nor a whole import from a register (item [799](rulings/799.md)).
- **Contracts near the limit of 100,000 bytes,** by `contract.ts` on `main`: `substrate/money` 99,998, `substrate/time` and `intake/capture` 99,993, `slice/contradiction` 99,991, `intake/text` 99,973, `slice/plans` 99,683, `slice/find` 99,519, `substrate/norms` 99,353, `intake/interpretation` 99,507, `slice/project-stances` 98,977, `slice/docket` 97,033; and `slice/case-facts` 95,667 with 1208. Whoever opens one shortens its comments first.
- **Never start** the old runs of workflows (`waveNN-pieces.js`, `six-pieces.js`, `small-p2*`, `wizard-scripts`): they are done.

## With Bob

**No question of any session was open in the viewer** at 19:26 UTC. To look: `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs questions`. That something waits for him is written only with his own words, and where he typed them (item [1160](rulings/1160.md)).

- **Before the trial installation** he is told first (item 1160, reading 4); so before anything of money or accounts.
- **Only he can do:** allow `www.calhr.ca.gov` and `grandjury.acgov.org` in the environment's network settings (item [1104](rulings/1104.md): "As recommended."; then `nnnrew9xp` is a small job); and [`OWED.md`](../engineering/slices/port/OWED.md), "Only Bob can do".
- **Who keeps the rule lists,** that is, who writes, checks and defends them, isn't decided (item [994](rulings/994.md)).
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.
- **Reserved by him:** the browser tool: "shouldn't be listed in the browser stores until I've confirmed that it's ready for general release" (in the viewer, 22 December, item [377](rulings/377.md)). Secret scanning by GitHub: "Extensive experience indicates that no scanning is needed." (to Port #7, 23 December, item [422](rulings/422.md)).

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. Arch alone numbers them, from the pull requests' descriptions; the newest on `main` is 1218; 1175, 1199, 1203 to 1205, 1210 to 1215 and 1217 are given out and have no page yet; the next free one is 1219. Items 1208 and 1209 aren't the pull requests of those numbers |
| What is owed; the job of each open flaw | [`OWED.md`](../engineering/slices/port/OWED.md) and the pages in `port/owed/`; [`faults-now.md`](../engineering/slices/port/faults-now.md), section 8 |
| How a contract, a package and a unit are made | [`RULES.md`](../engineering/slices/contracts/RULES.md); [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **To take the runs over** | From `claude/p32-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p32/` into `S/p18`, but the contents of its `units/` straight into `S/p19`; so the units' notes stand in `S/p19/units/`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/605694678889/scratchpad` by `S`, and `session_012hdw2U9quhnYXN5Hy7uDbu` by your session's id. (3) In `runs/save.sh` change p32 and "Port #32" to your number, and in `runs/worker.md` "Port #32"; begin your own list, `todo-p33.md`. (4) The first paragraph of `runs/later.md`, to which every worker is sent, is written for you: bring it up to `main` where that has moved |
| How a worker is started | With the Agent tool. Its prompt names `runs/worker.md` first, the standing text that binds every worker, then the unit, the worktree, the branch, what to read, what it closes, and what to return |
| The units' notes | `units/br-*/` for the rebuild, `units/notices/` for the notices (`plan-32.md` first): `left.md`, `findings.md`, and `body.md` for the pull request. What Bob's items 1083 to 1129 ask of each unit: `units/rulings-1083-1129.md`. The older chain's are in `six-pieces/<unit>/`, the screens' under `units/screens-*/` |
| `runs/save.sh`, `runs/saveloop.sh`, `runs/push.sh` | `save.sh` pushes the scratch to your branch, of `units/` the `.md` files and little else. `saveloop.sh` runs it every 20 minutes, and `push.sh` with it: start it with `setsid`, again after each restart of the container. `push.sh` pushes your branches' commits that GitHub lacks, but none with an open pull request |
| `runs/merge26.sh <pr> [<ids>]` | Merges by the rule of item 1005, and closes the notices named. Run it in the background; it ends with `MERGED`, `CONFLICT`, `CLOSED` or `CI FAILED`. If the permission check refuses a merge, tell Arch its words and go on with the rest |
| `runs/after.sh <pr waited for> <pr> [<ids>]` | Waits until the first is merged, then runs `merge26.sh` for the second: for a queue of merges, one after the other |
| `runs/cifail.sh <pr>`; `runs/tree.sh <branch without claude/>` | What failed in `ci`; makes a worktree at `/home/user/<name>`, with its packages |
| The limit on whole checks | `runs/pnpm-limit-p24.sh`: copy it to `/root/.local/bin/pnpm`, executable, with the real pnpm in its line `R=` |
| Bob's two private pages | Port state, slug `69a1e05e-cf29-4a3a-99bf-0dfa51148fac`; the AI model map, slug `f4c0fa5b-7363-4d4e-a7f7-437e2b126d91`. How each is updated: `units/pages/left.md`, and [`port-state-notes.md`](port-state-notes.md) |
| Arch, the discussion session | Arch #31, `session_012hdw2R9UFjcKAaPBFqbVLh`, or whom [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) names. It numbers decisions, folds, and orders the merges: ask it for a number for each merge with code, and send one line at each merge with the entries to fold |
| The second session | Port B #13, `session_012hdw2V5FsWT1qzwwK4G9Qq`. Short messages about which files are whose, and what has landed, go straight to it, as Arch asked; all else through Arch |
