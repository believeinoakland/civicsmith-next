import re,sys
t=open(sys.argv[1]).read()
n=re.findall(r'^export declare const (\w+)',t,re.M)
imp=''.join(f'import {{ {x} as {x}Impl }} from "./src/{f}.ts";\n' if False else '' for x,f in [])
groups=[n[i::5] for i in range(5)]
imp=''.join('import {\n'+''.join(f'  {x} as {x}Impl,\n' for x in g)+f'}} from "./src/section{i}.ts";\n' for i,g in enumerate(groups) if g)
out=t.replace('export declare const','export const')
def bind(m): return m.group(0)
parts=re.split(r'(?m)^(?=export const \w+)',out); res=[parts[0]]
for p in parts[1:]:
    x=re.match(r'export const (\w+)',p).group(1)
    e=re.search(r';\n(?=\n|/\*\*|//|export|$)',p)
    res.append(p[:e.start()]+f' = {x}Impl'+p[e.start():])
o=''.join(res); i=o.index('// ---- binding ----'); sys.stdout.write(o[:i]+imp+'\n'+o[i:])
