# Until slice/determinations has its code: reads it as a namespace, so that the bundle builds. `on` before a run, `off` after.
import sys,re
B='/home/user/wt/s-action/packages/slice/action/src/'
R={'document.ts':['DETERMINATION_ID'],'sight.ts':['determinationOf'],'basis.ts':['breachStands','SUCCESS_ID']}
M='// SHIM\n'
for f,ns in R.items():
    s=open(B+f).read()
    if sys.argv[1]=='on' and M not in s:
        open(B+f+'.orig','w').write(s)
        def fix(m):
            names=[n.strip() for n in m.group(1).split(',') if n.strip()]
            t=[n.replace('type ','') for n in names if n.startswith('type ')]
            return ((f"import type {{ {', '.join(t)} }} from \"@civicsmith/slice-determinations\";\n" if t else '')
              +'import * as DET from "@civicsmith/slice-determinations";\n'+M
              +''.join(f"const {n} = ((DET as never as Record<string, unknown>)[\"{n}\"] ?? " + ('{ prefix: "'+('DETR' if n.startswith('DET') else 'GAIN')+'" }' if n.endswith('_ID') else '(() => null)')+") as typeof DET."+n+";\n" for n in ns))
        s2=re.sub(r'import \{([^}]*)\} from "@civicsmith/slice-determinations";\n',fix,s)
        # consts must follow imports: move them after last import
        c=''.join(l+'\n' for l in s2.split('\n') if l.startswith('const ') and '(DET as' in l)
        s2='\n'.join(l for l in s2.split('\n') if not (l.startswith('const ') and '(DET as' in l))
        i=[m.end() for m in re.finditer(r'^(?:import .*|\} from ".*");$',s2,re.M)][-1]
        s2=s2[:i]+'\n'+c+s2[i:]
        open(B+f,'w').write(s2)
    if sys.argv[1]=='off':
        import os
        if os.path.exists(B+f+'.orig'):
            # keep edits made meanwhile is not supported: edit only with the shim off
            os.replace(B+f+'.orig',B+f)
