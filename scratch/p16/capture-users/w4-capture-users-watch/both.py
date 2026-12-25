import re,sys
for f in sys.argv[1:]:
    s=open(f).read()
    def r(m):
        a,b=m[1],m[2]
        if f.endswith('test/workers/tsconfig.json'): return a+"    },\n    {\n"+b
        return a+b
    s=re.sub(r"<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> origin/main\n",r,s,flags=re.S)
    assert '<<<<' not in s
    open(f,'w').write(s)
