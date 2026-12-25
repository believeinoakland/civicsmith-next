s=open('pr.md').read()
def r(a,b):
    global s
    assert s.count(a)==1,a[:50]; s=s.replace(a,b)
a=s.index("After `main` was merged in, with no"); b=s.index("The code was read, and not run.")
s=s[:a]+"After `main` was merged in, with no conflict, the three papers were type-checked against main's contracts and the other papers: no error of their own. Two errors show in other packages: an unused name in `found/jurisdictions`, which the check's own settings report, and that `substrate/obligations` still gives `binds` the old handle, which changes when `substrate/norm-binding` lands. "+s[b:]
r("a cached value is not compared as the kind the file types it, and a number kept as text is not found.","a recompute says that a stored text `7` agrees with the number 7; and a number kept as text is never found, though `LintKind` lists it.")
r("a stale calculation is not answered as stale for a case.","a stale calculation is refused to a case, so a publisher can't state it and say that it is stale.")
r("a sample can't be drawn from a declared table's rows as `recordDraw` promises.","a sample can't be drawn from a declared table's rows, nothing reads a recorded draw, and nothing lists the tables or the draws from a set.")
r("- `ncn421v2n`: what analysis must answer of a source under `j69h1r` (item 556).\n","")
r("before the code of datasets and analysis is written.","before the code of datasets and analysis lands; until then those words of the papers hold for a caller of the package, and not for one who comes through an op.")
r("The code of the pieces closes the six of this family.","The code of the pieces closes the six open on `substrate/analysis`: the five above, and `ncn421v2n`, a change of `j69h1r` (item 556) that asks nothing more of analysis, since none of its tables is a source's.")
r("None in the papers. These are of `main`.","None in the papers. These are of the code on `main`, which this pull request doesn't change.")
open('pr.md','w').write(s)
