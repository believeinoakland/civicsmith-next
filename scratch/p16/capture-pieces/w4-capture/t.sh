cd /home/user/w4-capture/packages/intake/capture
for t in "$@"; do node --test test/$t.test.ts 2>&1 | grep -vE "node:internal|Warning|duration_ms|type: 'test'|^ *\.\.\.|^ *---|TAP|warnings" ; done
