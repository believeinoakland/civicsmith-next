# What `s-device-signatures` leaves

## Met

- `kernel/credentials`, `found/signatures`, `slice/case-signing`, `tool/case-checker`: "A key held by a device, or a security key, can't be registered, sign or be checked yet", but for the making of the key and its signature in the browser, which is `ui/signing`'s, and the code of `slice/case-signing`.

## Owed by others

- `ui/signing`: the second kind of key ("Must act"). In the browser: `navigator.credentials.create` with the algorithm ES256 (-7) alone, `rp.id` the page's own host, no attestation, no extension, a key the device can find by itself (`residentKey` "preferred"), and a user's name that says "signing key"; `deviceKeyOf` over `getPublicKey()`. To sign: `stateTogether` over the texts, one `navigator.credentials.get` over `deviceChallenge` of its `statement`, `armorDeviceAnswer`, then `verifySshsig` by the key before it is given back, and each text's signature is that one followed by its text of `after`. The credential's id is kept in that browser beside the key's public half, as a personal key's sealed text is; nothing on the server holds it.
- `ui/settings` and `ui/case`: beside a device's key, say that it signs only at the address it was made for, so that a team that moves to another address has its owners register a key there; what was signed before stays checkable.
- `slice/case-signing`, with its code: nothing more than its contract says. It passes the signatures on as they are given, and `verifyEdition` takes both kinds.

## For the canon

- `28se92`: "Where a device asks its owner at every signature, it signs once a digest of the edition, its findings and their evidence together, and each is given that signature with the way from it to what was signed, so a reader still checks any one alone, with ordinary tools, and learns nothing of the others."
- A rule beside `16eptb`: "A device's signature is taken in the form OpenSSH gives one made in a browser. It counts only where the device says that somebody was there, at the address its key was made for and not inside another site's page. Nothing that names the device, its make or its number is asked for, taken or published. A reader does learn, since the signature covers it, how often the device has signed, whether it knew its owner by more than a touch, and whether the key can be on other devices too. Whether the owner was known by a finger, a face, a PIN or a touch is graded nowhere."
- `5m423h`, which says that the package "verifies and never makes" signatures: "Signatures in the SSH signature format, which it verifies, and timestamp statements. It holds no private key and never signs; what a device has signed in a browser it writes in that format."
- `t1np75`, the ratify key: "It is a personal key, or one that a device or a security key holds."
- `ext5xa`: "makes a personal key opened by a passphrase, or has a device make one".

## Must act

- `found/signatures` `SshPublicKey`, `normalizeKey`, `verifySshsig` -> `ui/signing`: offer the second kind of key, by `deviceKeyOf`, `deviceChallenge`, `stateTogether` and `armorDeviceAnswer`; "Owed by others" above says how.
- `kernel/credentials` `SIGNING_KEY_KINDS` -> `ui/signing`: take the kinds offered, their order and what is advised from it (its `KEY_KINDS` and `KEY_ADVICE`), so that the advice stands in one place.
- `found/signatures` * -> none: a signature or a key taken before is taken as it was, and every other user gives both on as they are.
- `kernel/credentials` * -> none: a roster's entry says its kind too, and nothing else reads one yet.
- `slice/case-document` * -> none: comments, which say that one signature may cover a case.
- `slice/publication` * -> none: comments, likewise.
- `slice/public-read` * -> none: comments; the keys' text is as before for a personal key.
- `slice/case-signing` * -> none: a comment, for its own code.
- `tool/case-checker` * -> none: comments.
