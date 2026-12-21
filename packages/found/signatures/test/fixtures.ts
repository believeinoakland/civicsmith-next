// Signatures pinned from stock OpenSSH, so what `ssh-keygen -Y sign` writes is verified on every machine, ssh-keygen
// on PATH or not. The package carries no signer: these, fresh ssh-keygen signatures and the field-by-field test
// signer in helpers.ts are the signatures its tests verify.

/** Signed by OpenSSH 9.6p1 in `bio-release` over `msg`. */
export const PINNED = {
  pub: "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMAATz95Xd15iuuK5zLFjBydY8u2jG37egk1MvtDAph sparky-release",
  msg: "hello bio release\n",
  sig: `-----BEGIN SSH SIGNATURE-----
U1NIU0lHAAAAAQAAADMAAAALc3NoLWVkMjU1MTkAAAAg4wABPP3ld3XmK64rnMsWMHJ1jy
7aMbft6CTUy+0MCmEAAAALYmlvLXJlbGVhc2UAAAAAAAAABnNoYTUxMgAAAFMAAAALc3No
LWVkMjU1MTkAAABAk3JISyJJOyePcA2Oge+Juv5QR/QDQxZHAsEdPXWR1aXgHZ+Mr4lkQL
2y4ylxfMGENlue22wQJPGLDCquud/hCQ==
-----END SSH SIGNATURE-----
`,
};

/** One throwaway key's signatures, made by OpenSSH 9.6p1 `ssh-keygen -Y sign` (sha512): `notice` over the statement
 * of release-notice.test.ts's NOTICE in `bio-release-notice`, `release` over `asset bytes` in `bio-release`, and
 * `fleet` over the fleet statement of version 0.85.0 with no members in `bio-release-fleet`. */
export const KEYGEN = {
  pub: "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIMO2/VQRcnriIHTNR7dp+WtRPk0c4sjrU7hJzIzOsxsO fixture-release",
  notice: `-----BEGIN SSH SIGNATURE-----
U1NIU0lHAAAAAQAAADMAAAALc3NoLWVkMjU1MTkAAAAgw7b9VBFyeuIgdM1Ht2n5a1E+TR
ziyOtTuEnMjM6zGw4AAAASYmlvLXJlbGVhc2Utbm90aWNlAAAAAAAAAAZzaGE1MTIAAABT
AAAAC3NzaC1lZDI1NTE5AAAAQAn7rw21Y0Ty0dfhmMLsuLhCr9iUjLAfhUdk9OGfXYKgvo
Dv352ApgVgAQ9Wh59aRZ5wLvT+JpsPJhB0pf6rjgQ=
-----END SSH SIGNATURE-----
`,
  release: `-----BEGIN SSH SIGNATURE-----
U1NIU0lHAAAAAQAAADMAAAALc3NoLWVkMjU1MTkAAAAgw7b9VBFyeuIgdM1Ht2n5a1E+TR
ziyOtTuEnMjM6zGw4AAAALYmlvLXJlbGVhc2UAAAAAAAAABnNoYTUxMgAAAFMAAAALc3No
LWVkMjU1MTkAAABAGqOO+DloFbD3MwVXHUGPFY595KtSuBQK3BA79+c+n8zwtNMVHR3GHn
25eefmdnrr+9C2jwocjGoVV6l7dlZwBA==
-----END SSH SIGNATURE-----
`,
  fleet: `-----BEGIN SSH SIGNATURE-----
U1NIU0lHAAAAAQAAADMAAAALc3NoLWVkMjU1MTkAAAAgw7b9VBFyeuIgdM1Ht2n5a1E+TR
ziyOtTuEnMjM6zGw4AAAARYmlvLXJlbGVhc2UtZmxlZXQAAAAAAAAABnNoYTUxMgAAAFMA
AAALc3NoLWVkMjU1MTkAAABAhK773CFPSGRO3/1OoFuK32tUWTfilULIzrZP+AO83JO/ZC
zUPLUIKymqZ9YyynboyEaPw/wJRZ2Zjyg8iHouDw==
-----END SSH SIGNATURE-----
`,
};
