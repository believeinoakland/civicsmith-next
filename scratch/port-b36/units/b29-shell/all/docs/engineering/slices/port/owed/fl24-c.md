# `fl24-c`: no digest of what a prepared case rests on is kept in plain

The flaw notice `nwkk4nxer` (`slice/case-preparation`). Its decisions are in the pull request's description.

## Must act

- `slice/case-preparation` * -> none: `PreparedShown.sha256` is `null` once a case is void, and nothing on `main` reads it there; what `slice/case-signing` takes, `PreparedCase` and `preparedWithheld`, answers as before.
