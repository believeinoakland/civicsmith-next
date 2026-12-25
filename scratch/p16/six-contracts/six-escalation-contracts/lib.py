import re
def blocks(text):
    """The head and imports as one text, then each item: its comment, citations and declaration, by name."""
    lines=text.split("\n"); out=[]; cur=[]; started=False
    pre=[]
    i=0
    while i<len(lines) and not lines[i].startswith("// ---- "): pre.append(lines[i]); i+=1
    seq=[]
    def flush():
        t="\n".join(cur).strip("\n")
        if t: seq.append(t)
        cur.clear()
    for l in lines[i:]:
        if l.startswith("/**") or l.startswith("// ---- "): flush()
        if l.startswith("// ---- "): seq.append(l); continue
        cur.append(l)
    flush()
    items=[]
    for t in seq:
        if t.startswith("// ---- "): items.append((None,t)); continue
        # several declarations may share a comment; split on following top-level exports
        m=re.search(r"^(?:export )?(?:declare )?(?:const|type|function) ([A-Za-z_]+)",t,re.M)
        items.append((m.group(1) if m else "?",t))
    return "\n".join(pre),items
