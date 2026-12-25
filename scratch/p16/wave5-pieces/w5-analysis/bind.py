# Binds a paper's `export declare const` items to the code: bind.py <paper> <out> name=file ...
import re,sys
paper,out=sys.argv[1:3]; where=dict(a.split("=") for a in sys.argv[3:])
s=open(paper).read()
names=re.findall(r'^export declare const (\w+)',s,flags=re.M)
missing=[n for n in names if n not in where]; assert not missing,missing
parts=re.split(r'(?=^export declare const )',s,flags=re.M)
done=[parts[0]]
for p in parts[1:]:
    n=re.match(r'export declare const (\w+)',p).group(1)
    # the declaration ends at the first ';' at depth 0 followed by newline
    depth=0;i=0
    while True:
        c=p[i]
        if c in '({[<': depth+=1
        elif c in ')}]' : depth-=1
        elif c=='>' and p[i-1]!='=': depth-=1
        elif c==';' and depth==0: break
        i+=1
    done.append(p[:i].replace("export declare const","export const",1)+f" = {n}Impl"+p[i:])
s="".join(done)
by={}
for n in names: by.setdefault(where[n],[]).append(n)
imps="".join("import { "+", ".join(f"{n} as {n}Impl" for n in sorted(ns))+f' }} from "./src/{f}.ts";\n' for f,ns in sorted(by.items()))
last=[m for m in re.finditer(r'^(import [^;]*;|\} from "[^"]*";)\n',s,flags=re.M)][-1].end()
s=s[:last]+imps+s[last:]
open(out,"w").write(s)
