import re
def sub(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,a); s=s.replace(a,b)
    open(p,'w').write(s)
Z="// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over\n"
sub('packages/intake/fetch/contract.ts',[
(""" *  It alone takes the scheduler's order under no act, unsigned, and only for an address that a document is held from, as
 *  `keepIndexRows` was told: a document""",""" *  It alone takes the scheduler's order under no act, unsigned, and only for a held document's own address, the one
 *  `keepIndexRows` was given: a document"""),
(""" *  Since no member is behind such an asking, it names none and presents no browser. A pause of unattended fetching stops
 *  it. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
""",""" *  So it is no fetch that must present as a member: nobody asked for it, and it brings nothing from a source. It names no
 *  one and presents no browser, as `askAttestor` does, and goes on when whoever captured the document has left. A pause
 *  of unattended fetching stops it. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
"""+Z+"// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party\n"),
("""/** Takes fetch's handle, the open transaction, which it joins, a document and an address it came at, and keeps what the
 *  archives' index says of that address with the document, what is read of it later too, so that those rows leave in an
 *  export with it. It is a part""","""/** Takes fetch's handle, the open transaction, which it joins, a document and an address it came at, and keeps what the
 *  archives' index says of that address with the document, what is read of it later too, so that those rows leave in an
 *  export with it. The address is the document's own, its receipt's locator, and not the one it was fetched from where a
 *  redirect or an archive led elsewhere; `archiveFolder` is asked by the same. It is a part"""),
])
sub('packages/intake/fetch/src/archive.ts',[
("""is held from the address. No member is behind that asking, so it presents nobody. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
""","""is held from the address. No member is behind that asking, so it presents nobody. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
"""+Z)])
sub('docs/engineering/slices/port/owed/p16-fetch-folder.md',[
("""- `intake/fetch` * -> none: `archiveFolder` takes one order more, and refuses none it took; `Order` and `FetchNotCallers` say so. `intake/review` asks again as the document next falls due.""",
"""- `intake/fetch` `keepIndexRows` -> `intake/attestations`: its comment now says which address is meant where a document has two: the document's own, its receipt's locator, never `retrievedFrom`. Look at what `oweAttestations` gives it, and mend it there if it is the other. Not looked at by this unit, which opened no other package's code.
- `intake/fetch` `archiveFolder` -> `intake/capture`, and `intake/review` once its code is in: it takes one order more, and refuses none it took. The order it is given for a held document names that same address. Look at what the consumer `capture-derive` orders, and mend it there if it is `retrievedFrom`: until both name the locator, the folder of a document that a redirect led to is still refused. It asks again as the document next falls due.
- `intake/fetch` `Order`, `FetchNotCallers` -> none: each only points to `archiveFolder`."""),
("Nothing else of the package takes such an order.","Nothing else of the package takes such an order. That asking names no member: it is read as no fetch in the sense of `zk9t2b`, which is put to Bob.")])
