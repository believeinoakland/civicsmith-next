import re,sys
for a in sys.argv[2:]:
    s=open('docs/engineering/slices/splits/contracts/'+sys.argv[1]+'.ts' if '/' not in sys.argv[1] else sys.argv[1]).read().split('\n')
    for i,l in enumerate(s):
        if re.match(r'export (declare )?(const|type|function) '+a+r'\b',l):
            j=i-1
            while j>=0 and (s[j].startswith('// canon') or s[j].startswith('/**') or s[j].startswith(' *')): j-=1
            k=i+1
            while k<len(s) and not re.match(r'(/\*\*|// |export )',s[k]): k+=1
            print('\n'.join(x for x in s[j+1:k] if not x.startswith('// canon')).rstrip()+'\n')
