exec(open('/tmp/claude-0/s/952222146101/scratchpad/subjects-order/p16-subjects-order/fix/edit.py').read().split("sub(R+'proceeding-page.ts'")[0])
D='/home/user/p16-subjects-order/'
sub(R+'due-date.ts',(r'(/^\d{4}-\d{2}-\d{2}/.exec',r'(/^\d{4}-\d{2}-\d{2}(?=T|$)/.exec'))
s=open(R+'proceeding-forms.ts').read()
a='  const { law, made } = memory;\n  if (law.chosen !== null)\n    return layout('
assert s.count(a)==1
s=s.replace(a,'  const { law, made } = memory;\n  const { chosen: held } = law;\n  if (held !== null)\n    return layout(').replace('called(law.chosen.citation)','called(held.citation)').replace('portionOf(law.chosen.id, made)','portionOf(held.id, made)')
open(R+'proceeding-forms.ts','w').write(s)
sub(D+'docs/engineering/slices/port/ui-drawings.md',("What somebody outside government has to do can't be held there, since the form doesn't ask whom they act for and who enforces it (`kvrsbe`).","Who made the report is asked, whom somebody outside government acts for and who enforces their duty (`kvrsbe`), and a person may be bound by an order alone (`zwe76n`). What an office reported of a duty can't be quoted yet, which the form says."),
("The holidays and hours to confirm, each","Where another law or order than the one a duty rests on states its day, it is named, with whether it was in force on that day. The holidays and hours to confirm, each"))
sub(D+'packages/ui/subjects/CLAUDE.md',('\n\n## Tests',"\n26. **A field whose choices turn on something else chosen has that in its name** (`portionOf`), or its choice is checked against what is offered when it is sent (`decisionChosen`): the shell keeps what a field holds, though it is no longer offered.\n\n## Tests"))
