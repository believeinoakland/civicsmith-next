import re,textwrap
f='packages/kernel/provenance/contract.ts'
s=open(f).read().replace('\\`','`')
a=s.index("/** Takes provenance's handle, the caller's open transaction, which it joins with its own store handle, the context of\n *  the member's own call and a cut")
b=s.index(" *\n *  The longer address is destroyed",a)
t=' '.join(l.strip()[2:].strip() if l.strip().startswith('* ') else l.strip()[4:] for l in s[a:b].strip().split('\n'))
x="and so in each member's determination of a document and capture whose receipt is reached here, for"
assert x in t
t=t.replace(x,"and so in each determination, whichever member made it, of a document and capture whose receipt is reached here, for")
w=textwrap.wrap(t,width=116,break_long_words=False,break_on_hyphens=False)
s=s[:a]+'/** '+'\n *  '.join(w)+'\n'+s[b:]
open(f,'w').write(s)
f='packages/kernel/provenance/src/cut.ts'
s=open(f).read()
o='giver !== undefined && giver.name !== kept && isSameAddress'
assert o in s
open(f,'w').write(s.replace(o,'giver !== undefined && its !== kept && isSameAddress'))
f='docs/engineering/slices/port/owed/p16-reason-cut.md'
s=open(f).read()
def r(x,y):
    global s
    assert s.count(x)==1,x; s=s.replace(x,y)
r("A giver stated as that address and nothing more is cut with it: the one other field of a receipt at an address that holds a member's own words.","Its like in the package is cut with it: a giver stated as that address and nothing more, and an issuer or another origin that a member determined of a document reached. The contract says which spellings are the address and nothing more; a text with a login of its own, or a `#` part that holds a space, holds more words and stays.")
r("a reason counts here as the address whatever its scheme, and with none, as `isCutBack` reads one. `normalizeAddress` of `found/html-capture` tells `http`, `https` and no scheme apart, so what a copy says of itself would keep an address typed without its scheme.","a reason counts here as the address in every spelling that `cutReceiptAddress` lists. `normalizeAddress` of `found/html-capture` tells `http`, `https` and no scheme apart, so what a copy says of itself would keep an address typed without its scheme.\n- `intake/capture`, `factsChanged`: a determination cut keeps its number, so `authoritiesDetermined` doesn't tell it again. What indexes a document's authority reads it anew only where `factsChanged` tells the document: each whose address was cut, each file cut from it, and each redacted copy given.")
r("the arrival of each redacted copy whose reasons may be the longer address.","the arrival of each redacted copy whose reasons may be the longer address, and tell each document so reached in `factsChanged`.")
open(f,'w').write(s)
