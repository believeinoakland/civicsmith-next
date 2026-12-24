# p14-leftovers: what the installer's contract says of the listed AI providers

## Met

- `dist/installer`: the contract's part of "At the step `gateways`, of an install and of an update, make the custom provider" (item 535; `r211j0`). It tells the account's gateway of what the release lists (`GatewaySettings.providers` of `dist/bundler`, which has them from `KeyDoor.custom` already). The code, and reading from Cloudflare's list whether the permission covers it, are still owed there.
- `fleet/provider-programs`: "Kimi Code: a sign-in refused (401) whose refresh still works" and "Poe Code: refuse a wrong pasted address at once" were met by `p12-programs` and still stand in `OWED.md`.

## Must act

- `dist/installer` `StepName`, `PermissionReason` -> none: the comments alone changed, and the package has no code.
