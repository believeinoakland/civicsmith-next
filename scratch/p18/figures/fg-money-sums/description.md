`substrate/money` is cut in two, as Bob approved (`qcy604rqg`, item 770 (c)), and the rule on figures (items 714 and 715) is built in both. What is owed: [`fg-money.md`](https://github.com/believeinoakland/civicsmith-next/blob/claude/fg-money-sums/docs/engineering/slices/port/owed/fg-money.md) and [`fg-money-sums.md`](https://github.com/believeinoakland/civicsmith-next/blob/claude/fg-money-sums/docs/engineering/slices/port/owed/fg-money-sums.md).

## What it does

**`substrate/money`** holds the facts.
- A fact holds its standing (partial, preliminary, final, amended, or undetermined) in its source's words, with the passage. A source that says nothing leaves it undetermined, never final.
- Members say whether facts state one figure or several (`sayWhetherSame`). `statesOf` answers the states of a figure in the order of the sources' own dates, and what may be one payment though nobody has said so. `readFact` and `moneyOf` show both.
- A member's reason that begins with a web address is refused by every act that keeps one, also where a member proposes it or edits it into a proposal.

**`substrate/money-sums`**, above it, holds what comes of taking facts together, with its own contract, tables, consumer and ops.
- One place judges which facts count, and every sum, check and detector goes by it. Two states of one figure are never added together. Two amounts that may be one payment aren't added until a member says; where states differ, a sum waits for a choice, and a detector notices nothing and counts the case as undetermined.
- Amounts of different periods are added only over a period asked for or accepted. One is suggested where it serves, and nothing is divided.
- `reconcile` names a difference of standing, and says which reading is the earlier.
- A detector's run works in slices and goes on at the next firing where it left off.

`app/plane` starts both, `edge/words` has the words, `slice/contradiction` answers as before, and `ui/find`, `ui/subjects` and seven test worlds record a fact with `standing: null` (nobody looked).

## How it was checked

- `pnpm check` passed on `substrate/money`, `substrate/money-sums`, `edge/words` and `app/plane` after `main` was merged in; `app/plane` ran before the last two commits, on web addresses in reasons. The whole repository type-checked after the merge. `ci` runs the rest, among it the tests of the packages whose worlds changed.
- Both packages were read against their contracts by checkers who hadn't seen the account. For `money`, nine findings, seven of them different; for `money-sums`, ten. All were mended, with tests added; one mend is of wording only.
- `src/together.ts` of `money` has, apart from `moneyMoved`, no test of its own there: the cases of `money-sums` on states, checks and detectors prove it.
- The quicker `statesOf` gave the same groups as asking pair by pair: 260 random facts, 92 acts, 400 random subsets. 10,000 payments with one detector took two firings (7.3 s and 5.3 s).

## Contract changes, and who must act

- `substrate/money`: 39 items left for `substrate/money-sums` -> none: their users took them from there in 762, and `edge/words` follows here.
- `substrate/money` `MoneyFact`, `FactListed`, `FactRead`, `FactLabel` -> `ui/subjects`: show the standing, the other states and what may be one payment (`claude/fg-money-shown`).
- `substrate/money` `MoneyFact` -> `slice/export`: render the standing with its words.
- `substrate/money` `statesOf` -> `slice/contradiction`, `substrate/analysis`: ask it whether two facts are one figure.
- `substrate/money` `AdoptedBinding`, `BoundRow` -> `substrate/datasets`: give a table's standing, a row's, and the date of its source (`claude/fg-money-worlds`).
- `substrate/money` `proposeToMoney` -> none: it refuses `text_malformed` too, whose words are here.
- `substrate/money` `MoneyStart` -> none now: `scheduler` and `contribute` may be left out, and the 19 worlds drop them with `claude/fg-money-worlds`.
- `substrate/money-sums` `Summable`, `Reconciled`, `AmountCheck`, `contractChecks` -> `ui/subjects`: show what is waited for, the choice, the period suggested and what was left out (`claude/fg-money-shown`).
- `substrate/money-sums` `ReconcileDimension` -> `slice/contradiction`: tell how settled each side is, at its own job.
- `substrate/money-sums` `contractMoneyReader` -> `substrate/contracts`: take the choice along to its two reads (`claude/fg-money-worlds`).
- `substrate/money-sums` `CheckParameter`, `CitesAsked`, `stateCheckParameter`, `defineDetector`, `AmountCheckUndetermined` -> none: `cites` may be `null`, and there are the new code `nothing_counts` and one more refusal; all have their words.

`canon merged --dry-run` names these eight notices and no other.

## Technical decisions

As the text of an item of harvest map §6 (a session, under Bob's delegation; readings, none of it Bob's words):

> **How money facts are held and counted, now that `substrate/money` is two** (25 December 2026; for items 714, 715 and 770 (c)). *In `money`:* (1) *Reading:* what two facts concern tells them apart only where each names something that the other, naming some, doesn't. *Tradeoff:* a member is asked somewhat oftener. (2) A fact resting on another takes no standing from it. (3) An older act on two facts holds where a later one that said more was parted. (4) A figure split over two pages may have a state told twice, where a member parts it in between. *In `money-sums`:* (5) Two facts that may be one payment stop a sum only where both are in it, by any state or by what an adjustment adjusts. (6) A detector over single facts notices each of two such, since nothing is added. *Tradeoff:* two hints may tell of one payment. (7) Two periods that can't be told to be the same leave a sum undetermined. *Tradeoff:* more sums wait. (8) A state chosen by itself whose base isn't counted leaves its figure out. (9) A fiscal year is suggested only where the labels name one body, or none. (10) A run evaluates for up to 3 s a firing. *Tradeoff:* until it ends, a project may see results of the last run beside new ones. *In both:* (11) *Reading:* a member's own word in place of a passage is the reason of its act, and may not begin with a web address (`pv4be6`, item 790); so is a reason they propose. The assistant's own is taken.

## Left open

- No screen offers the choice, the period or "one or two" yet. Until `claude/fg-money-shown`, `ui/subjects` says why a check is undetermined and offers nothing to do about it.
- Until `claude/fg-money-worlds`, `substrate/datasets` gives no table's standing, so a fact read from a table reads undetermined.
- The test of `slice/restore` doesn't list `substrate/money-sums`.
- For the canon, after the landing: `nj9e72` says that this isn't built.

**Questions for Bob:** none.

**Known faults:** none.

## Notices

**Closed by this pull request,** each read:
- `nzc6x7mf5` and `nyps14279`, flaws: mended.
- `n43dzpdyh`, `n4xxr2m4m`, `n532rdwbh`, `naqnf57ex`, `ngz3jr6be`, `nhjsz7z7t`, `nhrzwvrfq`, `njtvb6013`, `nnnyqjjdc`, `nyegd1jvc`, `nz8g80ceq`, `n14t40wmy`, `n1t7s6dg0`, `n21gtft5q`, `n30564cdd`, `nge3j8k0e`, `nk8rfxazz`, `n60g49h67`, `nn9f6q2k8`, `ngz58rq3z`: built. Of `nhjsz7z7t`, this package adds up only; the last, the average and the other ways are `substrate/analysis`' (`n22qs9hxv`).
- `n0c2es38f`: the package is what its entry says. `nj7ym24xh`: asks nothing of the code; its entry is reworded afterwards.

**Left open, on what this branch doesn't touch** (item 533):
- `slice/contradiction`: `n0febwv3y`, `np4yqcjs2`, `n8r6sp0a0`, `n2atpcpzj`, `n0fcppb25`, `nc85fdcgd`, `nqn2wz9ev`, `n3qjgaqkj`, `nmvekp1jh`, `nvp06gxkf`, `nwaqt42ed`, `necg8rna7`. They wait for its own job in wave 9; here it only keeps its answers as they were.
- `substrate/analysis`: `n1tmjnj7r`, `n22qs9hxv`, `n2aj3pv7k`, `n3dra1fha`, `n55ydjba9`, `n6vd69n9m`, `n9499rgwc`, `nctrnjjx9`, `ned1hek6p`, `nkhd9k4wh`, `nsjfrhsxx`, `ntjh76kjx`, `nyxsj5w4z`, `n2wrjj1pq`, `nbfjwbfsj`, `nnzf6pbyj`, `nttt31fzc`. The rule for calculations is `claude/fg-analysis`; here only a test's world changed.
- `ui/find`: `n8069cb71`, `ny06faz37`: on public registers; here one field of a money fact was added.
- `slice/export`: `n7gkjtvqd`: on its own reasons; only a test's world changed here.
- `slice/inquiry`: `nwzbapbnm`, `nwn652cc4`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `npgfr9p8z`, `np5jffa8d`, `naadn3r54`, `na4266p6x`, `nafkzvvdn`, `nwcd1neqz`, `njp3pch5p`, `nd8ap6bdj`: only a test changed here; its notices wait for its family, in wave 8.
- `substrate/datasets`: `n2kv4he5b`: its own reasons; only a test's world changed here.
- `substrate/obligations`: `n6x31f2qa`, `nrh3zb8ea`, `n6mw5wwy0`, `nm1cw6qp9`: its own reasons and its cut; only a test's world changed here.
- `substrate/organisations`: `nps1w313k`, `n4abmhts1`: only a test's world changed here.
- Packages that `app/plane` starts, `edge/words` words or these two use, none changed here; each notice is on that package's own acts, and none bears on money: `substrate/entities` `nwky52gwc`, `ndh5n0xm9`; `substrate/time` `npj26shyn`, `n4ekap81t`; `found/jurisdictions` `nmvd3eyt2`; `slice/public-read` `nkj0kn8ec`; `tool/case-checker` `nht6agymd`; `intake/acquisition` `n49q578sx`; `intake/file-safety` `n3dq9nmbv`; `intake/gathering` `nrwahawp8`; `intake/interpretation` `n16etbncm`; `slice/action` `nrc1mh7ag`, `nneeqyyyj`; `slice/case-facts` `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`; `slice/case-judging` `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`; `slice/determinations` `np71q4whx`; `slice/docket` `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nwmx1y059`, `nftkqxdkn`; `slice/filings` `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`; `slice/following` `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `nm7bt8c7x`, `ncayvgnvg`, `n3kk52dev`; `slice/import` `nwyam7e8z`; `slice/network` `nhznt452y`; `slice/publication` `nh4r66rgp`, `nn0bvdwv0`; `slice/registers` `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`; `slice/review-copies` `nzp6r9we3`; `substrate/interest-checks` `n0495kr1t`; `substrate/judgments` `nkknwx6b0`; `substrate/norm-binding` `nrw7nje68`; `substrate/ties` `nnq934nwd`; `slice/projects` `njmekaycm`, `ndqwb1yt1`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5eoGYMVF2A8QHhPiWjN
