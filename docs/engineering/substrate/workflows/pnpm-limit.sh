#!/usr/bin/env bash
# at most two `pnpm check` at once, a third while 6 GB are free; everything else goes straight through
R=/opt/node22/bin/pnpm
[ "${1:-}" = check ] && [ -z "${PNPM_CHECK_SLOT:-}" ] || exec "$R" "$@"
export PNPM_CHECK_SLOT=1
while :; do
  for n in 1 2 3; do
    if [ $n = 3 ] && [ "$(awk '/MemAvailable/{print int($2/1048576)}' /proc/meminfo)" -lt 6 ]; then continue; fi
    exec 9>"/tmp/pnpm-check.$n.lock"; flock -n 9 && { "$R" "$@"; exit $?; }
  done
  sleep 3
done
