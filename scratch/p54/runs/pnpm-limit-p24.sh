#!/usr/bin/env bash
# one `pnpm check` at any time; a second only while the load is under 5 and 9 GB are free, seen twice 20 s apart; everything else goes straight through
R=/opt/node22/bin/pnpm
[ "${1:-}" = check ] && [ -z "${PNPM_CHECK_SLOT:-}" ] || exec "$R" "$@"
export PNPM_CHECK_SLOT=1
room() { read -r l _ < /proc/loadavg; [ "${l%.*}" -lt 5 ] && [ "$(awk '/MemAvailable/{print int($2/1048576)}' /proc/meminfo)" -ge 9 ]; }
while :; do
  exec 9>/tmp/pnpm-check.1.lock; flock -n 9 && { "$R" "$@"; exit $?; }
  if room && sleep 20 && room; then exec 9>/tmp/pnpm-check.2.lock; flock -n 9 && { "$R" "$@"; exit $?; }; fi
  sleep $((3 + RANDOM % 4))
done
