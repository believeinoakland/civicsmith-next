import sys,re
f=sys.argv[1]; L=open(f).read().split('\n'); 
for n in sys.argv[2:]:
  for i,l in enumerate(L):
    if re.match(r'(export )?(declare )?(export declare const|export type|type|export const) '+n+r'\b',l):
      a=i
      while a>0 and (L[a-1].startswith('//') or L[a-1].startswith(' *') or L[a-1].startswith('/**')): a-=1
      b=i
      while not L[b].rstrip().endswith(';') or L[b].startswith(' ') : b+=1
      print(f'--{f.split("/")[-1]}:{i+1}'); print('\n'.join(L[a:b+1])); break
  else: print('MISSING',n)
