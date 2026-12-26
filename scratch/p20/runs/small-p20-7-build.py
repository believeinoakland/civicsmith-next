# small-p20-7 (Port #20, 26 December 2026): three flaws beneath slice/project-journal
src=open('/tmp/claude-0/s/095118760139/scratchpad/p18/runs/small-p20-4-build.py').read()
exec(src[:src.index('units={}')])
u=unit('bn-1','substrate/entities','(substrate/entities|kernel/authority|slice/inquiry)`',workers=True,base='origin/main',
 name='an entity can be selected, a member who left twice is told once, and a question is set aside as its contract says',mode='three flaws mended in three finished packages',
 title='An entity can be put in a project\'s selection, and two flaws beside it are mended',
 read='the notices `nap95d25e` (`canon notices substrate/entities`), `nn00bfx1t` (the same package), `n26mb0d3c` (`canon notices kernel/authority`) and `ntfsvcyv1` (`canon notices slice/inquiry`) whole; the items they name, with their code; how the user calls them: `git show origin/claude/w12-project-journal:docs/engineering/slices/port/owed/w12-project-journal.md`',
 notes=notes('`nap95d25e`, `nn00bfx1t`, `n26mb0d3c` and `ntfsvcyv1` are this unit\'s.','origin/main with pull request 845.'),
 task=DES+'''Mend each notice as it says, the smallest change that keeps the contract\'s promise; a contract changes only where the promise itself is wrong, by the canon. A change in the contract of kernel/authority raises a notice for each user of the item: avoid one if the code alone can be mended. One case for each in the tests that are there. slice/project-journal is on its branch and takes what is mended as it lands: say on your page docs/engineering/slices/port/owed/bn-1.md what it drops then. "Must act" by package. At most four packages.''',
 probes='each flaw as its notice tells it, and its like in the same package; entities merged, renamed, withheld from the caller; a member who left, came back and left again, an owner among them, told in a feed read from its start and from its middle, and in a copy put back; a question set aside, by whom, seen by whom, twice',
 land=land('This pull request closes `nap95d25e`, `nn00bfx1t`, `n26mb0d3c` and `ntfsvcyv1`, each if it is met whole.',PAST))
u['check']='blind'
v=unit('bn-2','substrate/time','substrate/(time|norms|money-sums)`',workers=True,
 name='a status that moves an event\'s date is told, and two reads answer the system\'s own work',mode='three flaws mended in three finished packages',
 title='An event put off or canceled moves what was dated by it, and two reads are open to the system\'s own work',
 read='the notices `n10tfk990` (`canon notices substrate/time`), `nsq30m5nw` (`canon notices substrate/norms`) and `np4h1wrxp` (`canon notices substrate/money-sums`) whole; the items they name, with their code; `chooseGoverning` of substrate/time and `normDocuments` of substrate/norms, the patterns',
 notes=notes('`n10tfk990`, `nsq30m5nw` and `np4h1wrxp` are this unit\'s.','the branch of the unit before it, and main.'),
 task=DES+'''Mend each notice as it says. (a) `n10tfk990`: every act that changes what `dateGiven` answers sets off the cascade, in its own transaction, once, and only where the answer did change. (b) `nsq30m5nw` and (c) `np4h1wrxp`: the read admits the scheduler\'s class and shows a member nothing more; look in the same two packages for the like that a consumer of slice/projects or slice/question-reading needs. One case for each in the tests that are there. Your page docs/engineering/slices/port/owed/bn-2.md. "Must act" by package. At most four packages.''',
 probes='an event scheduled, put off with and without a new day, canceled, and set back, by a member, by an attestation and by an import, with several attestations of different dates; what rests on it told once and not where nothing changed; the scheduler\'s call and a member\'s over a portion held inside the team, sold or free; what a member who may not see a document is answered before and after; a sum over facts that may not be added',
 land=land('This pull request closes `n10tfk990`, `nsq30m5nw` and `np4h1wrxp`, each if it is met whole.',PAST))
v['check']='blind'
for k in ('make','base','after'): v.pop(k,None)
d=dict(base,scratch=f'{S}/p19/small-p20-7',chains=[[u,v]],plan='flaws found on main (rulings 531 and 533).')
json.dump(d,open(f'{S}/p18/runs/small-p20-7.json','w'),ensure_ascii=False,indent=1)
