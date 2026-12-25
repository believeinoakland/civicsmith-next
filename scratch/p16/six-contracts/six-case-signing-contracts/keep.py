import subprocess,difflib,re
P='docs/engineering/slices/splits/contracts/slice-case-%s.ts'
drop=['signed accounts of its capture','Someone or some body','it, which the case then discloses','tie of their own before','comes to something else now','something missing from that work','So of two owners','who checked together','cases there that came to be void','a member looks again, or moves']
for n in ('checks','preparation'):
    old=subprocess.check_output(['git','show','HEAD:'+P%n],text=True).split('\n'); new=open(P%n).read().split('\n'); out=[]
    for tag,a,b,c,d in difflib.SequenceMatcher(None,old,new,autojunk=False).get_opcodes():
        txt='\n'.join(old[a:b]+new[c:d])
        out+= old[a:b] if tag!='equal' and any(x in txt for x in drop) else new[c:d]
    open(P%n,'w').write('\n'.join(out))
f=P%'signing'; t=open(f).read()
a=" *  say. An id that names nothing the project has is taken like any other, and a record that is hidden from the caller\n *  is answered as one that isn't there, by `not_judged` and with nothing recorded; so an answer never says what is\n *  there, and nobody clears words they can't read. Admitted to a session of an owner who may read all of the case.\n *  Rung: reversible. */"
assert a in t
t=t.replace(a," *  say. An act's id that names nothing the project has is taken like any other, and a record hidden from the caller is\n *  answered as one that isn't there, by `not_judged` and with nothing recorded; so an answer never says what is there,\n *  and nobody clears words they can't read. Admitted to a session of an owner who may read all of the case. Rung:\n *  reversible. */")
open(f,'w').write(t)
