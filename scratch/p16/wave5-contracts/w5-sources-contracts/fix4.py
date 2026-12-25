S='/tmp/claude-0/s/952222146101/scratchpad/wave5-contracts/w5-sources-contracts/'
exec(open(S+'fix1.py').read().split('# ---------------- inbox')[0])
f=F('tpl/inbox.ts')
f.w("whether a part of a copy brought them back; the others here","the others here")
f.w("  readonly cameBack: boolean;\n","") if False else None
assert f.t.count("  readonly cameBack: boolean;\n")==1; f.t=f.t.replace("  readonly cameBack: boolean;\n","")
f.w("A withdrawal is never lost, refused or hidden.","A withdrawal by a secret known here is never lost, refused or hidden.")
f.w("Whoever asks for a copy, signs it or is told of it is told so before it is made, by `slice/export`, so that members pull first what is to go along.","Whoever asks for a copy, signs it or learns of it is told so beforehand, by `slice/export`, so that members first pull what is to go along.")
f.w("which the sender is told and so can reach a member another way.","which the sender is told, and can then reach a member another way.")
f.save()
p=S+'changes.mjs'; t=open(p).read()
def r(a,b):
    global t
    assert t.count(a)==1,(a,t.count(a)); t=t.replace(a,b)
r('"a question that is not that source\'s,","a question that is not that source\'s, but for a withdrawal of one who came back (`answerAsSource`),"','"a question that is not that source\'s, a consent with no question,","a consent with no question or with one that is not that source\'s,"')
r("Of a sender whom a part of a team's copy brought back (`Sender.cameBack`), a withdrawal whose question isn't known here is taken as one of everything, as the question may be in a part still closed; and one of everything","A withdrawal by a known secret, with a question not known to be that source's, is taken as one of everything, as the question may be in a part of a team's copy still closed; one of everything")
open(p,'w').write(t)
