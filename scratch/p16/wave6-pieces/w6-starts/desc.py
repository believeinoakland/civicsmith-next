import re
s=open('left.md').read().split('## Description\n\n')[1]
a=s.index('**How it was checked.**'); b=s.index('**Contract changes')
s=s[:a]+"""**How it was checked.** `pnpm check` of intake/text, intake/interpretation, app/plane, tools/world-acquisition, tools/template and ui/feed passed; after main was merged in up to pull request 611, app/plane and tools/template again, and all packages type-check. No test was added: the starts are proved by `names.test.ts` and the program's own start, the starter by the tests of tools/template and ui/feed, which run on tools/world. No test was run on a world of the next units.

"""+s[b:]
s=s.replace("nyx6sqxfa.\n","nyx6sqxfa, and those raised since: n64q7711z, nckq250j3, nk27zmq85, nwvbmjxgc.\n")
now=set(open('now').read().split()); got=set(re.findall(r'\bn[0-9a-z]{8}\b',s))
print(now-got, got-now); open('body.md','w').write(s)
