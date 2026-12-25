import re,sys
d='/tmp/claude-0/s/952222146101/scratchpad/small-flaws/sf-reading/'
ids=set(re.findall(r'\b(n[0-9a-z]{8})\b',open(d+'notices.txt').read()))
cur=None;pk='';out=[];buf=[]
def flush():
    if cur in ids:
        t=' '.join(x.strip() for x in buf[1:])
        t=re.sub(r'cited at:.*','',t)
        m=re.search(r'(What goes wrong:.*|Its author says.*|the entry itself.*|body now:.*|title now:.*|body before.*)',t)
        print(pk,buf[0][:110],'|',(m.group(1) if m else t)[:330])
for l in open(d+'used.txt'):
    if l.startswith('### '): flush();cur=None;buf=[];pk=l[4:].strip();continue
    m=re.match(r'(n[0-9a-z]{8})  ',l)
    if m: flush();cur=m.group(1);buf=[l.strip()]
    else: buf.append(l)
flush()
