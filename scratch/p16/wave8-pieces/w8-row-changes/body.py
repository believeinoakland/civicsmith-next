import re
D='/tmp/claude-0/s/952222146101/scratchpad/wave8-pieces/w8-row-changes/'
rows=[]
for l in open(D+'below4.txt'):
    m=re.match(r'^  \S{6}  (\S+): (.*)$',l)
    if m: rows.append(f"`{m[1]}` "+', '.join(re.findall(r'\bn[0-9a-z]{8}\b',m[2])))
print(open(D+'body.head').read().replace('@@NOTICES@@','; '.join(rows)+'.').rstrip())
