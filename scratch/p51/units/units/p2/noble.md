# The three packages of noble cryptography: what changed since each was audited (read 2 January 2027)
For the pull request's description. Used by `packages/found/lawyer-file/src/opening.ts` alone, in the lawyer's browser.

| Package, pinned | Used | Last audited version, by its README | What is newer than that audit in what is used |
|---|---|---|---|
| `@noble/curves` 2.5.2 (22 December 2026) | `x25519.getSharedSecret`, `getPublicKey` | 2.3.0, August 2026, Trail of Bits, "everything" (1.6.0, September 2024, Cure53, had `montgomery` in scope) | little, see 1 |
| `@noble/ciphers` 2.5.0 (8 December 2026) | `gcm(key, nonce, AAD).decrypt` | 1.0.0, September 2024, Cure53 | **the whole inside of AES-GCM was rewritten**, see 2 |
| `@noble/hashes` 2.5.1 (18 December 2026; the one that curves 2.5.2 asks for) | `pbkdf2`, `hkdf`, `sha256` | 1.0.0, January 2022, Cure53 | **the inside of SHA-256 was rewritten, HMAC, PBKDF2 and HKDF reworked around it**, see 3 |

**So no audit covers the AES, SHA-256, PBKDF2 and HKDF code that the page runs.** What speaks for it: the form is the same as the standards', the case holds each of the four steps to published vectors, and a file sealed by the runtime's own cryptography has to open by it. What the vectors can't show is how long a step takes, or what it leaves in memory. Older versions are no better: each package's SECURITY.md calls versions below 2.4.0 (curves) and 2.5.0 (ciphers, hashes) no longer supported.

**1. X25519, 2.3.0 to 2.5.2** (source of both versions compared, `abstract/montgomery.ts`, `ed25519.ts`):
- The ladder begins with `P + u` in place of `u`, the same number in the field, so that a small value sent by the other side doesn't make it run in another time.
- Options are read as the object's own, and copied, so that a changed `Object.prototype` is never used. The rest is types.
- Changelog: 2.3.0 itself, the audited one, mended that a remote party could learn some 4 bits of a lasting private key from the time X25519 takes, over many samples. That doesn't touch this page: nobody measures it from outside, and its key is used for one taking.
- `getPublicKey` goes by the tables of Ed25519 (`edwards.ts`, `curve.ts`), blinded by random numbers where the browser has them, and without where it hasn't. In both versions.

**2. AES-256-GCM, 1.0.0 to 2.5.0** (source of both compared, `aes.ts` of 989 and of 2,870 lines):
- Since 2.5.0 the key schedule, the counter and GHASH work on buffers of the module that are wiped after each call, by unrolled code that the package generates; 1.0.0 made new ones each time. Two to three and a half times faster, says the changelog.
- As before: the proof is compared before anything is decrypted, over all its bytes; a nonce of 12 bytes goes the standard's way, and the page gives no other. The audit's finding of weight "High" (NBL-04-004) was of other lengths of nonce. Its "Medium" (NBL-04-001), that AES by tables takes a time that depends on the key, still holds, and the README says so: a program on the lawyer's own device could measure it. The page tells the lawyer that such a program can read along anyway.
- Changelog between: inputs checked more strictly (1.1.0 to 1.1.3, 2.4.0, 2.5.0), "many minor issues (nothing high-severity)" in 2.5.0, a review of all files by the author in March 2026.

**3. SHA-256, HMAC, PBKDF2, HKDF, 1.0.0 to 2.5.1** (source compared, `sha2.ts`, `hmac.ts`, `pbkdf2.ts`, `hkdf.ts`):
- SHA-256: since 2.5.0 two rounds at a time over 16 words, generated; short texts go a way of their own. Its constants are worked out as it loads and held to a checksum.
- PBKDF2: the same loop as in 1.0.0 (each round the HMAC of the last, all added up), driving the two halves of HMAC by themselves. A length of 0 is refused (2.2.0).
- HKDF: the same two steps; a first key shorter than the digest is refused; what stands between is wiped.
- Texts are taken as bytes alone since 2.0.0, which the audit had asked about (NBL-02-011); the page gives bytes.
- The one wrong result in the changelog is BLAKE3 of over 8 GiB in 2.5.0, mended in 2.5.1, and not used.

**How they were published:** each by the repository's own GitHub Actions, approved by the author, with a provenance statement (registry.npmjs.org). The statement was not checked by signature. The digests of the three tarballs that were read are those in our lockfile. No install script; curves needs hashes, the other two nothing. MIT.

**Size:** the page's script, bundled once: 62.6 KB, 23 KB compressed, of which noble some 53 KB. The program's half, bundled alone: 2.4 KB, and nothing of noble in it.

**Sources:** registry.npmjs.org/@noble/{curves,ciphers,hashes} and the tarballs curves 2.3.0 and 2.5.2, ciphers 1.0.0 and 2.5.0, hashes 1.0.0 and 2.5.1; README.md, SECURITY.md and CHANGELOG.md of github.com/paulmillr/noble-{curves,ciphers,hashes} (main, by raw.githubusercontent.com); in the repositories, audit/2024-09-cure53-audit-nbl4.pdf and audit/2022-01-05-cure53-audit-nbl2.pdf, their scope and lists of findings only.
**Not read:** the releases' own pages on GitHub (refused from here; the changelogs stand in their place); a report of the audit of August 2026 (the README names none); the change of each version between, one by one: the two ends were compared. Of 2.3.0 to 2.5.2, `edwards.ts` and `modular.ts` weren't compared, and of `curve.ts` only its later half.
**Vectors:** rfc-editor.org and nist.gov can't be reached from here. PBKDF2 of RFC 7914 (11) was taken from Project Wycheproof (C2SP/wycheproof, testvectors_v1/pbkdf2_hmacsha256_test.json, 1 and 2); X25519 of RFC 7748 (5.2), HKDF of RFC 5869 (A.1) and NIST's CAVS file gcmDecrypt256.rsp from pyca/cryptography (vectors/cryptography_vectors).
