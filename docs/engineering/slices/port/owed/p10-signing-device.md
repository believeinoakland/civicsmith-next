# p10-signing-device

**Met:**

- `ui/signing`: "The second kind of key, held by a device or a security key". Tried once in Chromium with a virtual device and a virtual security key; a real one is still among the interface's trials.

**Owed by others:**

- `ui/settings`, `ui/case`: what each must show for either kind of key is in `packages/ui/signing/CLAUDE.md`, "What a screen must show". It adds to the row on registering a key: before a kept key is removed, the member is told what that can end; `KEY_KINDS` now carries what is told of each kind, a key is made with `Making` (a device's takes the name `DEVICE_KEY_NAME` says), and `deviceKeyFrom` finds a device's key in a browser that doesn't keep it.

**For the canon:**

- `ext5xa`, now that the second kind has its code: in place of "It makes a personal key opened by a passphrase, keeps it on the member's device sealed so that only the passphrase opens it, gives it out as a file and takes it back, removes it", say "It makes a personal key opened by a passphrase, keeps it on the member's device sealed so that only the passphrase opens it, gives it out as a file and takes it back; or has a device or a security key make one, whose private half the page is never given, and keeps only what the browser finds it by. It removes what it keeps". This replaces the shorter words `OWED.md` has for it beside `t1np75`.

## Must act

- `kernel/credentials` `SIGNING_KEY_KINDS` -> none: its type now states each kind and its facts, which were its value already, so that the compiler holds `ui/signing` to them.
