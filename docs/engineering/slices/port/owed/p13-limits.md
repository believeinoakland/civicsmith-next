# `p13-limits`: the depth a case's page may reach

## Met

- `slice/public-read`: "`PUBLIC_CASE_LIMITS.depth` is 36, and its contract says that a case's page given is always within it".

## Must act

- `slice/public-read` `PUBLIC_CASE_LIMITS` -> none: `depth` is 37, one more than before. `slice/import`, the one package that names it, takes `bytes` alone, and reads the page by `readPulledPage`, which reads as deep as that.
