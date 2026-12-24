#!/bin/bash
# in.sh ROUTES LOG CMD... : runs CMD in a namespace with no network but the stand-in, in a clean environment
L=/tmp/claude-0/s/874049660826/scratchpad/p10-provider-programs/lab
rm -f $L/up; : > $2
exec env -i DEADR=$DEADR PATH="${P:-}:/opt/node22/bin:/usr/local/bin:/usr/bin:/bin" L=$L HOME="${H:-$L/home}" LANG=C.UTF-8 TERM=dumb NO_COLOR=1 BODY="${BODY:-1500}" unshare -n -m bash -c '
python3 -I $L/lo.py
echo "nameserver 127.0.0.1" > $L/resolv; echo "127.0.0.1 localhost" > $L/hosts
mount --bind $L/resolv /etc/resolv.conf; mount --bind $L/hosts /etc/hosts
/opt/node22/bin/node $L/world.mjs "$1" "$2" & W=$!; shift 2
for i in $(seq 200); do [ -e $L/up ] && break; sleep 0.05; done
[ -e $L/all.crt ] || cat /etc/ssl/certs/ca-certificates.crt $L/ca.crt > $L/all.crt
export NODE_EXTRA_CA_CERTS=$L/all.crt SSL_CERT_FILE=$L/all.crt REQUESTS_CA_BUNDLE=$L/all.crt CURL_CA_BUNDLE=$L/all.crt
cd $HOME; "$@"; X=$?; kill $W; exit $X' x "$@"
