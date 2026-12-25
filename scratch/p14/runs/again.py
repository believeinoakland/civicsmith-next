# again.py <args.json> <from> <short,...|chain ;...> <out>: makes a script that takes finished units up again at <from>. ',' = one chain; '/' = chains side by side.
import json,sys,subprocess
f,fr,which,out=sys.argv[1:5]
a=json.load(open(f)); U={u['short']:u for c in a['chains'] for u in c}
note=" Coordinator, for this landing: read left.md and the unit's account first. An open pull request holds this one back only if it changes code in a package that this unit changes too, or in app/plane or edge/words where this unit does; documents alone hold nobody. The five held ones (400, 401, 403, 405, 406, 407, 410, 396) are left open on purpose."
ch=[]
for c in which.split('/'):
    ch.append([dict(U[s],**{'from':fr,'land':U[s].get('land','')+note}) for s in c.split(',')])
a['chains']=ch; json.dump(a,open(out+'.json','w'),indent=1)
subprocess.check_call(['python3','mk.py','units-here.js',out+'.json',out+'.js','p14-'+out,fr+' again: '+which])
