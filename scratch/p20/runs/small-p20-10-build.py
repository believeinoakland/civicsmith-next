# small-p20-10 (Port #20, 26 December 2026): a mark by which a determination tells that it reads otherwise now
src=open('/tmp/claude-0/s/095118760139/scratchpad/p18/runs/small-p20-4-build.py').read()
exec(src[:src.index('units={}')])
u=unit('dt-1','slice/success-records','slice/(determinations|success-records)`',workers=True,base='claude/six-success-records',
 name='a published case is told that a determination now reads otherwise',mode='a fault mended in two finished packages that are not on main yet',
 title='slice/determinations marks how each reads, and slice/success-records tells a case when that moved',
 read='the notice `nscep1k0p` whole (`canon notices slice/determinations`); the entry `4v8k5m`; `determinationsOnFindings` of slice/determinations; `movedAfter`, `determinationsForCases` and src/moved.ts of slice/success-records; /tmp/claude-0/s/095118760139/scratchpad/p18/six-pieces/six-success-records/left.md',
 notes=notes('`nscep1k0p` is this unit\'s.','claude/six-success-records (ead1ea4e4), finished, with claude/six-determinations (0f972954c) in it; neither is on main. Main is merged in once, first.'),
 task=DES+'''Mend `nscep1k0p`: `determinationsOnFindings` gives with each a mark that changes when, and only when, what a reader of that sight is told of it changes; slice/success-records keeps it with what an edition stated and tells by it what has moved since (src/moved.ts), with a case in each package. The mark tells nobody of something withheld from them. The contract of slice/determinations stands 40 bytes under its line of 90,000 bound: shorten a comment for what is added, and lose no promise. Your page docs/engineering/slices/port/owed/dt-1.md, "Must act" by package. At most three packages.''',
 probes='**also the mends of af911e019 on this branch, whole, against the contract of slice/success-records (`analysis` in it included): nobody but their writer has read them.** For the mark: a determination whose norm was amended, whose act was dated anew, whose document was withheld, restricted and released, superseded, a cure recorded and taken back, an event put off and set back; two readers of different sight over the same determination; a mark in a copy put back; the same reading twice',
 land='No pull request: push claude/dt-1, and return "WAITS TO LAND: claude/six-determinations; claude/six-success-records lands with this branch in it". Put this unit\'s part into /tmp/claude-0/s/095118760139/scratchpad/p18/six-pieces/six-success-records/pr.md, and take the known fault out of it.')
u['check']='blind'
d=dict(base,scratch=f'{S}/p19/small-p20-10',chains=[[u]],plan='a fault found before a landing (rulings 481 and 525).')
json.dump(d,open(f'{S}/p18/runs/small-p20-10.json','w'),ensure_ascii=False,indent=1)
