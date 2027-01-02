import json
S='/tmp/claude-0/s/003111130468/scratchpad/p18/runs'
s=open(f'{S}/small-p.json').read().replace('small-p"','small-n"').replace('small-p/','small-n/').replace('flb2-p','flb2-n').replace('sm-b2-p','sm-b2-n'); d=json.loads(s); u=d['chains'][0][0]
u['check']='none'; u.pop('probes',None)
u['dir']='packages/ui/published'; u['npm']='@civicsmith/ui-published'; u['owed']='ui/published`'
u['name']='the public page and the review copy say how far contradictions were looked for'
u['title']='The public page of a case and its review copy say how far contradictions were looked for, with none disclosed too'
u['read']="the notice `ntwvbw1v6` whole (`canon notices ui/published`); the entries `bas156`, `g2hjvc`, `1a89rd`; docs/engineering/slices/port/owed/fl22-w.md and the description of pull request 893; the words `contradiction.one_level` and `contradiction.beneath` of slice/case-document; src/about.ts, src/review.ts of ui/published and their cases; the words `screen.published.contradictions-*` in edge/words"
u['notes']=u['notes'].replace("`nwjgwyrq1` and `nbcp6gg6e` are this unit's","`ntwvbw1v6` is this unit's")
u['task']="""(Technical, decided by the session, items 208 and 243.) Mend `ntwvbw1v6` as it says. Both pages say how far contradictions were looked for whether one is disclosed or none, and, where the case has a finding beneath those it puts forward, that what it rests on was not looked through, naming those findings as the signed edition does. Say the same thing as the signed page and the complete edition of slice/case-document, in its own words where the pages can take them, so that two pages of one case never tell a reader differently. Where the page may not show a finding, its sentence names none that the reader can't see. An edition whose own words don't say it (is there any?) is shown with what it does say.
What readers see was decided with pull request 893: look there and in `canon questions answered` first; raise no second question for the same sentence. `n89hwcwm9` (the entry `vkn739`, item 881) asks for no code: see that the comments of src/review.ts agree with the entry's words now, and close it.
Tests: rows in the cases that show the contradictions and "none" on both pages; no other. The packages: ui/published and edge/words. "Must act" by package on docs/engineering/slices/port/owed/flb2-n.md."""
u['land']=u['land'].replace("closes `nwjgwyrq1` and `nbcp6gg6e` if they are met whole, and no other","closes `ntwvbw1v6` and `n89hwcwm9` if they are met whole, and no other")
json.dump(d,open(f'{S}/small-n.json','w'),indent=1)
