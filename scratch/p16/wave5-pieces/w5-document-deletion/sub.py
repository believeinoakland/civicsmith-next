def sub(path,pairs):
    s=open(path).read()
    for a,b in pairs:
        n=s.count(a)
        assert n==1,(path,n,a[:120])
        s=s.replace(a,b)
    open(path,'w').write(s)
