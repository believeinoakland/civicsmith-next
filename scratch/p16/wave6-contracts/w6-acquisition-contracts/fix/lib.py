import re,textwrap
D='/home/user/w6-acquisition-contracts/docs/engineering/slices/splits/contracts/intake-%s.ts'
class F:
    def __init__(s,n): s.p=D%n; s.s=open(s.p).read()
    def raw(s,a,b):
        assert s.s.count(a)==1,(s.s.count(a),a); s.s=s.s.replace(a,b)
    def c(s,item,*eds):
        m=re.search(r'^export (?:declare const|type) %s\b'%item,s.s,re.M); assert m,item
        i=s.s.rindex('/**',0,m.start()); j=s.s.index('*/',i)+2
        s._block(i,j,'\n',eds)
    def inner(s,anchor,*eds,ind='   '):
        k=s.s.index(anchor); i=s.s.rindex('/**',0,k) if s.s.rfind('/**',0,k)>s.s.rfind('*/',0,k) else 1/0
        j=s.s.index('*/',i)+2; s._block(i,j,'',eds,ind)
    def _block(s,i,j,_,eds,ind=''):
        t=s.s[i:j][3:-2]
        paras=[' '.join(x.strip() for x in p.split('\n')).strip() for p in re.split(r'\n[ ]*\*[ ]*\n',t)]
        paras=[re.sub(r'\s+',' ',re.sub(r'(^|\s)\*(?=\s)',' ',p)).strip() for p in paras]
        T='\n\n'.join(paras)
        for a,b in eds:
            assert T.count(a)==1,(T.count(a),a,T[:80]); T=T.replace(a,b)
        out=[]
        ps=T.split('\n\n')
        for n,p in enumerate(ps):
            if n: out.append(ind+' *')
            if n==len(ps)-1: p+='\u00a0*/'
            out+=textwrap.wrap(p,120,initial_indent=(('/** ') if n==0 else ind+' *  '),subsequent_indent=ind+' *  ',break_long_words=False,break_on_hyphens=False)
        s.s=s.s[:i]+'\n'.join(out).replace('\u00a0',' ')+s.s[j:]
    def uncite(s,item,*keys):
        m=re.search(r'^export (?:declare const|type) %s\b'%item,s.s,re.M); i=s.s.rindex('*/',0,m.start())
        b=s.s[i:m.start()]
        for k in keys:
            b,n=re.subn(r'// canon:%s — .*\n'%k,'',b); assert n==1,(item,k)
        s.s=s.s[:i]+b+s.s[m.start():]
    def save(s): open(s.p,'w').write(s.s)

