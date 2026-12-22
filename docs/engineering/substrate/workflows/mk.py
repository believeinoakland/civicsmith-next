# Writes a runnable workflow from level.js and a JSON file of its args, so long args need not be typed into the call:
#   python3 mk.py level.js args.json out.js <name> "<description>"   then run Workflow with scriptPath out.js.
import sys,json,re
src,argsf,out,name,desc=sys.argv[1:]
s=open(src).read(); a=json.load(open(argsf))
s=re.sub(r"name: 'tier-level'",f"name: {json.dumps(name)}",s,1)
s=re.sub(r"description: 'One level[^']*'",f"description: {json.dumps(desc)}",s,1)
i=s.index("const opts =")
head,body=s[:i],s[i:]
body=re.sub(r"\bargs\.","A.",body)
open(out,"w").write(head+"const A = "+json.dumps(a)+"\n"+body)
