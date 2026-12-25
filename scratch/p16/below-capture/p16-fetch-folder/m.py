import sys
def r(f,*ps):
    s=open(f).read()
    for a,b in ps:
        assert s.count(a)==1,(f,a,s.count(a)); s=s.replace(a,b)
    open(f,'w').write(s)
F='packages/intake/fetch/'
r(F+'src/tables.ts',
 ('/** The same rows of each address a document is held from, by the document: only these leave, and none says when it was\n *  read. */','/** The same rows of each address a document is held from, by the document: of the index only these leave, and none says\n *  when it was read. */'),
 ('/** The addresses a document is held from, by which an index row may leave. */','/** The addresses a document is held from, by which an index row may leave. They leave as those rows do, so that a copy\n *  put back goes on keeping what is read of them, and may ask for the folder they lie in. */\n// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows'),
 ('{ key: ["key", "document"], exportClass: "never", bundleColumn','{ key: ["key", "document"], exportClass: "exported", bundleColumn'))
r(F+'test/declared.test.ts',
 ('test("the archives\' rows of a held address leave,','test("a held address and the archives\' rows of it leave,'),
 ('["held_index_row"]','["held_address", "held_index_row"]'))
r(F+'CLAUDE.md',("the archives' index rows of an address the record holds a document from (without when each was read) are exported","each address the record holds a document from, and the archives' index rows of it (without when each was read), are exported"))
r(F+'contract.ts',(" *  archives' index says of that address with the document, what is read of it later too, so that those rows leave in an\n *  export with it."," *  archives' index says of that address with the document, what is read of it later too, so that those rows leave in an\n *  export with it. The address leaves with them, so that a copy put back goes on in the same way."))
s=open('docs/engineering/slices/port/owed/p16-fetch-folder.md').read()
i=s.index('## Owes'); j=s.index('## Must act')
s=s[:i]+'''The flaw notice `ndmg2ygz7` (`keepIndexRows`), mended too: the table of the addresses a document is held from (`held_address`) is exported, as the index rows kept with the document are, so a team's copy put back still knows them.

'''+s[j:]
s=s.replace("Look at what `oweAttestations` gives it, and mend it there if it is the other. Not looked at by this unit, which opened no other package's code.","The address leaves in an export too. Looked at: `oweAttestations` gives it the locator, so nothing is to change.")
a=s.index("The order it is given for a held document names that same address."); b=s.index("\n",a)
s=s[:a]+"The order it is given for a held document names that same address. Looked at: `readFolder` orders by the arrival's own address, the receipt's locator, and always under a request, so nothing changes there. `intake/review`, which orders under no act, keeps to the same address."+s[b:]
open('docs/engineering/slices/port/owed/p16-fetch-folder.md','w').write(s)
