import re,sys
for p in sys.argv[1:]:
    t=open(f'out/{p}.ts').read()
    parts=re.split(r'^// ---- (.*) ----$',t,flags=re.M)
    print(p,'head+imports',len(parts[0].encode()))
    for a,b in zip(parts[1::2],parts[2::2]): print('  ',len(b.encode()),a, len(re.findall('^export',b,re.M)))
