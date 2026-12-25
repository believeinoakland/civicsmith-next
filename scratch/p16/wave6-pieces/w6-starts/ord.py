import re
p='docs/engineering/slices/splits/ORDER.md'; s=open(p).read()
P=r'<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> origin/main\n'
n=[0]
def g(m):
    n[0]+=1
    if n[0]==1:
        old="The starts and the first of the two jobs for users are written and not landed; the second is under way."
        assert old in m[2]
        return m[2].replace(old,"The starts are in, with the one starter of the family for the tests' worlds (`tools/world-acquisition`). The first of the two jobs for users is written and not landed; the second is under way.")
    return m[1]+m[2]
s=re.sub(P,g,s,flags=re.S); assert n[0]==2; open(p,'w').write(s)
