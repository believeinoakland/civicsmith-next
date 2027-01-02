# The three packages of noble cryptography: which versions, and what an audit covers (read 2 January 2027)
For the pull request's description. Used by `packages/found/lawyer-file/src/opening.ts` alone, in the lawyer's browser.

**Pinned: all three at 2.4.0, of 27 August 2026** (commit e78b1f8b6b; before it ciphers 2.5.0, curves 2.5.2, hashes 2.5.1). They are the last releases before December 2026, when the inside of AES-GCM (ciphers 2.5.0) and of SHA-256 and what rests on it (hashes 2.5.0) was written anew, as unrolled and generated code that no audit has read. curves 2.4.0 itself asks for hashes 2.4.0, so that there is one of each.

**No audit covers 2.4.0 itself.** What it still has of the code that was audited:

| Used | Last audited version, by its README | 2.4.0 beside it, source compared |
|---|---|---|
| `x25519.getSharedSecret`, `getPublicKey` (curves) | 2.3.0, August 2026, Trail of Bits, scope "everything" | **the same.** `montgomery`, `curve`, `modular`, `ed25519`, `utils` are identical; `edwards` differs only where a message is signed, which isn't used |
| `gcm(key, nonce, AAD).decrypt` (ciphers) | 1.0.0, September 2024, Cure53, scope "everything" | **the same steps, in code that was edited since:** S-box, rounds, key schedule, counter and GHASH are line for line the same but for types, support of big-endian machines, stricter checks and more wiping; in `ctr32` the block is enciphered as the loop begins instead of as it ends |
| `sha256` (hashes) | 1.0.0, January 2022, Cure53 | **the same rounds,** line for line; the class around them moved file, checks more and wipes more |
| `hmac`, `pbkdf2`, `hkdf` (hashes) | as above | **the same steps, reworked:** PBKDF2 now drives the two halves of HMAC by themselves, HKDF reuses its buffers and wipes them. Nobody but the author audited that |

So X25519 runs as it was audited; AES-GCM and SHA-256 nearly so; of PBKDF2 and HKDF the outer loops are newer than any audit. Besides: the form is the standards', the case holds each step to published vectors, and a file sealed by the runtime's own cryptography has to open by it. None of that shows how long a step takes or what it leaves in memory.

**Is a flaw known in 2.4.0?** None that I could find.
- **npm's list of advisories** (POST registry.npmjs.org/-/npm/v1/security/advisories/bulk): nothing for the three at 2.4.0, nor for curves 2.3.0 and the versions pinned before. Tried beside it with lodash 4.17.0, which it knows, so the empty answer means something.
- **The changelogs** (main): curves 2.5.0, ciphers 2.5.0 and hashes 2.5.0 each "fix many minor issues (nothing high-severity)", reported by Anthropic and Openvuln, without naming them all. Named: overlapping output buffers in ciphers, not used here. The BLAKE3 error of 2.5.0 is newer than 2.4.0 and not used.
- **What the author carried back** in December to the older line (curves 1.9.7 to 1.9.8, hashes 1.8.0 to 1.8.2, sources compared): BLAKE3, BLS, the context of Ed25519 signatures, towers, a guard on many-point sums. Nothing that is used here.
- **2.4.0 beside the newest, in what is used:** in X25519 the ladder begins with `P + u` in place of `u`, so that a small value from the other side doesn't change its time. Here the other side is a page of the file and the time passes on the lawyer's device, with a key for one taking. In HMAC the digest of a key over 64 bytes, a long passphrase, is wiped now and in 2.4.0 left to the browser; the passphrase itself stands in the same memory. Neither is called a flaw by its author.
- **Two things to know.** Each package's SECURITY.md supports only 2.5.0 and later (curves 2.4.0 and later). And as in every version, AES by tables takes a time that depends on the key (Cure53's NBL-04-001): a program on the lawyer's own device could measure it. The page says that such a program can read along anyway.

**Our use held against 2.4.0's own README and types:** `pbkdf2(hash, password, salt, { c, dkLen })`, `hkdf(hash, ikm, salt, info, length)`, `sha256.create().update().digest()`, `gcm(key, nonce, AAD).decrypt(ciphertext and proof)`, `x25519.getSharedSecret(own, their)`, `getPublicKey(own)`. Same names, same order, same meaning as in the newest; `opening.ts` didn't change. `getSharedSecret` throws at the points of small order, `decrypt` at another proof, before anything is deciphered. The type check passes. No code is made at run time in the files used, so the page's policy doesn't stop it.

**Another noble in the repository?** None in `pnpm-lock.yaml`. `fleet/provider-programs` has a lock of its own for an outside program (`container/locks/poe-code`), which names ciphers and hashes 2.4.0 too: the same versions, in another install that can't be shared.

**Lockfile:** `pnpm install --lockfile-only` changed the three packages' lines and nothing else, and is kept; `--frozen-lockfile` then installed them. The digests of the three tarballs I read are those in it. No install script; curves needs hashes, the other two nothing. MIT. Each of the three carries a provenance statement in the registry; its signature was not checked.

**Cost:** slower than the newest, by their READMEs' own figures: AES-GCM about 95 MiB/s, PBKDF2 some half a second for our 600,000 rounds, on the author's machine. A part of 200 MB so takes some seconds more. The script's size (62.6 KB, 23 KB compressed) was read with the versions before and not again.

**Sources:** registry.npmjs.org/@noble/{curves,ciphers,hashes}; the tarballs of curves 1.9.7, 1.9.8, 2.3.0, 2.4.0, 2.5.2, ciphers 1.0.0, 2.4.0, 2.5.0, hashes 1.0.0, 1.8.0, 1.8.2, 2.4.0, 2.5.1, with each one's README.md; CHANGELOG.md and SECURITY.md of github.com/paulmillr/noble-{curves,ciphers,hashes} (main, by raw.githubusercontent.com). In the repositories, read for the earlier version of this page: the scope and lists of findings of audit/2024-09-cure53-audit-nbl4.pdf and audit/2022-01-05-cure53-audit-nbl2.pdf.
**Not read:** GitHub's own database of advisories and osv.dev, both refused from here (npm's list is fed from GitHub's); the releases' pages; any report of the audit of August 2026, for which the README names none; `utils` of ciphers and hashes beyond the functions used.
**Vectors:** rfc-editor.org and nist.gov can't be reached from here. PBKDF2 of RFC 7914 (11) was taken from Project Wycheproof (C2SP/wycheproof, testvectors_v1/pbkdf2_hmacsha256_test.json, 1 and 2); X25519 of RFC 7748 (5.2), HKDF of RFC 5869 (A.1) and NIST's CAVS file gcmDecrypt256.rsp from pyca/cryptography (vectors/cryptography_vectors).
