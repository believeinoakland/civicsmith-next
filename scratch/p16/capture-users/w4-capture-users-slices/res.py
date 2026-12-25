import re
S='packages/slice/'
H=re.compile(r'<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',re.S)
for p in('docket','contradiction'):
    for f in('package.json','turbo.json','test/workers/tsconfig.json','test/workers/world.ts'):
        q=S+p+'/'+f; t=open(q).read()
        def r(m):
            a,b=m[1],m[2]
            if 'startSourcesFamily({' in b:
                x='capture: { capturing, gathering: capturing, withholding: capturing, waitingFiles: waitingFiles(capturing) }'
                assert x in b
                return b.replace(x,'capture: { capturing, gathering, withholding, waitingFiles }')
            if f.endswith('tsconfig.json'): return b+'    },\n    {\n'+a
            assert a.count('\n')==1==b.count('\n'),(q,a,b)
            return b+a
        t=H.sub(r,t); assert '<<<<' not in t; open(q,'w').write(t)
q=S+'docket/src/declare.ts'; t=open(q).read()
t=H.sub(lambda m:m[2].replace('"file-safety", "inbox", "sources"]','"file-safety", "inbox", "review", "sources", "withholding"]'),t); assert '"review"' in t; open(q,'w').write(t)
q=S+'docket/contract.ts'; t=open(q).read()
t=H.sub(''' *  `RESPONSE_WORK`, and items, bound with `DOCKET_ITEMS`; the handles of the inbox, of sources, which knows who gave a
 *  document, of capture, of review, which answers a document held and those newer, of withholding, which tells what was
 *  expunged, of attestations, which knows a capture's archive copy, of file safety, through which alone it reads a file,
 *  of content, which compares a cited part with a newer copy, of inquiry, contradiction, the published editions and the
 *  public docket; authority's readers; the kinds of lawful demand; the team's day; and the clock. Of the record's kernel
 *  it has its hold, by which it asks who sees a document, one since removed too, and the reader of the team recorded,
 *  which every entry names; of authority's readers also whether a project is hidden; and the team's jurisdiction, by
 *  which a telephone number or a street address is told in what is written here. */
''',t); open(q,'w').write(t)
