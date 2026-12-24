dsh web --no-open --port 4555 > web.log 2>&1 &
for i in $(seq 100); do grep -q token= web.log && break; sleep 0.2; done
u=$(grep -o 'http://[^ ]*token=[^ ]*' web.log); curl -s -o /dev/null -D h.txt "$u"; head -8 h.txt
ck=$(grep -i '^set-cookie' h.txt | sed 's/^[^:]*: //; s/;.*//' | tr -d '\r'); 
call(){ curl -s -X POST "http://127.0.0.1:4555/api/account/$1" -H "cookie: $ck" -H 'origin: http://127.0.0.1:4555' -H 'content-type: application/json' -d "{\"type\":\"client-request\",\"rpcId\":\"r\",\"method\":\"account/$1\",\"payload\":$2}"; echo; }
call getState '{"args":{}}'
call startSignIn '{"args":{"client":{"version":"0.3.0-rc.4","locale":"en","timezoneOffsetSeconds":0},"callbackOrigin":"http://127.0.0.1:4555","loginSource":"web"}}'
sleep 1; call getState '{"args":{}}'
st=$(sed 's/.*//' /dev/null)
state=$(cat /tmp/claude-0/s/874049660826/scratchpad/p10-provider-programs/lab/state 2>/dev/null)
curl -s -i "http://127.0.0.1:4555/oauth/callback?code=${CODE:-GOOD}&state=$(cat /tmp/claude-0/s/874049660826/scratchpad/p10-provider-programs/lab/state)" | head -5
sleep 1; call getState '{"args":{}}'
