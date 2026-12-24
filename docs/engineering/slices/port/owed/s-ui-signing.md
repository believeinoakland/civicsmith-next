# What `s-ui-signing` leaves

## Met

- `nxrq5r`'s row on the interface's packages, in part: `ui/signing` has its canon entry (`ext5xa`) and its code. `ui/entry` and `ui/interface` are their own units'.

## Owed by others

- `ui/settings`, which registers the key (`5eypw9`, `byydpx`), and `ui/case`, which registers one within the ceremony (`cg6zej`): ask for the passphrase twice and compare; say before a key is made that nobody can recover the passphrase, and that without its file a key kept on this device alone is gone if the browser loses it; draw `KEY_ADVICE` once beside registering, and nowhere else; offer the kinds of `KEY_KINDS`; before a key from a file is kept, open it once with no text (`signWith`). The passphrase's field takes `password`, with `autocomplete` "off", so that the browser doesn't keep it beside the member's password.
- `ui/case`, which signs: show each text whole before the passphrase is asked, and hand `signWith` those very texts; before that, compare the public half with `ToSign.keys` of `slice/case-signing`, so that a key that isn't registered or approved is told before the signing.
- `ui/shell`, with the unit that needs them first (`ui/settings`): a button for what is no act of the program's, since `act` takes an op alone (save my key's file, keep this key here, remove it from this device); a way to hand the member a file to save (`keyFileOf`); and whether this is the member's own computer or a shared one, which the shell keeps and tells no screen, so that a key isn't offered to be kept on a shared one. `main` has none of the three.
- `s-device-signatures` (`../../workflows/wave2.json`): the checks of a device's and a security key's signatures. Until then no second kind is offered here.

## Owes

- The second kind of key, once those checks are on `main`: what is added, and where, is in the package's `CLAUDE.md`. The advice already names both; if `ui/settings` is shown to members before that, its screen offers no such key yet.
