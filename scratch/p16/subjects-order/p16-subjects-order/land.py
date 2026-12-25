import json
b=open('body.md').read()
def r(a,c):
    global b
    assert b.count(a)==1,a; b=b.replace(a,c)
r("No new question.\n","""No new question.
- An answer of an office that was quoted wrongly can't be taken back on a duty's page, nor can a duty be revised otherwise or withdrawn there. `revise_obligation` and `withdraw_obligation` take both. The canon's entries for these screens (`43wr4h`, `ss9p66`) name no such act, so this is judged a gap for later, not a promise that fails.

## Known faults

None that this branch brings or leaves in what it builds. The flaws of others that it lands past are listed below.
""")
r("The branch doesn't touch that screen.\n","The branch doesn't touch that screen.\n- **Lands past** `netzz0wfn` on `ui/subjects` (raised while this was being written): the list of follows on a person's page doesn't say when one fails. The notice itself gives it to a session after `claude/w4-capture-users-watch`; the branch doesn't open `person-follow.ts`.\n")
r("- `found/calc`: nyx6sqxfa\n","- `found/calc`: nyx6sqxfa\n- `found/reading`: nc94tqyb9\n")
open('body.md','w').write(b); json.dump({'body':b},open('patch.json','w'))
