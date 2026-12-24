L=/tmp/claude-0/s/874049660826/scratchpad/p10-provider-programs/lab; cd $L
# use: R=routes HM=home KEYENV="NAME=val ..." run 'command'
run(){ mkdir -p $L/$HM; BODY=400000 P=$L/bin H=$L/$HM timeout ${T:-60} ./in.sh $L/$R $L/t.log env ${KEYENV:-X=1} bash -c "$1" 2>&1 | cut -c1-${W:-900}; }
sum(){ python3 sum.py t.log | cut -c1-${1:-300}; }
B="droid exec -o stream-json --no-cloud-sync --no-telemetry --disable-builtin-skills"
ask(){ python3 - "$1" "$2" "$3" > ask.sh <<'X'
import json,sys
t,cmd,model=sys.argv[1:4]
calls=[json.loads(open('init.txt').read()),["session/new",{"cwd":"$H/work","mcpServers":[]}]]
if model: calls.append(["session/set_config_option",{"sessionId":"$S","configId":"model","value":model}])
calls.append(["session/prompt",{"sessionId":"$S","prompt":[{"type":"text","text":t}]}])
import os
print("node $PWD_/acp.mjs %s '%s' %s"%(os.environ.get('S','15'),json.dumps(calls).replace("'","'\\''"),cmd))
X
sed -i "s#\$PWD_#$L#" ask.sh; }
hostrun () 
{ 
    T=${T:-300};
    W=700;
    HM=h-host R=$1 KEYENV="${KEYENV:-X=1}" run "node $L/host.mjs $2" | grep -v 'ExperimentalWarning\|trace-warnings'
}
