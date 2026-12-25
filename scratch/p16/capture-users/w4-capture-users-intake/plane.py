import re
def go(f,marks,cap,fmt):
    t=open(f).read()
    for m,hs in marks.items():
        i=t.index(m); j=t.index(cap,i); k=t.index('}),',i); assert j<k,(f,m)
        ind=re.search(r'( *)$',t[:j]).group(1); e=j+len(cap)
        t=t[:e]+''.join('\n'+ind+fmt(h) for h in hs)+t[e:]
    open(f,'w').write(t)
go('packages/app/plane/src/compose.ts',{'startFileSafety({':['withholding'],'startAcquisition({':['reviewing','withholding'],'startContent({':['reviewing','withholding'],'startSources({':['gathering','withholding']},' capturing,',lambda h:h+',') if False else None
f='packages/app/plane/src/compose.ts'; t=open(f).read()
for m,hs in {'startFileSafety({':['withholding'],'startAcquisition({':['reviewing','withholding'],'startContent({':['reviewing','withholding'],'startSources({':['gathering','withholding']}.items():
    i=t.index(m); j=t.index('      capturing,\n',i); assert j<t.index('    }),\n',i); e=j+len('      capturing,\n'); t=t[:e]+''.join('      '+h+',\n' for h in hs)+t[e:]
i=t.index('startRegisters({'); e=t.index('      ...intake,\n',i)+len('      ...intake,\n'); t=t[:e]+'      gathering,\n      reviewing,\n      withholding,\n'+t[e:]
open(f,'w').write(t)
for n,hs in {'intake-file-safety':['withholding'],'intake-acquisition':['reviewing','withholding'],'slice-content':['reviewing','withholding'],'intake-sources':['gathering','withholding']}.items():
    f='tools/world/src/%s.ts'%n; t=open(f).read(); c='      capturing: capturingOf(w),\n'; assert t.count(c)==1
    t=t.replace(c,c+''.join('      %s: %sOf(w),\n'%(h,h) for h in hs))
    t=re.sub(r'import \{ ([^}]*) \} from "./intake-capture.ts";',lambda m:'import { '+', '.join(sorted(m.group(1).split(', ')+[h+'Of' for h in hs]))+' } from "./intake-capture.ts";',t)
    open(f,'w').write(t)
