import re,sys,difflib
D='/tmp/claude-0/s/952222146101/scratchpad/wave9-contracts/w9-import-contracts/check/'
P='/home/user/w9-import-contracts/docs/engineering/slices/splits/contracts/'
def items(path):
    L=open(path).read().split('\n'); out={}; order=[]; i=0; cur=[];sec=None
    # chunk: leading comment + decl until next blank line at depth 0 / next leading
    n=len(L); start=None; head=[];other=[]
    while i<n:
        if L[i].startswith('// ----'): sec=L[i].strip('/- ');i+=1;continue
        if not L[i].strip(): i+=1;continue
        j=i
        while j<n and re.match(r'(//| ?/?\*)',L[j]) and not L[j].startswith('// ----'): j+=1
        if j<n and re.match(r'(export|import|declare|const|type|interface|function|async)',L[j]):
            k=j
            # end: next line at column 0 which is blank or starts with comment / export, after balanced
            while True:
                k+=1
                if k>=n: break
                if L[k]=='' or re.match(r'(//|/\*|export|import|const |type |interface |function )',L[k]): 
                    # inside body? if indent zero -> done unless '' within braces
                    txt='\n'.join(L[j:k])
                    t=re.sub(r"//.*|'[^'\n]*'|/\*.*?\*/",'',txt,flags=re.S) if False else re.sub(r"//.*",'',re.sub(r"'[^'\n]*'",'',txt))
                    if t.count('{')==t.count('}') and t.count('(')==t.count(')'): break
            m=re.match(r'export (?:declare )?(?:const|type|interface|function|async function|abstract class|class) (\w+)',L[j])
            txt='\n'.join(L[i:k])
            if m: 
                nm=m.group(1)
                if nm in out: nm+='~2'
                out[nm]=(txt,sec,i+1); order.append(nm)
            else: other.append((i+1,sec,txt))
            i=k
        else:
            other.append((i+1,sec,'\n'.join(L[i:j]) or L[i])); i=max(j,i+1)
    return out,order,other
if __name__=='__main__':
    s,so,soth=items(D+'src.ts')
    ps={}
    for f in ['slice-import-keeping','slice-import','slice-import-arrivals','slice-import-lens']:
        ps[f]=items(P+f+'.ts')
    print(len(s))
    for f,(o,ord,_) in ps.items(): print(f,len(ord),'new:',[x for x in ord if x not in s])
    for x in so:
        w=[f for f in ps if x in ps[f][0]]
        if len(w)!=1: print('WHERE',x,w)
    for f,(o,ord,_) in ps.items():
        for x in ord:
            if x in s and re.sub(r'\s+$','',o[x][0])!=re.sub(r'\s+$','',s[x][0]):
                print('\n=====',f,x,'src',s[x][2],'paper',o[x][2])
                print('\n'.join(difflib.unified_diff(s[x][0].split('\n'),o[x][0].split('\n'),lineterm='',n=0)))
