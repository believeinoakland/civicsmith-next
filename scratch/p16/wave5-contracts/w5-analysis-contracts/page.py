import re
f="/home/user/w5-analysis-contracts/docs/engineering/slices/port/owed/w5-analysis-contracts.md"
t=open(f).read()
def r(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a); t=t.replace(a,b)
def line(start,b):
    global t
    L=t.split("\n"); h=[i for i,l in enumerate(L) if l.startswith(start)]
    assert len(h)==1,(len(h),start); L[h[0]]=b; t="\n".join(L)
r("53,688 | 55,308","54,501 | 56,121"); r("69,082 | 71,207","68,973 | 71,098"); r("12,784 | 13,394","12,937 | 13,547")
r("`datasets` 54 (55 bound)","`datasets` 55 (56 bound)")
line("- `substrate/analysis`, `acceptCalculation` (notice `n89fb96g0`)","- `substrate/analysis`, `acceptCalculation` (notice `n89fb96g0`): a workbook is worked out again at acceptance, and what is found is kept with the acceptance and answered with it: that it agrees, differs, was checked in part, or is not recomputed here and why. It refuses nothing (`2r71bh`), where the notice proposed a refusal: `dd3db8`'s refusal is a recipe's, whose results are stored here. Asked of Bob as `qkfafhpsp`. `Recompute.differing` names the cells that differ.")
line("One more flaw of `main` was met.","""Four more flaws of `main` were met, all of this family, and are mended in the words:

- A set, and a draw, are answered as absent wherever `77a2gt` has them so, also to a calculation over a draw without a question, which today is shown though a visit is hidden.
- `recordDraw` asked again answered a draw one of whose visits is hidden, with who drew it and when. It now answers only one the call sees, and else records the caller's own. A draw's key can't be worked out beforehand, so it tells of no other. *Tradeoff:* two members can then hold the same sample as two draws, each with its own visits.
- A table's rows are held once a key, with the row numbers of whoever declared it first, though the key left the numbers out: a second declaration, from other rows of a sheet, was told the first one's. The numbers are now part of the canonical bytes. *Tradeoff:* the same cells at other rows are another table, so writing money from both writes each row once a table.
- The grade of a set, and of a draw with no question or no visit, is undetermined and said to be its capture's, which it hasn't. It says `no_capture`.""")
r("a new refusal, `workbook_unchecked`; ","two new reasons, `file_unread` of `NotRecomputedWhy` and `no_capture` of `InputGradeWhy`; ")
r("- `ui/subjects`, `src/calculation-spot.ts`","- `kernel/ops`, `RefusedWhy` (notice `nhn74j751`): it passes on no size and bound, role, field or differing result, which the refusals of datasets and analysis promise in their detail (`h1yv81`, `dd3db8`). Its mend lands before their code; `edge/words` then words what is passed on. Until then `TableOver`, `EstimateOver`, `RecomputeDiffers` and their like promise what no caller gets.\n- `ui/subjects`, `src/calculation-spot.ts`")
r("both held back by `n6a7ev269` and `n89fb96g0`.","both held back by `n6a7ev269` and `n89fb96g0`; whoever accepts one is shown the `recompute` answered.")
r(" `recordDraw` of a draw held answers it as drawn, whoever recorded what since."," `recordDraw` looks for the same draw by what was asked, among those that function lets the call see, and never by a key.")
r("- `substrate/datasets`, `drawsFrom`:","- `substrate/datasets`, `canonicalBytes`: each row's line begins with its row number; a frozen table of uses numbers its own from 1. Whether rows are held is asked by the key, as today, and is then right for every declaration.\n- `substrate/datasets`, `drawsFrom`:")
line("- `substrate/analysis`, `acceptCalculation`: the comparing half","- `substrate/analysis`, `acceptCalculation`: the comparing half of `recomputeRun` is made a function that writes nothing, asked by both acts. The acceptance and its recompute are one transaction, which begins by asking `accepted_by` again. A capture that can't be read is `port_refused` to `recomputeWorkbook`, and `not_recomputed_here` with `file_unread` to an acceptance, which nothing about a workbook refuses. `status` follows the recompute, as after `recomputeWorkbook`. No workbook accepted without a recompute is handled: nothing is installed, so none is.")
r("No workbook held lacks the field, for the same reason.","No workbook held lacks the field, nor any recompute `differing`, for the same reason: nothing is installed (item 531), so what becomes of those held, which `nsj5sx3s1` asks, needs no words in the contract.")
r("By the architecture role, before a piece lands.\n\n- `2r71bh` against `dd3db8` is a question for Bob, below; nothing of it is folded before his answer.","By the architecture role, before a piece lands. `hrrzmc` and `mhz15q` come first: `recordDraw` cites entries that hold for a table's rows only with them, so `substrate/datasets` doesn't land before they are folded.\n\n- `2r71bh` and `dd3db8`: Bob is asked in the viewer (`qkfafhpsp`), decided meanwhile under item 494 as the papers have it. If he agrees, `dd3db8` gets: \"A workbook's results are not stored as Civicsmith's own, so accepting one is never refused for what the recompute found, or for want of one: that is kept with the acceptance and shown.\" If he wants a refusal, `acceptCalculation` gets it back, with a code for each reason.\n- `w57fr8`: \"with its schema and a declared header\" becomes \"with its schema, a declared header and the number its sheet gave each row\".")
r(" `prp5rz` and `mwxrgv` then hold as they stand."," `prp5rz` and `mwxrgv` then hold as they stand.\n- `mhz15q`: \"A member freezes a set, draws a sample\" becomes \"A member freezes a set, or takes a declared table, draws a sample\".")
i=t.index("**The question,** for whoever"); j=t.index("## Must act"); t=t[:i]+t[j:]
open(f,"w").write(t)
