import re
D='/tmp/claude-0/s/952222146101/scratchpad/fetch-rest/w3-fetch-rest/'
g={}
for l in open(D+'below2.txt'):
    m=re.match(r'  [0-9a-z]{6}  ([a-z]+/[a-z-]+)',l)
    if m: g[m[1]]=re.findall(r'(n[0-9a-z]{8}) \(',l)
g['kernel/provenance'].remove('nt24c0r7d')
W={
'kernel/provenance':"the two kinds of a team's copy (item 556), a job of its own; only the instant of a receipt changes here",
'slice/following':"flaws of expunging, second looks and proposals, for wave 8; only the arguments that `covers` passes on change here",
'slice/registers':"flaws of imports and searches for wave 9, and the entries of items 556 and 596; only the arguments that `covers` passes on change here",
'kernel/store':"the export class of item 556, and expunging by item 606",
'kernel/record':"expunging and editions, by item 606",
'intake/capture':"its flaws are mended as it is written anew in wave 4; the link by an archive's copy, and entries divided",
}
o=[]
for p in ['kernel/provenance','slice/following','slice/registers','kernel/store','kernel/record','intake/capture']:
    o.append(f"- `{p}`: {', '.join('`%s`'%i for i in g.pop(p))}. {W[p][0].upper()+W[p][1:]}.")
o.append("- Packages whose types `edge/words` takes and whose code this branch doesn't touch; each is a flaw or a changed requirement of the package itself, and none is about fetching, a receipt's instant or the words added here: "+"; ".join(f"`{p}` {', '.join('`%s`'%i for i in v)}" for p,v in g.items())+".")
open(D+'body.md','w').write(open(D+'body.tpl').read().replace('@@N@@',"\n".join(o)))
