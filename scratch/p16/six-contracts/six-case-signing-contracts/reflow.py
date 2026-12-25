import re,textwrap
src=open('/tmp/claude-0/s/952222146101/scratchpad/six-contracts/six-case-signing-contracts/build.py').read(); i=src.index('import textwrap') if 'import textwrap' in src else src.index('def flow'); j=src.index('t=flow(t)')
ns={'re':re,'textwrap':textwrap}; exec(src[i:j],ns)
for n in ('preparation','checks'):
    f='docs/engineering/slices/splits/contracts/slice-case-%s.ts'%n; t=open(f).read(); open(f,'w').write(ns['flow'](t))
