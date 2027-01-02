# The upper layers: every open notice of `slice`, `ui`, `app`, `tool` and `dist` that is ours

30 December 2026, about 05:50 UTC, origin/main at b83b603a7. By a worker of Port B #17, by reading alone: nothing run, changed or closed. Paths are under `packages/`, in the notice's own package where none is named. Sizes are guesses of lines, tests among them. "1298" is cf96f9d8c; "the joint" is claude/ui-action (41927ef7d), Port's, with 1240 in it; "1252" is claude/sm-b15-comparison, "1254" is claude/sm-b15-assist-acts.

The canon has 247 open on these layers: 214 on Port's packages (listed at the end, unread) and **33 on ours**: 5 flaws, 3 contract, 25 requirements.

| Verdict | Count | Notices |
|---|---|---|
| MET ALREADY | 0 | |
| IN A BRANCH | 5 | `n5at9k6yv` (1298), `ny9m7gf7q`, `n9f3syks1`, `n07cg2425` (the joint), `nm7053877` (1252) |
| FLAW TO MEND | 1 | `n2455b02g` |
| SMALL CHANGE | 4 | `nv9psjw2c`, `n1k9c6zty`, `nscbtw8kt`, `n9405thrp` |
| WAITS | 23 | 8 for AIs that read poor pages, 6 for the proposed determination, 2 for Arch's tests of AIs, 7 others |

So nearly all of it waits for something that needs a working AI, which the first walk has not. What can be built now is one page, one list and three comments.

## Flaws

| Id | Package | Key | Asked, beside what the code does | Verdict | Size; paper; others with it |
|---|---|---|---|---|---|
| `n2455b02g` | ui/subjects | standard | A member can hold a part of a rule, and choose a part at either end of a relation between laws. No page asks for `hold_norm_portion` (only edge/words src/words/acts.ts and substrate/norms src/declare.ts name it), and `related` gives `path: null` at both ends (src/standard-forms.ts:262, :269 in 1298; `imposed` too, :218). The ops beneath are there: `holdPortion` (substrate/norms contract.ts:852 in 1298), a relation's ends with a path (:948-949) | **FLAW TO MEND** | 350 to 450: a form for a part (its path, its passage), a choice of the part, the new op in src/ops.ts, words. No contract changes; it shows or hides nothing: no paper, one reader. **Not before 1266 step 2** (`nh6e832yy`): until then a member who records that "5(a)" was repealed would still read "5" as in force, which nobody can bring about on a page today. That step's own ways out need this page, so they land together. `screen.standard.moved-provision` changes with it (also shown at ui/matter src/rule.ts:101, Port's: the key stays) |
| `n5at9k6yv` | slice/answer-check | checkAnswer | A day is read only where its number and month stand together, and the number isn't a page's | **IN A BRANCH, 1298**: src/figures.ts there, `LABELED`, `isStated`; test/days.test.ts, new. In its ids.txt | Nothing left. The rule stands twice, here and in found/ai-gate: Arch's |
| `ny9m7gf7q` | slice/docket | HomeDetailsPrinted | On a docket somebody can say where anybody can get a document, and the owner is told who said so before signing | **IN A BRANCH, the joint, whole**: contract.ts:371, src/bars.ts:258, src/held.ts:304 (`publicSaid`); slice/docket-inbox src/stated.ts:52; slice/docket-signing contract.ts:660, :824; ui/case src/docket-stating.ts:329 (stating it), src/docket-sign.ts (`told-public`, before signing) | Closes with the joint. Then Arch folds `6mfsp9`'s last sentence |
| `nn913fa1k` | app/plane | UNASKED | Nine kinds of work can be asked for by nobody (src/asked.ts:367-373) | **WAITS** (handover, E). The untrue comment above `UNASKED` is mended in 1254 (src/asked.ts:386 there), and a tenth kind can be asked for there | Nothing on main is told to a member that isn't so: no page offers it, and no AI works. Only the comment is untrue until 1254 lands. In mid.md with its order. No new asking before that package has 1261's part |
| `nnmmqe64a` | slice/ai-catalog | AskedBy | Protocols in the signed list: added words by model and kind of work, with a version (contract.ts:333-336 has none) | **WAITS**, by Arch's word: once a model is shown to need words of its own | Nothing on main is untrue: no list with such a result is signed. With fleet/agent `n7hc53vkf`. docs/engineering/slices/port/owed/protocols.md |

## slice

| Id | Package | Kind, key | Asked, beside what the code does | Verdict | Others with it |
|---|---|---|---|---|---|
| `nhe1768wy` | ai-accounts | requirement, a77h97 | An administrator says whether scanned pages with a table are read by AIs too. No such setting exists anywhere | **WAITS**: items 1120 and 1122, a design first, after the walk; Arch says who draws it | The eight of "Poor pages" below |
| `n74vj60fc` | ai-accounts | requirement, y830vm | The same power, in the list of an administrator's. src/owners.ts:106 cites it for who sets the team's accounts | **WAITS**, the same | the same |
| `nem2b8k5v`, `ng7pgkhhk` | ai-catalog | requirement, a77h97, y830vm | The same (src/looks.ts:38, src/owners.ts:62) | **WAITS**, the same | the same |
| `nv50mgqc0` | ai-use | requirement, y830vm | The same (src/owners.ts:77). The likeliest home, beside `exploring` and `looksTested` | **WAITS**, the same | the same |
| `n2mq640tc` | answer-check | requirement, edrpre | An AI may propose that a rule was broken or followed, with all the evidence for and against; a member agrees or turns it down. The check withholds every such sentence | **WAITS**: items 1125, 1127, 1158, a design first. Stricter than it need be, never looser | The six of "The proposed determination" |
| `ngr1h6fd5`, `n42rvvxgr`, `nnmkmg5db` | assistant | requirement, fzfabr, jyarfw, 4p2ssf | The same. The other half of jyarfw, that no voice is transcribed (item 1179), is met: nothing here or in ui/ai has one | **WAITS**, the same | the same |
| `nj8veatz0` | assistant | requirement, fxg4qc | Two more exceptions to a run's starting at a member's act. The look into limited material is built (contract.ts:1552, src/looking.ts:210); the copying out of a table isn't, and would pass this package's seam | **WAITS** for that half, with "Poor pages" | Four citations have the old title: contract.ts:479, :628, src/exploring.ts:4, test/workers/asking.cases.ts:102. They go with 1261's next step here, not alone |
| `nxeszkz8f` | assistant | requirement, 581nzs | The assistant gives no opinion of its own (told to it already: fleet/agent src/rules.ts:27-28), and may word the publisher's when asked | **WAITS**: Port's unit 13 decides the form. slice/case-drafts src/model-uses.ts:49-53 lets any run propose "an opinion" today. Needs a working AI | `n49hte2wj` slice/case-drafts, Port's: one worker answers both, and it is Port's |
| `nyecdm7sc` | assistant | requirement, v7pe58 | Before publishing, a second AI of another maker raises doubts. Nothing starts such a run; only its test's form exists (found/ai-gate src/forms.ts:1587) | **WAITS**: only "where the team uses AI", so the walk is whole without it. A design with Port (slice/case-checks, case-preparation, ui/case) | The only notice of v7pe58 |
| `nswf8t7dg` | import-keeping | contract, tool/case-checker `CaseCheck` and three more | A check now says what came of each rule set beside an act (`rules`, tool/case-checker contract.ts:758). src/gaps.ts reads the findings and what is missing, and not `rules` | **WAITS**: until another team's answers are set beside ours (`bcw5xd`). The author says so, the types pass, and no page claims that a rule was checked | Port's joint 36 changes src/findings.ts here |
| `n8aa83yzx` | run-kinds | contract, AssistantStart | A form that sets a standard others took on beside a policy | **WAITS**: held to, unit 12 (handover, E); may need a rule told to AIs that Bob approves | slice/norm-comparisons |
| `nyyzfcek9` | run-kinds | requirement, edrpre | The proposed determination, as `n2mq640tc` (src/kinds.ts:25) | **WAITS**, the same | the same |
| `nv9psjw2c` | standing | contract, StandingStart | The head says it is given what looks for a member away "Like the package that publishes signed cases, and no third" (contract.ts:10). **Untrue on main:** `intake/source-parts` is the other one (contract.ts:132 there; kernel/credentials contract.ts:270-273 in 1298) | **SMALL CHANGE** | 2 lines of comment. On Port's joint 36 slice/case-preparation holds it too: name none by number |
| `n1k9c6zty` | standing | requirement, fxg4qc | Of the four exceptions the one of this package, a member's own standing question, is as it was | **SMALL CHANGE**: the old title at contract.ts:472, src/reading.ts:38, test/workers/reading.cases.ts:355. Asks nothing more here | with `nv9psjw2c` |
| `nscbtw8kt` | use-counts | requirement, rh116q | Two comments say that `groupsOutside` tells a measure of substrate/like-cases by any column of people (contract.ts:49-51, and above `groupsOutside`). How often like cases ended alike isn't given outside by such a column at all (substrate/like-cases contract.ts:110-122) | **SMALL CHANGE**: needn't wait for 9b, since they are comments. Nobody uses the package but edge/words | 4 lines, one package |
| `nd557aecj` | use-counts | requirement, g8fs3a | A count holds no act of a day on which the part of the policy didn't stand, unless a determination names it | **WAITS**: unit 9b. This package takes the acts as given (contract.ts:191); `slice/policy-use`, which would leave them out, doesn't exist, so no such count is told | unit-9b.md still lacks the sentence |

## ui and dist

| Id | Package | Kind, key | Asked, beside what the code does | Verdict | Others with it |
|---|---|---|---|---|---|
| `nbb07ee9z` | ui/ai | requirement, a77h97 | The setting for scanned tables on "AI providers" | **WAITS**: "Poor pages" | |
| `nqn23z0zv` | ui/ai | requirement, jyarfw | The panel shows an AI's proposal that a rule was broken, marked as one. No voice: met | **WAITS**: "The proposed determination" | |
| `nkx9dahxw` | ui/settings | requirement, y830vm | The power over scanned tables. src/bias-seen.ts:157 cites it for bias sets alone, and `a77h97` puts the setting on ui/ai's page | **WAITS** with the others; likely nothing here in the end | |
| `n9f3syks1` | ui/subjects | requirement, m2h4y2 | A rule's page says that what binds a body holds for its departments | **IN A BRANCH, the joint**: src/standard.ts:691-696, :738 (`screen.standard.binds-parts`). notices.md of b14-binds had it unmet; it was mended since | In 1240's ids.txt |
| `n07cg2425` | ui/subjects | requirement, 3va9ag | An office outside is recorded once, for which kinds, and what binds goes by it | **IN A BRANCH, the joint**: src/standard-outside.ts, substrate/norm-binding src/from-above.ts there | In 1240's ids.txt |
| `nm7053877` | ui/subjects | requirement, x6e7zq | "Compare these acts": what counts before the result, no order by share, nothing says that a figure may leave | **IN A BRANCH, 1252**: src/calculation-measure.ts, src/calculation-behind.ts, `screen.calculation.team-acts` | In its ids.txt |
| `n9405thrp` | ui/subjects | requirement, b386fv | What was set aside can be taken up later. Beneath it can (substrate/analysis-proposals contract.ts:371-392, `aside`); the page asks for the open ones alone (src/calculation-proposed.ts:84), so one set aside is gone from it. **Its words promise otherwise:** "which can still be taken up later" (`screen.calculation.aside-help`, edge/words src/words/screens.ts:8323), while the project's list rightly says "These can't be taken up on any page yet." The comment at :320 still says "for good" | **SMALL CHANGE**: a line "Set aside: 2" at the foot, with the act, as 1249 has it elsewhere | 150 to 200 with the list's way to it (ui/projects src/aside-kinds.ts:390). Figures (src/money-figures.ts) and rules have the same gap, but nothing proposes those before `nn913fa1k`. It was agreed as Port's part (b14-notices/work.md): **ask Port, and take it** |
| `na7yv3akp` | dist/ai-list | requirement, nyh9e4 | What a reader clears counts as right in a test of an AI (item 1183) | **WAITS, Arch's**: the product takes no reader's word yet (rulings/1183.md, last lines), so a result is only stricter | |
| `n6xr883vv` | dist/ai-scorer | requirement, nyh9e4 | The same (src/score.ts:105) | **WAITS, Arch's** | |

## One entry on several packages

- **Poor pages** (`a77h97`, `y830vm`, `fxg4qc`; items 1120 and 1122), one design and then one worker, lowest first. Below: `n45rm6ksy`, `n1xepga2c`, `nrevdhwvp`, `nvda4j8r5`, `nd8q50g4p`, `n2kq37rra`, `ny64mq0yw`, `nh2b3mcp7`, fleet/agent `n4m3khrpp`. Here: `nv50mgqc0`, `n74vj60fc`, `nhe1768wy`, `nem2b8k5v`, `ng7pgkhhk`, `nj8veatz0`, `nbb07ee9z`, `nkx9dahxw`. The setting stands in one package and is shown on one page: the others close as the design says which.
- **The proposed determination** (`4p2ssf`, `fzfabr`, `jyarfw`, `edrpre`; items 1125, 1127, 1158), one design first, with Port's `slice/determinations`: `n2mq640tc`, `nyyzfcek9`, `nnmkmg5db`, `ngr1h6fd5`, `n42rvvxgr`, `nqn23z0zv`.
- **`y830vm`** has no other work in any of its packages.

## The units I propose

1. **`high-words`**: slice/use-counts (`nscbtw8kt`), then slice/standing (`nv9psjw2c`, `n1k9c6zty`). Some 12 lines of comment, no new case, no paper. Lands with whatever next runs these two; free now.
2. **`aside-calculations`**: ui/subjects, ui/projects, edge/words (`n9405thrp`). 150 to 200 lines. Port says yes first; 1252 changes the same page of ui/subjects, so on top of it.
3. **`rule-parts`**: ui/subjects, edge/words (`n2455b02g`). 350 to 450 lines. After 1298 and the joint are on main (both change src/standard.ts or standard-forms.ts), by the worker of 1266 step 2 or right behind, and never before that step.

Two and three open ui/subjects and edge/words: one after the other, or one branch.

**With merges, no code:** 1298 closes `n5at9k6yv`; the joint closes `ny9m7gf7q`, `n9f3syks1`, `n07cg2425`; 1252 closes `nm7053877`; 1254 mends the comment in app/plane.

**After the walk, a design first:** poor pages; the proposed determination; the second AI's doubts (`nyecdm7sc`, with Port); then 9b (`nd557aecj`), unit 12 (`n8aa83yzx`), the askings (`nn913fa1k`), protocols (`nnmmqe64a`).

## Not true on main now

- slice/standing contract.ts:10, "and no third" (unit 1); slice/use-counts contract.ts:49-51 (unit 1); app/plane src/asked.ts:366, "a run is started for directly" (1254): comments alone, nobody is shown them.
- **Shown to members:** "can still be taken up later" of a calculation's suggestion (unit 2). The same words stand on some twenty acts (edge/words src/words/acts.ts:96 and on), and 1249 has it that most other kinds can't be taken up on any page yet. The program can, no page does; it takes an AI's suggestion to meet it.

- **Seen by the way:** 1298 brings slice/assistant contract.ts from 99,995 to 102,235 bytes, past the 100,000 of BUILDERS.md rule 1. No check stops it; the next change there (1261, `nj8veatz0`) needs a cut or a split.

## Port's, unread

| Package | Count | Ids |
|---|---|---|
| slice/action | 14 | `n2s83eknv` `n3c1jve9a` `n3pejc0ca` `n4cc3g31g` `n4f2f7p6f` `n8a0z9sch` `n9s2mw40m` `njn704dwx` `nm4nrhpsh` `n0hjgytm7` `nxj8048vm` `nxf26e081` `n7wa04dfy` `ntj47tvbf` |
| slice/action-dates | 7 | `ncsyx5jcb` `n6avepr8k` `nhha4ejby` `nstdvekpm` `nzmw3d09e` `n7jtqhner` `n816kt1ft` |
| slice/action-keeping | 13 | `n00wwetn2` `n03cenbwc` `n0f1sa5dd` `n3a1at4cm` `n683vhfpe` `nckbrjnmb` `ndx460p7h` `nfkqp460h` `nxmyx7ccm` `nyk1nzg2j` `n2qnxqy8x` `nk1d7wc3b` `nejpv96sn` |
| slice/case-check-forms | 8 | `nxybmh8nq` `nxnzp31ck` `nmwff5egd` `n0p9zqa7s` `ngtdbhcp6` `nd82hyj02` `nkskg9gkg` `nfa9pdvg8` |
| slice/case-checks | 28 | `nv691neya` `n56bnm5wb` `nf8zpwcbh` `njtb640mn` `n7w54kcyf` `nsfajy57q` `nthppr2g9` `ntg62x554` `n88tsgtw8` `n9hvjxp3x` `nfrfg4ea4` `nyskmdyhp` `n0kpky5dx` `n8hch75c9` `n0jw4waws` `n4strafn9` `n65asyv7n` `nf72d892s` `nyhxxw9bq` `ndc21mhmk` `nhewtg4q9` `nkp073y4d` `nn6p5zymg` `ny98cshqq` `n9dkg80dg` `n6swc2pq4` `n3sc9h6sa` `nev2dsfch` |
| slice/case-document | 19 | `nnkpxzfxq` `ntsmyr4nb` `n64fyceaa` `nnc3q5gy2` `nc60mx8fw` `n0tsxy8q2` `n5twgh7vm` `nnhme5j55` `na6fe7ndr` `nr5q4babn` `njdw5q2yp` `nwttc6esm` `nwr5mm2e9` `nrtk4xzqd` `nkxs3prpn` `nwkghgbvj` `nc2rz2qs7` `np8wrzgqb` `nzwb5adn8` |
| slice/case-drafts | 13 | `n6jhdh6b4` `n7ph0q3zt` `n9zfxmerb` `nnjbgs8dw` `nwnyhrw3f` `n49hte2wj` `n3erdvf0q` `n465cntak` `nbtxebhr0` `nqp19bajw` `nxtdrgd1x` `np51jcfcc` `neeqbgg9j` |
| slice/case-evidence | 14 | `nb8dm1wjw` `ncr8x6359` `nh8vhpbne` `n7jbxzpjs` `nt50gmejz` `n2vmvxqx3` `n9qwg9xve` `n25w2cgr4` `n72aegsxs` `nnztek7rx` `nf5rvzgff` `nn727yxjg` `nhcqk4net` `npghdpn5m` |
| slice/case-facts | 6 | `nb76wtw12` `nr4zh5mxr` `n2zs3bekq` `nhsakghce` `njvsxkn6w` `n3y4w6wx0` |
| slice/case-judging | 18 | `n8razm03h` `nf2fqb2tv` `nathpbgj4` `nkezz5pes` `nb556bzws` `ntzkmesay` `np7rq7v6n` `nm4m1wzc7` `naapy77a0` `nx4asg9kz` `nqsmhc4sx` `nz080tekg` `nn4d6kwec` `nv0t7k1dz` `n9afd50dk` `n4kn323g6` `n4qv1da9m` `ncb83az69` |
| slice/case-preparation | 19 | `ngvqkt6py` `nk2b8zshh` `nsqz7c64f` `nt6bfv3kc` `nbg32f7qk` `ny62jzm3r` `n96bk01e8` `ntmp672nq` `n0694nm29` `n75yfta4w` `njacmge93` `ntp99vtzx` `n16kgeqdc` `n1xykp2kn` `n1qwbcdry` `n4v8pdg3n` `n0d3vm2jy` `n30k1y17a` `n41yxy1yz` |
| slice/case-signing | 8 | `n3gjw62td` `nesq20sf9` `npjh2vqbm` `nqcm91cz4` `n3rj1rahw` `naeq9p6v8` `nmvnje1z7` `nt3m7c9rt` |
| slice/determinations | 5 | `nmch2mazq` `nbewb9am4` `nsf5b1t4j` `nj3n33ng8` `n38vdrv8e` |
| slice/norm-answers | 2 | `n98e54kzd` `nhqchj493` |
| slice/review-copies | 1 | `nh1tqc6a0` |
| slice/success-records | 4 | `n0m2dvfqg` `natt9wj3h` `nks0t6wat` `ntw2wh33p` |
| tool/case-checker | 3 | `nfz6j3zec` `nt4p05vxz` `n34ngspv6` |
| ui/action | 6 | `n5w88mr6x` `nv120jh7x` `nkwt7qdap` `nnz21vspy` `n17t11jda` `n66sn2186` |
| ui/case | 20 | `n817c8gtv` `nf9dk4rrp` `nytgv3wzn` `nq9wc6kn1` `n9qkjtdmk` `n2fg3tvxe` `n48ej0jmx` `nhgkhejbg` `n4tsh6yh6` `nhb9ja7tv` `nme2dn68p` `nns0mdpkc` `naqyr4e4f` `nv2p0h4gr` `n5sj7p4ke` `nt8vtrs63` `ny66qm0q0` `nk0a9na2m` `n9g671c8d` `nv8y23w3r` |
| ui/matter | 1 | `nrt61pq9r` |
| ui/published | 5 | `n3en6n9g3` `ntvxh3k4d` `n97w1295j` `nw9404zyw` `n650sb7k2` |
