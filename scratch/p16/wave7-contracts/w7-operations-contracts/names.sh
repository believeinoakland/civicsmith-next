cd /home/user/w7-operations-contracts
for n in "$@"; do c=$(grep -rlw -- "$n" packages/*/*/contract.ts docs/engineering/slices tools/*/src tools/*/contract.ts packages/*/*/src 2>/dev/null | grep -v 'contracts/slice-\(standing-acts\|operations\|sweeps\).ts\|owed/w7-operations' | head -4 | tr '\n' ' '); echo "$n: $c"; done
