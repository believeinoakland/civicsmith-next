# What a government is held to: its policies, and standards it never took on

From which a port builds items [957](../../../../harvest/rulings/957.md), [961](../../../../harvest/rulings/961.md) and [959](../../../../harvest/rulings/959.md), with [the comparison of like cases](like-cases.md), whose units 1 to 6 these follow: after the main chain, before the trial installation. Notice `n72a0thfv` (`binds`). Read in the contracts and code of `main` on 27 December 2026; nothing was run. Names of new things are proposals.

**What a member gets.** A city's policies, the laws it passed and the standards it adopted count as binding on its departments without anybody recording it. They record once that an independent office is outside it, and that an office relied on it. They conclude that a policy was used unevenly, or that what a body does falls short of a standard others have taken on, and the case says which of the two it is. Asked, the assistant finds such standards.

**Canon:** `nyrt0k`, `ynygee`, `3va9ag`, `eznhp2`, `kbbgga`, `m2h4y2`, `qseccr`, `wbsmnh`, `9bf6xc`, `t780te`, `xq8p37`, `nh6ewp`; `t76grp`, `dvv8xn`, `3j42t4`, `4fw5gj`, `zwf0z5`. **Never:** "unlawful" for a broken policy (`98nbyw`); "breach" against a benchmark (`sdy0jj`, `v1158f`); a cause without evidence; "knew" (`2jtrhx`).

## What stands, and what is missing

- `binds` (`substrate/norm-binding`) counts the issuer by its own id alone. Which body is part of which is held as `part_of` lines (`linesConcerning`, `linesAboveMark`, `substrate/organisations`), which it doesn't read. It may: neither depends on the other, and organisations needs no change.
- `BindingBasis` is read by name in `substrate/analysis` (`bindingRests`), `slice/case-checks` (`cited.ts`) and `slice/success-records` (`said.ts`). A new way of binding that they don't know would be worded wrongly, or shown to somebody who may not see the line it rests on. So the answer changes together with all of them.
- An office's answer (`OfficeAnswer`, `slice/basis`) has what it had to do, that the member says it applied, and what it did. The first is refused where it is empty or didn't apply (`office_duty_unnamed`), and where it doesn't bind the office (`office_duty_benchmark`). The two more kinds come beside it.
- A finding against an office must name what the office is measured against: a rule or duty that applied, its uneven use of a policy, or a standard it hasn't taken on (`wbsmnh`; Bob, item [976](../../../../harvest/rulings/976.md)). A yes that names nothing is refused, and `none_cited` is out ([`fl25-e.md`](fl25-e.md)). Until units 9 and 10, a finding that has only one of the last two can't be stated against an office.
- Who has adopted a standard elsewhere can be recorded (`recordAdoption`, for any body). That a body was sent or turned down a standard is at most an event, tied to no standard. Nothing sets a policy's provision beside a standard's.

## What each package must hold, answer or show

| Package (contract, of 100,000 bytes) | What |
|---|---|
| `substrate/norm-binding` (41,891) | **Two records,** by a member, each with its passage: *outside* (an office; one policy, law or adopted standard, or all of a body's), and *reliance* (an office, a policy, the decision as an event). Both withdrawn, listed, expunged and fed as an adoption is. **Two grounds** in `binds`: part, on that day, of a body that issued the norm, where it is a policy or a law, or that adopted it, through any number of `part_of` lines, each named; and reliance, of policies alone, for the whole time the version was in force. Never of a court's decision, nor by an imposition on the body above. A line whose dates don't settle the day gives `undetermined`; no line, as now. A text's own words on whom it covers are recorded as *outside*, with that passage. `bindingTurnsOn` names the lines too |
| `substrate/standards` (15,582) | Which edition was in force for a department is answered from the adoptions of the bodies it is part of too, by a read that norm-binding gives, so that the lines are walked in one place |
| `slice/determinations` (90,987) | Hears that a line moved by `linesAboveMark`, as it hears of adoptions, so that a determination is looked at again. In code; its contract has no room for more than a line |
| `slice/basis` (54,454), `slice/citing` (90,827) | **Two more kinds of criteria** beside a duty, and with it the only three: *uneven use,* whose legs are the policy and the measure; and *compared with,* whose leg is a standard or policy that is a benchmark for the office. `office_duty_benchmark` stays, and its words offer the second. Citing takes the kinds from basis, and adds nothing else |
| `slice/case-facts` (79,592), `slice/case-document` (74,949), `slice/case-judging` (62,929), `slice/case-checks` (98,997), `tool/case-checker` (64,920) | The page says which kind it is. Uneven use: of how many acts Civicsmith states that the policy was followed, of how many that it wasn't, how many can't be told, out of how many, what the ones left out share; it is refused without the count of all. Compared with: "not binding on", who issued it, and each who has taken it on, with its citation; "widely accepted" is refused where none is cited. `case-checks` in code alone |
| `slice/norm-comparisons`, new, above norm-binding, norms and time | **One comparison:** a provision of a standard or policy; beside it the body's own policy, or what it did; where they differ, in a member's words; the events by which it was sent, shown or turned down; what is documented to have followed. It holds no verdict and no measure of importance. The assistant proposes one; a member takes it up |
| `ui/subjects` (6,824), `ui/question` (1,495), `ui/published` (2,892) | On the page of a policy or standard: the two records, and *Compare with what a body has.* On a question: the two kinds of criteria. In a published case: both, in plain words |
| `slice/run-kinds` (16,648), `app/plane` | The assistant's part, asked from a question or a project: search what is held, then the web; ask for a capture; propose the standard, the comparison, or a question. The tool is given by `app/plane`, so `slice/assistant` (89,999 on its branch) keeps its contract. It waits for the bar on investigating (`gws219`) only where it does more than answer |

`substrate/organisations`, `substrate/norms` and `substrate/analysis` get no new contract item. The new package needs a key in the canon.

## Units, in order

7. **The two records:** `substrate/norm-binding`, `ui/subjects`, `edge/words`, `app/plane`. They are listed, and `binds` answers as before.
8. **What they do:** `substrate/norm-binding`, `substrate/analysis`, `slice/case-checks`, `slice/success-records`, `slice/determinations`. Closes `n72a0thfv`. Before unit 6. Right after it, by itself: `substrate/standards`.
9. **How a member concludes it:** `slice/basis`, `slice/citing`, `ui/question`, `edge/words`, `app/plane`.
10. **How a case says it:** `slice/case-facts`, `slice/case-document`, `slice/case-judging`, `slice/case-checks`, `tool/case-checker`. After unit 6, which changes four of them.
11. **The comparison:** `slice/norm-comparisons`, `ui/subjects`, `ui/published`, `edge/words`, `app/plane`.
12. **The assistant's part:** `slice/norm-comparisons`, `slice/run-kinds`, `edge/words`, `app/plane`. After `slice/assistant` is on `main`.

7 may go beside units 1 to 5. The contracts of 7 and 11 are written and read before any code.

**Watch:** `slice/citing` and `slice/determinations` stand past the 90,000 bytes at which a drawing is cut again. If a kind of criteria can't be had by taking the type from `slice/basis`, `slice/citing` is cut first.
