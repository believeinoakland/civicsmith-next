#!/usr/bin/env bash
# On this machine alone: at most two `pnpm check` at once, a third while 6 GB are free. Everything else goes straight through.
R=/opt/node22/bin/pnpm
c=
for a in "$@"; do case "$a" in -*) ;; check|test:all) c=1; break;; run) ;; *) break;; esac; done
[ -n "$c" ] && [ -z "${PNPM_CHECK_HELD:-}" ] || exec "$R" "$@"
L=/tmp/pnpm-check-locks; mkdir -p "$L"
while :; do
  for n in 1 2 3; do
    if [ $n = 3 ]; then f=$(awk '/MemAvailable/{print int($2/1048576)}' /proc/meminfo); [ "$f" -ge 6 ] || continue; fi
    exec 9>"$L/$n"
    if flock -n 9; then PNPM_CHECK_HELD=1 "$R" "$@"; exit $?; fi
    exec 9>&-
  done
  sleep 3
done
