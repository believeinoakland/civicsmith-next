# Writes a runnable workflow from units.js and a JSON file of its args, so long args need not be typed into the call:
#   python3 mk.py units.js args.json out.js <name> "<description>"   then run Workflow with scriptPath out.js.
import sys,json,re,uuid
src,argsf,out,name,desc=sys.argv[1:]
s=open(src).read(); a=json.load(open(argsf))
a['run']=uuid.uuid4().hex[:8]  # units.js finds its workers' transcripts by it
s=re.sub(r"name: 'tier-(?:level|units)'",f"name: {json.dumps(name)}",s,count=1)
s=re.sub(r"description: '[^']*'",f"description: {json.dumps(desc)}",s,count=1)
i=s.index("const opts =")
head,body=s[:i],s[i:]
body=re.sub(r"\bargs\.","A.",body)
open(out,"w").write(head+"const A = "+json.dumps(a)+"\n"+body)
