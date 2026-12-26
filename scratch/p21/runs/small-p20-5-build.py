# small-p20-5 (Port #20, 26 December 2026): slice/project-stances takes movesSeen (841), on a branch from claude/w12-project-stances
import re
src=open('/tmp/claude-0/s/053059964164/scratchpad/p18/runs/small-p20-4-build.py').read()
exec(src[:src.index('units={}')])
u=unit('st-1','slice/project-stances','slice/project-stances`',workers=True,base='claude/w12-project-stances',
 name='a stance looks again only at what its reader may see',mode='a finished package, not on main yet, brought in step with what is beneath it',
 title='slice/project-stances tells of a moved question only who may see what moved it',
 read='docs/engineering/slices/port/owed/qk-1.md whole (on main with pull request 841): "Owed by others", its part on slice/project-stances, is this unit\'s task word for word; `movesSeen` of slice/question-keeping and slice/question-reading; of slice/project-stances `LookAgain`, `StanceListed.lookAgain`, `stanceFlags`, the items, `flagsOn` and the consumer `project-cascades`; the entries `m3nb22`, `s801ga`, `aqdamk`',
 notes=notes('none is this unit\'s: 841 closes `nhz76abt1`.','claude/w12-project-stances (7224587e3), which is finished and not on main; main is merged in once, first (841 with it).'),
 task=DES+'''Do what qk-1.md owes slice/project-stances, point by point, and nothing else of the package. The branch claude/w12-project-journal is being written from the same start: change no item that it uses (`gate`, `lifeOf`, `stancesNow`, tools/world-stances) in its form. Tests: a member who sees the leg and one who doesn't, over a project's conclusion, with two cascades replayed at one instant. Your page docs/engineering/slices/port/owed/st-1.md, "Must act" by package.''',
 probes='two readers of one stance over acts on a limited leg and on an open one, in either order and at one instant; the stamp, the count, `since`, the item and the flag\'s name, each compared between the two readers; looking again by one and then the other; a cascade replayed twice, or again after a copy is put back; a source purged; `flagsOn` asked by another package of the project',
 land='No pull request: push claude/st-1, and return "WAITS TO LAND: claude/w11-reevaluation; claude/w12-project-stances lands with this branch in it". Bring the unit\'s part of the description to /tmp/claude-0/s/053059964164/scratchpad/p18/wave12-pieces/w12-project-stances/pr.md, and take the known fault `nhz76abt1` out of it.')
u['check']='blind'
d=dict(base,scratch=f'{S}/p19/small-p20-5',chains=[[u]],plan='flaws found on main (rulings 531 and 533).')
json.dump(d,open(f'{S}/p18/runs/small-p20-5.json','w'),ensure_ascii=False,indent=1)
