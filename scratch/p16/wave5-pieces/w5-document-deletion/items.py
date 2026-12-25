"""Take items whole out of a contract's text: an item is its comment, its canon lines and its declaration."""
import re
def split(text):
    """Blocks by blank-line-free declarations: returns list of (name|None, chunk)."""
    lines=text.split('\n'); out=[]; i=0; pend=[]
    while i<len(lines):
        l=lines[i]
        m=re.match(r'export (?:declare )?(?:const|type|function) (\w+)',l)
        if m:
            name=m[1]; j=i
            depth=0; k=i; done=False
            body=[]
            while True:
                s=lines[k]; body.append(s)
                t=re.sub(r'"[^"]*"|//.*','',s).replace('=>','')
                depth+=sum(t.count(c) for c in '({[')-sum(t.count(c) for c in ')}]')
                if depth==0 and t.rstrip().endswith(';'): break
                k+=1
            # comment lines directly before
            c=[]
            while pend and pend[-1].strip()!='' : c.insert(0,pend.pop())
            out.append((None,'\n'.join(pend)));
            out.append((name,'\n'.join(c+body))); pend=[]; i=k+1
        else: pend.append(l); i+=1
    out.append((None,'\n'.join(pend)))
    return out
def items(text): return {n:c for n,c in split(text) if n}
def put(contract,name,chunk):
    old=items(contract)[name]
    assert contract.count(old)==1,(name,contract.count(old))
    if 'export declare const' in chunk:
        chunk=chunk.replace('export declare const','export const')
        assert chunk.endswith(';'); chunk=chunk[:-1]+' = '+name+'Impl;'
    return contract.replace(old,chunk)
