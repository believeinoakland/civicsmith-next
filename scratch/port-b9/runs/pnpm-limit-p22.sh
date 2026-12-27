#!/usr/bin/env bash
# one `pnpm check` at any time, a second while 6 GB are free, a third while 9 are; everything else goes straight through
R=/opt/node22/bin/pnpm
[ "${1:-}" = check ] && [ -z "${PNPM_CHECK_SLOT:-}" ] || exec "$R" "$@"
export PNPM_CHECK_SLOT=1
while :; do
  for n in 1 2 3; do
    [ $n = 1 ] || [ "$(awk '/MemAvailable/{print int($2/1048576)}' /proc/meminfo)" -ge $((3*n)) ] || continue
    exec 9>"/tmp/pnpm-check.$n.lock"; flock -n 9 && { "$R" "$@"; exit $?; }
  done
  sleep $((3 + RANDOM % 4))
done
